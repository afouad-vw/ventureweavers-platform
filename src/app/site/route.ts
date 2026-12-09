import { hostConfig } from "@/lib/hosts";
import { PAGE_HTML } from "./page-html";

// The landing page (ventureweavers.com): the particle-field website, served as one static page.
// The page and its files come from the design preview via scripts/landing-sync.mjs (files in public/web).

export const dynamic = "force-static";

const TITLE = "VentureWeavers | Weaving MENA's venture ecosystem together";
const DESCRIPTION =
  "Shows, venture education, fractional leadership and a products lab from Ahmed Fouad and Karim Hemdan, plus Venture Ecosystem-as-a-Service for organisations. Cairo, across MENA.";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function page() {
  const cfg = hostConfig();
  const site = `https://${cfg.site}`;
  const app = `https://${cfg.app}`;
  const org = `${site}/#organization`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: "VentureWeavers",
        url: `${site}/`,
        logo: { "@type": "ImageObject", url: `${site}/brand/icon-512.png`, width: 512, height: 512 },
        image: `${site}/images/og-logo.png`,
        description: DESCRIPTION,
        email: "info@ventureweavers.com",
        address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
        areaServed: "Middle East and North Africa",
        founders: [
          { "@type": "Person", name: "Ahmed Fouad", jobTitle: "Founding Partner", sameAs: ["https://www.linkedin.com/in/ahmed-fouad-azm"] },
          { "@type": "Person", name: "Karim Hemdan", jobTitle: "Founding Partner", sameAs: ["https://www.linkedin.com/in/karim-hemdan"] },
        ],
        sameAs: ["https://www.linkedin.com/company/ventureweavers", "https://www.instagram.com/ventureweavers", "https://www.youtube.com/@Venture_Weavers"],
      },
      { "@type": "WebSite", "@id": `${site}/#website`, url: `${site}/`, name: "VentureWeavers", inLanguage: "en", publisher: { "@id": org } },
    ],
  };
  const img = `${site}/images/og-logo.png`;
  const head = [
    `<title>${esc(TITLE)}</title>`,
    `<meta name="description" content="${esc(DESCRIPTION)}">`,
    `<link rel="canonical" href="${site}/">`,
    `<meta name="robots" content="index, follow, max-image-preview:large">`,
    `<link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/apple-icon.png">`,
    `<meta property="og:type" content="website"><meta property="og:site_name" content="VentureWeavers"><meta property="og:url" content="${site}/">`,
    `<meta property="og:title" content="${esc(TITLE)}"><meta property="og:description" content="${esc(DESCRIPTION)}">`,
    `<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(TITLE)}">`,
    `<meta name="twitter:description" content="${esc(DESCRIPTION)}"><meta name="twitter:image" content="${img}">`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
  ].join("\n");
  return PAGE_HTML.replace("{{HEAD}}", head).replaceAll("{{APP}}", app);
}

export function GET() {
  return new Response(page(), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=600, stale-while-revalidate=86400" },
  });
}
