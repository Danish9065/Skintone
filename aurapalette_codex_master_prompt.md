# AuraPalette Production Upgrade — Single Master Prompt for Codex

You are a senior full-stack ML engineer working inside my existing AuraPalette repo.

AuraPalette is a Vite + React + TypeScript browser-only web app for style-safe visible skin tone and undertone estimation. The app already has some working pipeline pieces such as MediaPipe FaceLandmarker / segmentation, ONNX Runtime Web, Lab color conversion, feature extraction, confidence scoring, quality warnings, and cautious product copy.

Your task is to upgrade the app into a more production-ready, accurate, performant, privacy-first web application.

This is a single master prompt. Execute it phase by phase in the order given below. Do not ask me to paste more prompts. Do not skip phases. If a phase is blocked by the current repo structure, implement the safest partial version, document the reason, and continue with the next safe phase.

---

## Core Rules

1. Do not remove or break existing functionality.
2. Every change must be additive or a safe replacement.
3. Keep the app browser-only.
4. Do not upload images anywhere.
5. Do not add a backend.
6. Do not save user images by default.
7. Do not infer or display race, ethnicity, gender, age, health condition, identity, or medical skin information.
8. Keep cautious copy:
   - "Based on this photo..."
   - "Estimated visible tone..."
   - "Possible undertone..."
   - "Style suggestions only..."
   - "May vary with lighting..."
9. Do not claim exact skin tone, exact foundation match, dermatology analysis, or identity attributes.
10. Prefer TypeScript-safe, modular, readable code.
11. Run build checks after major phases.
12. If something cannot be completed safely, preserve the old behavior and add a documented fallback.

---

## Important Technical Safety Rules

1. Do not force the app from 12 ONNX features to 16 features unless the actual ONNX model supports 16 inputs.
2. Detect or preserve the current ONNX input shape.
3. Keep backward compatibility with the existing 12-feature model.
4. Add 16-feature schema as a v2 path, but only use it if supported.
5. Fix broken snippets from older plans:
   - Correct ONNX tensor syntax:
     `new ort.Tensor("float32", dummyInput, [1, featureCount])`
   - Correct model metadata:
     `inputShape: [1, 12]` or `[1, 16]`
   - Use `mediapipeVersion`, not `mediapikeVersion`.
6. Do not require "zero chunk size warnings" as a hard success condition. Try to reduce warnings, but if a warning is unavoidable due to ONNX/MediaPipe size, document it.
7. Moving all ML to a Web Worker may not work on every browser/device. Use progressive enhancement:
   - Move pixel-heavy work first.
   - Move ONNX to worker if compatible.
   - Move MediaPipe to worker only if it works reliably.
   - Always keep fallback to existing main-thread path.

---

# PHASE 0 — Repo Audit and Execution Plan

Before coding, inspect the current repository.

Produce a short internal plan in a file named:

`AURAPALETTE_UPGRADE_REPORT.md`

In the report, document:

1. Current folder structure.
2. Existing analysis pipeline entry point.
3. Existing MediaPipe usage.
4. Existing ONNX model loader path.
5. Existing feature vector length.
6. Existing result type/interface.
7. Existing image quality checks.
8. Existing build scripts.
9. Existing deployment config if any.
10. Any risky assumptions.

Then proceed to Phase 1 without waiting for my approval.

---

# PHASE 1 — Baseline Versioning and Model Metadata

Goal: make the current pipeline measurable and versioned before changing model behavior.

Create or update:

`src/ml/modelMeta.ts`

Add model and pipeline metadata:

```ts
export const MODEL_META = {
  undertone: {
    name: "undertone_classifier",
    version: "baseline_v0.1",
    inputShape: [1, 12],
    outputLabels: ["warm", "cool", "neutral", "olive", "unknown"],
    trainingNote: "Existing baseline model or heuristic path. Replace only after validation.",
    calibrated: false,
  },
  pipeline: {
    version: "baseline_v0.1",
    featureSchemaVersion: "feature_schema_v1_12",
    featureCount: 12,
    mediapipeVersion: "@mediapipe/tasks-vision",
  },
  safety: {
    intendedUse: "Style palette suggestions based on an uploaded or captured photo.",
    notIntendedUse: [
      "Exact skin tone detection",
      "Foundation shade matching",
      "Race or ethnicity inference",
      "Gender or age detection",
      "Medical or dermatology analysis",
      "Identity recognition"
    ],
  },
} as const;
```

Create or update:

`src/ml/featureSchema.ts`

Include:

```ts
export const FEATURE_SCHEMA_V1_12 = [
  "mean_L",
  "mean_a",
  "mean_b",
  "std_L",
  "std_a",
  "std_b",
  "coverage_ratio",
  "brightness_score",
  "color_cast_score",
  "warm_cool_ratio",
  "highlight_ratio",
  "shadow_ratio",
] as const;

export const FEATURE_SCHEMA_V2_16 = [
  ...FEATURE_SCHEMA_V1_12,
  "inter_zone_delta_L",
  "inter_zone_delta_b",
  "chroma_normalized",
  "zone_count",
] as const;
```

Attach metadata to every `AnalysisResult`:

```ts
meta: {
  pipelineVersion: string;
  modelVersion: string;
  modelSource: "onnx" | "heuristic" | "fallback";
  featureSchemaVersion: string;
  featureCount: number;
  analysisTimestamp: number;
  timings?: Record<string, number>;
}
```

Requirements:

1. Do not change prediction behavior yet.
2. Do not force 16 features yet.
3. Preserve existing UI.
4. Add dev-only console output showing model version, feature count, and model source.
5. Run `npm run build`.
6. Fix TypeScript/build errors.

Append Phase 1 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 2 — Performance Timer and Dev Timing Report

Goal: add timing without changing behavior.

Create:

`src/utils/perfTimer.ts`

Implementation:

```ts
export class PerfTimer {
  private marks: Record<string, number> = {};
  private measures: Record<string, number> = {};

  mark(name: string) {
    if (!import.meta.env.DEV) return;
    this.marks[name] = performance.now();
    try {
      performance.mark(`aura:${name}`);
    } catch {
      // ignore unsupported performance mark errors
    }
  }

  measure(label: string, from: string, to: string): number {
    if (!import.meta.env.DEV) return 0;

    const start = this.marks[from];
    const end = this.marks[to];

    if (typeof start !== "number" || typeof end !== "number") {
      return 0;
    }

    const duration = end - start;
    this.measures[label] = duration;

    try {
      performance.measure(`aura:${label}`, `aura:${from}`, `aura:${to}`);
    } catch {
      // ignore unsupported performance measure errors
    }

    return duration;
  }

  getReport(): Record<string, number> {
    return { ...this.measures };
  }
}
```

Add timing marks around existing pipeline stages where available:

- image decode
- segmentation load
- segmentation inference
- face landmark load
- face landmark inference
- pixel sampling
- Lab conversion
- feature extraction
- ONNX load
- ONNX inference
- total analysis

Create dev-only component if appropriate:

`src/components/TimingPanel.tsx`

Rules:

1. Render only in development using `import.meta.env.DEV`.
2. Do not show in production.
3. Do not break production build.
4. Add timings to `AnalysisResult.meta.timings` only in dev mode.

Run `npm run build`.

Append Phase 2 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 3 — ONNX Warm-Up and Safe Model Loader Optimization

Goal: reduce first inference latency and keep model behavior stable.

Find the existing ONNX model loader.

Update it safely:

1. Cache the `InferenceSession` in memory if not already cached.
2. Dynamically import `onnxruntime-web` only inside the model loader or worker boundary.
3. Add warm-up inference after session load.
4. Use current feature count from model metadata or detected shape.
5. Do not assume feature count is 16.
6. If warm-up fails, log a dev warning and continue.

Correct warm-up pattern:

```ts
async function warmUpModel(
  session: ort.InferenceSession,
  inputName: string,
  featureCount: number
): Promise<void> {
  try {
    const dummyInput = new Float32Array(featureCount).fill(0.5);
    const tensor = new ort.Tensor("float32", dummyInput, [1, featureCount]);
    await session.run({ [inputName]: tensor });
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[AuraPalette] ONNX warm-up failed, continuing without warm-up:", error);
    }
  }
}
```

If the model input name is not `"input"`, detect it:

```ts
const inputName = session.inputNames?.[0] ?? "input";
```

If the model shape can be read safely, use it. Otherwise fall back to 12.

Run `npm run build`.

Append Phase 3 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 4 — Feature Schema Compatibility and Optional 16-Feature Path

Goal: prepare accuracy improvements without breaking the current ONNX model.

Add per-zone sampling types:

```ts
export type ZoneName = "left_cheek" | "right_cheek" | "forehead";

export type ZoneSample = {
  zone: ZoneName;
  medianLab: [number, number, number];
  pixelCount: number;
  coverageRatio: number;
};
```

Add helpers:

```ts
function computeInterZoneDeltaL(zones: ZoneSample[]): number;
function computeInterZoneDeltaB(zones: ZoneSample[]): number;
function computeChromaNormalized(meanLab: [number, number, number]): number;
function computeZoneCount(zones: ZoneSample[]): number;
```

Feature behavior:

1. If active model expects 12 features, return 12 features exactly as before.
2. If active model expects 16 features, append:
   - inter_zone_delta_L
   - inter_zone_delta_b
   - chroma_normalized
   - zone_count
3. Validate feature length before ONNX inference.
4. If feature length mismatches model expectation, fall back to heuristic classification and add warning.

Do not change existing ONNX model file unless a 16-feature model already exists.

Update `public/models/README.md` with:

1. Current model path.
2. Current input shape.
3. Feature schema v1/v2.
4. How to upgrade to 16 features.

Run `npm run build`.

Append Phase 4 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 5 — Face-Zone Blur Detection

Goal: avoid wrongly penalizing portrait photos with blurred backgrounds.

Create or update:

`src/ml/quality/blurDetection.ts`

Implement:

```ts
export function computeFaceZoneBlurScore(
  imageData: ImageData,
  zones: Array<{ x: number; y: number; width: number; height: number }>
): number {
  // For each zone:
  // 1. Skip if width < 20 or height < 20.
  // 2. Convert zone pixels to grayscale.
  // 3. Apply 3x3 Laplacian kernel:
  //    [0, 1, 0,
  //     1, -4, 1,
  //     0, 1, 0]
  // 4. Compute variance of filtered values.
  // 5. Average variances across valid zones.
  // 6. Normalize to 0..1.
}
```

Rules:

1. Use face/skin sampling zones if available.
2. Fall back to old full-image blur only if no zones exist.
3. Do not penalize confidence if all zones are too small for reliable blur scoring.
4. Only flag `BLUR_SUSPECTED` when the face/skin zone itself is blurry.

Run `npm run build`.

Append Phase 5 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 6 — Dynamic Unknown Threshold and Confidence Safety

Goal: reduce confident wrong predictions.

Create or update classifier logic:

```ts
export function resolveUndertoneLabel(
  probabilities: Float32Array | number[],
  labels: string[],
  coverageRatio: number,
  zoneCount: number
): { label: string; confidence: number } {
  const probs = Array.from(probabilities);
  const maxProb = Math.max(...probs);
  const maxIdx = probs.indexOf(maxProb);

  const threshold = zoneCount >= 2 && coverageRatio > 0.15 ? 0.40 : 0.55;

  if (maxProb < threshold) {
    return { label: "unknown", confidence: maxProb };
  }

  return { label: labels[maxIdx] ?? "unknown", confidence: maxProb };
}
```

Confidence model rules:

1. Poor image quality must force low confidence.
2. Low skin coverage must reduce confidence.
3. Uneven left/right cheek values must reduce confidence.
4. Strong warm/cool color cast must reduce confidence.
5. High ONNX probability alone is not enough for high confidence.
6. Manual correction may improve sampling trust but should not overinflate confidence.

Run `npm run build`.

Append Phase 6 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 7 — Pre-Analysis Photo Guidance and Quick Check

Goal: improve accuracy by improving input quality before full analysis.

Create:

`src/components/PhotoGuidanceScreen.tsx`

Requirements:

1. Show before upload/capture.
2. Checklist:
   - Natural light or bright indoor light
   - Face fully visible and centered
   - No heavy filters or beauty mode
   - No sunglasses
   - Clean camera lens
3. Style as bottom sheet on mobile and inline card on desktop if the app has existing responsive patterns.
4. "Got it, continue" dismisses in React state only.
5. Do not use localStorage.

Create or update:

`src/ml/quality/quickImageCheck.ts`

Implement fast pre-check:

```ts
export type QuickCheckResult = {
  tooSmall: boolean;
  tooDark: boolean;
  tooBlurry: boolean;
  warnings: string[];
};

export async function quickImageCheck(bitmap: ImageBitmap): Promise<QuickCheckResult> {
  // Draw to 64x64 canvas.
  // Check dimensions < 200x200.
  // Check average brightness.
  // Use a lightweight blur estimate if feasible.
}
```

Before full analysis:

1. Run quick check.
2. If image is too small or too dark, show blocking warning with retake option.
3. Allow user to continue manually only if current UX supports this safely.

Create or update warning messages:

`src/ml/quality/warningMessages.ts`

Include:

- LOW_LIGHT
- OVEREXPOSED
- HEAVY_SHADOW
- COLOR_CAST
- BLUR_SUSPECTED
- NO_FACE_DETECTED
- LOW_COVERAGE
- FILTER_SUSPECTED

Show at most 2 most severe warnings.

Run `npm run build`.

Append Phase 7 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 8 — Web Worker Offload, Progressive Version

Goal: reduce mobile UI jank without risky full rewrite.

Create:

`src/workers/analysisWorker.ts`

Create:

`src/hooks/useAnalysisWorker.ts`

Worker protocol:

```ts
export enum AnalysisStage {
  IMAGE_PREP = "image_prep",
  PIXEL_SAMPLING = "pixel_sampling",
  FEATURE_EXTRACTION = "feature_extraction",
  INFERENCE = "inference",
  DONE = "done",
}

export type WorkerInput = {
  type: "ANALYZE";
  bitmap: ImageBitmap;
  width: number;
  height: number;
  config?: {
    featureSchemaVersion?: string;
  };
};

export type WorkerOutput =
  | { type: "PROGRESS"; stage: AnalysisStage; progress: number }
  | { type: "RESULT"; result: AnalysisResult }
  | { type: "ERROR"; code: string; message: string };
```

Hook requirements:

```ts
const worker = new Worker(
  new URL("../workers/analysisWorker.ts", import.meta.url),
  { type: "module" }
);
```

Expose:

```ts
analyze(bitmap, width, height): Promise<AnalysisResult>
stage: AnalysisStage | null
error: string | null
```

Implementation strategy:

1. Move safe pixel-heavy work first:
   - image resizing
   - canvas pixel reading
   - Lab conversion
   - pixel sampling
   - feature extraction
   - blur scoring
2. Try ONNX inference inside worker only if current app architecture allows it safely.
3. Keep MediaPipe on main thread initially if worker support is risky.
4. Keep old main-thread path as fallback.
5. If worker errors, fall back to old path and add `modelSource: "fallback"` or warning.
6. Transfer ImageBitmap where possible:
   `worker.postMessage({ type: "ANALYZE", bitmap, width, height }, [bitmap]);`

Vite config:

```ts
worker: {
  format: "es",
}
```

Do not put React code in the worker.

Run `npm run build`.

Append Phase 8 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 9 — Local MediaPipe Model Hosting

Goal: remove CDN dependency where possible.

Create:

`scripts/download-models.ts`

It should:

1. Ensure folders:
   - `public/models/mediapipe`
   - `public/models/mediapipe/wasm`
2. Download if missing:
   - `face_landmarker.task`
   - `selfie_segmenter.tflite`
3. Copy or symlink WASM assets from:
   - `node_modules/@mediapipe/tasks-vision/wasm`
4. Prefer copying over symlink if symlink is unreliable on Windows/CI.
5. Be idempotent.
6. Do not crash install if network is unavailable; warn and continue if files already exist.
7. If files are missing and download fails, give clear error.

Add package script if `tsx` is available or add it as dev dependency if acceptable:

```json
"postinstall": "tsx scripts/download-models.ts"
```

Update MediaPipe initialization to prefer local paths:

```ts
const vision = await FilesetResolver.forVisionTasks(
  new URL("/models/mediapipe/wasm", window.location.origin).toString()
);
```

Use local model path:

```ts
modelAssetPath: new URL("/models/mediapipe/face_landmarker.task", window.location.origin).toString()
```

Add Cache API helper:

`src/utils/modelCache.ts`

Cache:

- `/models/mediapipe/face_landmarker.task`
- `/models/mediapipe/selfie_segmenter.tflite`

Rules:

1. Cache API only.
2. No localStorage/sessionStorage for model bytes.
3. If local model fails, fall back to existing CDN behavior if it exists.

Run `npm run build`.

Append Phase 9 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 10 — Vite Build Optimization and Deployment Headers

Goal: improve production delivery.

Update `vite.config.ts` safely.

Add or merge:

```ts
worker: {
  format: "es",
},
build: {
  target: "es2020",
  rollupOptions: {
    output: {
      manualChunks: {
        "onnx-runtime": ["onnxruntime-web"],
        "mediapipe": ["@mediapipe/tasks-vision"],
      },
    },
  },
},
optimizeDeps: {
  exclude: ["onnxruntime-web"],
}
```

Important:

1. Merge with existing config.
2. Do not remove existing plugins or aliases.
3. If manual chunks break build, remove or simplify and document why.

Create or update:

`public/_headers`

Include:

```txt
/models/*
  Cache-Control: public, max-age=31536000, immutable

/*.wasm
  Cache-Control: public, max-age=31536000, immutable
  Cross-Origin-Embedder-Policy: require-corp
  Cross-Origin-Opener-Policy: same-origin
```

Create or update:

`vercel.json`

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" },
        { "key": "Cross-Origin-Embedder-Policy", "value": "require-corp" }
      ]
    },
    {
      "source": "/models/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

Note:

COOP/COEP may affect third-party resources. If something breaks, document it and suggest deployment-specific fix.

Run `npm run build`.

Append Phase 10 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 11 — Training Pipeline Scaffold

Goal: create the path toward a real trained ONNX model. Do not pretend this makes the model accurate without data.

Create folder:

`training/`

Create:

`training/README.md`

Include:

1. Dataset requirements.
2. Consent requirement.
3. Labeling rules.
4. How to prepare `labels.csv`.
5. How to run feature extraction.
6. How to train.
7. How to evaluate.
8. How to export ONNX.
9. Warning that real accuracy requires labeled data and held-out validation.

Create:

`training/labels_template.csv`

```csv
image_path,tone_label,undertone_label,lighting_label,quality_label,notes
photos/sample1.jpg,medium,warm,natural,good,""
photos/sample2.jpg,deep,unknown,warm_indoor,usable,"heavy shadow on left side"
```

Create:

`training/feature_schema.py`

With the same 12 and 16 feature names as browser `featureSchema.ts`.

Create:

`training/extract_features.py`

Requirements:

1. Load images from `labels.csv`.
2. Use PIL/OpenCV/skimage where practical.
3. Convert RGB to Lab with `skimage.color.rgb2lab`.
4. Mirror browser feature formulas as closely as possible.
5. Produce `features.csv`.
6. Include clear TODO where exact MediaPipe landmark mapping must be synced with browser zones.
7. Do not require the script to be perfect if no dataset exists, but it must be runnable after installing dependencies.

Create:

`training/train.py`

Requirements:

1. Load `features.csv`.
2. Train baseline model.
3. Prefer sklearn model that exports cleanly to ONNX.
4. If XGBoost + calibration ONNX export is risky, use `LogisticRegression`, `RandomForestClassifier`, or `MLPClassifier` with `StandardScaler`.
5. Use macro F1 and accuracy.
6. Export to:
   `public/models/undertone_classifier_v1.onnx`
7. Save label mapping JSON.

Create:

`training/evaluate.py`

Requirements:

1. Load held-out test features.
2. Compute:
   - macro F1
   - accuracy
   - per-class recall
   - confusion matrix
   - false confident rate
   - per-lighting breakdown if lighting labels exist
3. Save metrics JSON.

Create:

`training/requirements.txt`

Include likely packages:

```txt
numpy
pandas
scikit-learn
skl2onnx
onnxruntime
Pillow
scikit-image
matplotlib
```

Do not connect this training scaffold to production runtime automatically.

Run `npm run build`.

Append Phase 11 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 12 — Production Accuracy and Privacy Pages

Goal: make the app trustworthy to users.

Add or update pages/components depending on existing routing:

1. About Accuracy
2. Privacy
3. Model Card / Model Info

If the app has routing, add routes:

- `/about-accuracy`
- `/privacy`
- `/model-card`

If no routing exists, add sections or modal pages accessible from the main UI.

Content requirements:

About Accuracy:

- Explain photo-based estimation limitations.
- Lighting, camera, filters, shadows, makeup can affect results.
- Results are style suggestions only.
- Encourage natural light and no filters.

Privacy:

- Images are processed locally by default.
- Images are not uploaded.
- Images are not stored by default.
- No identity/sensitive attributes are inferred.
- If future data donation is added, it must require explicit consent.

Model Card:

- Model name/version.
- Pipeline version.
- Intended use.
- Not intended use.
- Input features summary.
- Current limitations.
- Evaluation status placeholder.
- Dataset status.
- Known failure cases.

Run `npm run build`.

Append Phase 12 summary to `AURAPALETTE_UPGRADE_REPORT.md`.

---

# PHASE 13 — Final Validation, Cleanup, and Report

Run:

```bash
npm run build
```

If available, also run:

```bash
npm run lint
npm run test
```

Fix all TypeScript and build errors.

If lint/test scripts do not exist, do not add heavy tooling unless simple and safe. Just document that they were unavailable.

Final report in `AURAPALETTE_UPGRADE_REPORT.md` must include:

1. Summary of all phases completed.
2. Files created.
3. Files modified.
4. What was intentionally not changed.
5. Existing behavior preserved.
6. New fallbacks.
7. Known limitations.
8. How to manually test:
   - upload good photo
   - upload too dark photo
   - upload blurry photo
   - test no-face image
   - test low coverage image
   - test ONNX missing fallback
   - test worker fallback
9. How to train a real model later.
10. How to deploy on Vercel/Netlify.
11. Remaining TODOs.

---

# Manual Testing Checklist

After implementation, verify:

1. App loads normally.
2. Existing upload/capture still works.
3. Good image gives result.
4. Too-dark image shows warning.
5. Small image shows warning.
6. Blurry face-zone image shows warning.
7. Background blur alone does not trigger strong blur warning.
8. ONNX loads if model exists.
9. ONNX warm-up does not crash.
10. If ONNX file is missing, heuristic fallback works.
11. If worker fails, main-thread fallback works.
12. Result includes metadata.
13. Dev mode shows timing panel or timing data.
14. Production build does not show timing panel.
15. Privacy/About Accuracy/Model Card content is visible.
16. No image upload/network call is made for user photos.
17. `npm run build` passes.

---

# Final Output Required From Codex

At the end, provide a concise final summary with:

1. Completed phases.
2. Files changed.
3. Build/test status.
4. Any fallback behavior added.
5. Known limitations.
6. Recommended next step for collecting validation data.

Remember: this upgrade makes AuraPalette more production-ready, but true accuracy still requires a real consented labeled dataset, held-out evaluation, probability calibration, and failure-mode testing.
