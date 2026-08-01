from enum import Enum

class RoutingAction(str, Enum):
    NOTIFY = "notify"
    DIGEST = "digest"
    MUTE = "mute"

class MessageType(str, Enum):
    PERSONAL = "personal"
    URGENT = "urgent"
    EVENT = "event"
    PAYMENT = "payment"
    BUSINESS_UPDATE = "business_update"
    PROMOTION = "promotion"
    GREETING = "greeting"
    FORWARD = "forward"
    SPAM = "spam"
    SCAM = "scam"
    UNKNOWN = "unknown"

# Scam Detection Keywords & Rules
SCAM_KEYWORDS = [
    "pay", "unblock", "suspended", "fee", "urgent", "deactivated",
    "lottery", "winner", "prize", "crypto", "bitcoin", "refund",
    "kyc", "verify-bank", "http://", "https://", "otp"
]

HIGH_RISK_REPORT_THRESHOLD = 20
FORWARD_COUNT_SPAM_THRESHOLD = 10
