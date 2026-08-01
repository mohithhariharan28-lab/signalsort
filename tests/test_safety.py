import unittest
from src.safety.scam_detector import ScamDetector

class TestScamDetector(unittest.TestCase):
    def test_scam_detector_high_risk(self):
        detector = ScamDetector()
        msg = {
            "text": "URGENT: Pay $50 fee immediately to unblock account at http://phish-bank.com",
            "forwarded_count": 15
        }
        ctx = {
            "business": {
                "verificationStatus": "suspicious",
                "reportCountTotal": 80
            }
        }
        result = detector.evaluate_risk(msg, ctx)

        self.assertTrue(result["is_high_risk"])
        self.assertGreater(result["risk_score"], 0.7)
        self.assertGreater(len(result["matched_rules"]), 0)

if __name__ == "__main__":
    unittest.main()
