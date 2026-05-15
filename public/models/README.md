# AuraPalette ONNX Model

Place `undertone_classifier_v1.onnx` in this folder only after training and evaluation are complete.

Expected model contract:

- Input: `[1, 12]` float32 feature vector.
- Output: `[1, 5]` float32 softmax probabilities named `probabilities`.
- Output class order: `["warm", "cool", "neutral", "olive", "unknown"]`.
- Feature schema v1: 12 features in `src/ml/featureSchema.ts`.
- Feature schema v2: optional 16-feature path with inter-zone deltas, normalized chroma, and zone count.

See `/training/README.md` for the Python training pipeline.

For production, `undertone_classifier_v1.onnx` is required. If the model is missing or its input/output shape does not match this contract, AuraPalette blocks the production result instead of silently showing a heuristic undertone.

Heuristic mode is available for development only. To deliberately allow it in a production-like build, set:

```bash
VITE_ALLOW_HEURISTIC=true
```

Do not enable that flag for a production app that claims approximate model-based results.

Prototype model rule:

- A Roboflow warm/cool/neutral bootstrap model may be used for private beta testing only.
- The ONNX file must still emit all five probabilities in the expected order.
- Missing `olive` labels must not be presented as an olive-capable production classifier.
- Public accuracy claims require a consented validation set and documented metrics.

To upgrade to a 16-feature model, train/export an ONNX model with input shape `[1, 16]`, keep the same output label order, and place it at `public/models/undertone_classifier_v1.onnx`. The runtime detects the model input length and only uses the v2 features when the loaded model supports them.

MediaPipe assets can be hosted locally by running:

```bash
npm run models:download
```

This populates `public/models/mediapipe/` and copies WASM assets from `node_modules/@mediapipe/tasks-vision/wasm`. The app falls back to the existing CDN URLs if local assets are unavailable.
