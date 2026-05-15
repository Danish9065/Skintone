import type { Undertone } from "../types";
import { labToApproxRgb } from "../lib/analysis/lab";
import { estimateUndertone } from "../lib/utils/colors";
import { loadUndertoneModel } from "./modelLoader";

const labels = ["warm", "cool", "neutral", "olive", "unknown"] as const;

export class ModelUnavailableError extends Error {
  constructor(message = "The production undertone model is unavailable.") {
    super(message);
    this.name = "ModelUnavailableError";
  }
}

export function isModelUnavailableError(error: unknown): error is ModelUnavailableError {
  return error instanceof ModelUnavailableError;
}

export interface UndertoneClassification {
  label: Undertone;
  confidence: number;
  probabilities: Record<Undertone, number>;
  source: "onnx" | "heuristic";
  hint: "warm-biased" | "cool-biased" | "balanced" | "unclear";
  featureCount: number;
  featureSchemaVersion: "feature_schema_v1_12" | "feature_schema_v2_16";
  modelVersion: string;
}

export interface UndertoneClassificationContext {
  features16?: number[];
  coverageRatio?: number;
  zoneCount?: number;
}

export async function classifyUndertone(features: number[], context: UndertoneClassificationContext = {}): Promise<UndertoneClassification> {
  const fallback = heuristicUndertone(features);
  const allowHeuristic = (import.meta.env.DEV && import.meta.env.VITE_REQUIRE_MODEL !== "true") || import.meta.env.VITE_ALLOW_HEURISTIC === "true";
  try {
    const model = await loadUndertoneModel();
    if (!model) {
      if (allowHeuristic) return fallback;
      throw new ModelUnavailableError("Missing public/models/undertone_classifier_v1.onnx.");
    }

    const activeFeatures = model.featureCount === 16 ? context.features16 : features;
    if (!activeFeatures || activeFeatures.length !== model.featureCount) {
      if (import.meta.env.DEV) {
        console.warn("[AuraPalette] Feature/model shape mismatch.", {
          expected: model.featureCount,
          received: activeFeatures?.length ?? 0
        });
      }
      if (!allowHeuristic) throw new ModelUnavailableError("Loaded model does not match extracted feature shape.");
      return fallback;
    }

    const tensor = new model.ort.Tensor("float32", Float32Array.from(activeFeatures), [1, model.featureCount]);
    const output = await model.session.run({ [model.inputName]: tensor }, ["probabilities"]);
    const probabilitiesTensor = output.probabilities ?? output[model.session.outputNames[0] ?? ""];
    const data = probabilitiesTensor?.data;
    if (!data || data.length < labels.length) {
      if (!allowHeuristic) throw new ModelUnavailableError("Loaded model returned an invalid probability output.");
      return fallback;
    }

    const probabilities = labels.reduce(
      (acc, label, index) => {
        acc[label] = Number(data[index] ?? 0);
        return acc;
      },
      { warm: 0, cool: 0, neutral: 0, olive: 0, unknown: 0 } as Record<Undertone, number>
    );
    const resolved = resolveUndertoneLabel(Array.from(data as ArrayLike<number>).slice(0, labels.length), [...labels], context.coverageRatio ?? 0, context.zoneCount ?? 0);
    const best = labels.includes(resolved.label as Undertone) ? (resolved.label as Undertone) : "unknown";
    return {
      label: best,
      confidence: resolved.confidence,
      probabilities,
      source: "onnx",
      hint: fallback.hint,
      featureCount: model.featureCount,
      featureSchemaVersion: model.featureCount === 16 ? "feature_schema_v2_16" : "feature_schema_v1_12",
      modelVersion: model.modelVersion
    };
  } catch (error) {
    if (error instanceof ModelUnavailableError) throw error;
    if (!allowHeuristic) throw new ModelUnavailableError(error instanceof Error ? error.message : undefined);
    return fallback;
  }
}

export function resolveUndertoneLabel(
  probabilities: Float32Array | number[],
  classifierLabels: string[],
  coverageRatio: number,
  zoneCount: number
): { label: string; confidence: number } {
  const probs = Array.from(probabilities);
  const maxProb = Math.max(...probs);
  const maxIdx = probs.indexOf(maxProb);
  const threshold = zoneCount >= 2 && coverageRatio > 0.15 ? 0.4 : 0.55;

  if (maxProb < threshold) {
    return { label: "unknown", confidence: maxProb };
  }

  return { label: classifierLabels[maxIdx] ?? "unknown", confidence: maxProb };
}

function heuristicUndertone(features: number[]): UndertoneClassification {
  const rgb = labToApproxRgb([features[0] ?? 50, features[1] ?? 0, features[2] ?? 0]);
  const result = estimateUndertone(rgb);
  const base = (1 - result.confidence) / 4;
  const probabilities = { warm: base, cool: base, neutral: base, olive: base, unknown: base } as Record<Undertone, number>;
  probabilities[result.undertone] = result.confidence;
  return {
    label: result.undertone,
    confidence: result.confidence,
    probabilities,
    source: "heuristic",
    hint: result.hint,
    featureCount: features.length,
    featureSchemaVersion: features.length === 16 ? "feature_schema_v2_16" : "feature_schema_v1_12",
    modelVersion: "heuristic"
  };
}
