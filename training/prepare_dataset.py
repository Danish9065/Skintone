from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

ALLOWED_UNDERTONES = {"warm", "cool", "neutral"}
IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}


def main() -> None:
    parser = argparse.ArgumentParser(description="Create AuraPalette labels.csv from a classification dataset folder export.")
    parser.add_argument("--dataset-root", required=True)
    parser.add_argument("--source-id", required=True)
    parser.add_argument("--output", default="training/labels.csv")
    parser.add_argument("--manifest-output", default="training/dataset_manifest.local.json")
    args = parser.parse_args()

    dataset_root = Path(args.dataset_root)
    rows = collect_rows(dataset_root, args.source_id)
    if not rows:
        raise SystemExit(f"No warm/cool/neutral images found under {dataset_root}.")

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", newline="", encoding="utf8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["image_path", "tone_label", "undertone_label", "lighting_label", "quality_label", "notes", "split", "source_id"])
        writer.writeheader()
        writer.writerows(rows)

    manifest = {
        "source_id": args.source_id,
        "dataset_root": str(dataset_root),
        "output": str(output),
        "image_count": len(rows),
        "class_counts": {label: sum(row["undertone_label"] == label for row in rows) for label in sorted(ALLOWED_UNDERTONES)},
        "allowed_use": "Prototype model training only. Validate with consented labeled photos before production claims.",
    }
    Path(args.manifest_output).write_text(json.dumps(manifest, indent=2), encoding="utf8")
    print(f"Wrote {output} with {len(rows)} rows")
    print(f"Wrote {args.manifest_output}")


def collect_rows(dataset_root: Path, source_id: str) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    for image_path in sorted(dataset_root.rglob("*")):
        if image_path.suffix.lower() not in IMAGE_SUFFIXES:
            continue
        label = infer_label(image_path, dataset_root)
        if label not in ALLOWED_UNDERTONES:
            continue
        rows.append(
            {
                "image_path": str(image_path),
                "tone_label": "unknown",
                "undertone_label": label,
                "lighting_label": "unknown",
                "quality_label": "unknown",
                "notes": "open bootstrap dataset; not production validation",
                "split": infer_split(image_path, dataset_root),
                "source_id": source_id,
            }
        )
    return rows


def infer_label(image_path: Path, dataset_root: Path) -> str:
    relative_parts = [part.lower() for part in image_path.relative_to(dataset_root).parts[:-1]]
    for part in reversed(relative_parts):
        normalized = part.replace("-", "_").replace(" ", "_")
        if normalized in ALLOWED_UNDERTONES:
            return normalized
    return ""


def infer_split(image_path: Path, dataset_root: Path) -> str:
    split_names = {"train", "valid", "validation", "test"}
    for part in image_path.relative_to(dataset_root).parts[:-1]:
        normalized = part.lower()
        if normalized in split_names:
            return "valid" if normalized == "validation" else normalized
    return "unspecified"


if __name__ == "__main__":
    main()
