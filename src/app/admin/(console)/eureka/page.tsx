import type { Metadata } from "next";
import { LinkTabs } from "@/components/ui/link-tabs";
import { PageHeader } from "@/components/ui/misc";
import { ThreadTag } from "@/components/ui/tag";
import { currentAdminBase, requireAdmin } from "@/lib/auth/guards";
import { can } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";
import { ProductDetails } from "./product-details";
import { adminWaitlist, qqLog, qqStages } from "@/lib/brickr/queries";
import { isProduct, PRODUCT_INFO, PRODUCTS, type ProductRow } from "@/lib/eureka";
import { LogManager, StagesManager, WaitlistTable } from "./eureka-admin";

export const metadata: Metadata = { title: "Eureka admin" };

export default async function AdminEurekaPage({ searchParams }: { searchParams: Promise<{ product?: string; tab?: string }> }) {
  const admin = await requireAdmin("quidquo.view");
  const base = await currentAdminBase();
  const { product: rawProduct, tab: raw } = await searchParams;
  const product = isProduct(rawProduct) ? rawProduct : "quidquo";
  const tab = raw === "log" || raw === "waitlist" || raw === "details" ? raw : "stages";
  const supabase = await createClient();
  const [stages, log, waitlist, { data: row }] = await Promise.all([qqStages(product), qqLog(product, true), adminWaitlist(product),
    supabase.from("eureka_products").select("key, name, tagline, description, logo_url, mark_url, bg, fg, accent, accent_text").eq("key", product).maybeSingle()]);
  const name = PRODUCT_INFO[product].name;
  const href = (p: string, t: string) => {
    const q = new URLSearchParams();
    if (p !== "quidquo") q.set("product", p);
    if (t !== "stages") q.set("tab", t);
    const s = q.toString();
    return `${base}/eureka${s ? `?${s}` : ""}`;
  };
  return (
    <>
      <PageHeader above={<ThreadTag thread="QuidQuo" />} title="Eureka" description="Our products lab: QuidQuo, Handlr and BLong. Each product has its own details, stages, build log and waiting list." />
      <LinkTabs
        label="Products"
        value={product}
        hrefFor={(v) => href(v, "stages")}
        items={PRODUCTS.map((p) => ({ value: p, label: PRODUCT_INFO[p].name }))}
      />
      <LinkTabs
        label={`${name} sections`}
        value={tab}
        hrefFor={(v) => href(product, v)}
        items={[
          { value: "stages", label: "Stages", count: stages.length },
          { value: "log", label: "Build log", count: log.length },
          { value: "waitlist", label: "Waitlist", count: waitlist.length },
          { value: "details", label: "Details & logo" },
        ]}
      />
      {tab === "stages" ? <StagesManager key={`s-${product}`} product={product} stages={stages} /> : null}
      {tab === "log" ? <LogManager key={`l-${product}`} product={product} entries={log} /> : null}
      {tab === "details" && row ? <ProductDetails key={`d-${product}`} product={product} row={row as ProductRow} canEdit={can(admin, "quidquo.manage")} /> : null}
      {tab === "waitlist" ? <WaitlistTable key={`w-${product}`} product={product} rows={waitlist} /> : null}
    </>
  );
}
