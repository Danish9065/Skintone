import type { ToneCategory } from "../types";
import type { Lab } from "../lib/analysis/lab";

export function classifyTone([l]: Lab): { tone: ToneCategory; L: number } {
  if (l >= 75) return { tone: "very-light", L: l };
  if (l >= 65) return { tone: "light", L: l };
  if (l >= 55) return { tone: "medium", L: l };
  if (l >= 45) return { tone: "tan", L: l };
  if (l >= 35) return { tone: "deep", L: l };
  return { tone: "very-deep", L: l };
}
