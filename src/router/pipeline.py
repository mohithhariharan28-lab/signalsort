from typing import List, Dict, Any
from src.loader.data_loader import DataLoader
from src.context.context_builder import ContextBuilder
from src.media.media_processor import MediaProcessor
from src.retrieval.history_retriever import HistoryRetriever
from src.safety.scam_detector import ScamDetector
from src.llm.llm_router import LLMRouter
from src.utils.logger import setup_logger

logger = setup_logger("SignalSortPipeline")

class SignalSortPipeline:
    def __init__(self, data_loader: DataLoader = None):
        self.loader = data_loader or DataLoader()
        self.datasets = self.loader.load_all()

        self.context_builder = ContextBuilder(self.datasets)
        self.media_processor = MediaProcessor(self.datasets)
        self.history_retriever = HistoryRetriever(self.datasets)
        self.scam_detector = ScamDetector()
        self.llm_router = LLMRouter()

    def process_single_message(self, message: Dict[str, Any]) -> Dict[str, Any]:
        msg_id = message.get("message_id")
        logger.info(f"Processing message {msg_id}...")

        # 1. Context
        context = self.context_builder.build_message_context(message)

        # 2. Media
        media_info = self.media_processor.process_attachment(
            message.get("attachment_type"),
            message.get("attachment_path")
        )
        context["attachment"] = media_info

        # 3. Retrieval
        history = self.history_retriever.retrieve_relevant_history(
            receiver_id=message.get("receiver_id"),
            sender_id=message.get("sender_id")
        )

        # 4. Safety & Scam Detection
        safety_eval = self.scam_detector.evaluate_risk(message, context, media_info)

        # 5. LLM / Rule Routing
        payload = {
            "message_id": msg_id,
            "text": message.get("text"),
            "forwarded_count": message.get("forwarded_count", 0),
            "contains_mention": str(message.get("contains_mention")).lower() == "true",
            "receiver": context.get("receiver"),
            "sender": context.get("sender"),
            "group": context.get("group"),
            "business": context.get("business"),
            "attachment": media_info
        }

        decision = self.llm_router.route(payload, safety_eval, history)
        logger.info(f"Decision for {msg_id}: action={decision.get('action')}, type={decision.get('message_type')}")
        return decision

    def run(self) -> List[Dict[str, Any]]:
        messages = self.datasets.get("messages", [])
        decisions = []

        logger.info(f"Running SignalSort pipeline on {len(messages)} incoming messages.")
        for msg in messages:
            decision = self.process_single_message(msg)
            decisions.append(decision)

        return decisions
