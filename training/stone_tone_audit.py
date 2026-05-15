from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd

MONK_TO_AURAPALETTE_TONE = [
    "very-light",
    "very-light",
    "light",
    "light",
    "medium",
    "tan",
    "deep",
    "deep",
    "very-deep",
    "very-deep",
]


def main() -> None:
    parser = argparse.ArgumentParser(description="Optionally audit broad tone labels with the external SkinToneClassifier package.")
    parser.add_argument("--labels", default="training/labels.csv")
    parser.add_argument("--output", default="training/labels.with_stone_tone.csv")
    parser.add_argument("--replace-tone-label", action="store_true")
    args = parser.parse_args()

    try:
        from stone.api import process
    except ModuleNotFoundError as error:
        raise SystemExit(
            "Missing optional dependency `skin-tone-classifier`. "
            "Install it separately after reviewing its GPLv3 license, for example: "
            "`pip install -e ./SkinToneClassifier --verbose`."
        ) from error

    labels = pd.read_csv(args.labels)
    rows = []
    for _, row in labels.iterrows():
        next_row = row.to_dict()
        image_path = Path(str(row["image_path"]))
        try:
            result = process(
                image_path,
                tone_palette="monk",
                tone_labels=MONK_TO_AURAPALETTE_TONE,
                n_dominant_colors=2,
                return_report_image=False,
            )
            faces = result.get("faces") or []
            best_face = max(faces, key=lambda face: float(face.get("accuracy", 0)), default=None)
            if best_face:
                next_row["stone_tone_label"] = best_face.get("tone_label", "unknown")
                next_row["stone_skin_tone_hex"] = best_face.get("skin_tone", "")
                next_row["stone_accuracy"] = best_face.get("accuracy", 0)
                if args.replace_tone_label:
                    next_row["tone_label"] = best_face.get("tone_label", "unknown")
            else:
                next_row["stone_tone_label"] = "unknown"
                next_row["stone_skin_tone_hex"] = ""
                next_row["stone_accuracy"] = 0
        except Exception as error:
            next_row["stone_tone_label"] = "unknown"
            next_row["stone_skin_tone_hex"] = ""
            next_row["stone_accuracy"] = 0
            next_row["stone_error"] = str(error)
        rows.append(next_row)

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    pd.DataFrame(rows).to_csv(output, index=False)
    print(f"Wrote {output}")


if __name__ == "__main__":
    main()
