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

export type MenuCategoryId = "cookies" | "brownies";

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  note?: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  { id: "cookies", label: "Cookies" },
  { id: "brownies", label: "Brownies", note: "*Build a box of 4" },
];

export const MENU_ITEMS: MenuItem[] = [
  // Cookies
  {
    id: "cookie-choco-chip",
    category: "cookies",
    name: "Chocolate Chip",
    price: "75.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/menu/default/cookie/chocolate-chip.avif",
    hoverImage: "/assets/menu/hover/cookie/chocolate-chip.avif",
    alt: "Chocolate Chip freshly baked eggless cookie",
    hoverAlt: "Chocolate Chip cookie broken in half showing gooey chocolate chunks",
  },
  {
    id: "cookie-lotus-biscoff",
    category: "cookies",
    name: "Lotus Biscoff",
    price: "100 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/menu/default/cookie/lotus-biscoff.avif",
    hoverImage: "/assets/menu/hover/cookie/lotus-biscoff.avif",
    alt: "Lotus Biscoff freshly baked eggless cookie",
    hoverAlt: "Lotus Biscoff cookie broken in half with caramel spread",
  },
  {
    id: "cookie-red-velvet",
    category: "cookies",
    name: "Red Velvet",
    price: "90.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/menu/default/cookie/red-velvet.avif",
    hoverImage: "/assets/menu/hover/cookie/red-velvet.avif",
    alt: "Red Velvet freshly baked eggless cookie with white chocolate chunks",
    hoverAlt: "Red Velvet cookie broken in half showing white chocolate center",
  },
  {
    id: "cookie-double-chocolate",
    category: "cookies",
    name: "Double Chocolate",
    price: "90.0 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/menu/default/cookie/double-chocolate.avif",
    hoverImage: "/assets/menu/hover/cookie/double-chocolate.avif",
    alt: "Double Chocolate freshly baked eggless cookie",
    hoverAlt: "Double Chocolate cookie broken in half showing dark chocolate center",
  },
  {
    id: "cookie-nutella",
    category: "cookies",
    name: "Nutella",
    price: "110 ₹",
    subtitle: "Freshly Baked Cookie",
    image: "/assets/menu/default/cookie/nutella.avif",
    hoverImage: "/assets/menu/hover/cookie/nutella.avif",
    alt: "Nutella freshly baked eggless cookie",
    hoverAlt: "Nutella cookie broken in half showing melty hazelnut chocolate core",
  },

  // Brownies
  {
    id: "brownie-classic",
    category: "brownies",
    name: "Classic Brownie",
    price: "80.0 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/menu/default/brownie/classic.avif",
    hoverImage: "/assets/menu/hover/brownie/classic.avif",
    alt: "Classic eggless fudge brownie",
    hoverAlt: "Classic eggless fudge brownie cross-section",
  },
  {
    id: "brownie-oreo",
    category: "brownies",
    name: "Oreo Brownie",
    price: "90.0 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/menu/default/brownie/oreo.avif",
    hoverImage: "/assets/menu/hover/brownie/oreo.avif",
    alt: "Oreo eggless fudge brownie",
    hoverAlt: "Oreo eggless fudge brownie cross-section",
  },
  {
    id: "brownie-lotus-biscoff",
    category: "brownies",
    name: "Lotus Biscoff Brownie",
    price: "90.0 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/menu/default/brownie/lotus-biscoff.avif",
    hoverImage: "/assets/menu/hover/brownie/lotus-biscoff.avif",
    alt: "Lotus Biscoff eggless fudge brownie",
    hoverAlt: "Lotus Biscoff eggless fudge brownie cross-section",
  },
  {
    id: "brownie-nutella",
    category: "brownies",
    name: "Nutella Brownie",
    price: "110 ₹",
    subtitle: "100% Eggless Fudge Brownie",
    image: "/assets/menu/default/brownie/nutella.avif",
    hoverImage: "/assets/menu/hover/brownie/nutella.avif",
    alt: "Nutella eggless fudge brownie",
    hoverAlt: "Nutella eggless fudge brownie cross-section",
  },
];

export const HOME_BEST_SELLERS = MENU_ITEMS.slice(0, 3);
