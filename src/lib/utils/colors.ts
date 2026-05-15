import type { ToneCategory, Undertone } from "../../types";

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function estimateToneCategory(rgb: Rgb): ToneCategory {
  const luma = relativeLuminance(rgb);
  if (luma > 0.82) return "very-light";
  if (luma > 0.68) return "light";
  if (luma > 0.5) return "medium";
  if (luma > 0.36) return "tan";
  if (luma > 0.22) return "deep";
  return "very-deep";
}

export function estimateUndertone(rgb: Rgb): { undertone: Undertone; confidence: number; hint: "warm-biased" | "cool-biased" | "balanced" | "unclear" } {
  const warmth = rgb.r - rgb.b;
  const oliveSignal = rgb.g - (rgb.r + rgb.b) / 2;
  if (oliveSignal > 10 && rgb.g > 90) return { undertone: "olive", confidence: 0.64, hint: "balanced" };
  if (warmth > 18) return { undertone: "warm", confidence: Math.min(0.82, 0.55 + warmth / 120), hint: "warm-biased" };
  if (warmth < -10) return { undertone: "cool", confidence: Math.min(0.8, 0.55 + Math.abs(warmth) / 120), hint: "cool-biased" };
  return { undertone: "neutral", confidence: 0.58, hint: "balanced" };
}

export function slugifyColorName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
