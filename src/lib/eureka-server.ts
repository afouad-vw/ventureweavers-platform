import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { mergeProduct, PRODUCT_INFO, PRODUCTS, type Product, type ProductInfo, type ProductRow } from "@/lib/eureka";

/** Every Eureka product with the partners' edits (names, lines, logos, colours) from eureka_products. */
export const loadProducts = cache(async (): Promise<Record<Product, ProductInfo>> => {
  const out = { ...PRODUCT_INFO };
  if (!supabaseConfigured) return out;
  const supabase = await createClient();
  const { data } = await supabase.from("eureka_products").select("key, name, tagline, description, logo_url, mark_url, bg, fg, accent, accent_text");
  for (const p of PRODUCTS) out[p] = mergeProduct((data as ProductRow[] | null)?.find((r) => r.key === p), p);
  return out;
});
