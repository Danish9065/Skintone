# AuraPalette Training Pipeline

This scaffold creates the path toward a prototype `public/models/undertone_classifier_v1.onnx` model. It does not make AuraPalette accurate by itself. Real accuracy requires consented labeled photos, held-out validation, probability calibration, and failure-mode testing across lighting, cameras, skin visibility, and image quality.

## Dataset Requirements

- Use only images collected with explicit consent for this purpose.
- Keep consent records outside this repo.
- Do not include identity, race, ethnicity, gender, age, medical, or dermatology labels.
- Split data by person/source before training so the same person cannot appear in both train and test sets.
- Include varied lighting labels such as `natural`, `bright_indoor`, `warm_indoor`, `low_light`, and `mixed`.
- For commercial-compatible production, do not train on non-commercial datasets.
- Open datasets may bootstrap a prototype only; do not use them as the final production validation set.

## Open Data Bootstrap

The current recommended bootstrap source is the Roboflow `skin-undertone-classification` dataset:

- URL: `https://universe.roboflow.com/undertone-too4s/skin-undertone-classification`
- License: CC BY 4.0
- Classes: `warm`, `cool`, `neutral`
- Known gaps: no `olive` class, no published labeling methodology, and no production validation story

Do not use Fitzpatrick17k for production training in this app. It is clinical dermatology data, does not provide undertone labels, and is licensed CC BY-NC-SA 3.0. Do not treat MST/Fitzpatrick labels as warm/cool/neutral undertone labels.

## Optional SkinToneClassifier Tone Audit

`ChenglongMa/SkinToneClassifier` can help audit broad tone categories using palette matching. It does not train or predict undertone, so it cannot replace the AuraPalette undertone model.

Important constraints:

- The package is GPLv3. Review compatibility before using it in any commercial workflow.
- Do not vendor its source into AuraPalette.
- Use it offline as an optional audit helper only.
- Treat its `accuracy` column as palette-distance confidence, not ground-truth correctness.

Install separately only after license review:

```bash
git clone https://github.com/ChenglongMa/SkinToneClassifier.git
python3 -m pip install -e ./SkinToneClassifier --verbose
```

Then audit broad tone labels:

```bash
npm run training:stone-audit -- \
  --labels training/labels.csv \
  --output training/labels.with_stone_tone.csv
```

To copy the audited broad tone label into `tone_label`, add `--replace-tone-label`. Do not use this as production ground truth without human review.

## Labels CSV

Start from `training/labels_template.csv` and create a private `labels.csv`:

```csv
image_path,tone_label,undertone_label,lighting_label,quality_label,notes
photos/sample1.jpg,medium,warm,natural,good,""
```

Allowed undertone labels should match the browser output order:

```text
warm,cool,neutral,olive,unknown
```

For a folder-based classification dataset export, generate labels with:

```bash
python training/prepare_dataset.py \
  --dataset-root training/datasets/roboflow-undertone \
  --source-id roboflow-skin-undertone-classification \
  --output training/labels.csv
```

## Run The Pipeline

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r training/requirements.txt
python3 training/extract_features.py --labels training/labels.csv --output training/features.csv
python3 training/train.py --features training/features.csv --output public/models/undertone_classifier_v1.onnx
python3 training/evaluate.py --features training/features.csv --model public/models/undertone_classifier_v1.onnx --output training/metrics.json
```

The prototype exporter always writes a five-probability ONNX output named `probabilities` in the browser order:

```text
warm,cool,neutral,olive,unknown
```

When the bootstrap dataset lacks `olive` or `unknown`, those classes are not learned. `olive` is held near zero and low-confidence predictions are mapped to `unknown` by the runtime threshold. That is acceptable for a prototype only.

## Feature Extraction

`training/extract_features.py` mirrors the browser formulas as closely as possible using RGB-to-Lab conversion and simple visible-skin heuristics. The exact MediaPipe landmark mapping still needs to be synchronized with `src/lib/analysis/mediaPipe.ts` before serious model training.

## Evaluation

Track:

- macro F1
- accuracy
- per-class recall
- confusion matrix
- false confident rate
- per-lighting breakdown when lighting labels exist

Minimum private-beta model evidence:

- macro F1 is reported
- per-class recall is reported
- confusion matrix is reported
- false confident rate is reported
- limitations are copied into the app Model Card

## Export Contract

The production browser expects:

- Input: `[1, 12]` or `[1, 16]` float32 features.
- Output: `[1, 5]` probability-like scores.
- Label order: `["warm", "cool", "neutral", "olive", "unknown"]`.

Do not replace the runtime model until validation metrics and known failure cases are documented.

Do not enable `VITE_ALLOW_HEURISTIC=true` for public release. It exists only for development and private testing.
