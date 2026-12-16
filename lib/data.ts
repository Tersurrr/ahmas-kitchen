import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import type { Category, MenuItem, Video } from "@/lib/types";
import { menuFromCsv, videosFromCsv, type Menu } from "@/lib/menu-source";

/**
 * Menu and videos come from a Google Sheet published to the web as CSV:
 *   MENU_SHEET_CSV_URL   – the "Menu" tab
 *   VIDEOS_SHEET_CSV_URL – the "Videos" tab
 * If a URL is not set, or the sheet cannot be read or looks broken, the copy bundled
 * with the site (data/menu.csv, data/videos.csv) is used so the site never goes blank.
 * See docs/GOOGLE-SHEET-SETUP.md.
 */

/** How long (seconds) a fetched sheet is reused before Google is asked again. */
const SHEET_REVALIDATE_SECONDS = 120;

function sheetUrl(value: string | undefined): string | null {
  const v = value?.trim();
  if (!v) return null;
  try {
    const url = new URL(v);
    return url.protocol === "https:" && url.hostname === "docs.google.com" ? url.toString() : null;
  } catch {
    return null;
  }
}

async function fetchSheet(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const response = await fetch(url, {
      next: { revalidate: SHEET_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return null;
    const text = await response.text();
    // A sheet that is not published returns an HTML sign-in page instead of CSV.
    return /^\s*</.test(text) ? null : text;
  } catch {
    return null;
  }
}

async function bundled(file: string): Promise<string> {
  return readFile(path.join(process.cwd(), "data", file), "utf8");
}

export const getMenu = cache(async (): Promise<Menu> => {
  const remote = await fetchSheet(sheetUrl(process.env.MENU_SHEET_CSV_URL));
  if (remote) {
    const menu = menuFromCsv(remote);
    if (menu.items.length > 0) return menu;
  }
  try {
    return menuFromCsv(await bundled("menu.csv"));
  } catch {
    return { categories: [], items: [] };
  }
});

export async function getCategories(): Promise<Category[]> {
  return (await getMenu()).categories;
}

export async function getMenuItems(): Promise<MenuItem[]> {
  return (await getMenu()).items;
}

export async function getFeaturedMenuItems(): Promise<MenuItem[]> {
  const items = await getMenuItems();
  const featured = items.filter((i) => i.is_featured);
  return featured.length > 0 ? featured : items.slice(0, 8);
}

export const getVideos = cache(async (): Promise<Video[]> => {
  const remote = await fetchSheet(sheetUrl(process.env.VIDEOS_SHEET_CSV_URL));
  if (remote) {
    const videos = videosFromCsv(remote);
    if (videos.length > 0) return videos;
  }
  try {
    return videosFromCsv(await bundled("videos.csv"));
  } catch {
    return [];
  }
});
