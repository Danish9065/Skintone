export class ImageDecodeError extends Error {
  constructor(message = "Unable to decode image.") {
    super(message);
    this.name = "ImageDecodeError";
  }
}

export function isImageDecodeError(error: unknown): error is ImageDecodeError {
  return error instanceof ImageDecodeError;
}

export async function decodeImageFile(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = "async";

  try {
    image.src = url;
    await decodeHtmlImage(image);
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new ImageDecodeError("Decoded image has no readable dimensions.");
    }
    return image;
  } catch (error) {
    if (error instanceof ImageDecodeError) throw error;
    throw new ImageDecodeError(error instanceof Error ? error.message : undefined);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

async function decodeHtmlImage(image: HTMLImageElement): Promise<void> {
  if (image.complete && image.naturalWidth > 0) return;

  try {
    if ("decode" in image) {
      await image.decode();
      return;
    }
  } catch {
    await waitForImageLoad(image);
    return;
  }

  await waitForImageLoad(image);
}

function waitForImageLoad(image: HTMLImageElement): Promise<void> {
  return new Promise((resolve, reject) => {
    if (image.complete) {
      if (image.naturalWidth > 0) resolve();
      else reject(new ImageDecodeError("The browser could not read this image."));
      return;
    }

    image.onload = () => resolve();
    image.onerror = () => reject(new ImageDecodeError("The browser could not read this image."));
  });
}
