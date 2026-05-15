export type Lab = [number, number, number];

function srgbToLinear(channel: number): number {
  const normalized = Math.max(0, Math.min(255, channel)) / 255;
  return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function xyzToLabComponent(value: number): number {
  const delta = 6 / 29;
  return value > delta ** 3 ? Math.cbrt(value) : value / (3 * delta ** 2) + 4 / 29;
}

export function rgbToLab(r: number, g: number, b: number): Lab {
  const red = srgbToLinear(r);
  const green = srgbToLinear(g);
  const blue = srgbToLinear(b);

  const x = red * 0.4124564 + green * 0.3575761 + blue * 0.1804375;
  const y = red * 0.2126729 + green * 0.7151522 + blue * 0.072175;
  const z = red * 0.0193339 + green * 0.119192 + blue * 0.9503041;

  const fx = xyzToLabComponent(x / 0.95047);
  const fy = xyzToLabComponent(y / 1.0);
  const fz = xyzToLabComponent(z / 1.08883);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function labToApproxRgb([l, a, b]: Lab): { r: number; g: number; b: number } {
  const fy = (l + 16) / 116;
  const fx = a / 500 + fy;
  const fz = fy - b / 200;
  const delta = 6 / 29;
  const inverse = (value: number) => (value > delta ? value ** 3 : 3 * delta ** 2 * (value - 4 / 29));

  const x = 0.95047 * inverse(fx);
  const y = inverse(fy);
  const z = 1.08883 * inverse(fz);

  const redLinear = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
  const greenLinear = x * -0.969266 + y * 1.8760108 + z * 0.041556;
  const blueLinear = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;

  const encode = (value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    const srgb = clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return srgb * 255;
  };

  return { r: encode(redLinear), g: encode(greenLinear), b: encode(blueLinear) };
}
