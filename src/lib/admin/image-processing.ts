import { uploadExtension } from "@/lib/content/media";

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const MAX_EDGE = 2000;
const TARGET_BYTES = 500 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export class ImageUploadError extends Error {}

export type PreparedImage = {
  blob: Blob;
  mime: string;
  ext: string;
  width: number;
  height: number;
};

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), type, quality));
}

async function loadImageSource(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall through to the <img> loader.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new ImageUploadError("We could not read that image. Try a JPG, PNG or WebP file."));
      element.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function supportsWebp(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return canvas.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

/**
 * Validate, resize and compress an uploaded photo in the browser. The client
 * never needs to know about pixel sizes or file weights: phone photos come out
 * web-ready (roughly 2000px on the long edge, aiming for under 500KB).
 */
export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new ImageUploadError(
      "That file type is not supported. Please choose a JPG, PNG or WebP image.",
    );
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ImageUploadError("That image is larger than 20MB. Please choose a smaller file.");
  }

  const loaded = await loadImageSource(file);
  try {
    if (!loaded.width || !loaded.height) {
      throw new ImageUploadError("That image looks empty. Please choose another file.");
    }

    const webp = supportsWebp();
    const outputType = webp ? "image/webp" : file.type === "image/png" ? "image/png" : "image/jpeg";
    const scale = Math.min(1, MAX_EDGE / Math.max(loaded.width, loaded.height));
    let targetWidth = Math.max(1, Math.round(loaded.width * scale));
    let targetHeight = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) {
      throw new ImageUploadError("This browser could not prepare the image.");
    }

    let best: Blob | null = null;
    const qualities = webp ? [0.86, 0.78, 0.68, 0.58, 0.48, 0.38] : [0.86, 0.72, 0.58];

    for (let pass = 0; pass < 3; pass += 1) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.clearRect(0, 0, targetWidth, targetHeight);
      context.drawImage(loaded.source, 0, 0, targetWidth, targetHeight);

      for (const quality of qualities) {
        const blob = await canvasToBlob(canvas, outputType, quality);
        if (!blob) continue;
        if (!best || blob.size < best.size) best = blob;
        if (blob.size <= TARGET_BYTES) {
          const mime = blob.type || outputType;
          return {
            blob,
            mime,
            ext: uploadExtension(mime),
            width: targetWidth,
            height: targetHeight,
          };
        }
      }

      targetWidth = Math.max(1, Math.round(targetWidth * 0.82));
      targetHeight = Math.max(1, Math.round(targetHeight * 0.82));
    }

    if (!best) {
      throw new ImageUploadError("This browser could not prepare the image. Try another file.");
    }
    const mime = best.type || outputType;
    return {
      blob: best,
      mime,
      ext: uploadExtension(mime),
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    loaded.cleanup();
  }
}
