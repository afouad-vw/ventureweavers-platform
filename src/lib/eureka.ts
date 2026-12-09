/** Eureka: VentureWeavers' products lab. Each product has its own stages, build log and waiting list.
 * These are the defaults; partners edit names, lines, logos and colours in Admin › Eureka (eureka_products, see eureka-server.ts). */

export const PRODUCTS = ["quidquo", "handlr", "blong"] as const;
export type Product = (typeof PRODUCTS)[number];

export type ProductInfo = {
  key: Product;
  name: string;
  tagline: string;
  description: string;
  /** Waiting-list roles, in order (the database checks the same list). */
  roles: readonly string[];
  /** The main logo for the product's own banner and a white mark for the app's icons; empty = the name as a text logo. */
  logo: { main: string; markWhite: string };
  /** The product's own brand colours, used for its banner and progress (not Eureka's violet). */
  brand: { bg: string; fg: string; muted: string; accent: string; accentText: string };
  /** How tall the main logo is drawn relative to the others, so the wordmarks look the same size. */
  logoScale: number;
};

export const PRODUCT_INFO: Record<Product, ProductInfo> = {
  quidquo: {
    key: "quidquo",
    name: "QuidQuo",
    tagline: "AI for capital formation",
    description: "AI for raising capital, built in the open. Follow every stage and be first in when it opens.",
    roles: ["Founder raising capital", "Investor or angel", "Ecosystem partner"],
    // QuidQuo's full-colour logo sits on its carbon background; lime is its accent.
    logo: { main: "/brand/products/quidquo/horizontal-on-dark.svg", markWhite: "/brand/products/quidquo/mark-mono-bone.svg" },
    brand: { bg: "#0A0B0A", fg: "#F4F6EE", muted: "rgb(244 246 238 / 0.7)", accent: "#A8E01F", accentText: "#0A0B0A" },
    logoScale: 1,
  },
  handlr: {
    key: "handlr",
    name: "Handlr",
    tagline: "AI executive assistant",
    description: "An AI executive assistant for professionals and businesses, built in the open. Follow every stage and be first in when it opens.",
    roles: ["Professional", "Business owner or team", "Executive assistant or operations"],
    // Handlr's main logo (near-black wordmark, violet dots) sits on white; its violet is the accent.
    logo: { main: "/brand/products/handlr/logo.svg", markWhite: "/brand/products/handlr/mark-white.svg" },
    brand: { bg: "#FFFFFF", fg: "#0A0A0B", muted: "rgb(10 10 11 / 0.62)", accent: "#6A00FF", accentText: "#FFFFFF" },
    logoScale: 0.78,
  },
  blong: {
    key: "blong",
    name: "BLong",
    tagline: "Community platform",
    description: "A community platform for ecosystems and organisations, white-labelled under your brand. Follow every stage and be first in when it opens.",
    roles: ["Organisation", "Community builder", "Member"],
    // No logo yet: the name is drawn as a text logo until partners upload one in Admin › Eureka.
    logo: { main: "", markWhite: "" },
    brand: { bg: "#0D1517", fg: "#F3F8F5", muted: "rgb(243 248 245 / 0.68)", accent: "#29BE9C", accentText: "#052A24" },
    logoScale: 1,
  },
};

/** A product's details as stored in eureka_products (what partners can edit). */
export type ProductRow = {
  key: string; name: string; tagline: string; description: string; logo_url: string | null; mark_url: string | null;
  bg: string; fg: string; accent: string; accent_text: string;
};

const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ");

/** The defaults above with the partners' edits on top. */
export function mergeProduct(row: ProductRow | null | undefined, product: Product): ProductInfo {
  const base = PRODUCT_INFO[product];
  if (!row) return base;
  const editedLogo = row.logo_url !== base.logo.main;
  return {
    ...base,
    name: row.name || base.name,
    tagline: row.tagline || base.tagline,
    description: row.description || base.description,
    logo: { main: row.logo_url ?? "", markWhite: row.mark_url ?? "" },
    brand: { bg: row.bg, fg: row.fg, muted: `rgb(${hexRgb(row.fg)} / 0.68)`, accent: row.accent, accentText: row.accent_text },
    logoScale: editedLogo ? 1 : base.logoScale,
  };
}

export function isProduct(v: unknown): v is Product {
  return typeof v === "string" && (PRODUCTS as readonly string[]).includes(v);
}

export function productName(p: string | null | undefined): string {
  return isProduct(p) ? PRODUCT_INFO[p].name : "QuidQuo";
}

export function productHref(p: Product, tab?: "waitlist"): string {
  return `/eureka/${p}${tab ? `?tab=${tab}` : ""}`;
}
