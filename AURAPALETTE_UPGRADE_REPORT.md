# AuraPalette Production Upgrade Report

## Phase 0 - Repo Audit and Execution Plan

**Status:** Completed.

**Current folder structure:**
- `src/App.tsx`, `src/main.tsx`, and `src/styles.css` contain the single-page React UI.
- `src/lib/analysis/` contains image preparation, MediaPipe usage, segmentation, sampling, Lab conversion, confidence, blur, warnings, and feature extraction.
- `src/ml/` contains tone and undertone classifiers plus the ONNX model loader.
- `src/lib/recommendations/`, `src/lib/export/`, `src/lib/storage/`, and `src/lib/validation/` contain downstream app behavior.
- `public/models/` is the production model folder.
- `training/` currently contains baseline training notes.
- `skin-tone-style-advisor-docs/` contains supporting documentation.

**Existing analysis pipeline entry point:** `src/lib/analysis/analyzeImage.ts`.

**Existing MediaPipe usage:** `src/lib/analysis/mediaPipe.ts` dynamically imports `@mediapipe/tasks-vision`, loads wasm from jsDelivr, and fetches hosted FaceLandmarker and SelfieSegmenter models with Cache API support.

**Existing ONNX model loader path:** `src/ml/modelLoader.ts` fetches `/models/undertone_classifier_v1.onnx`, caches bytes in Cache API, and caches the `InferenceSession` in memory.

**Existing feature vector length:** `src/lib/analysis/features.ts` returns exactly 12 numeric features.

**Existing result type/interface:** `AnalysisResult` in `src/types.ts`.

**Existing image quality checks:** `src/lib/analysis/imageQuality.ts`, `src/lib/analysis/blur.ts`, and `src/lib/analysis/warnings.ts` score brightness, contrast, shadow, color cast, resolution, blur, coverage, and sampling warnings.

**Existing build scripts:** `npm run build`, `npm run typecheck`, `npm run test`, `npm run dev`, and `npm run preview`.

**Existing deployment config:** no deployment config was present before this upgrade. `vite.config.ts` contains React, dev server, and Vitest configuration.

**Risky assumptions:**
- No ONNX file is currently visible in `public/models/`; heuristic fallback must remain reliable.
- The current ONNX classifier expects 12 features, so 16-feature support must be optional.
- MediaPipe worker execution is risky; keep MediaPipe on the main thread unless proven safe.
- This folder is not a git repository, so this report is the durable change ledger.

**Changed files:** `aurapalette_codex_master_prompt.md`, `AURAPALETTE_UPGRADE_REPORT.md`.

**Commands run:** copied the master prompt into the project root and inspected source/config files.

**Build/test status:** not run in Phase 0 because no runtime code changed.

**Fallback behavior:** existing heuristic and MediaPipe fallbacks are preserved.

**Next phase:** Phase 1 - add baseline model metadata and attach analysis metadata.

## Phase 1 - Baseline Versioning and Model Metadata

**Status:** Completed.

**Completed work:**
- Added `src/ml/modelMeta.ts` with baseline model, pipeline, and safety metadata.
- Added `src/ml/featureSchema.ts` with 12-feature v1 and optional 16-feature v2 schema.
- Added `AnalysisResult.meta` and populated pipeline/model/source/schema/timestamp data for every analysis result.
- Added dev-only console metadata output after analysis.

**Changed files:** `src/ml/modelMeta.ts`, `src/ml/featureSchema.ts`, `src/types.ts`, `src/lib/analysis/analyzeImage.ts`, `src/tests/recommendationEngine.test.ts`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed after updating the typed recommendation test fixture with metadata.

**Fallback behavior:** no prediction behavior was intentionally changed in this phase; heuristic fallback remains available when ONNX is missing.

**Known limitations:** existing ONNX file is not present in `public/models/`, so local runs continue to use heuristic mode unless the model is added.

**Next phase:** Phase 2 - add dev timings.

## Phase 2 - Performance Timer and Dev Timing Report

**Status:** Completed.

**Completed work:**
- Added `src/utils/perfTimer.ts`.
- Added timings around decode, image preparation, image quality, blur, segmentation, mask application, landmark detection, sampling, feature extraction, ONNX path, and total analysis.
- Added `src/components/TimingPanel.tsx`, rendered only in development.
- Stored timing data in `AnalysisResult.meta.timings` only in development.

**Changed files:** `src/utils/perfTimer.ts`, `src/components/TimingPanel.tsx`, `src/lib/analysis/analyzeImage.ts`, `src/App.tsx`, `src/styles.css`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** production builds omit timing display and timing metadata.

**Known limitations:** segmentation and face landmark load/inference are currently measured as combined stage totals from the orchestration layer.

**Next phase:** Phase 3 - ONNX warm-up and safe loader optimization.

## Phase 3 - ONNX Warm-Up and Safe Model Loader Optimization

**Status:** Completed.

**Completed work:**
- Updated `src/ml/modelLoader.ts` to dynamically import `onnxruntime-web`.
- Preserved in-memory model/session caching.
- Added safe input name detection, input feature count detection, and warm-up inference.
- Warm-up failures are dev warnings only and do not block fallback behavior.

**Changed files:** `src/ml/modelLoader.ts`, `src/ml/classifyUndertone.ts`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** missing model, warm-up failure, session creation failure, and shape mismatch all fall back to heuristic classification.

**Known limitations:** if ONNX metadata does not expose concrete dimensions, the loader falls back to 12 features.

**Next phase:** Phase 4 - feature schema compatibility and optional 16-feature path.

## Phase 4 - Feature Schema Compatibility and Optional 16-Feature Path

**Status:** Completed.

**Completed work:**
- Added `ZoneSample` types and helper functions for inter-zone deltas, normalized chroma, and zone count.
- Extended pixel sampling to collect per-zone median Lab and coverage data.
- Kept 12-feature extraction as default and added optional 16-feature extraction.
- Classifier chooses 16 features only when a loaded model reports 16 inputs.
- Feature/model mismatch falls back to heuristic classification with a dev warning.

**Changed files:** `src/ml/featureSchema.ts`, `src/lib/analysis/features.ts`, `src/lib/analysis/pixelSampling.ts`, `src/lib/analysis/analyzeImage.ts`, `src/ml/classifyUndertone.ts`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** current 12-feature model contract remains the default.

**Known limitations:** no 16-feature ONNX model exists in the repo, so the v2 path is compatibility scaffolding only.

**Next phase:** Phase 5 - face-zone blur detection.

## Phase 5 - Face-Zone Blur Detection

**Status:** Completed.

**Completed work:**
- Added `src/ml/quality/blurDetection.ts` with 3x3 Laplacian variance scoring for valid face/skin zones.
- Analysis now uses face-zone blur when reliable and falls back to full-image blur when zones are missing or too small.
- Background blur alone is less likely to lower confidence or trigger blur warnings.

**Changed files:** `src/ml/quality/blurDetection.ts`, `src/lib/analysis/analyzeImage.ts`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** full-image blur remains the fallback if no reliable face-zone blur can be computed.

**Known limitations:** face-zone blur depends on successful landmark zones.

**Next phase:** Phase 6 - dynamic unknown threshold and confidence safety.

## Phase 6 - Dynamic Unknown Threshold and Confidence Safety

**Status:** Completed.

**Completed work:**
- Added `resolveUndertoneLabel` with a dynamic unknown threshold.
- Confidence now accounts for quality score, coverage, zone count, inter-zone lightness difference, color cast, and blur.
- High ONNX probability alone no longer guarantees high app-level confidence.

**Changed files:** `src/ml/classifyUndertone.ts`, `src/lib/analysis/confidence.ts`, `src/lib/analysis/analyzeImage.ts`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** low-confidence or mismatched model paths remain safe and cautious.

**Known limitations:** confidence scoring is still heuristic and needs validation against consented labeled data.

**Next phase:** Phase 7 - pre-analysis photo guidance and quick check.

## Phase 7 - Pre-Analysis Photo Guidance and Quick Check

**Status:** Completed.

**Completed work:**
- Added a one-session photo guidance screen before upload/capture.
- Added `quickImageCheck` using a 64x64 canvas for small, dark, and blurry input warnings.
- Added blocking behavior for too-small or too-dark images with an explicit "Continue anyway" option.
- Added centralized warning message helpers and limited visible result warnings to the two most severe items.

**Changed files:** `src/components/PhotoGuidanceScreen.tsx`, `src/ml/quality/quickImageCheck.ts`, `src/ml/quality/warningMessages.ts`, `src/App.tsx`, `src/styles.css`, `src/tests/App.test.tsx`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** if quick check cannot run, the existing upload/analyze flow continues.

**Known limitations:** quick blur is intentionally lightweight and only a pre-check, not the final face-zone blur score.

**Next phase:** Phase 8 - progressive worker offload.

## Phase 8 - Web Worker Offload, Progressive Version

**Status:** Completed as a conservative progressive scaffold.

**Completed work:**
- Added worker protocol types and `AnalysisStage`.
- Added `src/workers/analysisWorker.ts` with a fallback broad-sampling analysis path that avoids React and posts progress/results/errors.
- Added `src/hooks/useAnalysisWorker.ts` exposing `analyze(bitmap, width, height)`, `stage`, and `error`.
- Kept the existing main-thread MediaPipe path as the primary production path.

**Changed files:** `src/workers/analysisProtocol.ts`, `src/workers/analysisWorker.ts`, `src/hooks/useAnalysisWorker.ts`, `vite.config.ts`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** worker errors reject through the hook so callers can fall back to `analyzeImage`; the main app still uses the original analyzer by default to preserve landmark-guided behavior.

**Known limitations:** MediaPipe remains on the main thread; the worker path is intentionally a fallback/scaffold until full worker compatibility is validated.

**Next phase:** Phase 9 - local MediaPipe model hosting.

## Phase 9 - Local MediaPipe Model Hosting

**Status:** Completed.

**Completed work:**
- Added `scripts/download-models.ts` to create local MediaPipe folders, download model assets if missing, and copy WASM assets from `node_modules`.
- Added `npm run models:download`.
- Added `src/utils/modelCache.ts`.
- Updated MediaPipe initialization to prefer local `/models/mediapipe/*` assets and fall back to CDN assets.
- Updated `public/models/README.md` with model contract, schema notes, and local asset instructions.

**Changed files:** `scripts/download-models.ts`, `src/utils/modelCache.ts`, `src/lib/analysis/mediaPipe.ts`, `package.json`, `public/models/README.md`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** missing local MediaPipe assets fall back to existing CDN URLs.

**Known limitations:** local assets were not downloaded automatically during this run; run `npm run models:download` when ready to populate them.

**Next phase:** Phase 10 - build optimization and deployment headers.

## Phase 10 - Vite Build Optimization and Deployment Headers

**Status:** Completed.

**Completed work:**
- Added ES module worker build config.
- Added ES2020 build target.
- Split ONNX Runtime and MediaPipe into separate chunks using function-form `manualChunks` compatible with this Vite/Rolldown version.
- Excluded `onnxruntime-web` from optimize deps.
- Added Netlify-style `public/_headers` and `vercel.json` headers.

**Changed files:** `vite.config.ts`, `public/_headers`, `vercel.json`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed after switching object-form chunks to function-form chunks.

**Fallback behavior:** if deployment COOP/COEP affects third-party resources, adjust headers per host; the app itself remains browser-only.

**Known limitations:** the ONNX wasm asset remains large, but is isolated into its runtime chunk and cacheable.

**Next phase:** Phase 11 - training scaffold.

## Phase 11 - Training Pipeline Scaffold

**Status:** Completed.

**Completed work:**
- Replaced the placeholder training README with dataset, consent, labeling, extraction, training, evaluation, and export guidance.
- Added label template, shared Python feature schema, feature extraction, training, evaluation, and requirements files.
- The training path exports to `public/models/undertone_classifier_v1.onnx` but is not connected to runtime automatically.

**Changed files:** `training/README.md`, `training/labels_template.csv`, `training/feature_schema.py`, `training/extract_features.py`, `training/train.py`, `training/evaluate.py`, `training/requirements.txt`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** production runtime is unchanged until a validated ONNX model is intentionally placed in `public/models`.

**Known limitations:** the Python feature extractor uses a simple visible-skin heuristic and needs MediaPipe landmark synchronization before serious model training.

**Next phase:** Phase 12 - production accuracy and privacy pages.

## Phase 12 - Production Accuracy and Privacy Pages

**Status:** Completed.

**Completed work:**
- Expanded the existing Privacy page.
- Added About Accuracy and Model Card pages inside the app's existing no-router page system.
- Added header/footer navigation to Privacy, Accuracy, and Model pages.
- Model Card reflects current metadata, intended use, not-intended use, feature summary, evaluation placeholder, dataset status, and known failure cases.

**Changed files:** `src/App.tsx`.

**Commands run:** `npm run build`.

**Build/test status:** `npm run build` passed.

**Fallback behavior:** no routing dependency was added; pages use the existing internal page-state pattern.

**Known limitations:** Model Card evaluation status remains a placeholder until real labeled validation exists.

**Next phase:** Phase 13 - final validation, cleanup, and report.

## Phase 13 - Final Validation, Cleanup, and Report

**Status:** Completed.

**Completed phases:** Phases 0 through 13.

**Files created:**
- `aurapalette_codex_master_prompt.md`
- `src/ml/modelMeta.ts`
- `src/ml/featureSchema.ts`
- `src/utils/perfTimer.ts`
- `src/components/TimingPanel.tsx`
- `src/components/PhotoGuidanceScreen.tsx`
- `src/ml/quality/blurDetection.ts`
- `src/ml/quality/quickImageCheck.ts`
- `src/ml/quality/warningMessages.ts`
- `src/workers/analysisProtocol.ts`
- `src/workers/analysisWorker.ts`
- `src/hooks/useAnalysisWorker.ts`
- `src/utils/modelCache.ts`
- `scripts/download-models.ts`
- `public/_headers`
- `vercel.json`
- `training/labels_template.csv`
- `training/feature_schema.py`
- `training/extract_features.py`
- `training/train.py`
- `training/evaluate.py`
- `training/requirements.txt`

**Files modified:**
- `AURAPALETTE_UPGRADE_REPORT.md`
- `src/types.ts`
- `src/lib/analysis/analyzeImage.ts`
- `src/lib/analysis/features.ts`
- `src/lib/analysis/pixelSampling.ts`
- `src/lib/analysis/confidence.ts`
- `src/lib/analysis/mediaPipe.ts`
- `src/ml/modelLoader.ts`
- `src/ml/classifyUndertone.ts`
- `src/App.tsx`
- `src/styles.css`
- `src/tests/App.test.tsx`
- `src/tests/recommendationEngine.test.ts`
- `public/models/README.md`
- `training/README.md`
- `package.json`
- `vite.config.ts`

**What was intentionally not changed:**
- No backend was added.
- No user-photo upload or storage was added.
- No sensitive attribute inference was added.
- No 16-feature model was forced.
- No production model replacement was made without data.
- MediaPipe was not forced fully into a worker.

**Existing behavior preserved:**
- Upload/capture flow remains browser-only.
- Missing ONNX model still uses heuristic fallback.
- Saved palettes still store derived data only.
- Core style recommendation output remains available.

**New fallbacks:**
- ONNX warm-up, model loading, and feature shape mismatches fall back to heuristic classification.
- Local MediaPipe assets fall back to CDN assets.
- Face-zone blur falls back to full-image blur when zones are unavailable.
- Worker hook can reject to caller fallback, while main app keeps the original analysis path.
- Quick check failure does not block analysis.

**Validation commands:**
- `npm run build` passed.
- `npm run test` passed: 3 files, 6 tests.
- `npm run lint` was unavailable because no lint script exists.
- `npm run preview -- --port 4174` served the production build successfully.

**Browser smoke test:**
- Production preview loaded at `http://localhost:4174/`.
- Home page rendered.
- Analyze CTA opened the photo guidance screen.
- "Got it, continue" opened the upload screen.
- Accuracy page rendered.
- Model page rendered.

**Known limitations:**
- True accuracy still requires a consented labeled dataset, held-out evaluation, calibration, and failure-mode testing.
- The worker path is a conservative fallback/scaffold, not the primary MediaPipe path.
- Local MediaPipe assets are not committed/populated unless `npm run models:download` is run.
- ONNX wasm remains large; chunking and cache headers reduce delivery impact but do not eliminate size.
- COOP/COEP headers may need deployment-specific adjustment if third-party resources are introduced.

**Manual test checklist:**
- Upload a good photo and confirm a result appears.
- Upload a too-dark photo and confirm quick-check warning/blocking behavior.
- Upload a blurry photo and confirm blur warning behavior.
- Test a no-face image and confirm fallback/no-face warnings.
- Test low skin coverage and confirm low confidence.
- Temporarily omit `public/models/undertone_classifier_v1.onnx` and confirm heuristic mode works.
- Exercise worker hook before enabling it as a primary path.
- Confirm result metadata appears in dev console/timing panel.
- Confirm production build does not show timing panel.
- Confirm Privacy, Accuracy, and Model pages are visible.
- Confirm no user image upload network call occurs.

**How to train later:**
- Collect consented labeled photos.
- Create private `training/labels.csv`.
- Install `training/requirements.txt`.
- Run feature extraction, training, and evaluation scripts.
- Replace `public/models/undertone_classifier_v1.onnx` only after metrics and failure cases are documented.

**How to deploy:**
- Vercel can use `vercel.json`.
- Netlify-style hosts can use `public/_headers`.
- Run `npm run build` and deploy `dist/`.
- Run `npm run models:download` before build/deploy if local MediaPipe assets should be served from `/models/mediapipe/`.

**Remaining TODOs:**
- Add real validation data and model card metrics.
- Calibrate model probabilities after training.
- Validate full worker compatibility across target browsers before making it primary.
- Add deployment-specific monitoring for model asset load failures.

## Follow-Up Fix - Face Landmark Fallback Message

**Status:** Completed.

**Reason:** A user uploaded a clear face photo but the app showed "No face detected." Investigation found that any FaceLandmarker failure, including model/WASM load failure, was mapped to the same `NO_FACE_DETECTED` warning.

**Completed work:**
- Added `fallbackReason` to MediaPipe zone detection results.
- Distinguished `no-face`, `no-zones`, and `landmark-unavailable` fallback states.
- Changed warning copy so model/runtime failures do not blame the photo as missing a face.
- Lowered FaceLandmarker thresholds from `0.5` to `0.35` to be more tolerant of real tilted/low-light portraits.
- Ran `npm run models:download` to populate local MediaPipe face/segmentation model assets and WASM files.
- Changed face landmark detection to run on the prepared original canvas instead of the segmentation-masked canvas.

**Changed files:** `src/types.ts`, `src/lib/analysis/mediaPipe.ts`, `src/lib/analysis/warnings.ts`, `src/ml/quality/warningMessages.ts`, `src/lib/analysis/analyzeImage.ts`, `src/workers/analysisWorker.ts`, `public/models/mediapipe/*`, `AURAPALETTE_UPGRADE_REPORT.md`.

**Validation:** `npm run test` passed and `npm run build` passed.
