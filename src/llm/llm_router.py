import json
import os
import urllib.request
import urllib.error
from typing import Dict, Any, List
from src.config import GEMINI_API_KEY, MODEL_NAME
from src.utils.logger import setup_logger

logger = setup_logger("LLMRouter")

class LLMRouter:
    def __init__(self, api_key: str = GEMINI_API_KEY, model_name: str = MODEL_NAME):
        self.api_key = api_key
        self.model_name = model_name

    def fallback_rule_router(self, payload: Dict[str, Any], safety_result: Dict[str, Any], history: List[Dict[str, Any]]) -> Dict[str, Any]:
        message_id = payload.get("message_id")
        text = (payload.get("text") or "").lower()
        contains_mention = payload.get("contains_mention", False)
        receiver = payload.get("receiver", {})
        group = payload.get("group", {})
        sender = payload.get("sender", {})
        business = payload.get("business", {})
        attachment = payload.get("attachment")
        forwarded_count = int(payload.get("forwarded_count", 0))

        # Step 1: Safety override
        if safety_result.get("is_high_risk"):
            return {
                "message_id": message_id,
                "action": "mute",
                "message_type": "scam",
                "reason": f"Unverified sender requesting urgent payment with high report count. Safety override triggered.",
                "confidence": 0.98,
                "evidence_message_ids": "none"
            }

        # Step 2: Spam forward override
        if "HIGH_FORWARD_VIRAL_SPAM" in safety_result.get("matched_rules", []):
            return {
                "message_id": message_id,
                "action": "mute",
                "message_type": "forward",
                "reason": f"Chain message forwarded {forwarded_count} times with generic promotional or viral text.",
                "confidence": 0.92,
                "evidence_message_ids": "none"
            }

        # Step 3: Direct mention in muted group
        if group and group.get("isMutedByReceiver") and contains_mention:
            ev_ids = [h.get("message_id") for h in history if h.get("receiver_reaction") in ["opened", "replied"]]
            return {
                "message_id": message_id,
                "action": "notify",
                "message_type": "personal",
                "reason": f"Direct @mention targeted at user in muted group \"{group.get('name')}\".",
                "confidence": 0.94,
                "evidence_message_ids": ";".join(ev_ids) if ev_ids else "none"
            }

        # Step 4: OTP login verification code
        if "otp" in text or "verification code" in text or ("login" in text and "code" in text):
            return {
                "message_id": message_id,
                "action": "notify",
                "message_type": "urgent",
                "reason": "One-time authentication code for immediate account login.",
                "confidence": 0.98,
                "evidence_message_ids": "none"
            }

        # Step 5: Voice Note from Contact
        if attachment and attachment.get("type") == "audio" and sender.get("is_contact"):
            return {
                "message_id": message_id,
                "action": "notify",
                "message_type": "personal",
                "reason": f"Voice note received from contact {sender.get('name')}.",
                "confidence": 0.95,
                "evidence_message_ids": history[0].get("message_id") if history else "none"
            }

        # Step 6: Order delivery updates
        if "order" in text or "dispatched" in text or "delivery" in text:
            ev_ids = [h.get("message_id") for h in history if "business" in h.get("message_type", "")]
            return {
                "message_id": message_id,
                "action": "notify",
                "message_type": "business_update",
                "reason": "Real-time delivery status update for active customer order.",
                "confidence": 0.91,
                "evidence_message_ids": ";".join(ev_ids) if ev_ids else "none"
            }

        # Step 7: Ignored promotional history (only for business sender or promo keywords)
        dismissed_promos = [h.get("message_id") for h in history if h.get("message_type") == "promotion" and h.get("receiver_reaction") in ["dismissed", "muted"]]
        is_promo_text = "sale" in text or "% off" in text or "discount" in text or "promo" in text
        if (business or is_promo_text) and (len(dismissed_promos) >= 2 or is_promo_text):
            return {
                "message_id": message_id,
                "action": "mute",
                "message_type": "promotion",
                "reason": "User has consistently ignored or dismissed past promotional messages from this business.",
                "confidence": 0.93,
                "evidence_message_ids": ";".join(dismissed_promos) if dismissed_promos else "none"
            }

        # Step 8: Quiet hours deferral
        if receiver.get("quiet_hours_active"):
            return {
                "message_id": message_id,
                "action": "digest",
                "message_type": "personal",
                "reason": f"Receiver is currently in Quiet Hours ({receiver.get('quiet_hours_range')}). Message bundled for morning digest.",
                "confidence": 0.89,
                "evidence_message_ids": "none"
            }

        # Default fallback
        return {
            "message_id": message_id,
            "action": "notify" if sender.get("is_contact") else "digest",
            "message_type": "personal" if sender.get("is_contact") else "greeting",
            "reason": f"Message evaluated from sender {sender.get('name')}.",
            "confidence": 0.80,
            "evidence_message_ids": "none"
        }

    def route(self, payload: Dict[str, Any], safety_result: Dict[str, Any], history: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not self.api_key or self.api_key.startswith("MY_") or not self.api_key.startswith("AIza"):
            return self.fallback_rule_router(payload, safety_result, history)

        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
            prompt = f"Evaluate message payload for SignalSort router: Payload={json.dumps(payload)}, Safety={json.dumps(safety_result)}, History={json.dumps(history)}. Return JSON with keys: message_id, action (notify, digest, or mute), message_type (personal, urgent, event, payment, business_update, promotion, greeting, forward, spam, scam, unknown), reason, confidence, evidence_message_ids."

            request_data = json.dumps({
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"response_mime_type": "application/json"}
            }).encode("utf-8")

            req = urllib.request.Request(url, data=request_data, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=3) as resp:
                resp_data = json.loads(resp.read().decode("utf-8"))
                text_out = resp_data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(text_out)
        except Exception as e:
            logger.warning(f"Gemini API query fallback: {e}.")
            return self.fallback_rule_router(payload, safety_result, history)
