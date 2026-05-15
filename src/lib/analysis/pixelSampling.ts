import type { Rgb } from "../utils/colors";
import { rgbToLab, type Lab } from "./lab";
import type { SamplingZone, SegmentationMask } from "./mediaPipe";
import { isLikelyVisibleSkin } from "./skinSampling";
import type { ZoneName, ZoneSample } from "../../ml/featureSchema";

export interface LabSample {
  lab: Lab;
  rgb: Rgb;
}

export interface PixelSampleResult {
  medianLab: Lab;
  sampledRgb: Rgb | null;
  samples: LabSample[];
  coverageRatio: number;
  std: {
    stdL: number;
    stdA: number;
    stdB: number;
    stdAB: number;
  };
  highlightRatio: number;
  shadowRatio: number;
  totalSampledPixels: number;
  keptPixels: number;
  zones: ZoneSample[];
}

export function samplePixels(imageData: ImageData, zones: SamplingZone[], mask: SegmentationMask, usedFallback: boolean): PixelSampleResult {
  const samples: LabSample[] = [];
  const zoneSamples: ZoneSample[] = [];
  let totalSampledPixels = 0;
  let highlightCount = 0;
  let shadowCount = 0;
  const stride = usedFallback ? 16 : 4;

  for (const zone of zones) {
    const samplesBeforeZone = samples.length;
    let totalZonePixels = 0;
    const startX = Math.max(0, Math.floor(zone.x));
    const startY = Math.max(0, Math.floor(zone.y));
    const endX = Math.min(imageData.width, Math.ceil(zone.x + zone.width));
    const endY = Math.min(imageData.height, Math.ceil(zone.y + zone.height));

    for (let y = startY; y < endY; y += stride) {
      for (let x = startX; x < endX; x += stride) {
        if (!isPersonPixel(mask, x, y, imageData.width, imageData.height)) continue;
        totalSampledPixels += 1;
        totalZonePixels += 1;

        const index = (y * imageData.width + x) * 4;
        const rgb = {
          r: imageData.data[index] ?? 0,
          g: imageData.data[index + 1] ?? 0,
          b: imageData.data[index + 2] ?? 0
        };
        if (usedFallback && !isLikelyVisibleSkin(rgb)) continue;

        const lab = rgbToLab(rgb.r, rgb.g, rgb.b);
        if (lab[0] > 75) highlightCount += 1;
        if (lab[0] < 30) shadowCount += 1;
        if (lab[0] < 25 || lab[0] > 85) continue;
        samples.push({ lab, rgb });
      }
    }

    const keptZoneSamples = samples.slice(samplesBeforeZone);
    const zoneName = toZoneName(zone.id);
    if (zoneName) {
      zoneSamples.push({
        zone: zoneName,
        medianLab: keptZoneSamples.length
          ? [median(keptZoneSamples.map((sample) => sample.lab[0])), median(keptZoneSamples.map((sample) => sample.lab[1])), median(keptZoneSamples.map((sample) => sample.lab[2]))]
          : [50, 0, 0],
        pixelCount: keptZoneSamples.length,
        coverageRatio: keptZoneSamples.length / Math.max(totalZonePixels, 1)
      });
    }
  }

  if (!samples.length) {
    return emptyResult(totalSampledPixels, zoneSamples);
  }

  const medianLab: Lab = [median(samples.map((sample) => sample.lab[0])), median(samples.map((sample) => sample.lab[1])), median(samples.map((sample) => sample.lab[2]))];
  const sampledRgb = medianRgb(samples.map((sample) => sample.rgb));
  const stdL = standardDeviation(samples.map((sample) => sample.lab[0]));
  const stdA = standardDeviation(samples.map((sample) => sample.lab[1]));
  const stdB = standardDeviation(samples.map((sample) => sample.lab[2]));
  const stdAB = Math.sqrt(stdA ** 2 + stdB ** 2);

  return {
    medianLab,
    sampledRgb,
    samples,
    coverageRatio: samples.length / Math.max(totalSampledPixels, 1),
    std: { stdL, stdA, stdB, stdAB },
    highlightRatio: highlightCount / Math.max(totalSampledPixels, 1),
    shadowRatio: shadowCount / Math.max(totalSampledPixels, 1),
    totalSampledPixels,
    keptPixels: samples.length,
    zones: zoneSamples
  };
}

function emptyResult(totalSampledPixels: number, zones: ZoneSample[] = []): PixelSampleResult {
  return {
    medianLab: [50, 0, 0],
    sampledRgb: null,
    samples: [],
    coverageRatio: 0,
    std: { stdL: 0, stdA: 0, stdB: 0, stdAB: 0 },
    highlightRatio: 0,
    shadowRatio: 0,
    totalSampledPixels,
    keptPixels: 0,
    zones
  };
}

function toZoneName(id: SamplingZone["id"]): ZoneName | null {
  if (id === "left-cheek") return "left_cheek";
  if (id === "right-cheek") return "right_cheek";
  if (id === "forehead") return "forehead";
  return null;
}

function isPersonPixel(mask: SegmentationMask, x: number, y: number, width: number, height: number): boolean {
  if (!mask.data) return true;
  const maskX = Math.min(mask.width - 1, Math.max(0, Math.floor((x / width) * mask.width)));
  const maskY = Math.min(mask.height - 1, Math.max(0, Math.floor((y / height) * mask.height)));
  return (mask.data[maskY * mask.width + maskX] ?? 0) >= 0.35;
}

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2 : (sorted[middle] ?? 0);
}

function medianRgb(values: Rgb[]): Rgb {
  return {
    r: median(values.map((value) => value.r)),
    g: median(values.map((value) => value.g)),
    b: median(values.map((value) => value.b))
  };
}

function standardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}
