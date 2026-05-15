import type { Rgb } from "../utils/colors";

export interface SkinSampleResult {
  average: Rgb | null;
  coverage: number;
  candidateCount: number;
  totalCount: number;
}

export function isLikelyVisibleSkin({ r, g, b }: Rgb): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return r > 45 && g > 28 && b > 20 && max - min > 12 && r > b * 0.82 && r >= g * 0.85 && g >= b * 0.55;
}

export function sampleLikelySkin(data: ImageData): SkinSampleResult {
  const candidates: Rgb[] = [];
  const stride = 16;
  for (let i = 0; i < data.data.length; i += stride) {
    const sample = { r: data.data[i] ?? 0, g: data.data[i + 1] ?? 0, b: data.data[i + 2] ?? 0 };
    if (isLikelyVisibleSkin(sample)) candidates.push(sample);
  }
  const totalCount = Math.max(1, Math.floor(data.data.length / stride));
  if (candidates.length < 24) {
    return { average: null, coverage: candidates.length / totalCount, candidateCount: candidates.length, totalCount };
  }
  const sorted = candidates
    .map((sample) => ({ sample, brightness: sample.r + sample.g + sample.b }))
    .sort((a, b) => a.brightness - b.brightness)
    .slice(Math.floor(candidates.length * 0.12), Math.ceil(candidates.length * 0.88));
  const average = sorted.reduce(
    (acc, item) => ({ r: acc.r + item.sample.r, g: acc.g + item.sample.g, b: acc.b + item.sample.b }),
    { r: 0, g: 0, b: 0 }
  );
  average.r /= sorted.length;
  average.g /= sorted.length;
  average.b /= sorted.length;
  return { average, coverage: candidates.length / totalCount, candidateCount: candidates.length, totalCount };
}
