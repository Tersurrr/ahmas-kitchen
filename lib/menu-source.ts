/**
 * Turns the menu spreadsheet (a Google Sheet published as CSV, or the bundled
 * backup in data/menu.csv) into the menu used by every page.
 *
 * Sheet layout: one row per item size. Rows with the same Item name belong to one
 * dish; the first row of a dish holds its description, photo and yes/no settings.
 *
 *   Category | Item | Size | Price | Description | Photo | Available | Featured |
 *   DoorDash | Offer Sides | Add-on Side | Notes
 *
 * This file has no runtime imports so the tests can load it directly with Node.
 */
import type { Category, MenuItem, MenuItemOption, Video } from "./types";

/** Parses CSV text (RFC 4180: quoted fields, doubled quotes, CRLF or LF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const input = text.replace(/^﻿/, "");

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

/** Turns rows into objects keyed by the (lower-cased, trimmed) header names. */
export function rowsToRecords(rows: string[][]): Record<string, string>[] {
  if (rows.length === 0) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((r) => {
    const record: Record<string, string> = {};
    header.forEach((h, i) => {
      if (h) record[h] = (r[i] ?? "").replace(/\s+/g, " ").trim();
    });
    return record;
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function yes(value: string | undefined, fallback: boolean): boolean {
  const v = (value ?? "").trim().toLowerCase();
  if (!v) return fallback;
  return ["yes", "y", "true", "1", "x", "available", "in stock"].includes(v);
}

function price(value: string | undefined): number | null {
  const n = Number((value ?? "").replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/**
 * Only photos stored on the site itself ("/menu/...") or shared from Google Drive are
 * allowed; anything else is ignored so a typo can never break a page.
 */
export function photoUrl(value: string | undefined): string | null {
  const v = (value ?? "").trim();
  if (!v) return null;
  if (/^\/(?!\/)[\w\-./%]+$/.test(v) && !v.includes("..")) return v;
  try {
    const url = new URL(v);
    if (url.protocol !== "https:") return null;
    if (url.hostname === "drive.google.com" || url.hostname === "docs.google.com") {
      const id = url.pathname.match(/\/d\/([\w-]{10,})/)?.[1] ?? url.searchParams.get("id");
      return id && /^[\w-]{10,}$/.test(id) ? `https://lh3.googleusercontent.com/d/${id}` : null;
    }
    if (url.hostname === "lh3.googleusercontent.com") return url.toString();
  } catch {
    // Not a URL.
  }
  return null;
}

/** Video files on the site ("/media/...") or a direct https link to a video file. */
function mediaUrl(value: string | undefined): string | null {
  const v = (value ?? "").trim();
  if (!v) return null;
  if (/^\/(?!\/)[\w\-./%]+$/.test(v) && !v.includes("..")) return v;
  try {
    const url = new URL(v);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export type Menu = { categories: Category[]; items: MenuItem[] };

export function buildMenu(records: Record<string, string>[]): Menu {
  const categories: Category[] = [];
  const categoryBySlug = new Map<string, Category>();
  const items: MenuItem[] = [];
  const itemById = new Map<string, MenuItem>();

  for (const r of records) {
    const name = r["item"];
    const categoryName = r["category"];
    const amount = price(r["price"]);
    if (!name || amount === null) continue;

    const categorySlug = slugify(categoryName || "More from the Menu") || "more";
    let category = categoryBySlug.get(categorySlug);
    if (!category) {
      category = {
        id: categorySlug,
        name: categoryName || "More from the Menu",
        slug: categorySlug,
        sort_order: categories.length,
      };
      categories.push(category);
      categoryBySlug.set(categorySlug, category);
    }

    const id = slugify(name);
    if (!id) continue;
    let item = itemById.get(id);
    if (!item) {
      const photo = photoUrl(r["photo"]);
      item = {
        id,
        name,
        description: r["description"] || null,
        ingredients: null,
        price: amount,
        category_id: category.id,
        is_featured: yes(r["featured"], false),
        is_available: yes(r["available"], true),
        sort_order: items.length,
        menu_images: photo ? [{ id: `${id}-photo`, menu_item_id: id, url: photo, sort_order: 0 }] : [],
        menu_item_options: [],
        on_doordash: yes(r["doordash"], true),
        offers_sides: yes(r["offer sides"], false),
        is_addon_side: yes(r["add-on side"], false),
      };
      items.push(item);
      itemById.set(id, item);
    } else {
      // Extra size rows may also fill in details the first row left blank.
      if (!item.description && r["description"]) item.description = r["description"];
      const photo = photoUrl(r["photo"]);
      if (photo && !item.menu_images?.length) {
        item.menu_images = [{ id: `${id}-photo`, menu_item_id: id, url: photo, sort_order: 0 }];
      }
    }

    const size = r["size"];
    if (size) {
      const options = item.menu_item_options!;
      let optionId = `${id}--${slugify(size) || options.length}`;
      if (options.some((o) => o.id === optionId)) optionId += `-${options.length}`;
      const option: MenuItemOption = {
        id: optionId,
        menu_item_id: id,
        name: size,
        price: amount,
        sort_order: options.length,
        is_default: options.length === 0,
      };
      options.push(option);
      item.price = Math.min(item.price, amount);
    }
  }

  // Dishes marked "Offer Sides" get the add-on sides as optional choices.
  const sides = items
    .filter((i) => i.is_addon_side && i.is_available)
    .map((i) => {
      const first = i.menu_item_options?.[0];
      return {
        menuItemId: i.id,
        optionId: first?.id ?? null,
        optionName: first?.name,
        name: i.name,
        price: first?.price ?? i.price,
        on_doordash: i.on_doordash !== false,
      };
    });
  for (const item of items) {
    if (item.offers_sides) item.side_choices = sides.filter((s) => s.menuItemId !== item.id);
  }

  return { categories, items };
}

export function buildVideos(records: Record<string, string>[]): Video[] {
  const videos: Video[] = [];
  for (const r of records) {
    const url = mediaUrl(r["video"]);
    const title = r["title"];
    if (!url || !title || !yes(r["show"], true)) continue;
    const date = r["date"] && !Number.isNaN(Date.parse(r["date"])) ? r["date"] : "2026-07-12";
    videos.push({
      id: slugify(title) || String(videos.length),
      title,
      description: r["description"] || null,
      video_url: url,
      thumbnail_url: photoUrl(r["thumbnail"]),
      sort_order: videos.length,
      created_at: new Date(date).toISOString(),
    });
  }
  return videos;
}

export function menuFromCsv(text: string): Menu {
  return buildMenu(rowsToRecords(parseCsv(text)));
}

export function videosFromCsv(text: string): Video[] {
  return buildVideos(rowsToRecords(parseCsv(text)));
}
