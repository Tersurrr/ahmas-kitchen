/** Browser-only media preparation utilities used by authenticated admin uploads. */

const MAX_IMAGE_EDGE = 1920;
const IMAGE_QUALITY = 0.82;
/** Photos smaller than this are uploaded as they are; larger ones are resized first. */
const SHRINK_THRESHOLD_BYTES = 180 * 1024;
/** The largest image stored. Photos are shrunk before upload, so this is rarely reached. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
/** The largest photo accepted from the device, before it is shrunk. */
export const MAX_SOURCE_IMAGE_BYTES = 50 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const SAFE_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const SAFE_VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);

const EXTENSIONS_BY_IMAGE_TYPE: Record<string, string> = {
  "image/avif": "avif",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// iPhones save photos as HEIC, which most browsers other than Safari cannot show,
// so HEIC photos are always converted before they are uploaded.
const HEIC_TYPES = new Set(["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"]);
const HEIC_BRANDS = new Set(["heic", "heix", "heim", "heis", "hevc", "hevx", "hevm", "hevs", "mif1", "msf1"]);
const HEIC_NAME = /\.(heic|heif)$/i;
/** A 12 MP iPhone photo converts in a few seconds; this only stops a stalled conversion. */
const HEIC_CONVERSION_TIMEOUT_MS = 60_000;

/** What the admin photo pickers accept. Windows does not always list HEIC files as images. */
export const IMAGE_INPUT_ACCEPT = "image/*,.heic,.heif";

export const UNSUPPORTED_IMAGE_MESSAGE =
  "This file isn't a photo we can use. Please choose a JPG, PNG, WebP, GIF or iPhone (HEIC) photo.";
const HEIC_CONVERSION_FAILED_MESSAGE =
  "This iPhone (HEIC) photo couldn't be converted. Send it to yourself on WhatsApp, download it from there, and upload that copy.";

function safeBaseName(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]/gi, "-").toLowerCase() || "image";
}

export function safeStorageName(name: string) {
  const extension = name.match(/\.([a-z0-9]{1,10})$/i)?.[1]?.toLowerCase();
  const base = safeBaseName(name).slice(0, 80);
  return extension ? `${base}.${extension}` : base;
}

function startsWithBytes(bytes: Uint8Array, offset: number, expected: number[]) {
  return expected.every((value, index) => bytes[offset + index] === value);
}

function asciiAt(bytes: Uint8Array, offset: number, length: number) {
  let text = "";
  for (let i = offset; i < Math.min(bytes.length, offset + length); i++) {
    text += String.fromCharCode(bytes[i]);
  }
  return text;
}

/**
 * Identifies an image from its first bytes (pass at least 32), so a photo still works
 * when the browser reports no type or the wrong one, and a renamed non-photo is refused.
 */
export function sniffImageType(bytes: Uint8Array): string | null {
  if (startsWithBytes(bytes, 0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWithBytes(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  const gifSignature = asciiAt(bytes, 0, 6);
  if (gifSignature === "GIF87a" || gifSignature === "GIF89a") return "image/gif";
  if (asciiAt(bytes, 0, 4) === "RIFF" && asciiAt(bytes, 8, 4) === "WEBP") return "image/webp";
  if (asciiAt(bytes, 4, 4) === "ftyp") {
    // HEIC and AVIF share a container format; its list of brands says which one this is.
    const boxSize = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
    const end = Math.min(bytes.length, Math.max(boxSize, 16));
    const brands = [asciiAt(bytes, 8, 4)];
    for (let offset = 16; offset + 4 <= end; offset += 4) brands.push(asciiAt(bytes, offset, 4));
    if (brands.includes("avif") || brands.includes("avis")) return "image/avif";
    if (brands.some((brand) => HEIC_BRANDS.has(brand))) return "image/heic";
  }
  return null;
}

/** Works out what kind of image a file holds, without relying on its name or reported type. */
export async function detectImageType(file: Blob & { name?: string }): Promise<string | null> {
  const header = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const sniffed = sniffImageType(header);
  if (sniffed) return sniffed;
  // HEIC comes in many variants. If the name or type says HEIC, let the converter decide.
  return HEIC_TYPES.has(file.type.toLowerCase()) || HEIC_NAME.test(file.name ?? "") ? "image/heic" : null;
}

function withType(file: File, type: string) {
  if (file.type === type) return file;
  return new File([file], `${safeBaseName(file.name)}.${EXTENSIONS_BY_IMAGE_TYPE[type]}`, {
    type,
    lastModified: file.lastModified,
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Draws a decoded photo at most MAX_IMAGE_EDGE pixels wide or tall and encodes it as WebP.
 * Browsers that cannot make WebP fall back to JPEG when the photo has no transparency to keep.
 */
async function encodeBitmap(source: ImageBitmap, baseName: string, lastModified: number, allowJpeg: boolean) {
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  try {
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    let blob = await canvasToBlob(canvas, "image/webp", IMAGE_QUALITY);
    if (blob?.type !== "image/webp") {
      blob = allowJpeg ? await canvasToBlob(canvas, "image/jpeg", IMAGE_QUALITY) : null;
    }
    if (!blob || !SAFE_IMAGE_TYPES.has(blob.type)) return null;
    return new File([blob], `${baseName}.${EXTENSIONS_BY_IMAGE_TYPE[blob.type]}`, { type: blob.type, lastModified });
  } finally {
    // Free the pixels straight away; phones limit how much canvas memory a page may hold.
    canvas.width = 0;
    canvas.height = 0;
  }
}

/** Rejects if the promise has not settled in time, so a stalled step cannot hang the uploader. */
function withTimeout<T>(promise: Promise<T>, ms: number) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

async function decodeHeic(file: File): Promise<ImageBitmap> {
  // Safari can open HEIC itself. Other browsers load the converter, only when it is needed.
  try {
    return await createImageBitmap(file);
  } catch {
    // Fall through to the converter.
  }
  try {
    // The "csp" build runs without eval, which the admin Content Security Policy forbids.
    const { heicTo } = await import("heic-to/csp");
    // The converter waits forever if its worker cannot start, so give up after a while.
    return await withTimeout(heicTo({ blob: file, type: "bitmap" }), HEIC_CONVERSION_TIMEOUT_MS);
  } catch {
    throw new Error(HEIC_CONVERSION_FAILED_MESSAGE);
  }
}

function checkUploadSize(file: File) {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("This photo is too big to upload (over 10 MB). Please choose a smaller photo.");
  }
  return file;
}

/**
 * Gets a photo ready to upload: checks that it really is a photo, converts iPhone (HEIC)
 * photos, and shrinks large photos so pages stay fast. Error messages are written for the
 * person uploading and can be shown as they are.
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  if (file.size <= 0) throw new Error("This file is empty. Please choose the photo again.");
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new Error("This photo is over 50 MB. Please choose a smaller photo.");
  }
  const type = await detectImageType(file);
  if (!type) throw new Error(UNSUPPORTED_IMAGE_MESSAGE);
  const baseName = safeBaseName(file.name);

  if (HEIC_TYPES.has(type)) {
    const bitmap = await decodeHeic(file);
    try {
      const converted = await encodeBitmap(bitmap, baseName, file.lastModified, true);
      if (!converted) throw new Error(HEIC_CONVERSION_FAILED_MESSAGE);
      return checkUploadSize(converted);
    } finally {
      bitmap.close();
    }
  }

  const typed = withType(file, type);
  if (typed.size < SHRINK_THRESHOLD_BYTES) return typed;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(typed);
  } catch {
    // This browser cannot open the format itself (for example AVIF in older browsers): upload it unchanged.
    return checkUploadSize(typed);
  }
  try {
    const shrunk = await encodeBitmap(bitmap, baseName, file.lastModified, type === "image/jpeg");
    return checkUploadSize(shrunk && shrunk.size < typed.size ? shrunk : typed);
  } finally {
    bitmap.close();
  }
}

export function validateVideoFile(file: File) {
  if (!SAFE_VIDEO_TYPES.has(file.type)) {
    throw new Error("Please choose an MP4, WebM, or QuickTime video.");
  }
  if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) {
    throw new Error("Videos must be smaller than 50MB.");
  }
}

export async function createVideoThumbnail(file: File): Promise<File> {
  validateVideoFile(file);
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.muted = true;
  video.playsInline = true;
  video.src = url;

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => { video.currentTime = Math.min(1, Math.max(0, video.duration * 0.1)); };
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error("We couldn't generate a thumbnail for this video."));
    });
    const scale = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.72));
    if (!blob) throw new Error("We couldn't generate a thumbnail for this video.");
    return new File([blob], `${safeBaseName(file.name)}-thumbnail.webp`, { type: "image/webp", lastModified: Date.now() });
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute("src");
    video.load();
  }
}
