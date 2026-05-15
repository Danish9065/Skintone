export interface PreparedImage {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  imageData: ImageData;
  width: number;
  height: number;
}

export function prepareImageCanvas(image: HTMLImageElement, maxLongEdge = 1000): PreparedImage {
  const scale = Math.min(1, maxLongEdge / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Image processing is unavailable in this browser.");
  context.drawImage(image, 0, 0, width, height);
  return { canvas, context, imageData: context.getImageData(0, 0, width, height), width, height };
}

export function imageDataToCanvas(imageData: ImageData): PreparedImage {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Image processing is unavailable in this browser.");
  context.putImageData(imageData, 0, 0);
  return { canvas, context, imageData, width: imageData.width, height: imageData.height };
}
