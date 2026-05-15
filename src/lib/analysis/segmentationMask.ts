import type { PreparedImage } from "./canvas";
import { imageDataToCanvas } from "./canvas";
import type { SegmentationMask } from "./mediaPipe";

export function applySegmentationMask(image: PreparedImage, mask: SegmentationMask): PreparedImage {
  if (!mask.data) return image;

  const masked = new ImageData(new Uint8ClampedArray(image.imageData.data), image.width, image.height);
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      const maskX = Math.min(mask.width - 1, Math.max(0, Math.floor((x / image.width) * mask.width)));
      const maskY = Math.min(mask.height - 1, Math.max(0, Math.floor((y / image.height) * mask.height)));
      const confidence = mask.data[maskY * mask.width + maskX] ?? 0;
      if (confidence < 0.35) {
        const index = (y * image.width + x) * 4;
        masked.data[index] = 0;
        masked.data[index + 1] = 0;
        masked.data[index + 2] = 0;
        masked.data[index + 3] = 0;
      }
    }
  }

  return imageDataToCanvas(masked);
}
