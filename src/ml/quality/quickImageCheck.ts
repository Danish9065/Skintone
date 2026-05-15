export type QuickCheckResult = {
  tooSmall: boolean;
  tooDark: boolean;
  tooBlurry: boolean;
  warnings: string[];
};

export async function quickImageCheck(source: ImageBitmap | HTMLImageElement): Promise<QuickCheckResult> {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return { tooSmall: false, tooDark: false, tooBlurry: false, warnings: [] };

  context.drawImage(source, 0, 0, 64, 64);
  const imageData = context.getImageData(0, 0, 64, 64);
  const luminances: number[] = [];
  for (let i = 0; i < imageData.data.length; i += 4) {
    luminances.push(((imageData.data[i] ?? 0) * 0.299 + (imageData.data[i + 1] ?? 0) * 0.587 + (imageData.data[i + 2] ?? 0) * 0.114) / 255);
  }

  const averageBrightness = luminances.reduce((sum, value) => sum + value, 0) / Math.max(luminances.length, 1);
  const blurScore = lightweightBlurScore(imageData);
  const sourceWidth = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const sourceHeight = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  const tooSmall = sourceWidth < 200 || sourceHeight < 200;
  const tooDark = averageBrightness < 0.22;
  const tooBlurry = blurScore < 0.16;
  const warnings: string[] = [];

  if (tooSmall) warnings.push("This image is small, so the result may be unstable.");
  if (tooDark) warnings.push("The photo looks too dark for a reliable style estimate.");
  if (tooBlurry) warnings.push("The photo may be blurry. A steadier photo can improve results.");

  return { tooSmall, tooDark, tooBlurry, warnings };
}

function lightweightBlurScore(imageData: ImageData): number {
  const values: number[] = [];
  for (let y = 1; y < imageData.height - 1; y += 1) {
    for (let x = 1; x < imageData.width - 1; x += 1) {
      const center = grayAt(imageData, x, y);
      values.push(grayAt(imageData, x, y - 1) + grayAt(imageData, x, y + 1) + grayAt(imageData, x - 1, y) + grayAt(imageData, x + 1, y) - 4 * center);
    }
  }
  const mean = values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(values.length, 1);
  return Math.max(0, Math.min(1, variance / 900));
}

function grayAt(imageData: ImageData, x: number, y: number): number {
  const index = (y * imageData.width + x) * 4;
  return 0.299 * (imageData.data[index] ?? 0) + 0.587 * (imageData.data[index + 1] ?? 0) + 0.114 * (imageData.data[index + 2] ?? 0);
}
