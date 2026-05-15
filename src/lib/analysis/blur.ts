export function computeBlurScore(imageData: ImageData): { variance: number; score: number } {
  const width = imageData.width;
  const height = imageData.height;
  if (width < 3 || height < 3) return { variance: 0, score: 0 };

  const gray = new Float32Array(width * height);
  for (let i = 0, pixel = 0; i < imageData.data.length; i += 4, pixel += 1) {
    gray[pixel] = 0.299 * (imageData.data[i] ?? 0) + 0.587 * (imageData.data[i + 1] ?? 0) + 0.114 * (imageData.data[i + 2] ?? 0);
  }

  const values: number[] = [];
  const step = Math.max(1, Math.floor(Math.min(width, height) / 320));
  for (let y = 1; y < height - 1; y += step) {
    for (let x = 1; x < width - 1; x += step) {
      const center = gray[y * width + x] ?? 0;
      const laplacian =
        (gray[(y - 1) * width + x] ?? 0) +
        (gray[(y + 1) * width + x] ?? 0) +
        (gray[y * width + x - 1] ?? 0) +
        (gray[y * width + x + 1] ?? 0) -
        4 * center;
      values.push(laplacian);
    }
  }

  const mean = values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(values.length, 1);
  return { variance, score: Math.max(0, Math.min(1, variance / 900)) };
}
