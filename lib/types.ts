export type Category = {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
};

export type MenuImage = {
  id: string;
  menu_item_id: string;
  url: string;
  sort_order: number;
};

export type MenuItemOption = {
  id: string;
  menu_item_id: string;
  name: string;
  price: number;
  sort_order: number;
  is_default: boolean;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  ingredients: string | null;
  /** Legacy/base price, used only when the item has no options. */
  price: number;
  category_id: string | null;
  is_featured: boolean;
  is_available: boolean;
  sort_order: number;
  menu_images?: MenuImage[];
  categories?: Category | null;
  menu_item_options?: MenuItemOption[];
  /** Listed on the DoorDash delivery menu (sheet column "DoorDash"). */
  on_doordash?: boolean;
  /** Customers may add sides to this dish (sheet column "Offer Sides"). */
  offers_sides?: boolean;
  /** This item can be added as a side to other dishes (sheet column "Add-on Side"). */
  is_addon_side?: boolean;
  side_choices?: SideChoice[];
};

export type SideChoice = {
  menuItemId: string;
  optionId: string | null;
  optionName?: string;
  name: string;
  price: number;
  on_doordash: boolean;
};

export type Video = {
  id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  sort_order: number;
  created_at: string;
};

export type FulfillmentType = "pickup" | "delivery";

export type CartItem = {
  menuItemId: string;
  /** Selected option id, or null when the item has no options. Part of the cart line's identity. */
  optionId: string | null;
  optionName?: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
  specialInstructions?: string;
};
