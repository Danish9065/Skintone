import type { AnalysisResult, QualityWarning, SeasonalPalette } from "../../types";
import { classifyTone } from "../../ml/classifyTone";
import { classifyUndertone } from "../../ml/classifyUndertone";
import { MODEL_META } from "../../ml/modelMeta";
import { computeInterZoneDeltaL, extractFeatureVector } from "./features";
import { computeFaceZoneBlurScore } from "../../ml/quality/blurDetection";
import { PerfTimer } from "../../utils/perfTimer";
import { rgbToHex } from "../utils/colors";
import { createId } from "../utils/id";
import { computeBlurScore } from "./blur";
import { prepareImageCanvas } from "./canvas";
import { computeConfidence } from "./confidence";
import { detectSamplingZones, runSelfieSegmentation } from "./mediaPipe";
import { samplePixels } from "./pixelSampling";
import { scoreImageQuality } from "./imageQuality";
import { applySegmentationMask } from "./segmentationMask";
import { computeWarnings, warningInputsFromSamples } from "./warnings";
import { decodeImageFile } from "./decodeImage";

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const timer = new PerfTimer();
  timer.mark("image_decode_start");
  const image = await decodeImageFile(file);
  timer.mark("image_decode_end");
  timer.measure("image_decode", "image_decode_start", "image_decode_end");
  return analyzeImageElement(image, timer);
}

export async function analyzeImageElement(image: HTMLImageElement, timer = new PerfTimer()): Promise<AnalysisResult> {
  timer.mark("analysis_start");
  timer.mark("image_prep_start");
  const prepared = prepareImageCanvas(image);
  timer.mark("image_prep_end");
  timer.measure("image_prep", "image_prep_start", "image_prep_end");

  timer.mark("quality_start");
  const qualitySamples = [];
  for (let i = 0; i < prepared.imageData.data.length; i += 64) {
    qualitySamples.push({ r: prepared.imageData.data[i] ?? 0, g: prepared.imageData.data[i + 1] ?? 0, b: prepared.imageData.data[i + 2] ?? 0 });
  }

  const quality = scoreImageQuality(qualitySamples, image.naturalWidth, image.naturalHeight);
  timer.mark("quality_end");
  timer.measure("image_quality", "quality_start", "quality_end");

  timer.mark("full_blur_start");
  const fullImageBlur = computeBlurScore(prepared.imageData);
  timer.mark("full_blur_end");
  timer.measure("full_image_blur", "full_blur_start", "full_blur_end");

  timer.mark("segmentation_load_start");
  const mask = await runSelfieSegmentation(prepared.canvas);
  timer.mark("segmentation_load_end");
  timer.measure("segmentation_load_and_inference", "segmentation_load_start", "segmentation_load_end");

  timer.mark("mask_apply_start");
  const masked = applySegmentationMask(prepared, mask);
  timer.mark("mask_apply_end");
  timer.measure("segmentation_mask_apply", "mask_apply_start", "mask_apply_end");

  timer.mark("face_landmark_load_start");
  const zoneDetection = await detectSamplingZones(prepared.canvas, mask);
  timer.mark("face_landmark_load_end");
  timer.measure("face_landmark_load_and_inference", "face_landmark_load_start", "face_landmark_load_end");

  timer.mark("face_zone_blur_start");
  const faceZoneBlurScore = computeFaceZoneBlurScore(masked.imageData, zoneDetection.usedFallback ? [] : zoneDetection.zones);
  const blur = Number.isFinite(faceZoneBlurScore) ? { variance: faceZoneBlurScore * 900, score: faceZoneBlurScore } : fullImageBlur;
  timer.mark("face_zone_blur_end");
  timer.measure("face_zone_blur", "face_zone_blur_start", "face_zone_blur_end");

  timer.mark("pixel_sampling_start");
  const skinSamples = samplePixels(masked.imageData, zoneDetection.zones, mask, zoneDetection.usedFallback);
  timer.mark("pixel_sampling_end");
  timer.measure("pixel_sampling", "pixel_sampling_start", "pixel_sampling_end");

  timer.mark("feature_extraction_start");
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
  timer.mark("feature_extraction_end");
  timer.measure("feature_extraction", "feature_extraction_start", "feature_extraction_end");

  const tone = classifyTone(skinSamples.medianLab);
  timer.mark("onnx_load_start");
  timer.mark("onnx_inference_start");
  const undertone = await classifyUndertone(features, {
    features16,
    coverageRatio: skinSamples.coverageRatio,
    zoneCount: skinSamples.zones.filter((zone) => zone.pixelCount > 0).length
  });
  timer.mark("onnx_inference_end");
  timer.mark("onnx_load_end");
  timer.measure("onnx_load", "onnx_load_start", "onnx_load_end");
  timer.measure("onnx_inference", "onnx_inference_start", "onnx_inference_end");

  const confidence = computeConfidence({
    detectorConfidence: zoneDetection.detectorConfidence,
    coverageRatio: skinSamples.coverageRatio,
    stdL: skinSamples.std.stdL,
    stdAB: skinSamples.std.stdAB,
    undertoneConfidence: undertone.confidence,
    blurScore: blur.score,
    usedFallback: zoneDetection.usedFallback,
    qualityScore: quality.overallScore,
    colorCastScore: quality.colorCastScore,
    zoneDeltaL: computeInterZoneDeltaL(skinSamples.zones),
    zoneCount: skinSamples.zones.filter((zone) => zone.pixelCount > 0).length
  });
  const warnings = dedupeWarnings(
    computeWarnings({
      ...warningInputsFromSamples(skinSamples),
      blurVariance: blur.variance,
      usedFallback: zoneDetection.usedFallback,
      fallbackReason: zoneDetection.fallbackReason
    })
  );
  const dominantHex = skinSamples.sampledRgb ? rgbToHex(skinSamples.sampledRgb) : null;
  timer.mark("analysis_end");
  timer.measure("total_analysis", "analysis_start", "analysis_end");

  if (import.meta.env.DEV) {
    console.info("[AuraPalette] analysis metadata", {
      modelVersion: undertone.modelVersion,
      featureCount: undertone.featureCount,
      modelSource: undertone.source
    });
  }

  return {
    analysisId: createId("analysis"),
    imageId: createId("image"),
    mode: "local-basic",
    createdAt: new Date().toISOString(),
    medianLab: skinSamples.medianLab,
    usedMLModel: undertone.source === "onnx",
    toneCategory: skinSamples.samples.length ? tone.tone : "unknown",
    undertoneResult: {
      undertone: undertone.label,
      confidence: undertone.confidence,
      probabilities: undertone.probabilities,
      source: undertone.source,
      evidence: {
        sampledColorHex: dominantHex ?? "#8F7D72",
        colorTemperatureHint: undertone.hint,
        notes: [
          zoneDetection.usedFallback
            ? zoneDetection.fallbackReason === "landmark-unavailable"
              ? "Face landmarking was unavailable in this browser/session, so visible color samples were estimated with the fallback scanner."
              : "Face landmark zones were not reliable, so visible color samples were estimated with the fallback scanner."
            : "Face landmarks guided cheek and forehead sampling before reducing highlights and shadows.",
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
      modelVersion: undertone.modelVersion,
      modelSource: undertone.source,
      featureSchemaVersion: undertone.featureSchemaVersion,
      featureCount: undertone.featureCount,
      analysisTimestamp: Date.now(),
      timings: import.meta.env.DEV ? timer.getReport() : undefined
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
