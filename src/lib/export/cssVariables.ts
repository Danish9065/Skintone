import type { Palette } from "../../types";

export function paletteToCssVariables(palette: Palette): string {
  const lines = Object.entries(palette.cssVariables).map(([name, value]) => `  ${name}: ${value};`);
  return `:root {\n${lines.join("\n")}\n}`;
}
