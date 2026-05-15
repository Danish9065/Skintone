from __future__ import annotations

import argparse
import json
from pathlib import Path

try:
    import numpy as np
    import onnx
    import pandas as pd
    from sklearn.metrics import accuracy_score, f1_score
    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import LabelEncoder, StandardScaler
    from sklearn.linear_model import LogisticRegression
    from onnx import TensorProto, helper, numpy_helper
except ModuleNotFoundError as error:
    TRAINING_IMPORT_ERROR = error
else:
    TRAINING_IMPORT_ERROR = None

from feature_schema import FEATURE_SCHEMA_V1_12, LABELS

PROTOTYPE_LABELS = ["warm", "cool", "neutral"]
MISSING_CLASS_LOGIT = -20.0


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--features", default="training/features.csv")
    parser.add_argument("--output", default="public/models/undertone_classifier_v1.onnx")
    parser.add_argument("--mapping-output", default="public/models/undertone_classifier_v1.labels.json")
    parser.add_argument("--metrics-output", default="training/prototype_train_metrics.json")
    args = parser.parse_args()
    if TRAINING_IMPORT_ERROR:
        raise SystemExit(f"Missing training dependency: {TRAINING_IMPORT_ERROR.name}. Run `pip install -r training/requirements.txt` first.")

    data = pd.read_csv(args.features)
    data = data[data["undertone_label"].isin(PROTOTYPE_LABELS)].copy()
    if data.empty:
        raise SystemExit("No usable warm/cool/neutral undertone labels found.")

    x = data[FEATURE_SCHEMA_V1_12].astype(np.float32).to_numpy()
    encoder = LabelEncoder()
    encoder.fit(PROTOTYPE_LABELS)
    y = encoder.transform(data["undertone_label"])
    if len(set(y)) < 2:
        raise SystemExit("Training requires at least two undertone classes.")

    stratify = y if len(set(y)) > 1 and min(np.bincount(y)) >= 2 else None
    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42, stratify=stratify)

    scaler = StandardScaler()
    x_train_scaled = scaler.fit_transform(x_train)
    x_test_scaled = scaler.transform(x_test)
    model = LogisticRegression(max_iter=1000, class_weight="balanced", multi_class="auto")
    model.fit(x_train_scaled, y_train)

    predictions = model.predict(x_test_scaled)
    metrics = {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "macro_f1": float(f1_score(y_test, predictions, average="macro", zero_division=0)),
        "trained_classes": [str(encoder.classes_[index]) for index in range(len(encoder.classes_))],
        "output_labels": LABELS,
        "prototype_notice": "Prototype only. Missing classes are held near zero; runtime should map low confidence to unknown.",
    }
    print("accuracy", metrics["accuracy"])
    print("macro_f1", metrics["macro_f1"])

    onnx_model = build_probability_model(scaler, model, encoder)
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(onnx_model.SerializeToString())
    Path(args.mapping_output).write_text(
        json.dumps(
            {
                "labels": LABELS,
                "trained_labels": metrics["trained_classes"],
                "feature_schema": FEATURE_SCHEMA_V1_12,
                "prototype": True,
                "limitations": [
                    "Open bootstrap data only",
                    "No olive training class",
                    "Unknown is handled by runtime confidence threshold, not directly learned",
                    "Not production validated",
                ],
            },
            indent=2,
        ),
        encoding="utf8",
    )
    Path(args.metrics_output).write_text(json.dumps(metrics, indent=2), encoding="utf8")
    print(f"Wrote {output}")
    print(f"Wrote {args.metrics_output}")


def build_probability_model(scaler: StandardScaler, model: LogisticRegression, encoder: LabelEncoder) -> onnx.ModelProto:
    feature_count = len(FEATURE_SCHEMA_V1_12)
    label_to_index = {label: index for index, label in enumerate(LABELS)}
    coef = np.zeros((len(LABELS), feature_count), dtype=np.float32)
    intercept = np.full((len(LABELS),), MISSING_CLASS_LOGIT, dtype=np.float32)

    if len(model.classes_) == 2 and model.coef_.shape[0] == 1:
        negative_label = str(encoder.inverse_transform([int(model.classes_[0])])[0])
        positive_label = str(encoder.inverse_transform([int(model.classes_[1])])[0])
        coef[label_to_index[negative_label]] = -model.coef_[0].astype(np.float32)
        coef[label_to_index[positive_label]] = model.coef_[0].astype(np.float32)
        intercept[label_to_index[negative_label]] = float(-model.intercept_[0])
        intercept[label_to_index[positive_label]] = float(model.intercept_[0])
    else:
        for class_position, encoded_class in enumerate(model.classes_):
            label = str(encoder.inverse_transform([int(encoded_class)])[0])
            coef[label_to_index[label]] = model.coef_[class_position].astype(np.float32)
            intercept[label_to_index[label]] = float(model.intercept_[class_position])

    mean = scaler.mean_.astype(np.float32)
    scale = np.where(scaler.scale_ == 0, 1, scaler.scale_).astype(np.float32)
    graph = helper.make_graph(
        [
            helper.make_node("Sub", ["input", "mean"], ["centered"]),
            helper.make_node("Div", ["centered", "scale"], ["scaled"]),
            helper.make_node("MatMul", ["scaled", "coef_t"], ["matmul"]),
            helper.make_node("Add", ["matmul", "intercept"], ["logits"]),
            helper.make_node("Softmax", ["logits"], ["probabilities"], axis=1),
        ],
        "AuraPalettePrototypeUndertone",
        [helper.make_tensor_value_info("input", TensorProto.FLOAT, [None, feature_count])],
        [helper.make_tensor_value_info("probabilities", TensorProto.FLOAT, [None, len(LABELS)])],
        [
            numpy_helper.from_array(mean, name="mean"),
            numpy_helper.from_array(scale, name="scale"),
            numpy_helper.from_array(coef.T.astype(np.float32), name="coef_t"),
            numpy_helper.from_array(intercept, name="intercept"),
        ],
    )
    return helper.make_model(graph, producer_name="aurapalette-training", opset_imports=[helper.make_opsetid("", 13)])


if __name__ == "__main__":
    main()
