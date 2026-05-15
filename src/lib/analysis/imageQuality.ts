import type { ImageQualityResult, QualityWarning } from "../../types";
import type { Rgb } from "../utils/colors";
import { relativeLuminance } from "../utils/colors";

export function scoreImageQuality(samples: Rgb[], width: number, height: number): ImageQualityResult {
  const warnings: QualityWarning[] = [];
  const luminances = samples.map(relativeLuminance);
  const average = luminances.reduce((sum, value) => sum + value, 0) / Math.max(luminances.length, 1);
  const variance = luminances.reduce((sum, value) => sum + (value - average) ** 2, 0) / Math.max(luminances.length, 1);
  const contrastScore = Math.min(1, Math.sqrt(variance) * 4);
  const brightnessScore = 1 - Math.min(1, Math.abs(average - 0.54) * 2.2);
  const shadowScore = Math.max(0, 1 - samples.filter((sample) => relativeLuminance(sample) < 0.2).length / Math.max(samples.length, 1));
  const channelAverage = samples.reduce(
    (acc, sample) => ({ r: acc.r + sample.r, g: acc.g + sample.g, b: acc.b + sample.b }),
    { r: 0, g: 0, b: 0 }
  );
  channelAverage.r /= Math.max(samples.length, 1);
  channelAverage.g /= Math.max(samples.length, 1);
  channelAverage.b /= Math.max(samples.length, 1);
  const cast = Math.max(channelAverage.r, channelAverage.g, channelAverage.b) - Math.min(channelAverage.r, channelAverage.g, channelAverage.b);
  const colorCastScore = Math.max(0, 1 - cast / 150);
  const blurScore = Math.min(1, 0.58 + contrastScore * 0.48);
  const resolutionScore = Math.min(1, Math.min(width, height) / 720);
  const lightingScore = (brightnessScore + shadowScore + colorCastScore) / 3;
  const overallScore = (brightnessScore + contrastScore + blurScore + lightingScore + shadowScore + colorCastScore + resolutionScore) / 7;

  if (average < 0.28) warnings.push({ code: "LOW_LIGHT", message: "The image looks dim, so the style estimate may be less reliable.", severity: "warning" });
  if (average > 0.82) warnings.push({ code: "OVEREXPOSED", message: "Bright highlights may hide some visible color detail.", severity: "warning" });
  if (shadowScore < 0.72) warnings.push({ code: "HEAVY_SHADOW", message: "Deep shadows may shift the estimated palette.", severity: "warning" });
  if (colorCastScore < 0.62) warnings.push({ code: "STRONG_COLOR_CAST", message: "The image has a strong color cast. Natural light may improve confidence.", severity: "warning" });
  if (resolutionScore < 0.75) warnings.push({ code: "LOW_RESOLUTION", message: "A larger image may produce steadier recommendations.", severity: "info" });

  return { brightnessScore, contrastScore, blurScore, lightingScore, shadowScore, colorCastScore, overallScore, warnings };
}
