import unittest
from src.loader.data_loader import DataLoader
from src.context.context_builder import ContextBuilder

class TestContextBuilder(unittest.TestCase):
    def test_context_builder(self):
        loader = DataLoader()
        datasets = loader.load_all()
        builder = ContextBuilder(datasets)

        sample_msg = datasets["messages"][0]
        ctx = builder.build_message_context(sample_msg)

        self.assertIn("receiver", ctx)
        self.assertIn("sender", ctx)
        self.assertEqual(ctx["receiver"]["user_id"], sample_msg["receiver_id"])

if __name__ == "__main__":
    unittest.main()
