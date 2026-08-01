import unittest
from src.loader.data_loader import DataLoader

class TestDataLoader(unittest.TestCase):
    def test_data_loader_all(self):
        loader = DataLoader()
        datasets = loader.load_all()

        self.assertIn("messages", datasets)
        self.assertIn("users", datasets)
        self.assertIn("groups", datasets)
        self.assertIn("business_accounts", datasets)
        self.assertGreater(len(datasets["messages"]), 0)
        self.assertGreater(len(datasets["users"]), 0)

if __name__ == "__main__":
    unittest.main()
