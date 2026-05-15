# AuraPalette Status And Efficiency Plan

## What Is Implemented Now

AuraPalette is still a browser-only Vite + React app. Images are decoded locally with the Canvas API, and no uploaded photo is sent to a backend.

The current pipeline now includes:

- Local image upload and camera capture support for JPEG, PNG, and WebP.
- Canvas-based image resize and pixel access.
- MediaPipe Tasks Vision integration through lazy loading.
- Selfie segmentation before sampling, with the background masked out locally.
- FaceLandmarker integration for landmark-guided sampling.
- Sampling zones from cheek and forehead landmark boxes:
  - Left cheek: landmarks around `50`, `101`, `36`, `205`
  - Right cheek: landmarks around `280`, `330`, `266`, `425`
  - Forehead: landmarks around `10`, `67`, `297`
- Fallback to the previous manual skin-color scan if no face is detected or MediaPipe fails.
- Proper sRGB to CIE Lab conversion using:
  - sRGB gamma correction
  - sRGB to XYZ matrix
  - D65 white point XYZ to Lab conversion
- Median Lab extraction from sampled pixels after removing shadows and highlights.
- Lab standard deviation, coverage ratio, highlight ratio, and shadow ratio calculations.
- A 12-value feature vector for ML inference.
- ONNX Runtime Web integration for `public/models/undertone_classifier_v1.onnx`.
- Cache API model caching for MediaPipe and ONNX model bytes.
- Graceful heuristic undertone fallback when the ONNX model is missing, fails, or cannot run.
- Rule-based tone classification from L*.
- Multi-signal confidence scoring.
- Quality warnings for low light, overexposure, heavy shadow, color cast, blur suspicion, no face, low coverage, filter suspicion, and no skin detected.
- UI updates:
  - Confidence badge
  - Warning chips
  - Retake button
  - `ML model active` vs `Heuristic mode` indicator
  - Existing confidence score retained
  - Existing cautious language preserved

## Current Limitation

The app is ML-ready, but true undertone accuracy depends on the presence and quality of `public/models/undertone_classifier_v1.onnx`.

If that file is missing, AuraPalette runs in heuristic mode. That is useful as a fallback, but it should be treated as a style estimate rather than a validated classifier.

## How To Increase Efficiency

### 1. Reduce Model Load Cost

MediaPipe and ONNX are lazy-loaded, which protects initial page load. The next improvement is to preload models only after the user shows intent, such as when they open the upload screen or select an image.

Recommended:

- Start loading MediaPipe after the user enters the upload page.
- Start loading ONNX only after image validation succeeds.
- Keep the app shell lightweight on first visit.

### 2. Serve Models Locally For Production

MediaPipe models currently load from CDN and are cached with the Cache API. For production, copy model assets into `public/models/mediapipe/` and serve them with the app.

Benefits:

- More predictable load time
- Better privacy story
- Fewer CDN failures
- Easier offline/PWA support

### 3. Use Smaller Input Images

The app currently resizes the long edge to a safe analysis size. Efficiency can improve by tuning that value.

Recommended target:

- Use `720px` to `900px` long edge for analysis.
- Keep full-resolution images out of the ML pipeline.
- Do not display or store full image data after analysis.

This usually keeps enough facial detail while reducing segmentation, landmark, and pixel-loop cost.

### 4. Sample Fewer Pixels More Intelligently

The landmark zones are already much better than whole-image scanning. Further gains:

- Use a fixed grid sample inside each zone instead of scanning every few pixels.
- Cap sampled pixels per zone, for example `1,500` to `3,000`.
- Prefer central cheek pixels over zone edges.
- Exclude pixels near facial hair, lips, eyes, and strong edges where possible.

This reduces CPU work and makes samples less noisy.

### 5. Move Pixel Work To A Web Worker

Canvas pixel loops, Lab conversion, median calculation, and blur scoring can block the main thread.

Recommended:

- Keep React/UI on the main thread.
- Move sampling, Lab conversion, feature extraction, and warning computation to a Web Worker.
- Send `ImageData` or `ImageBitmap` to the worker using transferable objects.

This improves perceived performance, especially on mobile.

### 6. Cache The ONNX Session

The current code caches the loaded ONNX `InferenceSession` in memory. Keep this behavior.

Possible improvement:

- Add a warm-up inference with a dummy `[1, 12]` tensor after loading.
- This can reduce the first real inference delay.

### 7. Optimize ONNX Runtime Bundling

ONNX Runtime Web adds a large WASM asset. Current build output warns about chunk size.

Recommended:

- Keep ONNX imports behind dynamic boundaries where possible.
- Consider importing a narrower ONNX backend if only WASM is used in production.
- Use Vite manual chunks if bundle splitting becomes important.
- Host ONNX WASM assets with long cache headers.

### 8. Improve Blur Detection

The current Laplacian variance blur score is practical but simple.

Recommended:

- Calibrate blur thresholds using real user photos.
- Use face-zone blur instead of whole-image blur.
- Avoid penalizing photos with blurred backgrounds if the face region is sharp.

### 9. Improve Accuracy With Training Data

Efficiency is not only speed. For this product, result quality is the bigger efficiency win.

Recommended model path:

- Build a labeled image dataset with diverse lighting, skin tones, cameras, and undertones.
- Extract the same 12 browser features in Python.
- Train a compact classifier such as:
  - XGBoost
  - sklearn `MLPClassifier`
  - small PyTorch MLP
- Calibrate probabilities with `CalibratedClassifierCV`.
- Export to ONNX.
- Evaluate macro F1, per-class recall, and calibration error.

Do not optimize only for overall accuracy. Undertone classes can be imbalanced, so macro F1 and per-class recall matter more.

### 10. Add Real-World Evaluation

Create a validation set that includes:

- Natural daylight
- Indoor warm light
- Indoor cool light
- Low light
- Backlit photos
- Makeup
- Beauty filters
- Different phone cameras
- Different skin depths

Track:

- Tone category agreement
- Undertone classification confidence
- Warning correctness
- Failure rate
- Average analysis time
- Mobile memory use

### 11. Add Performance Metrics

Add internal timing marks for:

- Image decode
- Segmentation load
- Segmentation inference
- FaceLandmarker load
- FaceLandmarker inference
- Pixel sampling
- Feature extraction
- ONNX load
- ONNX inference
- Total analysis time

Use `performance.mark()` and `performance.measure()` in development builds.

### 12. Better User Guidance

The easiest way to improve result quality is to get better input photos.

Recommended UI additions:

- Show a pre-analysis photo quality checklist.
- Warn before analysis if image is too dark or too small.
- Show retake guidance specific to the detected issue.
- Encourage natural light and no filters.

## Suggested Next Steps

1. Add a real `undertone_classifier_v1.onnx` model.
2. Move pixel-heavy work into a Web Worker.
3. Serve MediaPipe models locally from `public/models`.
4. Add performance timing in development mode.
5. Build a labeled validation set and tune warning thresholds.
6. Add model/version metadata to analysis results.

## Important Product Note

Even with ML, AuraPalette should keep using cautious copy like `estimated`, `style suggestion`, and `may vary with lighting`.

Skin tone and undertone estimation from photos is sensitive to lighting, camera processing, filters, shadows, makeup, and dataset quality. The app should present results as styling guidance, not as a definitive identity or dermatology assessment.
