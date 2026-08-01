import argparse
import sys
import unittest
from pathlib import Path
from src.router.pipeline import SignalSortPipeline
from src.output.writer import OutputWriter
from src.utils.logger import setup_logger
from eval.evaluate import run_evaluation

logger = setup_logger("Main")

def run_tests():
    logger.info("Executing SignalSort test suite...")
    loader = unittest.TestLoader()
    suite = loader.discover(start_dir="tests", pattern="test_*.py")
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    return result.wasSuccessful()

def main():
    parser = argparse.ArgumentParser(description="SignalSort — A Personalized, Multimodal WhatsApp Notification Router")
    parser.add_argument("--run", action="store_true", help="Run full processing pipeline on dataset")
    parser.add_argument("--eval", action="store_true", help="Run evaluation metrics against sample benchmark")
    parser.add_argument("--test", action="store_true", help="Execute unit test suite")

    args = parser.parse_args()

    run_all = not (args.run or args.eval or args.test)

    if args.run or run_all:
        logger.info("Step 1: Initializing SignalSort Pipeline...")
        pipeline = SignalSortPipeline()
        decisions = pipeline.run()

        logger.info(f"Step 2: Writing {len(decisions)} routing decisions to output/output.csv...")
        writer = OutputWriter()
        writer.write_csv(decisions)
        logger.info("Pipeline execution complete! Check output/output.csv for results.")

    if args.eval or run_all:
        logger.info("Step 3: Running Benchmark Evaluation Engine...")
        run_evaluation()

    if args.test:
        success = run_tests()
        if not success:
            sys.exit(1)

if __name__ == "__main__":
    main()
