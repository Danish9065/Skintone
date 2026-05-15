# Production Readiness

AuraPalette is not ready for real public users as an accurate skin-tone or undertone product until the model evidence below exists. It can be used as a private beta style-estimate tool with cautious copy.

## Current Status

- Browser-only image processing: implemented.
- Local MediaPipe assets: present.
- Production ONNX undertone model: missing.
- Production validation dataset: missing.
- Public accuracy claim: not allowed.

## Required Gates

1. `public/models/undertone_classifier_v1.onnx` exists.
2. ONNX output is named `probabilities` and has shape `[N, 5]`.
3. Labels are ordered `warm`, `cool`, `neutral`, `olive`, `unknown`.
4. `training/metrics.json` reports macro F1, per-class recall, confusion matrix, and false confident rate.
5. Dataset manifest documents source URL, license, class list, allowed use, and known gaps.
6. Model Card in the app reflects the exact model version, dataset status, validation status, and limitations.
7. Public copy says style estimate, not exact skin tone or guaranteed undertone.

## Dataset Policy

- Roboflow `skin-undertone-classification` can bootstrap a prototype warm/cool/neutral model under CC BY 4.0 attribution.
- Fitzpatrick17k must not be used for commercial production training here because it is clinical dermatology data, not undertone data, and is CC BY-NC-SA 3.0.
- MST/Fitzpatrick labels must not be treated as warm/cool/neutral undertone labels.
- SkinToneClassifier can optionally audit broad tone categories offline, but it is GPLv3 and does not provide undertone labels. Do not ship or vendor it into the production browser app without license review.
- Production accuracy claims require consented validation photos and review.

## Launch Policy

- Private beta: allowed with style-estimate copy and model limitations visible.
- Public MVP: allowed only without accuracy claims, or after the model gates pass.
- Commercial launch with model claims: requires legal/license review and consented validation data.
