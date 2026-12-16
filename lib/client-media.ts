/** Browser-only media preparation utilities used by authenticated admin uploads. */

const MAX_IMAGE_EDGE = 1920;
const IMAGE_QUALITY = 0.82;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const SAFE_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function safeBaseName(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]/gi, "-").toLowerCase() || "image";
}

export function safeStorageName(name: string) {
  const extension = name.match(/\.([a-z0-9]{1,10})$/i)?.[1]?.toLowerCase();
  const base = safeBaseName(name).slice(0, 80);
  return extension ? `${base}.${extension}` : base;
}

export function validateImageFile(file: File) {
  if (!SAFE_IMAGE_TYPES.has(file.type)) {
    throw new Error("Please choose a JPEG, PNG, WebP, AVIF, or GIF image.");
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    throw new Error("Images must be smaller than 10MB.");
  }
}


export async function compressImage(file: File): Promise<File> {
  validateImageFile(file);
  if (file.size < 180 * 1024) return file;

  try {
    const source = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(source.width, source.height));
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(source, 0, 0, width, height);
    source.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", IMAGE_QUALITY));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], `${safeBaseName(file.name)}.webp`, { type: "image/webp", lastModified: file.lastModified });
  } catch {
    // Preserve upload support for formats a browser cannot decode (for example, some HEIC files).
    return file;
  }
}
