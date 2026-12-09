import { cn } from "@/lib/cn";
import type { ProductInfo } from "@/lib/eureka";

/** A product's main logo, sized by its height, drawn for the product's own banner colours. No logo: its name as a text logo. */
export function ProductLogo({ info, height, className }: { info: ProductInfo; height: number; className?: string }) {
  if (!info.logo.main) {
    return (
      <span className={cn("font-display font-bold leading-none tracking-tight", className)} style={{ fontSize: Math.round(height * 0.86), color: info.brand.fg }}>
        {info.name}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- logo, sized by its height
  return <img src={info.logo.main} alt={info.name} style={{ height: Math.round(height * info.logoScale) }} className={cn("w-auto max-w-full", className)} />;
}

/** The product's banner: its main logo on its own brand background. */
export function ProductBanner({ info, className, children }: { info: ProductInfo; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("relative overflow-hidden", className)} style={{ backgroundColor: info.brand.bg, color: info.brand.fg }}>
      {children}
    </div>
  );
}
