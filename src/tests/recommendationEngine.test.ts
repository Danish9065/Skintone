import { describe, expect, it } from "vitest";
import type { AnalysisResult } from "../types";
import { buildRecommendation } from "../lib/recommendations/recommendationEngine";

const baseAnalysis: AnalysisResult = {
  analysisId: "analysis-test",
  imageId: "image-test",
  mode: "local-basic",
  createdAt: "2026-05-12T10:00:00.000Z",
  toneCategory: "medium",
  undertoneResult: {
    undertone: "warm",
    confidence: 0.72,
    evidence: { sampledColorHex: "#B98268", colorTemperatureHint: "warm-biased", notes: [] }
  },
  dominantSkinColorHex: "#B98268",
  confidence: { score: 0.74, label: "medium", explanation: "Usable image." },
  seasonalPalette: "autumn",
  quality: {
    brightnessScore: 0.8,
    contrastScore: 0.7,
    blurScore: 0.7,
    lightingScore: 0.75,
    shadowScore: 0.72,
    colorCastScore: 0.72,
    overallScore: 0.74,
    warnings: []
  },
  detection: { skinDetected: true, sampleCoverage: 0.4, manuallySelectedRegionUsed: false },
  disclaimers: ["Style suggestions only."],
  warnings: [],
  meta: {
    pipelineVersion: "baseline_v0.1",
    modelVersion: "heuristic",
    modelSource: "heuristic",
    featureSchemaVersion: "feature_schema_v1_12",
    featureCount: 12,
    analysisTimestamp: Date.now()
  }
};

describe("buildRecommendation", () => {
  it("creates warm styling suggestions for warm undertone", () => {
    const recommendation = buildRecommendation(baseAnalysis);
    expect(recommendation.palette.name).toContain("Autumn");
    expect(recommendation.jewelry).toContain("Gold");
    expect(recommendation.explanation).toContain("styling");
  });

  it("uses cautious general suggestions for low confidence", () => {
    const recommendation = buildRecommendation({
      ...baseAnalysis,
      confidence: { score: 0.38, label: "low", explanation: "Tentative." }
    });
    expect(recommendation.palette.id).toBe("soft-general");
    expect(recommendation.explanation).toContain("confidence is low");
  });
});
