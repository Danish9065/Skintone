import type { ConfidenceLabel } from "../../types";

export interface ConfidenceParams {
  detectorConfidence: number;
  coverageRatio: number;
  stdL: number;
  stdAB: number;
  undertoneConfidence: number;
  blurScore: number;
  usedFallback: boolean;
  qualityScore?: number;
  colorCastScore?: number;
  zoneDeltaL?: number;
  zoneCount?: number;
}

export function computeConfidence(params: ConfidenceParams): { score: number; label: ConfidenceLabel; explanation: string } {
  let score = 1.0;
  if (params.usedFallback) score -= 0.25;
  if (params.coverageRatio < 0.08) score -= 0.3;
  else if (params.coverageRatio < 0.15) score -= 0.18;
  if (params.stdL > 20) score -= 0.1;
  if ((params.zoneDeltaL ?? 0) > 18) score -= 0.12;
  if ((params.colorCastScore ?? 1) < 0.62) score -= 0.15;
  if ((params.qualityScore ?? 1) < 0.42) score -= 0.28;
  if (params.undertoneConfidence < 0.5) score -= 0.1;
  if (params.blurScore < 0.3) score -= 0.16;
  if ((params.zoneCount ?? 0) < 2) score -= 0.06;
  score = Math.max(0, Math.min(1, score));
  if ((params.qualityScore ?? 1) < 0.35 || params.coverageRatio < 0.05) score = Math.min(score, 0.42);
  const label = score >= 0.7 ? "high" : score >= 0.45 ? "medium" : "low";
  return {
    score,
    label,
    explanation:
      label === "high"
        ? "The photo has usable visible color and steady lighting for style suggestions."
        : label === "medium"
          ? "The photo is usable, with some lighting or sample uncertainty."
          : "Low confidence — try better lighting and a clear, unfiltered photo."
  };
}
