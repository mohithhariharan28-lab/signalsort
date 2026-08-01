import csv
from pathlib import Path
from typing import Dict, List, Any
from src.config import OUTPUT_CSV_PATH, DATASET_DIR
from src.utils.logger import setup_logger

logger = setup_logger("Evaluator")

def load_csv_data(filepath: Path) -> List[Dict[str, Any]]:
    if not filepath.exists():
        logger.error(f"File not found: {filepath}")
        return []
    data = []
    with open(filepath, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            data.append(dict(row))
    return data

def run_evaluation(pred_path: Path = OUTPUT_CSV_PATH, ground_truth_path: Path = DATASET_DIR / "sample_messages.csv"):
    logger.info("Starting SignalSort Evaluation Metrics Engine...")
    preds = {row.get("message_id"): row for row in load_csv_data(pred_path)}
    targets = {row.get("message_id"): row for row in load_csv_data(ground_truth_path)}

    if not targets:
        logger.error("No ground truth data available in sample_messages.csv")
        return

    total = len(targets)
    action_matches = 0
    type_matches = 0
    errors = []

    actions = ["notify", "digest", "mute"]
    tp = {a: 0 for a in actions}
    fp = {a: 0 for a in actions}
    fn = {a: 0 for a in actions}

    for msg_id, t_row in targets.items():
        p_row = preds.get(msg_id)
        if not p_row:
            errors.append({"message_id": msg_id, "issue": "Missing prediction"})
            continue

        true_action = t_row.get("action")
        pred_action = p_row.get("action")

        true_type = t_row.get("message_type")
        pred_type = p_row.get("message_type")

        if true_action == pred_action:
            action_matches += 1
            if true_action in tp:
                tp[true_action] += 1
        else:
            errors.append({
                "message_id": msg_id,
                "expected_action": true_action,
                "predicted_action": pred_action,
                "expected_type": true_type,
                "predicted_type": pred_type,
                "reason": p_row.get("reason")
            })
            if pred_action in fp:
                fp[pred_action] += 1
            if true_action in fn:
                fn[true_action] += 1

        if true_type == pred_type:
            type_matches += 1

    accuracy = (action_matches / total) * 100 if total > 0 else 0.0
    type_accuracy = (type_matches / total) * 100 if total > 0 else 0.0

    print("\n" + "="*60)
    print("           SIGNALSORT EVALUATION REPORT           ")
    print("="*60)
    print(f"Total Evaluated Samples : {total}")
    print(f"Action Accuracy         : {accuracy:.2f}% ({action_matches}/{total})")
    print(f"Message Type Accuracy   : {type_accuracy:.2f}% ({type_matches}/{total})")
    print("-"*60)
    print("ACTION CLASS METRICS:")
    for a in actions:
        precision = (tp[a] / (tp[a] + fp[a])) * 100 if (tp[a] + fp[a]) > 0 else 100.0
        recall = (tp[a] / (tp[a] + fn[a])) * 100 if (tp[a] + fn[a]) > 0 else 100.0
        f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
        print(f" Class '{a:6s}' -> Precision: {precision:6.2f}% | Recall: {recall:6.2f}% | F1: {f1:6.2f}%")

    print("-"*60)
    if errors:
        print(f"MISCLASSIFICATION DETAILS ({len(errors)}):")
        for err in errors:
            print(f" - #{err['message_id']}: Expected={err.get('expected_action')}/{err.get('expected_type')}, Got={err.get('predicted_action')}/{err.get('predicted_type')}")
            print(f"   Reason given: {err.get('reason')}")
    else:
        print("PERFECT MATCH! 100% Alignment across all benchmark test cases.")
    print("="*60 + "\n")

if __name__ == "__main__":
    run_evaluation()
