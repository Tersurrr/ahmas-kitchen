# Amahs Kitchen: Google Sheet menu setup

The website no longer uses Supabase. The menu and kitchen videos are read from a Google
Sheet, and orders go straight to the owner's WhatsApp.

The menu photos and kitchen videos are now stored with the website in `public/menu/` and
`public/media/videos/`. A copy of the menu also ships with the website (`data/menu.csv` and
`data/videos.csv`). The site uses that copy until the sheet is connected, and again if Google
is ever unreachable, so the menu never goes blank.

## 1. Create the sheet (once, about 5 minutes)

1. Open Google Drive in the account the owner will use. Choose **New → File upload** and upload
   `docs/Amahs-Kitchen-Menu.xlsx`.
2. Open it and choose **File → Save as Google Sheets**. Work in the new Google Sheet from now on.
3. Choose **Share** and give the owner edit access.
4. Choose **File → Share → Publish to web**.
   - Under *Link*, pick the **Menu** tab and **Comma-separated values (.csv)**, then press
     **Publish**. Copy the link.
   - Do the same for the **Videos** tab and copy that link too.
   - Both links start with `https://docs.google.com/spreadsheets/d/e/...` and end in `output=csv`.

## 2. Connect it to the website

Add these environment variables wherever the site is hosted (Netlify: *Site configuration →
Environment variables*), then redeploy:

| Name | Value |
|---|---|
| `MENU_SHEET_CSV_URL` | the published link for the **Menu** tab |
| `VIDEOS_SHEET_CSV_URL` | the published link for the **Videos** tab |

Delete these old ones. They are no longer used:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

Edits to the sheet appear on the site within about 5 minutes. Google refreshes a published
sheet every few minutes, and the site checks for changes every minute or two.

## 3. Turn off Supabase (after step 2 is live)

1. Check that amahskitchen.com/menu and /videos show the menu, photos and videos.
2. If you need old orders for records, export them from the Supabase dashboard
   (Table editor → `orders` → Export to CSV). Order history is not kept on the new site;
   every order arrives in WhatsApp.
3. Pause or delete the Supabase project.

## What the owner edits

The **How to edit** tab in the sheet explains each column. In short:

- **One row per size.** Rows with the same *Item* name are one dish.
- **Photo:** keep the existing value, or paste a Google Drive share link set to
  "Anyone with the link can view". Other image links are ignored on purpose.
- **Available = no** shows the dish as Sold Out.
- **DoorDash = no** leaves the item off `/delivery-menu`. Use it for ingredients, spices and packs.
- **Offer Sides / Add-on Side** control the optional "Add a side" choices.
- **Yellow rows** have a *CHECK* note: a price or description to confirm.
- **New videos:** send them to the web developer to add to `public/media/videos/`.
  Drive and YouTube links can't play inside the site's video player.

## Pages

- `/menu`: the full menu for customers (all categories, including Catering and Pantry).
- `/delivery-menu`: the menu link to give DoorDash. It shows only hot, prepared food
  (items with DoorDash = yes) and every size and optional side. Search engines don't index it.

## Updating the backup copy (optional)

Every so often, download the Menu tab (**File → Download → CSV**) and replace `data/menu.csv`
in the repository. That keeps the fallback copy current. `npm test` checks that the file still
follows the DoorDash rules and that every photo it names exists.
