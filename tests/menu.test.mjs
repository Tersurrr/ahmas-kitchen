import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { test } from "node:test";
import { menuFromCsv, parseCsv, photoUrl, videosFromCsv } from "../lib/menu-source.ts";

const header = "Category,Item,Size,Price,Description,Photo,Available,Featured,DoorDash,Offer Sides,Add-on Side,Notes";

test("CSV parsing handles quotes, commas, doubled quotes and CRLF", () => {
  const rows = parseCsv('a,b\r\n"x, y","say ""hi"""\r\n\r\n');
  assert.deepEqual(rows, [["a", "b"], ["x, y", 'say "hi"']]);
});

test("rows with the same item become one dish with sizes", () => {
  const menu = menuFromCsv(
    [
      header,
      "Soups,Ndole,Bowl,$26,Peanut stew,/menu/ndole.webp,yes,yes,yes,yes,,",
      "Soups,Ndole,Large Tray,350,,,,,,,,",
      "Side Items,White Rice,Side,4,,,,,,,yes,",
      "Side Items,Bobolo,Side,7,,,no,,,,yes,",
    ].join("\n")
  );
  assert.deepEqual(menu.categories.map((c) => c.name), ["Soups", "Side Items"]);
  const ndole = menu.items.find((i) => i.id === "ndole");
  assert.deepEqual(ndole.menu_item_options.map((o) => [o.name, o.price]), [["Bowl", 26], ["Large Tray", 350]]);
  assert.equal(ndole.is_featured, true);
  assert.equal(ndole.menu_images[0].url, "/menu/ndole.webp");
  // Only available add-on sides are offered.
  assert.deepEqual(ndole.side_choices.map((s) => s.name), ["White Rice"]);
});

test("bad prices and missing names are skipped instead of breaking the menu", () => {
  const menu = menuFromCsv([header, "Soups,,Bowl,5", "Soups,Okra Soup,Bowl,abc", "Soups,Eru,Bowl,30"].join("\n"));
  assert.deepEqual(menu.items.map((i) => i.name), ["Eru"]);
});

test("only site photos and Google Drive photos are accepted", () => {
  assert.equal(photoUrl("/menu/eru.webp"), "/menu/eru.webp");
  assert.equal(
    photoUrl("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing"),
    "https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOp"
  );
  assert.equal(photoUrl("javascript:alert(1)"), null);
  assert.equal(photoUrl("//evil.test/x.png"), null);
  assert.equal(photoUrl("/menu/../../etc/passwd"), null);
  assert.equal(photoUrl("https://evil.test/x.png"), null);
});

test("the bundled menu meets DoorDash's menu rules", async () => {
  const menu = menuFromCsv(await readFile(new URL("../data/menu.csv", import.meta.url), "utf8"));
  const pantry = menu.categories.find((c) => /pantry|ingredient/i.test(c.name));
  const onDoorDash = menu.items.filter((i) => i.on_doordash !== false && i.is_available);
  // Raw ingredients never go to DoorDash.
  assert.equal(onDoorDash.some((i) => i.category_id === pantry?.id), false);
  // At least 8 main dishes (not sides, drinks or sauces).
  const mainCategories = new Set(
    menu.categories.filter((c) => /soup|traditional|main/i.test(c.name)).map((c) => c.id)
  );
  assert.ok(onDoorDash.filter((i) => mainCategories.has(i.category_id)).length >= 8);
  // No prices hidden inside descriptions (they confused the DoorDash review).
  for (const item of menu.items) assert.doesNotMatch(item.description ?? "", /\$\d/, item.name);
  // Every photo the menu points at exists.
  for (const item of menu.items) {
    const url = item.menu_images?.[0]?.url;
    if (url?.startsWith("/")) await access(new URL(`../public${url}`, import.meta.url));
  }
});

test("the bundled videos point at files that exist", async () => {
  const videos = videosFromCsv(await readFile(new URL("../data/videos.csv", import.meta.url), "utf8"));
  assert.ok(videos.length > 0);
  for (const video of videos) {
    await access(new URL(`../public${video.video_url}`, import.meta.url));
    if (video.thumbnail_url) await access(new URL(`../public${video.thumbnail_url}`, import.meta.url));
  }
});
