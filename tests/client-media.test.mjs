import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  IMAGE_INPUT_ACCEPT,
  UNSUPPORTED_IMAGE_MESSAGE,
  detectImageType,
  prepareImageForUpload,
  sniffImageType,
} from "../lib/client-media.ts";

const ascii = (text) => [...text].map((character) => character.charCodeAt(0));
const be32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
/** The opening "ftyp" box of a HEIC, AVIF or MP4 file. */
const ftyp = (major, ...compatible) =>
  new Uint8Array([
    ...be32(16 + 4 * compatible.length),
    ...ascii("ftyp"),
    ...ascii(major),
    0, 0, 0, 0,
    ...compatible.flatMap(ascii),
  ]);
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...ascii("JFIF"), 0x00]);

test("photo types are recognised from their first bytes", () => {
  assert.equal(sniffImageType(jpeg), "image/jpeg");
  assert.equal(sniffImageType(new Uint8Array([0x89, ...ascii("PNG\r\n"), 0x1a, 0x0a])), "image/png");
  assert.equal(sniffImageType(new Uint8Array(ascii("GIF89a"))), "image/gif");
  assert.equal(sniffImageType(new Uint8Array([...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBPVP8 ")])), "image/webp");
  // An iPhone photo: recent iOS versions list Apple's own brands next to the standard ones.
  assert.equal(sniffImageType(ftyp("heic", "mif1", "MiHE", "MiPr", "miaf", "MiHB", "heic")), "image/heic");
  assert.equal(sniffImageType(ftyp("avif", "avif", "mif1", "miaf")), "image/avif");
  assert.equal(sniffImageType(ftyp("mif1", "mif1", "avif")), "image/avif");
  assert.equal(sniffImageType(ftyp("isom", "isom", "mp41")), null);
  assert.equal(sniffImageType(new Uint8Array(ascii("<svg xmlns="))), null);
  assert.equal(sniffImageType(new Uint8Array()), null);
});

test("a photo reported with no type or a wrong name is still recognised", async () => {
  assert.equal(await detectImageType(new File([jpeg], "photo", { type: "" })), "image/jpeg");
  assert.equal(await detectImageType(new File([jpeg], "photo.png", { type: "image/png" })), "image/jpeg");
});

test("iPhone photos are recognised by name or type when their bytes are unfamiliar", async () => {
  assert.equal(await detectImageType(new File(["????????????"], "IMG_0001.HEIC", { type: "" })), "image/heic");
  assert.equal(await detectImageType(new File(["????????????"], "photo", { type: "image/heif" })), "image/heic");
});

test("files that are not photos are refused with a message saying what to choose", async () => {
  const notPhotos = [
    new File(["hello"], "notes.jpg", { type: "image/jpeg" }),
    new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], "logo.svg", { type: "image/svg+xml" }),
    new File([ftyp("isom", "isom", "mp41")], "clip.mp4", { type: "video/mp4" }),
  ];
  for (const file of notPhotos) {
    await assert.rejects(prepareImageForUpload(file), { message: UNSUPPORTED_IMAGE_MESSAGE });
  }
  await assert.rejects(prepareImageForUpload(new File([], "empty.jpg", { type: "image/jpeg" })), /empty/);
});

test("small photos are uploaded unchanged, labelled with the type their bytes show", async () => {
  const misnamed = new File([jpeg], "IMG_0002.png", { type: "" });
  const prepared = await prepareImageForUpload(misnamed);
  assert.equal(prepared.type, "image/jpeg");
  assert.equal(prepared.name, "img_0002.jpg");
  assert.deepEqual(new Uint8Array(await prepared.arrayBuffer()), jpeg);

  const typed = new File([jpeg], "IMG_0003.JPG", { type: "image/jpeg" });
  assert.equal(await prepareImageForUpload(typed), typed);
});

test("photo pickers offer iPhone photos, converted without allowing eval", async () => {
  assert.match(IMAGE_INPUT_ACCEPT, /\.heic/);
  const [media, proxy] = await Promise.all([
    readFile(new URL("../lib/client-media.ts", import.meta.url), "utf8"),
    readFile(new URL("../proxy.ts", import.meta.url), "utf8"),
  ]);
  // The default heic-to build needs 'unsafe-eval'; only its CSP-safe build may be loaded.
  assert.match(media, /import\("heic-to\/csp"\)/);
  assert.doesNotMatch(media, /["']heic-to["']/);
  // The converter runs in a blob: worker, and eval stays limited to local development.
  assert.match(proxy, /"worker-src 'self' blob:"/);
  assert.match(proxy, /NODE_ENV === "development" \? " 'unsafe-eval'" : ""/);
});
