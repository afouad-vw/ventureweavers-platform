/**
 * The "house" member app: one screen with the animated house in the middle, a slide per space,
 * round icons for each space's sections, and every page opening in a pop-up panel over the house.
 * Shared by the shell (client) and the layout (server); no React here so it stays testable.
 */

/** The house look is the member app for everyone; this cookie set to "classic" brings back the old sidebar look (fallback). */
export const HOUSE_COOKIE = "vw_ui";
export const CLASSIC_VALUE = "classic";
export const isHouseLook = (cookie: string | undefined) => cookie !== CLASSIC_VALUE;

export type SpaceKey = "house" | "outloud" | "tvs" | "brickr" | "quidquo" | "veaas" | "me";

export type DockItem = { label: string; href: string; icon: string; colour: string; signOut?: boolean; /** A logo shown in place of the icon. */ img?: string; /** Short text shown in place of the icon (a product without a mark). */ text?: string };

export type Slide = {
  key: SpaceKey;
  /** Short name for the pager and Next button. */
  short: string;
  /** Home's lineup: number and tag above the name. */
  n?: string;
  tag?: string;
  /** The big outline word behind the form. */
  word?: string;
  name: string;
  kicker: string;
  line: string;
  colour: string;
  tint: string;
  dock: DockItem[];
};

export const COLOURS = { teal: "#29BE9C", outloud: "#E39B2D", tvs: "#1F4FA3", brickr: "#B5532F", quidquo: "#7C5CE0", veaas: "#8DBF2E" } as const;
export const TINTS = { teal: "#5fe0c0", outloud: "#F2B65A", tvs: "#8AAEF0", brickr: "#E8896A", quidquo: "#B4A2F5", veaas: "#B4DD5E" } as const;

export const SLIDES: Slide[] = [
  {
    key: "house", short: "Home", name: "Your pillars", kicker: "Welcome back",
    line: "", colour: COLOURS.teal, tint: TINTS.teal,
    // Home shows every pillar's form at once; tapping one opens it.
    dock: [],
  },
  {
    key: "outloud", short: "Outloud", name: "Outloud", n: "01", tag: "Media", word: "OUTLOUD", kicker: "01 · Media · Live and digital", line: "Live in the room. Shared on screen.",
    colour: COLOURS.outloud, tint: TINTS.outloud,
    dock: [
      { label: "Live content", href: "/outloud", icon: "radio", colour: COLOURS.outloud },
      { label: "Digital content", href: "/outloud?tab=content", icon: "play", colour: COLOURS.outloud },
      { label: "Blogs", href: "/outloud?tab=blog", icon: "book", colour: COLOURS.outloud },
    ],
  },
  {
    key: "tvs", short: "TVS", name: "The Venture School", n: "02", tag: "Education", word: "TVS", kicker: "02 · Education · Practical and dynamic", line: "Learn it in practice. Lead it in motion.",
    colour: COLOURS.tvs, tint: TINTS.tvs,
    dock: [
      { label: "Programs", href: "/tvs", icon: "cap", colour: COLOURS.tvs },
      { label: "Masterclasses", href: "/tvs?tab=masterclasses", icon: "board", colour: COLOURS.tvs },
      { label: "Private programs", href: "/tvs?tab=private", icon: "users", colour: COLOURS.tvs },
    ],
  },
  {
    key: "brickr", short: "BRICKR", name: "BRICKR", n: "03", tag: "Leadership", word: "BRICKR", kicker: "03 · Fractional leadership & mentorship", line: "We don't consult and leave. We build together.",
    colour: COLOURS.brickr, tint: TINTS.brickr,
    dock: [
      { label: "Fractional services", href: "/brickr?kind=fractional", icon: "brief", colour: COLOURS.brickr },
      { label: "Mentorship", href: "/brickr?kind=mentorship", icon: "compass", colour: COLOURS.brickr },
    ],
  },
  {
    key: "quidquo", short: "Eureka", name: "Eureka", n: "04", tag: "Products lab", word: "EUREKA", kicker: "04 · Products lab", line: "Where we build our own products, in the open.",
    colour: COLOURS.quidquo, tint: TINTS.quidquo,
    dock: [
      { label: "All products", href: "/eureka", icon: "lab", colour: COLOURS.quidquo },
      { label: "QuidQuo", href: "/eureka/quidquo", icon: "cpu", colour: COLOURS.quidquo, img: "/brand/products/quidquo/mark-mono-bone.svg" },
      { label: "Handlr", href: "/eureka/handlr", icon: "bot", colour: COLOURS.quidquo, img: "/brand/products/handlr/mark-white.svg" },
      { label: "BLong", href: "/eureka/blong", icon: "users", colour: COLOURS.quidquo, text: "BL" },
    ],
  },
  {
    key: "veaas", short: "VEaaS", name: "VEaaS", n: "+", tag: "For organisations", word: "VEAAS", kicker: "Venture Ecosystem-as-a-Service · For organisations",
    line: "We build a working venture ecosystem with you, run it, then hand it over.",
    colour: COLOURS.veaas, tint: TINTS.veaas,
    dock: [
      { label: "Overview", href: "/veaas", icon: "grid", colour: COLOURS.veaas },
      { label: "Request a meeting", href: "/veaas/request", icon: "calplus", colour: COLOURS.veaas },
    ],
  },
  {
    key: "me", short: "My space", name: "My space", kicker: "Welcome back", line: "Your tickets, learning, requests, payments and everything you have saved.",
    colour: COLOURS.teal, tint: TINTS.teal,
    dock: [
      { label: "Tickets", href: "/my-space?tab=tickets", icon: "ticket", colour: COLOURS.outloud },
      { label: "Learning", href: "/my-space?tab=learning", icon: "learn", colour: COLOURS.tvs },
      { label: "Requests", href: "/my-space?tab=requests", icon: "inbox", colour: COLOURS.brickr },
      { label: "Payments", href: "/my-space?tab=payments", icon: "card", colour: COLOURS.teal },
      { label: "My news", href: "/my-space?tab=news", icon: "mega", colour: COLOURS.outloud },
      { label: "Saved", href: "/my-space?tab=saved", icon: "mark", colour: COLOURS.quidquo },
      { label: "Profile settings", href: "/my-space?tab=profile", icon: "sliders", colour: COLOURS.teal },
      { label: "Sign out", href: "#sign-out", icon: "out", colour: "#a9c9c1", signOut: true },
    ],
  },
];

export const slideIndex = (key: SpaceKey) => Math.max(0, SLIDES.findIndex((s) => s.key === key));

export type PanelMeta = { space: SpaceKey; spaceName: string; title: string; sub: string; icon: string; colour: string; tint: string; detail: boolean };

/** One line under each section's title in the panel. */
const SUBS: Record<string, string> = {
  "Live content": "Shows, events and private sessions. Book a seat, or get notified when one opens.",
  "Digital content": "Episodes from our YouTube channel and short reels from Instagram and TikTok.",
  Blogs: "VW Notes from the partners and news from members' businesses.",
  "Live mode": "Ask questions, vote in polls and follow the show from your phone.",
  Programs: "Practical, dynamic education for every seat at the table.",
  Masterclasses: "Short, practical sessions on one topic, taught from every stakeholder's side.",
  "Private programs": "A program shaped around your people: teams, portfolios, cohorts and organisations.",
  Classroom: "Your sessions, materials and assignments.",
  "Fractional services": "Experienced partners inside your venture or portfolio: in the decisions, in the work, measured by what it produces.",
  Mentorship: "Personal, output-oriented sessions that end in decisions and actions, tracked to completion.",
  "My projects": "Your work with the BRICKR partners.",
  "All products": "Our products lab: what we're building and where each product is.",
  QuidQuo: "AI for capital formation, built in the open. Follow every stage and join the waiting list.",
  Handlr: "An AI executive assistant for professionals and businesses. Follow every stage and join the waiting list.",
  BLong: "A community platform for ecosystems and organisations, white-labelled under your brand. Follow every stage and join the waiting list.",
  Overview: "Venture Ecosystem-as-a-Service: a complete, working venture ecosystem, designed for your market or your audience.",
  "Request a meeting": "Tell us about your organisation and what you want to build. We review every request and send you a link to book a call.",
  Tickets: "Your seats for shows and masterclasses.",
  Learning: "Programs and masterclasses you have applied to or joined.",
  Requests: "Meetings and requests you have sent to the team.",
  Payments: "Seats, program fees and payment requests, with their references.",
  "My news": "Stories you have shared about your business, and where they are in review.",
  Saved: "Shows, programs, services and posts you saved for later.",
  "Profile settings": "How you appear to the team, and how we reach you.",
  Library: "Guides, templates and resources from the team.",
  Messages: "Your conversations with the VentureWeavers team.",
  Home: "What's next for you and what's new across VentureWeavers.",
  Notifications: "Everything that needs your attention.",
  Search: "Find shows, programs, services and posts.",
  "Share your news": "Tell us what happened at your business.",
};

const SPACE_NAMES: Record<SpaceKey, string> = { house: "VentureWeavers", outloud: "Outloud", tvs: "The Venture School", brickr: "BRICKR", quidquo: "Eureka", veaas: "VEaaS", me: "My space" };

/** Which space and section a member page belongs to, for the panel header and the slide behind it. */
export function panelMeta(pathname: string, search: string | URLSearchParams = ""): PanelMeta {
  const q = typeof search === "string" ? new URLSearchParams(search.startsWith("?") ? search.slice(1) : search) : search;
  const tab = q.get("tab") ?? "";
  const seg = pathname.split("/").filter(Boolean);
  const top = seg[0] ?? "";
  const deep = seg.length > 1;
  const make = (space: SpaceKey, title: string, icon: string, detail = deep): PanelMeta => {
    const colour = space === "house" || space === "me" ? COLOURS.teal : COLOURS[space];
    const tint = space === "house" || space === "me" ? TINTS.teal : TINTS[space];
    return { space, spaceName: SPACE_NAMES[space], title, sub: SUBS[title] ?? "", icon, colour, tint, detail };
  };
  switch (top) {
    case "outloud":
      if (seg[1] === "events") return make("outloud", "Live content", "radio");
      if (seg[1] === "blog") return make("outloud", "Blogs", "book");
      return tab === "content" ? make("outloud", "Digital content", "play") : tab === "blog" ? make("outloud", "Blogs", "book") : make("outloud", "Live content", "radio");
    case "live":
      return make("outloud", "Live mode", "radio", false);
    case "tvs":
      if (seg[1] === "programs") return make("tvs", "Programs", "cap");
      if (seg[1] === "masterclasses") return make("tvs", "Masterclasses", "board");
      if (seg[1] === "classroom") return make("tvs", "Classroom", "learn", false);
      return tab === "masterclasses" ? make("tvs", "Masterclasses", "board") : tab === "private" ? make("tvs", "Private programs", "users") : make("tvs", "Programs", "cap");
    case "brickr":
      if (seg[1] === "services") return make("brickr", "Services", "brief");
      return q.get("kind") === "mentorship" ? make("brickr", "Mentorship", "compass") : make("brickr", "Fractional services", "brief");
    case "projects":
      return make("brickr", seg[1] ? "Project" : "My projects", "brief");
    case "quidquo":
      return make("quidquo", "QuidQuo", "cpu");
    case "eureka":
      if (seg[1] === "quidquo") return make("quidquo", "QuidQuo", "cpu", false);
      if (seg[1] === "handlr") return make("quidquo", "Handlr", "bot", false);
      if (seg[1] === "blong") return make("quidquo", "BLong", "users", false);
      return make("quidquo", "All products", "lab");
    case "veaas":
      return seg[1] === "request" ? make("veaas", "Request a meeting", "calplus", false) : make("veaas", "Overview", "grid", false);
    case "my-space": {
      const item = SLIDES[slideIndex("me")].dock.find((d) => d.href === `/my-space?tab=${tab}`);
      return item ? make("me", item.label, item.icon) : make("me", "Tickets", "ticket");
    }
    case "share-news":
      return make("me", "Share your news", "mega", false);
    case "library":
      return make("me", "Library", "book", false);
    case "updates":
      return tab === "notifications" ? make("house", "Notifications", "bell", false) : make("house", "Home", "house", false);
    case "messages":
      return make("house", "Messages", "msg", false);
    case "search":
      return make("house", "Search", "search", false);
    default:
      return make("house", "VentureWeavers", "house", false);
  }
}

/** BRICKR services split into Fractional services and Mentorship by their name, slug or tags. */
export function isMentorship(s: { name: string; slug?: string; tags?: string[] }) {
  const hay = [s.name, s.slug ?? "", ...(s.tags ?? [])].join(" ").toLowerCase();
  return hay.includes("mentor");
}
