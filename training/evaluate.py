from __future__ import annotations

import argparse
import json
from pathlib import Path

try:
    import numpy as np
    import onnxruntime as ort
    import pandas as pd
    from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, recall_score
except ModuleNotFoundError as error:
    TRAINING_IMPORT_ERROR = error
else:
    TRAINING_IMPORT_ERROR = None

from feature_schema import FEATURE_SCHEMA_V1_12, LABELS


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--features", default="training/features.csv")
    parser.add_argument("--model", default="public/models/undertone_classifier_v1.onnx")
    parser.add_argument("--output", default="training/metrics.json")
    parser.add_argument("--confidence-threshold", type=float, default=0.55)
    args = parser.parse_args()
    if TRAINING_IMPORT_ERROR:
        raise SystemExit(f"Missing training dependency: {TRAINING_IMPORT_ERROR.name}. Run `pip install -r training/requirements.txt` first.")

    data = pd.read_csv(args.features)
    data = data[data["undertone_label"].isin(LABELS)].copy()
    if data.empty:
        raise SystemExit("No usable labels found.")
    x = data[FEATURE_SCHEMA_V1_12].astype(np.float32).to_numpy()
    y_true = data["undertone_label"].map({label: idx for idx, label in enumerate(LABELS)}).to_numpy()

    session = ort.InferenceSession(args.model, providers=["CPUExecutionProvider"])
    input_name = session.get_inputs()[0].name
    outputs = session.run(None, {input_name: x})
    output_names = [output.name for output in session.get_outputs()]
    if "probabilities" in output_names:
        scores = np.asarray(outputs[output_names.index("probabilities")])
    else:
        scores = np.asarray(outputs[-1])
    if scores.ndim == 1:
      scores = np.eye(len(LABELS))[scores.astype(int)]
    if scores.shape[1] != len(LABELS):
        raise SystemExit(f"Model must output {len(LABELS)} probabilities, got shape {scores.shape}.")
    y_pred = scores.argmax(axis=1)
    max_prob = scores.max(axis=1)
    y_pred_with_unknown = np.where(max_prob < args.confidence_threshold, LABELS.index("unknown"), y_pred)

    metrics = {
        "accuracy": float(accuracy_score(y_true, y_pred_with_unknown)),
        "macro_f1": float(f1_score(y_true, y_pred_with_unknown, average="macro", zero_division=0)),
        "per_class_recall": {
            label: float(value)
            for label, value in zip(LABELS, recall_score(y_true, y_pred_with_unknown, labels=list(range(len(LABELS))), average=None, zero_division=0), strict=True)
        },
        "confusion_matrix": confusion_matrix(y_true, y_pred_with_unknown, labels=list(range(len(LABELS)))).tolist(),
        "false_confident_rate": float(((y_true != y_pred) & (max_prob >= 0.7)).sum() / max(len(y_true), 1)),
        "confidence_threshold": args.confidence_threshold,
        "output_labels": LABELS,
        "prototype_notice": "Metrics are acceptable for a prototype only unless evaluated on consented held-out data.",
    }

    if "lighting_label" in data.columns:
        metrics["per_lighting_accuracy"] = {
            str(label): float(accuracy_score(y_true[data["lighting_label"] == label], y_pred_with_unknown[data["lighting_label"] == label]))
            for label in sorted(data["lighting_label"].dropna().unique())
        }

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(metrics, indent=2), encoding="utf8")
    print(f"Wrote {output}")


if __name__ == "__main__":
    main()
