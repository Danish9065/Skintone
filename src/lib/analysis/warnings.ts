import type { QualityWarning } from "../../types";
import type { PixelSampleResult } from "./pixelSampling";

export function computeWarnings(params: {
  meanL: number;
  chroma: number;
  highlightRatio: number;
  shadowRatio: number;
  coverageRatio: number;
  stdA: number;
  stdB: number;
  blurVariance: number;
  usedFallback: boolean;
  fallbackReason?: "no-face" | "landmark-unavailable" | "no-zones";
  hasSkinSamples: boolean;
}): QualityWarning[] {
  const warnings: QualityWarning[] = [];
  const add = (code: QualityWarning["code"], message: string, severity: QualityWarning["severity"] = "warning") => warnings.push({ code, message, severity });

  if (params.meanL < 35) add("LOW_LIGHT", "Low light detected — try natural light.");
  if (params.highlightRatio > 0.4) add("OVEREXPOSED", "Bright highlights detected — try softer, even lighting.");
  if (params.shadowRatio > 0.3) add("HEAVY_SHADOW", "Heavy shadow detected — face a neutral light source.");
  if (params.chroma > 25) add("COLOR_CAST", "Color cast detected — try neutral daylight or turn off colored lighting.");
  if (params.blurVariance < 270) add("BLUR_SUSPECTED", "Blur suspected — retake with a steadier camera.");
  if (params.fallbackReason === "landmark-unavailable") {
    add("FACE_LANDMARK_UNAVAILABLE", "Face landmarking was unavailable, so a broader visible-color fallback was used.", "info");
  } else if (params.fallbackReason === "no-zones") {
    add("NO_FACE_DETECTED", "Face detected, but cheek/forehead sampling zones were unreliable. Broader fallback sampling was used.", "info");
  } else if (params.usedFallback) {
    add("NO_FACE_DETECTED", "No face landmarks were detected. Broader visible-color fallback sampling was used.", "info");
  }
  if (params.coverageRatio < 0.08) add("LOW_COVERAGE", "Low usable skin sample coverage — retake closer in natural light.");
  if (params.stdA + params.stdB < 3 && params.hasSkinSamples) add("FILTER_SUSPECTED", "Filter or beauty mode suspected — try an unfiltered photo.", "info");
  if (!params.hasSkinSamples) add("NO_SKIN_DETECTED", "We could not find enough visible skin-like color area. Try a clear photo in natural light.", "error");
  return warnings;
}

export function warningInputsFromSamples(samples: PixelSampleResult) {
  const [meanL, meanA, meanB] = samples.medianLab;
  return {
    meanL,
    chroma: Math.sqrt(meanA ** 2 + meanB ** 2),
    highlightRatio: samples.highlightRatio,
    shadowRatio: samples.shadowRatio,
    coverageRatio: samples.coverageRatio,
    stdA: samples.std.stdA,
    stdB: samples.std.stdB,
    hasSkinSamples: samples.samples.length > 0
  };
}
