import type { Lab } from "./lab";
import type { PixelSampleResult } from "./pixelSampling";
import type { ZoneSample } from "../../ml/featureSchema";

export interface FeatureVectorInput {
  medianLab: Lab;
  std: PixelSampleResult["std"];
  coverageRatio: number;
  highlightRatio: number;
  shadowRatio: number;
  zones?: ZoneSample[];
}

export function extractFeatureVector(input: FeatureVectorInput, featureCount = 12): number[] {
  const [meanL, meanA, meanB] = input.medianLab;
  const base = [
    meanL,
    meanA,
    meanB,
    input.std.stdL,
    input.std.stdA,
    input.std.stdB,
    input.coverageRatio,
    meanL / 100,
    Math.sqrt(meanA ** 2 + meanB ** 2),
    meanB / (Math.abs(meanA) + 1),
    input.highlightRatio,
    input.shadowRatio
  ];
  if (featureCount <= 12) return base;
  return [
    ...base,
    computeInterZoneDeltaL(input.zones ?? []),
    computeInterZoneDeltaB(input.zones ?? []),
    computeChromaNormalized(input.medianLab),
    computeZoneCount(input.zones ?? [])
  ];
}

export function computeInterZoneDeltaL(zones: ZoneSample[]): number {
  const values = zones.filter((zone) => zone.pixelCount > 0).map((zone) => zone.medianLab[0]);
  return range(values);
}

export function computeInterZoneDeltaB(zones: ZoneSample[]): number {
  const values = zones.filter((zone) => zone.pixelCount > 0).map((zone) => zone.medianLab[2]);
  return range(values);
}

export function computeChromaNormalized(meanLab: Lab): number {
  const [, meanA, meanB] = meanLab;
  return Math.min(1, Math.sqrt(meanA ** 2 + meanB ** 2) / 80);
}

export function computeZoneCount(zones: ZoneSample[]): number {
  return zones.filter((zone) => zone.pixelCount > 0 && zone.coverageRatio > 0).length;
}

function range(values: number[]): number {
  if (values.length < 2) return 0;
  return Math.max(...values) - Math.min(...values);
}
