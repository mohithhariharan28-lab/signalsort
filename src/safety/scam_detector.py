from typing import Dict, Any, List
from src.constants import SCAM_KEYWORDS, HIGH_RISK_REPORT_THRESHOLD, FORWARD_COUNT_SPAM_THRESHOLD

class ScamDetector:
    def __init__(self):
        pass

    def evaluate_risk(self, message: Dict[str, Any], context: Dict[str, Any], media: Any = None) -> Dict[str, Any]:
        text = (message.get("text") or "").lower()
        ocr_text = (media.get("ocr_text") or "").lower() if media else ""
        combined_text = f"{text} {ocr_text}"

        matched_rules = []
        risk_score = 0.0

        business = context.get("business")
        forwarded_count = int(message.get("forwarded_count", 0))

        # Rule 1: High reports business or suspicious status
        if business:
            reports = business.get("reportCountTotal", 0)
            status = business.get("verificationStatus", "")
            if reports >= HIGH_RISK_REPORT_THRESHOLD or status == "suspicious":
                matched_rules.append("SUSPICIOUS_BUSINESS_HIGH_REPORTS")
                risk_score += 0.6

        # Rule 2: Urgent payment demand
        if ("urgent" in combined_text or "suspended" in combined_text) and ("pay" in combined_text or "fee" in combined_text or "http" in combined_text):
            matched_rules.append("URGENT_PAYMENT_DEMAND_SCAM")
            risk_score += 0.5

        # Rule 3: High forward count viral chain
        if forwarded_count >= FORWARD_COUNT_SPAM_THRESHOLD and ("forward" in combined_text or "luck" in combined_text or "nasa" in combined_text):
            matched_rules.append("HIGH_FORWARD_VIRAL_SPAM")
            risk_score += 0.4

        # Rule 4: QR payment scam in attached image
        if media and media.get("type") == "image" and media.get("contains_qr") and ("pay" in ocr_text or "unblock" in ocr_text):
            matched_rules.append("UNVERIFIED_QR_PAYMENT_SCAM")
            risk_score += 0.7

        is_high_risk = risk_score >= 0.7 or "URGENT_PAYMENT_DEMAND_SCAM" in matched_rules or "SUSPICIOUS_BUSINESS_HIGH_REPORTS" in matched_rules

        return {
            "risk_score": min(risk_score, 1.0),
            "matched_rules": matched_rules,
            "is_high_risk": is_high_risk
        }
