/**
 * Client-side image compression via HTMLCanvasElement → WebP (max 1000 px, q ≈ 0.8).
 * Falls back to JPEG if the browser does not support canvas WebP encoding.
 */

export const MAX_UPLOAD_PHOTOS = 6;
const DEFAULT_MAX_EDGE = 1000;
const DEFAULT_QUALITY = 0.8;

function loadImageElement(file: File): Promise<{ img: HTMLImageElement; revoke: () => void }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, revoke: () => URL.revokeObjectURL(url) });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), mime, quality));
}

/**
 * Resizes an image so its longest side is at most `maxEdge` px and encodes it as WebP (~0.8 quality).
 */
export async function compressImageToWebp(
  file: File,
  maxEdge = DEFAULT_MAX_EDGE,
  quality = DEFAULT_QUALITY,
): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are supported.');
  }

  let width = 0;
  let height = 0;
  let drawSource: CanvasImageSource;
  let cleanup: () => void = () => {};

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      drawSource = bitmap;
      cleanup = () => bitmap.close();
    } catch {
      const loaded = await loadImageElement(file);
      width = loaded.img.naturalWidth;
      height = loaded.img.naturalHeight;
      drawSource = loaded.img;
      cleanup = loaded.revoke;
    }
  } else {
    const loaded = await loadImageElement(file);
    width = loaded.img.naturalWidth;
    height = loaded.img.naturalHeight;
    drawSource = loaded.img;
    cleanup = loaded.revoke;
  }

  try {
    if (!width || !height) {
      throw new Error('Image has invalid dimensions.');
    }

    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(drawSource, 0, 0, targetW, targetH);

    const webp = await canvasToBlob(canvas, 'image/webp', quality);
    const blob = webp && webp.type === 'image/webp' ? webp : await canvasToBlob(canvas, 'image/jpeg', quality);
    if (!blob) throw new Error('Image compression failed.');

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'memory';
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
  } finally {
    cleanup();
  }
}
