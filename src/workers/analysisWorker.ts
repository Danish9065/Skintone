import { classifyTone } from "../ml/classifyTone";
import { classifyUndertone } from "../ml/classifyUndertone";
import { MODEL_META } from "../ml/modelMeta";
import { extractFeatureVector } from "../lib/analysis/features";
import { computeBlurScore } from "../lib/analysis/blur";
import { computeConfidence } from "../lib/analysis/confidence";
import { scoreImageQuality } from "../lib/analysis/imageQuality";
import { samplePixels } from "../lib/analysis/pixelSampling";
import { rgbToHex } from "../lib/utils/colors";
import { createId } from "../lib/utils/id";
import { computeWarnings, warningInputsFromSamples } from "../lib/analysis/warnings";
import type { AnalysisResult, QualityWarning, SeasonalPalette } from "../types";
import { AnalysisStage, type WorkerInput, type WorkerOutput } from "./analysisProtocol";

const post = (message: WorkerOutput) => self.postMessage(message);

self.onmessage = async (event: MessageEvent<WorkerInput>) => {
  if (event.data.type !== "ANALYZE") return;
  try {
    const result = await analyzeBitmapFallback(event.data.bitmap, event.data.width, event.data.height);
    post({ type: "RESULT", result });
  } catch (error) {
    post({
      type: "ERROR",
      code: "WORKER_ANALYSIS_FAILED",
      message: error instanceof Error ? error.message : "Worker analysis failed."
    });
  }
};

async function analyzeBitmapFallback(bitmap: ImageBitmap, width: number, height: number): Promise<AnalysisResult> {
  post({ type: "PROGRESS", stage: AnalysisStage.IMAGE_PREP, progress: 0.15 });
  const maxLongEdge = 1000;
  const scale = Math.min(1, maxLongEdge / Math.max(width, height));
  const canvas = new OffscreenCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Worker canvas is unavailable.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  bitmap.close();

  const qualitySamples = [];
  for (let i = 0; i < imageData.data.length; i += 64) {
    qualitySamples.push({ r: imageData.data[i] ?? 0, g: imageData.data[i + 1] ?? 0, b: imageData.data[i + 2] ?? 0 });
  }
  const quality = scoreImageQuality(qualitySamples, width, height);
  const blur = computeBlurScore(imageData);

  post({ type: "PROGRESS", stage: AnalysisStage.PIXEL_SAMPLING, progress: 0.45 });
  const skinSamples = samplePixels(
    imageData,
    [{ id: "fallback", x: 0, y: 0, width: imageData.width, height: imageData.height }],
    { width: imageData.width, height: imageData.height, data: null },
    true
  );

  post({ type: "PROGRESS", stage: AnalysisStage.FEATURE_EXTRACTION, progress: 0.65 });
  const featureInput = {
    medianLab: skinSamples.medianLab,
    std: skinSamples.std,
    coverageRatio: skinSamples.coverageRatio,
    highlightRatio: skinSamples.highlightRatio,
    shadowRatio: skinSamples.shadowRatio,
    zones: skinSamples.zones
  };
  const features = extractFeatureVector(featureInput, 12);
  const features16 = extractFeatureVector(featureInput, 16);
  const tone = classifyTone(skinSamples.medianLab);

  post({ type: "PROGRESS", stage: AnalysisStage.INFERENCE, progress: 0.82 });
  const undertone = await classifyUndertone(features, { features16, coverageRatio: skinSamples.coverageRatio, zoneCount: 0 });
  const confidence = computeConfidence({
    detectorConfidence: 0,
    coverageRatio: skinSamples.coverageRatio,
    stdL: skinSamples.std.stdL,
    stdAB: skinSamples.std.stdAB,
    undertoneConfidence: undertone.confidence,
    blurScore: blur.score,
    usedFallback: true,
    qualityScore: quality.overallScore,
    colorCastScore: quality.colorCastScore,
    zoneCount: 0
  });
  const warnings = dedupeWarnings(
    computeWarnings({
      ...warningInputsFromSamples(skinSamples),
      blurVariance: blur.variance,
      usedFallback: true,
      fallbackReason: "landmark-unavailable"
    })
  );
  const dominantHex = skinSamples.sampledRgb ? rgbToHex(skinSamples.sampledRgb) : null;

  post({ type: "PROGRESS", stage: AnalysisStage.DONE, progress: 1 });
  return {
    analysisId: createId("analysis"),
    imageId: createId("image"),
    mode: "local-basic",
    createdAt: new Date().toISOString(),
    medianLab: skinSamples.medianLab,
    usedMLModel: false,
    toneCategory: skinSamples.samples.length ? tone.tone : "unknown",
    undertoneResult: {
      undertone: undertone.label,
      confidence: undertone.confidence,
      probabilities: undertone.probabilities,
      source: "heuristic",
      evidence: {
        sampledColorHex: dominantHex ?? "#8F7D72",
        colorTemperatureHint: undertone.hint,
        notes: [
          "Worker fallback used broad visible-color sampling without face landmarks.",
          "This is style guidance based on this photo and may vary with lighting."
        ]
      }
    },
    dominantSkinColorHex: dominantHex,
    confidence,
    seasonalPalette: seasonalFromUndertone(undertone.label),
    quality: { ...quality, blurScore: blur.score, warnings },
    detection: {
      skinDetected: skinSamples.samples.length > 0,
      sampleCoverage: skinSamples.coverageRatio,
      manuallySelectedRegionUsed: false
    },
    disclaimers: [
      "This is a style recommendation, not medical or identity analysis.",
      "Results may vary with lighting, camera quality, filters, shadows, makeup, and image conditions."
    ],
    warnings,
    meta: {
      pipelineVersion: MODEL_META.pipeline.version,
      modelVersion: "heuristic-worker-fallback",
      modelSource: "fallback",
      featureSchemaVersion: "feature_schema_v1_12",
      featureCount: 12,
      analysisTimestamp: Date.now()
    }
  };
}

function seasonalFromUndertone(undertone: AnalysisResult["undertoneResult"]["undertone"]): SeasonalPalette {
  if (undertone === "warm" || undertone === "olive") return "autumn";
  if (undertone === "cool") return "summer";
  if (undertone === "neutral") return "neutral-mixed";
  return "unknown";
}

function dedupeWarnings(warnings: QualityWarning[]): QualityWarning[] {
  const seen = new Set<string>();
  return warnings.filter((warning) => {
    if (seen.has(warning.code)) return false;
    seen.add(warning.code);
    return true;
  });
}
