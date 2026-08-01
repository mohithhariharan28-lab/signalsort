import os
import csv
from pathlib import Path
from typing import Dict, List, Any
from src.config import DATASET_DIR
from src.utils.logger import setup_logger

logger = setup_logger("DataLoader")

class DataLoader:
    def __init__(self, dataset_dir: Path = DATASET_DIR):
        self.dataset_dir = dataset_dir
        self.datasets: Dict[str, List[Dict[str, Any]]] = {}

    def load_csv(self, filename: str) -> List[Dict[str, Any]]:
        file_path = self.dataset_dir / filename
        if not file_path.exists():
            logger.warning(f"File {filename} not found at {file_path}. Returning empty list.")
            return []

        data = []
        try:
            with open(file_path, mode='r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    data.append(dict(row))
            logger.info(f"Successfully loaded {len(data)} rows from {filename}")
        except Exception as e:
            logger.error(f"Error loading CSV {filename}: {e}")
        return data

    def load_all(self) -> Dict[str, List[Dict[str, Any]]]:
        csv_files = [
            "messages.csv",
            "users.csv",
            "groups.csv",
            "group_members.csv",
            "business_accounts.csv",
            "user_business_history.csv",
            "message_history.csv",
            "message_events.csv",
            "images.csv",
            "voice_notes.csv",
            "sample_messages.csv"
        ]

        for fname in csv_files:
            key = fname.replace(".csv", "")
            self.datasets[key] = self.load_csv(fname)

        return self.datasets
