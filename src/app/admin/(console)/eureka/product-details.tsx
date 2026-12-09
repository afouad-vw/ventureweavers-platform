"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { useRunner } from "@/components/admin/crud";
import { ProductBanner, ProductLogo } from "@/components/eureka/product-logo";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { TextArea, TextField } from "@/components/ui/field";
import { mergeProduct, type Product, type ProductRow } from "@/lib/eureka";
import { uploadFile } from "@/lib/upload-client";
import { saveProductDetails } from "./actions";

/** Admin › Eureka › Details: what members see for a product (name, line, description, logos, brand colours). */
export function ProductDetails({ product, row, canEdit }: { product: Product; row: ProductRow; canEdit: boolean }) {
  const router = useRouter();
  const { pending, error, setError, run } = useRunner();
  const [v, setV] = useState(row);
  const [busy, setBusy] = useState<"" | "logo_url" | "mark_url">("");
  const set = (k: keyof ProductRow, val: string | null) => setV((x) => ({ ...x, [k]: val }));
  const preview = mergeProduct(v, product);

  const upload = async (field: "logo_url" | "mark_url", file: File) => {
    setBusy(field);
    const r = await uploadFile("product-logos", file);
    setBusy("");
    if (r.ok && r.file.url) { set(field, r.file.url); setError(null); } else if (!r.ok) setError(r.error);
  };
  const logoProps = { v, canEdit, busy, onUpload: upload, onRemove: (f: "logo_url" | "mark_url") => set(f, null) };

  return (
    <div className="grid gap-4 desk:grid-cols-[minmax(0,1fr)_320px]">
      <Card>
        <CardHeader title="What members see" />
        <form className="flex flex-col gap-3" onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          fd.set("product", product);
          fd.set("logo_url", v.logo_url ?? "");
          fd.set("mark_url", v.mark_url ?? "");
          run(() => saveProductDetails(fd), () => router.refresh());
        }}>
          <fieldset disabled={!canEdit} className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Name" name="name" value={v.name} onChange={(e) => set("name", e.target.value)} required maxLength={40} />
              <TextField label="Short line" name="tagline" value={v.tagline} onChange={(e) => set("tagline", e.target.value)} required maxLength={80} />
            </div>
            <TextArea label="Description" name="description" value={v.description} onChange={(e) => set("description", e.target.value)} required maxLength={400} rows={3} />
            <LogoField {...logoProps} field="logo_url" label="Main logo" hint="Shown on the product's banner. PNG, SVG or WebP up to 2 MB. Without one, the name is shown as a text logo." />
            <LogoField {...logoProps} field="mark_url" label="White mark" hint="A small white mark for the app's icon row. Optional." />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {([["bg", "Background"], ["fg", "Text"], ["accent", "Accent"], ["accent_text", "Text on accent"]] as const).map(([k, l]) => (
                <label key={k} className="flex flex-col gap-1.5 text-[12.5px] font-bold text-muted">
                  {l}
                  <span className="flex items-center gap-2">
                    <input type="color" aria-label={`${l} colour`} value={v[k]} onChange={(e) => set(k, e.target.value.toUpperCase())} className="h-9 w-10 cursor-pointer rounded border border-line bg-transparent" />
                    <input name={k} value={v[k]} onChange={(e) => set(k, e.target.value)} pattern="#[0-9A-Fa-f]{6}" className="h-9 w-full min-w-0 rounded-lg border border-line bg-transparent px-2 text-[13px]" />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {error ? <p role="alert" className="rounded-lg bg-bad-bg px-3 py-2 text-[13px] font-bold text-bad-fg">{error}</p> : null}
          {canEdit ? <Button type="submit" className="self-start" disabled={pending || !!busy}>{pending ? "Saving…" : "Save details"}</Button> : null}
        </form>
      </Card>
      <Card>
        <CardHeader title="Preview" />
        <ProductBanner info={preview} className="flex h-[130px] items-center justify-center rounded-xl">
          <ProductLogo info={preview} height={42} />
        </ProductBanner>
        <b className="text-[14px]">{preview.name}<span className="font-semibold text-faint"> · {preview.tagline}</span></b>
        <span className="inline-flex self-start rounded-full px-3 py-1 text-[12px] font-bold" style={{ backgroundColor: preview.brand.accent, color: preview.brand.accentText }}>In development</span>
      </Card>
    </div>
  );
}

function LogoField({ v, field, label, hint, canEdit, busy, onUpload, onRemove }: {
  v: ProductRow; field: "logo_url" | "mark_url"; label: string; hint: string; canEdit: boolean; busy: string;
  onUpload: (f: "logo_url" | "mark_url", file: File) => void; onRemove: (f: "logo_url" | "mark_url") => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12.5px] font-bold text-muted">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid h-12 min-w-24 place-items-center rounded-lg border border-line px-3" style={{ backgroundColor: field === "mark_url" ? "#0d1517" : v.bg }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- logo preview */}
          {v[field] ? <img src={v[field]!} alt="" className="h-7 w-auto max-w-[160px]" /> : <span className="text-[12px] text-faint">Text logo</span>}
        </span>
        {canEdit ? (
          <>
            <input ref={input} type="file" accept=".png,.svg,.webp" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onUpload(field, file);
            }} />
            <Button variant="secondary" size="sm" disabled={!!busy} onClick={() => input.current?.click()}><Upload size={14} aria-hidden="true" />{busy === field ? "Uploading…" : "Upload"}</Button>
            {v[field] ? <Button variant="ghost" size="sm" onClick={() => onRemove(field)}><X size={14} aria-hidden="true" />Remove</Button> : null}
          </>
        ) : null}
      </div>
      <span className="text-[12px] text-faint">{hint}</span>
    </div>
  );
}
