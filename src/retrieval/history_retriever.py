from typing import Dict, List, Any

class HistoryRetriever:
    def __init__(self, datasets: Dict[str, List[Dict[str, Any]]]):
        self.history = datasets.get("message_history", [])
        self.events = {ev.get("message_id"): ev.get("receiver_reaction") for ev in datasets.get("message_events", [])}

    def retrieve_relevant_history(self, receiver_id: str, sender_id: str, limit: int = 5) -> List[Dict[str, Any]]:
        relevant = []
        for msg in self.history:
            if msg.get("receiver_id") == receiver_id and msg.get("sender_id") == sender_id:
                msg_id = msg.get("message_id")
                msg_copy = dict(msg)
                msg_copy["receiver_reaction"] = self.events.get(msg_id, "none")
                relevant.append(msg_copy)

        # Sort by timestamp if available or return last N
        return relevant[-limit:] if relevant else []
