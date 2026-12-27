export interface MenuItem {
  id: string;
  category: MenuCategoryId;
  name: string;
  price: string;
  subtitle: string;
  image: string;
  hoverImage?: string;
  alt: string;
  hoverAlt?: string;
  isPhotoFill?: boolean;
}

export type MenuCategoryId =
  | "cookies"
  | "cookie-tins"
  | "brownies"
  | "brookies"
  | "korean-buns"
  | "cheesecakes";

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  note?: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: "cookies", label: "Cookies" },
  { id: "cookie-tins", label: "Cookie Tins" },
  { id: "brownies", label: "Brownies", note: "*Build a box of 4" },
  { id: "brookies", label: "Brookies" },
  { id: "korean-buns", label: "Korean Buns" },
  { id: "cheesecakes", label: "Cheesecakes" },
];

export const MENU_ITEMS: MenuItem[] = [
  // Cookies
  {
    id: "cookie-choco-chip",
    category: "cookies",
    name: "Chocolate Chip",
    price: "75.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/choco-chip.avif",
    hoverImage: "/assets/best_sellers/choco-chip-hover.avif",
    alt: "Chocolate Chip freshly baked eggless cookie",
    hoverAlt: "Chocolate Chip cookie broken in half showing gooey chocolate chunks",
  },
  {
    id: "cookie-lotus-biscoff",
    category: "cookies",
    name: "Lotus Biscoff",
    price: "100 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/lotus-biscoff.avif",
    hoverImage: "/assets/best_sellers/lotus-biscoff-hover.avif",
    alt: "Lotus Biscoff freshly baked eggless cookie",
    hoverAlt: "Lotus Biscoff cookie broken in half with caramel spread",
  },
  {
    id: "cookie-red-velvet",
    category: "cookies",
    name: "Red Velvet",
    price: "90.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/red-velvet.avif",
    hoverImage: "/assets/best_sellers/red-velvet-hover.avif",
    alt: "Red Velvet freshly baked eggless cookie with white chocolate chunks",
    hoverAlt: "Red Velvet cookie broken in half showing white chocolate center",
  },
  {
    id: "cookie-nutella",
    category: "cookies",
    name: "Nutella",
    price: "110 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/best_sellers/choco-chip-hover.avif",
    hoverImage: "/assets/best_sellers/choco-chip.avif",
    alt: "Nutella stuffed freshly baked eggless cookie",
    hoverAlt: "Nutella freshly baked cookie",
  },
  {
    id: "cookie-double-chocolate",
    category: "cookies",
    name: "Double Chocolate",
    price: "90.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/why-sugarmoon/small-batch-cookies.avif",
    alt: "Double Chocolate freshly baked eggless cookie",
    isPhotoFill: true,
  },

  // Cookie Tins
  {
    id: "tin-choco-chip",
    category: "cookie-tins",
    name: "Chocolate Chip Tin",
    price: "499 ₹",
    subtitle: "Assorted Cookie Tin",
    image: "/assets/baked-stack/cookie-stack.avif",
    alt: "Chocolate Chip Cookie Tin",
  },
  {
    id: "tin-red-velvet",
    category: "cookie-tins",
    name: "Red Velvet Tin",
    price: "525 ₹",
    subtitle: "Assorted Cookie Tin",
    image: "/assets/best_sellers/red-velvet.avif",
    hoverImage: "/assets/best_sellers/red-velvet-hover.avif",
    alt: "Red Velvet Cookie Tin",
  },
  {
    id: "tin-double-choco",
    category: "cookie-tins",
    name: "Double Choco Tin",
    price: "525 ₹",
    subtitle: "Assorted Cookie Tin",
    image: "/assets/why-sugarmoon/small-batch-cookies.avif",
    alt: "Double Choco Cookie Tin",
    isPhotoFill: true,
  },
  {
    id: "tin-lotus-biscoff",
    category: "cookie-tins",
    name: "Lotus Biscoff Tin",
    price: "549 ₹",
    subtitle: "Assorted Cookie Tin",
    image: "/assets/best_sellers/lotus-biscoff.avif",
    hoverImage: "/assets/best_sellers/lotus-biscoff-hover.avif",
    alt: "Lotus Biscoff Cookie Tin",
  },
  {
    id: "tin-nutella",
    category: "cookie-tins",
    name: "Nutella Tin",
    price: "599 ₹",
    subtitle: "Assorted Cookie Tin",
    image: "/assets/baked-stack/cookie-stack.avif",
    alt: "Nutella Cookie Tin",
  },

  // Brownies
  {
    id: "brownie-classic",
    category: "brownies",
    name: "Classic Brownie",
    price: "80.0 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Classic eggless fudge brownie",
    isPhotoFill: true,
  },
  {
    id: "brownie-oreo",
    category: "brownies",
    name: "Oreo Brownie",
    price: "90.0 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Oreo eggless fudge brownie",
    isPhotoFill: true,
  },
  {
    id: "brownie-lotus-biscoff",
    category: "brownies",
    name: "Lotus Biscoff Brownie",
    price: "90.0 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/best_sellers/lotus-biscoff-hover.avif",
    alt: "Lotus Biscoff eggless fudge brownie",
  },
  {
    id: "brownie-nutella",
    category: "brownies",
    name: "Nutella Brownie",
    price: "110 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Nutella eggless fudge brownie",
    isPhotoFill: true,
  },

  // Brookies
  {
    id: "brookie-box-4",
    category: "brookies",
    name: "Brookies (Box of 4)",
    price: "480 ₹",
    subtitle: "Half Cookie, Half Brownie",
    image: "/assets/baked-stack/cookie-stack.avif",
    alt: "Brookies Box of 4",
  },
  {
    id: "brookie-box-6",
    category: "brookies",
    name: "Brookies (Box of 6)",
    price: "720 ₹",
    subtitle: "Half Cookie, Half Brownie",
    image: "/assets/baked-stack/cookie-stack.avif",
    alt: "Brookies Box of 6",
  },

  // Korean Buns
  {
    id: "bun-classic-cream-cheese",
    category: "korean-buns",
    name: "Classic Cream Cheese",
    price: "130 ₹",
    subtitle: "Korean Cream Cheese Bun",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Classic Cream Cheese Korean Bun",
    isPhotoFill: true,
  },
  {
    id: "bun-pesto-cream-cheese",
    category: "korean-buns",
    name: "Pesto Cream Cheese",
    price: "150 ₹",
    subtitle: "Korean Cream Cheese Bun",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Pesto Cream Cheese Korean Bun",
    isPhotoFill: true,
  },
  {
    id: "bun-paneer-tikka",
    category: "korean-buns",
    name: "Paneer Tikka & Chutney",
    price: "180 ₹",
    subtitle: "Korean Cream Cheese Bun",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Paneer Tikka & Chutney Korean Bun",
    isPhotoFill: true,
  },

  // Cheesecakes
  {
    id: "cheesecake-classic",
    category: "cheesecakes",
    name: "Classic Slice",
    price: "180 ₹",
    subtitle: "Creamy Eggless Cheesecake",
    image: "/assets/why-sugarmoon/eggless-treats.avif",
    alt: "Classic Eggless Cheesecake Slice",
    isPhotoFill: true,
  },
  {
    id: "cheesecake-nutella-biscoff",
    category: "cheesecakes",
    name: "Nutella / Biscoff",
    price: "200 ₹",
    subtitle: "Creamy Eggless Cheesecake",
    image: "/assets/best_sellers/lotus-biscoff.avif",
    alt: "Nutella or Biscoff Eggless Cheesecake Slice",
  },
];

export const HOME_BEST_SELLERS = MENU_ITEMS.slice(0, 3);
