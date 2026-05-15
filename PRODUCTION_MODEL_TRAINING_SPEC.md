# AuraPalette Production Model Training Specification

This document is the source of truth for making AuraPalette production-ready as a privacy-first, style-estimate skin tone and undertone assistant.

Important: AuraPalette should never claim exact skin tone, medical skin type, race, ethnicity, identity, or guaranteed foundation matching. A production-ready result means a validated, measured, style-safe estimate from a controlled pipeline, with uncertainty shown honestly.

## 1. Production Readiness Definition

AuraPalette is production-ready only when all of these gates pass:

- A trained `public/models/undertone_classifier_v1.onnx` model exists.
- The ONNX model matches the runtime contract:
  - input: `[N, 12]` or `[N, 16]` float32
  - output name: `probabilities`
  - output shape: `[N, 5]`
  - label order: `warm`, `cool`, `neutral`, `olive`, `unknown`
- A held-out validation set exists and is never used during training.
- Validation metrics are documented in `training/metrics.json`.
- The Model Card page is updated with model version, dataset sources, metric values, known failure cases, and limitations.
- False-confident-rate is reviewed and below the chosen gate.
- Dataset licenses and consent are reviewed.
- App copy says “estimated,” “style suggestions,” “based on this photo,” and “may vary with lighting.”
- The production app does not enable `VITE_ALLOW_HEURISTIC=true`.
- No original user images are stored or uploaded without explicit consent.

## 2. What The Model Should Predict

AuraPalette should predict style-safe color categories only.

Allowed outputs:

- Broad visible tone category:
  - `very-light`
  - `light`
  - `medium`
  - `tan`
  - `deep`
  - `very-deep`
  - `unknown`
- Undertone:
  - `warm`
  - `cool`
  - `neutral`
  - `olive`
  - `unknown`
- Confidence:
  - numeric score
  - label: `low`, `medium`, `high`
- Quality warnings:
  - low light
  - overexposed
  - heavy shadow
  - strong color cast
  - blur
  - filter suspected
  - low coverage
  - no usable visible skin
  - no face detected

Forbidden outputs:

- race
- ethnicity
- gender
- age
- health status
- disease
- biometric identity
- exact foundation shade
- exact or permanent “true skin tone”

## 3. Recommended Production Architecture

The production pipeline should be:

```text
Image upload/capture
  -> browser-side validation
  -> image decode and resize
  -> photo quality check
  -> face and/or visible skin region detection
  -> cheek/forehead/skin-zone sampling
  -> highlight/shadow/outlier removal
  -> Lab color feature extraction
  -> undertone classifier
  -> confidence and uncertainty model
  -> recommendation engine
  -> style-only result and warnings
```

Keep inference in the browser unless you later design an explicit consent-based server mode.

## 4. Data Requirements

You need consented, diverse, labeled data. Open-source data can help bootstrap a prototype, but it is not enough for strong public accuracy claims.

### 4.1 Minimum Dataset Sizes

Prototype:

- 500-1,000 images
- at least 2 reviewers per image
- enough to test the workflow, not enough for public accuracy claims

Private beta model:

- 2,000-5,000 images
- balanced across tone depth, undertone labels, lighting, camera types, and quality levels
- held-out validation set
- human review for uncertain samples

Public production model:

- 10,000-25,000+ consented images
- balanced across tone depths, undertones, lighting, cameras, geography, and photo quality
- expert or trained-reviewer labels
- repeated labels per image
- regular re-evaluation
- bias and failure-mode audit

### 4.2 Required Label Columns

Use `training/labels.csv` with this minimum schema:

```csv
image_path,tone_label,undertone_label,lighting_label,quality_label,notes,split,source_id
```

Recommended full schema:

```csv
image_path,
tone_label,
undertone_label,
lighting_label,
quality_label,
skin_region_label_status,
reviewer_1_undertone,
reviewer_2_undertone,
reviewer_3_undertone,
reviewer_agreement,
camera_source,
makeup_present,
filter_suspected,
shadow_level,
color_cast_level,
face_visible,
multiple_people,
split,
source_id,
consent_record_id,
notes
```

Allowed `tone_label` values:

```text
very-light,light,medium,tan,deep,very-deep,unknown
```

Allowed `undertone_label` values:

```text
warm,cool,neutral,olive,unknown
```

Allowed `lighting_label` values:

```text
natural,bright_indoor,warm_indoor,cool_indoor,mixed,low_light,overexposed,unknown
```

Allowed `quality_label` values:

```text
good,usable,poor,unknown
```

### 4.3 What Must Not Be Collected

Do not collect or label:

- race
- ethnicity
- gender
- age
- health condition
- disease labels
- identity
- exact address/location
- unrelated personal information

If a dataset already includes sensitive labels, ignore them and do not copy them into AuraPalette training manifests.

## 5. Dataset Sources

### 5.1 Recommended Bootstrap Source

Roboflow `skin-undertone-classification`:

- URL: `https://universe.roboflow.com/undertone-too4s/skin-undertone-classification`
- License: CC BY 4.0
- Classes: `warm`, `cool`, `neutral`
- Use: prototype only
- Limitations:
  - no olive class
  - no published labeling methodology
  - no production validation
  - no guarantee labels match your app’s definition of undertone

Use this dataset only to build a first ONNX prototype and test the app pipeline.

### 5.2 Optional Tone Audit Tool

`ChenglongMa/SkinToneClassifier` can audit broad tone labels using palette matching.

Use it only offline:

```bash
git clone https://github.com/ChenglongMa/SkinToneClassifier.git
python3 -m pip install -e ./SkinToneClassifier --verbose
npm run training:stone-audit -- --labels training/labels.csv --output training/labels.with_stone_tone.csv
```

Important:

- It predicts broad skin tone palette category, not undertone.
- It is GPLv3. Do not vendor it into AuraPalette or ship it in the browser app without license review.
- Treat its output as an audit signal, not ground truth.

### 5.3 Sources To Avoid For Production Undertone

Avoid using Fitzpatrick17k for commercial production training in this app:

- clinical dermatology images
- Fitzpatrick labels are not undertone labels
- CC BY-NC-SA 3.0 license
- not suitable for commercial-ready style undertone prediction

Do not treat MST/Fitzpatrick labels as warm/cool/neutral/olive undertone labels. They are useful for skin tone annotation research, not undertone classification.

## 6. Consent And Privacy Rules

For your own dataset:

- Get explicit consent to use photos for training and evaluation.
- Store consent records outside the app repo.
- Keep raw photos outside the public web app.
- Never commit private images.
- Separate train, validation, and test by person/source.
- Do not put the same person in both train and validation/test.
- Strip metadata if possible.
- Limit internal access to images.
- Keep a deletion process for withdrawn consent.

Suggested consent text:

```text
I agree to let AuraPalette use this photo to train and evaluate a style recommendation model. I understand the model estimates visible color balance and undertone for styling only. It will not be used to identify me, infer race or ethnicity, diagnose health conditions, or sell my image.
```

## 7. Feature Specification

The current runtime supports 12-feature and optional 16-feature vectors.

### 7.1 Version 1: 12 Features

Use this schema first:

```text
mean_L
mean_a
mean_b
std_L
std_a
std_b
coverage_ratio
brightness_score
color_cast_score
warm_cool_ratio
highlight_ratio
shadow_ratio
```

Meaning:

- `mean_L`: median/representative Lab lightness from sampled visible skin pixels
- `mean_a`: median Lab red-green channel
- `mean_b`: median Lab yellow-blue channel
- `std_L`: lightness variation across samples
- `std_a`: red-green variation
- `std_b`: yellow-blue variation
- `coverage_ratio`: usable sampled pixels divided by sampled candidate pixels
- `brightness_score`: normalized lightness/quality signal
- `color_cast_score`: chroma/cast signal from image quality pipeline
- `warm_cool_ratio`: `mean_b / (abs(mean_a) + 1)`
- `highlight_ratio`: proportion of samples considered highlights
- `shadow_ratio`: proportion of samples considered shadows

### 7.2 Version 2: 16 Features

Use only if the exported ONNX model input shape is `[N, 16]`.

Additional features:

```text
inter_zone_delta_L
inter_zone_delta_b
chroma_normalized
zone_count
```

Use 16 features after the 12-feature model is stable. Do not force the browser runtime to 16 features until the model supports it.

## 8. Skin Region Sampling Specification

A production model is only as good as the sampled pixels.

Preferred sampling:

- detect face landmarks
- sample cheeks and forehead
- avoid lips, eyes, eyebrows, hair, teeth, background, clothing, and strong shadows
- apply person/skin segmentation
- remove highlights and deep shadows
- calculate median Lab per zone
- calculate inter-zone consistency

Fallback:

- if no reliable face/skin region is found, return `unknown` or ask for a better photo
- do not fabricate a confident result from the whole image

Manual correction future feature:

- allow the user to tap/select a visible skin region
- mark `manuallySelectedRegionUsed: true`
- lower confidence unless validated

## 9. Training Workflow

### 9.1 Prepare Dataset

Put downloaded datasets under:

```text
training/datasets/
```

This folder is gitignored.

For a Roboflow classification export:

```bash
npm run training:prepare -- \
  --dataset-root training/datasets/roboflow-undertone \
  --source-id roboflow-skin-undertone-classification \
  --output training/labels.csv
```

Review `training/labels.csv` manually before training.

### 9.2 Optional Tone Audit

If SkinToneClassifier is installed:

```bash
npm run training:stone-audit -- \
  --labels training/labels.csv \
  --output training/labels.with_stone_tone.csv
```

Use this for broad tone review only.

### 9.3 Extract Features

Install training dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r training/requirements.txt
```

Extract features:

```bash
npm run training:extract -- \
  --labels training/labels.csv \
  --output training/features.csv
```

### 9.4 Train Prototype ONNX

Train:

```bash
npm run training:train -- \
  --features training/features.csv \
  --output public/models/undertone_classifier_v1.onnx \
  --mapping-output public/models/undertone_classifier_v1.labels.json \
  --metrics-output training/prototype_train_metrics.json
```

Current prototype behavior:

- trains on `warm`, `cool`, `neutral`
- emits five probabilities: `warm`, `cool`, `neutral`, `olive`, `unknown`
- holds missing `olive` near zero
- lets runtime map low-confidence outputs to `unknown`

This is prototype behavior only. Do not call it production-accurate.

### 9.5 Evaluate

Evaluate:

```bash
npm run training:evaluate -- \
  --features training/features.csv \
  --model public/models/undertone_classifier_v1.onnx \
  --output training/metrics.json
```

Do not publish model claims unless metrics are reviewed.

## 10. Model Metrics

`training/metrics.json` must include:

- accuracy
- macro F1
- per-class recall
- confusion matrix
- false confident rate
- confidence threshold
- output label order

Recommended private-beta minimum:

- macro F1: documented, no hard claim
- false confident rate at `>= 0.7` confidence: reviewed manually
- no class has near-zero recall unless it is intentionally unsupported
- `unknown` is used for uncertainty

Recommended public model gate:

- macro F1 acceptable on consented held-out validation
- per-class recall acceptable for all supported classes
- false-confident-rate is low enough for your risk tolerance
- failure cases documented
- no strong performance gap across lighting/tone groups

The most important metric is avoiding confident wrong results.

## 11. ONNX Runtime Contract

The browser expects:

```text
path: public/models/undertone_classifier_v1.onnx
input name: any, detected by runtime
input type: float32
input shape: [N, 12] or [N, 16]
output name: probabilities
output type: float32
output shape: [N, 5]
label order: warm,cool,neutral,olive,unknown
```

If the model is missing, malformed, or output shape is invalid, production must block the result.

Do not enable:

```bash
VITE_ALLOW_HEURISTIC=true
```

for public release.

For production-like local testing:

```bash
VITE_REQUIRE_MODEL=true npm run dev
```

Without an ONNX model, this should show:

```text
The production undertone model is not available.
```

## 12. Model Card Requirements

Before release, update the app’s Model Card page with:

- model name
- model version
- pipeline version
- feature schema version
- input shape
- output labels
- training dataset sources
- license notes
- validation dataset description
- metric values
- false confident rate
- known failure cases
- intended use
- not intended use
- whether model is prototype/private-beta/production

Model card must say:

```text
Prototype model, not production validated
```

until consented validation metrics pass.

## 13. App Copy Requirements

Use:

- “estimated visible color balance”
- “style suggestions”
- “based on this photo”
- “may vary with lighting”
- “private beta”
- “prototype model”
- “low confidence”
- “try another photo”

Do not use:

- “real result” without qualification
- “true skin tone”
- “perfect match”
- “high accuracy” unless metrics support it
- “guaranteed”
- “medical grade”
- “dermatology grade”
- “biometric”
- “race”
- “ethnicity”

## 14. Testing Requirements

Before every release:

```bash
npm run typecheck
npm test
npm run build
```

Model-specific tests must cover:

- missing model blocks production result
- valid ONNX model loads
- invalid output shape blocks production result
- low confidence returns `unknown`
- UI copy does not claim exact certainty

Manual QA:

- upload JPEG
- upload PNG
- upload WebP
- invalid upload
- low-light photo
- no-face/no-skin photo
- mobile Safari
- Android Chrome
- local phone test via network URL
- production preview
- save/delete palettes
- PNG export
- privacy page
- accuracy page
- model card page

## 15. Deployment Checklist

Before public deployment:

- HTTPS enabled
- no private images committed
- no `training/datasets/` committed
- no `training/labels.csv` committed if private
- no raw user images in localStorage
- privacy page reviewed
- model card reviewed
- production ONNX model present
- production build passes
- mobile flow tested
- rollback path known

## 16. Versioning

Use semantic-ish internal versions:

```text
pipeline: baseline_v0.1, beta_v0.2, production_v1.0
model: undertone_prototype_v0.1, undertone_beta_v0.2, undertone_v1.0
feature schema: feature_schema_v1_12, feature_schema_v2_16
```

Every model release should store:

- ONNX file
- labels JSON
- metrics JSON
- dataset manifest
- training script version
- feature schema version
- known limitations

## 17. Recommended Roadmap

Phase 1: Private Beta Safety

- keep browser-only processing
- keep production model gate
- improve docs and model card
- collect tester feedback

Phase 2: Prototype Model

- prepare Roboflow warm/cool/neutral data
- train prototype ONNX
- evaluate honestly
- use only for private beta if metrics are acceptable

Phase 3: Consented Dataset

- collect consented images
- label tone and undertone with multiple reviewers
- build held-out validation set
- add quality labels

Phase 4: Production Model

- train with consented data
- calibrate probabilities
- evaluate by lighting, tone depth, camera quality
- lower false confident results
- update model card

Phase 5: Public Launch

- launch as style-estimate product
- avoid exact claims
- monitor error codes and low-confidence rates
- keep collecting consented validation data

## 18. Final Rule

Do not ship a model because it “looks good” on a few photos. Ship only after the model has documented data, documented metrics, documented limitations, and cautious user-facing copy.

