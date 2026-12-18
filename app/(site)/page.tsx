import type { Metadata } from "next";
import Hero from "@/components/Hero";
import BusinessOverview from "@/components/BusinessOverview";
import HomeMenu from "@/components/HomeMenu";
import WhyChooseAmahs, { type WhyChooseSlide } from "@/components/WhyChooseAmahs";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import JsonLd from "@/components/JsonLd";
import { getCategories, getMenuItems } from "@/lib/data";
import { createPageMetadata, webPageStructuredData } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

// Menu and category data change rarely; revalidate once a minute instead of
// hitting Supabase on every request (this route reads cookies via the
// Supabase server client, which otherwise forces fully dynamic rendering).
export const revalidate = 60;

const title = "Amahs Kitchen | Authentic African Restaurant in Massachusetts";
const description = siteConfig.ownerName
  ? `${siteConfig.description} Founded and operated by ${siteConfig.ownerName}.`
  : siteConfig.description;

// Each reason is shown with a photo of the named dish (or another dish with a
// photo, if that one is gone).
const WHY_CHOOSE_AMAHS = [
  { reason: "Premium, fresh ingredients", dish: "Fried Rice with Shrimp (Large Tray)" },
  { reason: "Bold African flavors", dish: "Poulet DG" },
  { reason: "Clean, professional food prep", dish: "Fried Snails" },
  { reason: "Excellent customer service", dish: "Puff-Puff" },
];

export const metadata: Metadata = createPageMetadata({
  title,
  description,
  path: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [categories, items] = await Promise.all([getCategories(), getMenuItems()]);
  const itemsByCategory = new Map<string, typeof items>();
  for (const item of items) {
    if (!item.category_id) continue;
    const categoryItems = itemsByCategory.get(item.category_id) ?? [];
    categoryItems.push(item);
    itemsByCategory.set(item.category_id, categoryItems);
  }
  const compactItems = (categoryItems: typeof items) =>
    categoryItems.map((item) => ({
      ...item,
      menu_images: item.menu_images?.slice(0, 1),
      categories: undefined,
    }));
  const knownCategoryIds = new Set(categories.map((category) => category.id));
  const homeSections = categories
    .map((category) => ({
      category,
      items: compactItems(itemsByCategory.get(category.id) ?? []),
    }))
    .filter((section) => section.items.length > 0);
  const otherItems = compactItems(
    items.filter((item) => !item.category_id || !knownCategoryIds.has(item.category_id)),
  );
  if (otherItems.length > 0) {
    homeSections.push({
      category: { id: "other-menu-items", name: "More from the Menu", slug: "more", sort_order: Number.MAX_SAFE_INTEGER },
      items: otherItems,
    });
  }

  // Photos for the "Why choose Amahs Kitchen" slideshow come from the menu
  // itself, so they stay in step with the dishes and photos in the admin panel.
  const dishesWithPhotos = items.filter((item) => item.is_available && item.menu_images?.[0]?.url);
  const usedDishIds = new Set<string>();
  const whyChooseSlides: WhyChooseSlide[] = [];
  for (const { reason, dish } of WHY_CHOOSE_AMAHS) {
    const pick =
      dishesWithPhotos.find((item) => !usedDishIds.has(item.id) && item.name.trim().toLowerCase() === dish.toLowerCase()) ??
      dishesWithPhotos.find((item) => !usedDishIds.has(item.id));
    const image = pick?.menu_images?.[0]?.url;
    if (!pick || !image) break;
    usedDishIds.add(pick.id);
    whyChooseSlides.push({ reason, dishName: pick.name.trim(), image });
  }

  return (
    <>
      <JsonLd
        data={webPageStructuredData({
          name: title,
          description,
          path: "/",
          breadcrumbs: [{ name: "Home", path: "/" }],
        })}
      />
      <Preloader />
      <div className="bg-ink">
        <Hero />
        <BusinessOverview />
        <div>
          <HomeMenu sections={homeSections} />
          <WhyChooseAmahs slides={whyChooseSlides} />
          <Footer />
        </div>
      </div>
    </>
  );
}
