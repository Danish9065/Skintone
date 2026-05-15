export function computeFaceZoneBlurScore(
  imageData: ImageData,
  zones: Array<{ x: number; y: number; width: number; height: number }>
): number {
  const validZones = zones.filter((zone) => zone.width >= 20 && zone.height >= 20);
  if (!validZones.length) return Number.NaN;

  const variances = validZones.map((zone) => computeZoneVariance(imageData, zone)).filter((value) => Number.isFinite(value));
  if (!variances.length) return Number.NaN;

  const averageVariance = variances.reduce((sum, value) => sum + value, 0) / variances.length;
  return Math.max(0, Math.min(1, averageVariance / 900));
}

function computeZoneVariance(imageData: ImageData, zone: { x: number; y: number; width: number; height: number }): number {
  const startX = Math.max(1, Math.floor(zone.x));
  const startY = Math.max(1, Math.floor(zone.y));
  const endX = Math.min(imageData.width - 1, Math.ceil(zone.x + zone.width));
  const endY = Math.min(imageData.height - 1, Math.ceil(zone.y + zone.height));
  if (endX - startX < 3 || endY - startY < 3) return Number.NaN;

  const values: number[] = [];
  const step = Math.max(1, Math.floor(Math.min(endX - startX, endY - startY) / 180));

  for (let y = startY; y < endY; y += step) {
    for (let x = startX; x < endX; x += step) {
      const center = grayAt(imageData, x, y);
      values.push(
        grayAt(imageData, x, y - 1) +
          grayAt(imageData, x, y + 1) +
          grayAt(imageData, x - 1, y) +
          grayAt(imageData, x + 1, y) -
          4 * center
      );
    }
  }

  const mean = values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
  return values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(values.length, 1);
}

function grayAt(imageData: ImageData, x: number, y: number): number {
  const index = (y * imageData.width + x) * 4;
  return 0.299 * (imageData.data[index] ?? 0) + 0.587 * (imageData.data[index + 1] ?? 0) + 0.114 * (imageData.data[index + 2] ?? 0);
}
