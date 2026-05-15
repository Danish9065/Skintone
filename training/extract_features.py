from __future__ import annotations

import argparse
from pathlib import Path

try:
    import numpy as np
    import pandas as pd
    from PIL import Image
    from skimage.color import rgb2lab
except ModuleNotFoundError as error:
    TRAINING_IMPORT_ERROR = error
else:
    TRAINING_IMPORT_ERROR = None

from feature_schema import FEATURE_SCHEMA_V1_12


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--labels", default="training/labels.csv")
    parser.add_argument("--output", default="training/features.csv")
    args = parser.parse_args()
    if TRAINING_IMPORT_ERROR:
        raise SystemExit(f"Missing training dependency: {TRAINING_IMPORT_ERROR.name}. Run `pip install -r training/requirements.txt` first.")

    labels = pd.read_csv(args.labels)
    rows = []
    for _, row in labels.iterrows():
        image_path = Path(row["image_path"])
        features = extract_features(image_path)
        rows.append({**row.to_dict(), **dict(zip(FEATURE_SCHEMA_V1_12, features, strict=True))})

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    pd.DataFrame(rows).to_csv(output, index=False)
    print(f"Wrote {output}")


def extract_features(image_path: Path) -> list[float]:
    image = Image.open(image_path).convert("RGB")
    image.thumbnail((1000, 1000))
    rgb = np.asarray(image).astype(np.float32) / 255.0
    lab = rgb2lab(rgb)

    # TODO: Sync exact MediaPipe cheek/forehead landmark zones with browser sampling.
    mask = likely_visible_skin(rgb, lab)
    selected = lab[mask]
    if selected.size == 0:
        selected = lab.reshape(-1, 3)

    median_lab = np.median(selected, axis=0)
    std_lab = np.std(selected, axis=0)
    total_considered = max(mask.size, 1)
    coverage_ratio = float(mask.sum() / total_considered)
    highlight_ratio = float((selected[:, 0] > 75).sum() / max(selected.shape[0], 1))
    shadow_ratio = float((selected[:, 0] < 30).sum() / max(selected.shape[0], 1))
    mean_l, mean_a, mean_b = median_lab
    chroma = float(np.sqrt(mean_a**2 + mean_b**2))

    return [
        float(mean_l),
        float(mean_a),
        float(mean_b),
        float(std_lab[0]),
        float(std_lab[1]),
        float(std_lab[2]),
        coverage_ratio,
        float(mean_l / 100),
        chroma,
        float(mean_b / (abs(mean_a) + 1)),
        highlight_ratio,
        shadow_ratio,
    ]


def likely_visible_skin(rgb: np.ndarray, lab: np.ndarray) -> np.ndarray:
    r = rgb[:, :, 0]
    g = rgb[:, :, 1]
    b = rgb[:, :, 2]
    l = lab[:, :, 0]
    a = lab[:, :, 1]
    chroma_rgb = np.maximum.reduce([r, g, b]) - np.minimum.reduce([r, g, b])
    return (l > 25) & (l < 85) & (r > 0.18) & (g > 0.12) & (b > 0.08) & (chroma_rgb > 0.02)


if __name__ == "__main__":
    main()
