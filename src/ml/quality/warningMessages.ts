import type { QualityWarning } from "../../types";

export const warningMessages: Partial<Record<QualityWarning["code"], string>> = {
  LOW_LIGHT: "Low light detected. Try natural light.",
  OVEREXPOSED: "Bright highlights may hide visible color detail.",
  HEAVY_SHADOW: "Heavy shadows may shift the palette estimate.",
  COLOR_CAST: "Color cast detected. Try neutral daylight.",
  BLUR_SUSPECTED: "Blur suspected. Retake with a steadier camera.",
  NO_FACE_DETECTED: "No face detected. Center your face in frame.",
  FACE_LANDMARK_UNAVAILABLE: "Face landmarking was unavailable, so fallback sampling was used.",
  LOW_COVERAGE: "Low usable skin coverage. Try a closer, clearer photo.",
  FILTER_SUSPECTED: "Filter or beauty mode suspected. Try an unfiltered photo."
};

export function mostSevereWarnings(warnings: QualityWarning[], limit = 2): QualityWarning[] {
  const order: Record<QualityWarning["severity"], number> = { error: 0, warning: 1, info: 2 };
  return [...warnings].sort((a, b) => order[a.severity] - order[b.severity]).slice(0, limit);
}
