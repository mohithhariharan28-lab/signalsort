import csv
from pathlib import Path
from typing import List, Dict, Any
from src.config import OUTPUT_CSV_PATH
from src.utils.logger import setup_logger

logger = setup_logger("OutputWriter")

REQUIRED_COLUMNS = ["message_id", "action", "message_type", "reason", "confidence", "evidence_message_ids"]

class OutputWriter:
    def __init__(self, output_path: Path = OUTPUT_CSV_PATH):
        self.output_path = output_path

    def write_csv(self, decisions: List[Dict[str, Any]]) -> bool:
        try:
            self.output_path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.output_path, mode="w", newline="", encoding="utf-8") as f:
                writer = csv.DictWriter(f, fieldnames=REQUIRED_COLUMNS)
                writer.writeheader()
                for d in decisions:
                    row = {
                        "message_id": d.get("message_id", ""),
                        "action": d.get("action", ""),
                        "message_type": d.get("message_type", ""),
                        "reason": d.get("reason", ""),
                        "confidence": d.get("confidence", 0.0),
                        "evidence_message_ids": d.get("evidence_message_ids", "none")
                    }
                    writer.writerow(row)

            logger.info(f"Successfully generated {self.output_path} with {len(decisions)} decision records.")
            return True
        except Exception as e:
            logger.error(f"Failed to write output CSV {self.output_path}: {e}")
            return False
