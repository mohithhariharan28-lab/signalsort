import unittest
import tempfile
from pathlib import Path
from src.router.pipeline import SignalSortPipeline
from src.output.writer import OutputWriter

class TestPipeline(unittest.TestCase):
    def test_pipeline_execution(self):
        pipeline = SignalSortPipeline()
        decisions = pipeline.run()

        self.assertGreater(len(decisions), 0)
        for d in decisions:
            self.assertIn("message_id", d)
            self.assertIn("action", d)
            self.assertIn("message_type", d)
            self.assertIn("reason", d)
            self.assertIn(d["action"], ["notify", "digest", "mute"])

        with tempfile.TemporaryDirectory() as tmp_dir:
            output_file = Path(tmp_dir) / "output.csv"
            writer = OutputWriter(output_path=output_file)
            success = writer.write_csv(decisions)
            self.assertTrue(success)
            self.assertTrue(output_file.exists())

if __name__ == "__main__":
    unittest.main()
