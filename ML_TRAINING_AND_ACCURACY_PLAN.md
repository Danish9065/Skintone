# AuraPalette ML Training and Accuracy Plan

This document explains how AuraPalette currently analyzes a style palette, what is missing for real machine-learning accuracy, and how to train/evaluate a trustable model before showing stronger claims to real users.

## Current App Behavior

The current Vite MVP is local-first and browser-only. It does not use a trained ML model yet.

Flow:

1. The user uploads or captures a JPEG, PNG, or WebP image.
2. The browser decodes and resizes the image with Canvas.
3. The app scans pixels for likely visible skin-colored regions using conservative color rules.
4. It removes extreme highlight/shadow samples.
5. It estimates one representative visible color.
6. It maps that color to broad tone categories: very-light, light, medium, tan, deep, very-deep, or unknown.
7. It estimates undertone using simple red/blue/green channel balance: warm, cool, neutral, olive, or unknown.
8. It combines image quality, sample coverage, and undertone confidence into a confidence score.
9. It chooses a rule-based recommendation palette.

This is useful as a private style prototype, but it is not a production-grade ML result. It should keep saying “estimated,” “style suggestion,” and “may vary with lighting.”

## Why Real Accuracy Is Hard

Photo color is strongly affected by:

- Warm or cool room lighting
- Shadows and highlights
- Makeup, filters, beauty mode, HDR, and compression
- Camera white balance
- Background color spill
- Multiple people or partial faces
- Low resolution or blur
- Different screen color rendering

Because of this, the product should not promise exact skin tone or exact foundation matching unless you build a controlled capture process, collect expert-labeled data, and validate the model.

## Real ML Architecture

Recommended production pipeline:

```text
Image
  -> image validation
  -> face/person detection
  -> skin-region segmentation
  -> lighting and color-cast normalization
  -> calibrated skin color estimation
  -> undertone classifier
  -> confidence and uncertainty model
  -> recommendation engine
  -> user-facing explanation
```

The ML model should not directly output sensitive identity attributes. It should only output style-safe labels: visible color estimate, broad tone category, undertone, image quality warnings, and confidence.

## Browser ML Options

For no-cost deployment, keep inference in the browser:

- TensorFlow.js can run machine-learning models in JavaScript and supports transfer learning for customizing models.
- MediaPipe Vision Tasks can help with face landmarks or segmentation-style preprocessing in web apps.
- ONNX Runtime Web can run exported ONNX models in the browser with WebAssembly/WebGL/WebGPU depending on support.

Useful official references:

- [TensorFlow.js](https://www.tensorflow.org/js)
- [TensorFlow.js transfer learning](https://www.tensorflow.org/js/tutorials/transfer/what_is_transfer_learning)
- [TensorFlow.js models](https://www.tensorflow.org/js/models)
- [MediaPipe Solutions](https://ai.google.dev/edge/mediapipe/solutions/guide)
- [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/)

## Minimum Model Set

### 1. Face or Skin Region Detector

Purpose: find reliable visible skin areas and ignore background, clothing, hair, lips, eyes, teeth, and shadows.

Possible approaches:

- Use MediaPipe Face Landmarker to locate facial regions, then sample safe regions such as cheeks and forehead.
- Use a semantic segmentation model trained to label skin pixels.
- Add manual region selection when automatic confidence is low.

For trustable results, this is more important than the undertone classifier. Bad sampling creates bad recommendations.

### 2. Image Quality Model

Purpose: reject or warn on unusable photos.

Labels:

- low light
- overexposed
- heavy shadow
- strong color cast
- blur
- filter suspected
- multiple people possible
- no usable visible skin

This can start as heuristics, then become a lightweight classifier.

### 3. Undertone Classifier

Purpose: classify warm, cool, neutral, olive, or unknown from normalized skin samples.

Input should not be the full image. Use only validated skin-region crops or extracted calibrated color features.

Recommended features:

- average Lab color
- color variance across sampled regions
- white-balance corrected RGB/Lab
- highlight/shadow removed median color
- lighting quality scores
- optional face-region consistency features

The classifier should be allowed to output `unknown`.

### 4. Confidence Model

Purpose: decide how strongly the product should present the result.

Confidence should combine:

- detector confidence
- skin-region coverage
- consistency across regions
- lighting quality
- blur score
- model probability calibration
- whether manual correction was used

Do not show detailed recommendations when confidence is low. Show flexible suggestions and retake tips.

## Data Needed

You need a consented, diverse, privacy-reviewed dataset.

Each sample should include:

- original image
- lighting condition label
- camera/source metadata if available
- segmentation mask or selected skin regions
- expert-reviewed broad tone category
- expert-reviewed undertone label
- image quality labels
- notes about makeup, filters, shadows, and uncertainty

Important: do not collect or label race, ethnicity, gender, age, identity, or medical traits. Those are not needed for this product and create safety/privacy risk.

## Dataset Size Targets

Prototype:

- 500-1,000 consented images
- manual labels from at least 2 reviewers
- focus on proving the workflow

MVP ML:

- 5,000-10,000 consented images
- balanced across lighting, device quality, and broad visible tone range
- expert review for uncertain cases
- held-out test set that never touches training

Trustable production:

- 25,000+ consented images
- strong coverage across cameras, lighting, geography, and appearance variation
- periodic re-evaluation
- bias and failure-mode audits

## Labeling Rules

Use labels like:

- tone: very-light, light, medium, tan, deep, very-deep, unknown
- undertone: warm, cool, neutral, olive, unknown
- image quality: good, usable, poor
- lighting: natural, warm indoor, cool indoor, mixed, low light, overexposed

Avoid labels like:

- race
- ethnicity
- gender
- age
- health condition
- exact “true” skin tone
- medical skin type

## Training Plan

1. Build a private annotation tool.
2. Collect only consented images.
3. Label skin regions or masks.
4. Train/evaluate skin segmentation first.
5. Normalize color using white balance and Lab color space.
6. Train undertone classifier on extracted skin-region features.
7. Calibrate probabilities so confidence reflects actual accuracy.
8. Create a held-out benchmark set.
9. Compare model results against expert labels.
10. Test failure cases: low light, filters, shadows, makeup, multiple people, no face.
11. Convert model to TensorFlow.js or ONNX for browser inference.
12. Add a model card and limitations page.

## Evaluation Metrics

Track:

- skin-region segmentation IoU
- no-skin detection precision/recall
- tone category accuracy
- undertone macro F1 score
- calibration error for confidence
- low-confidence rejection quality
- per-lighting-condition performance
- per-camera/source performance
- false confident result rate

The most important metric is not raw accuracy. It is avoiding confident wrong results.

## Product Rules for Trust

Even with ML:

- Keep “style suggestions only.”
- Keep “based on this photo.”
- Keep “may vary with lighting.”
- Show confidence and warnings.
- Allow retake and manual correction.
- Do not save images by default.
- Do not infer identity or sensitive attributes.
- Do not claim exact shade matching unless tested with a verified product catalog.

## Implementation Roadmap

### Phase 1: Improve Current MVP

- Add manual region selection.
- Add face/landmark-assisted sampling.
- Add better Lab color conversion.
- Add calibration card / white balance helper.
- Add more test fixtures.

### Phase 2: Add Browser ML Inference

- Add MediaPipe/TensorFlow.js/ONNX model loading.
- Run face/skin detection locally.
- Keep fallback to manual selection.
- Lazy-load model files to keep the app fast.
- Cache models in the browser.

### Phase 3: Train Real Models

- Collect consented data.
- Build annotation pipeline.
- Train segmentation and undertone models.
- Evaluate on held-out data.
- Publish a model card.

### Phase 4: Production Trust

- Add monitoring for error codes and low-confidence rates.
- Add user feedback: “helpful / not helpful.”
- Run periodic bias and quality review.
- Keep privacy-first defaults.

## What Must Be Added Before Calling It Accurate

- Real consented dataset
- Expert labels
- Segmentation model or reliable face-region detector
- Lighting normalization
- Quantitative test results
- Confidence calibration
- Failure-mode handling
- Model card
- Privacy review
- Bias/fairness review

Until those exist, the app should present results as style estimates, not accurate skin analysis.
