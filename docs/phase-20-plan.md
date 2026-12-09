# Phase 20 plan: four spaces + VEaaS, and the new realistic look

Status: **live (2026-12-09)**. 20c approved by Ahmed on 2026-12-09. The look changed after this plan was written: the particle field replaced the complex images (see CLAUDE.md, Visual direction and Phase 20 live). Asked by Ahmed.

## What changes and why

VentureWeavers moves from five spaces to **four spaces and one B2B service**:

| | What it is | Colour |
| --- | --- | --- |
| Outloud | Media: content, shows and events | amber `#E39B2D` |
| TVS | Education: programs, masterclasses, the classroom | Egyptian blue `#1F4FA3` |
| BRICKR | Fractional leadership: fractional and mentorship | brick `#B5532F` |
| Eureka | Product lab: QuidQuo, Handlr, BLong | violet `#7C5CE0` |
| VEaaS | Venture Ecosystem-as-a-Service, for markets and enablers (B2B) | green `#8DBF2E` |

BLong stops being a space. It becomes the **platform** members use to move through the four spaces, and a product in Eureka that VEaaS clients get white-labelled. VentureWeavers does not run a public community for now.

The look moves from cartoon 3D scenes to **hyper-realistic architecture with no people and no text in the images**: one complex at dusk, a wing per space in its colour, and the VEaaS dome in the middle, joined by teal threads.

## Decisions (Ahmed, 2026-12-06)

1. **BLong leaves the member app.** Its slide, dock icons, pages and navigation are removed (Communities, Discussions and Networking, including member-to-member messages). Data is kept; old links go to the BLong product page.
2. **BLong is a product in development in Eureka**, next to QuidQuo and Handlr: a product card and page with stages, a build log and a waiting list. It starts with a plain text logo; partners change the logo from the admin later.
3. **VEaaS is in the member app, after the four spaces**: a slide in the house look and its own page with the details (who it's for, six elements, what clients get, BOTS, why us) and a **meeting request form**. Partners review each request, then send a Calendly link.
4. **VEaaS colour:** green `#8DBF2E`, as in the image.
5. **Arabic:** on hold.

## 20a. The new look (no database changes)

**Images**
- From the 4K images already made: `complex-wide` (zoomed out) for the landing hero, the walk-through and the app's house slide; `complex-tight` as the source for five close-ups (Outloud, TVS, BRICKR, Eureka, the VEaaS dome), each about 2000 px wide, for space slides, cards and page banners.
- Served as WebP and AVIF in several sizes (about 300 KB at desktop width, far less on phones), `object-fit: cover`, never stretched.
- The cartoon images (`house*.webp`, `journey*.webp`, `blong.webp`, `lab.webp`, `stage.webp`, `classroom.webp`, `workshop.webp` and the rest of `public/landing`) are removed once nothing uses them; they stay in git history.

**Landing page (`ventureweavers.com`)**
- **Hero:** the complex with clickable wings. Hovering over a wing (tapping on phones) lights it while the rest dims, and shows its name, one line and a link. Soft light pulses travel along the teal threads to the centre. A slow camera drift adds depth. All motion is off for reduced motion. Names are page text, never part of the image.
- **Walk through the house:** the same one-step scrolling over the complex, with six stops: the entrance path, Outloud, TVS, BRICKR, Eureka and the VEaaS dome. Same scroll rules as today.
- **Spaces deck:** four cards (with close-ups) instead of five, plus a VEaaS card that leads to its section.
- **New VEaaS section:** who it's for, the six elements, what clients get, BOTS and why VentureWeavers (content follows the VEaaS deck), with "Request a meeting" leading to sign-up and then the form in the app.
- **Copy:** "five spaces" becomes "four spaces"; BLong is described as the platform; Eureka lists QuidQuo, Handlr and BLong; meta description and structured data updated.

**Member app (`app.ventureweavers.com`)**
- **House look:** the complex replaces the cartoon house, with the same UX: the top bar, the slide per space, the arrows and swipe, the section icons and the panels. The house slide's wings are clickable. Each space slide shows its wing's close-up.
- **Slides:** House, Outloud, TVS, BRICKR, Eureka, VEaaS, My space. The BLong slide goes.
- **VEaaS slide and page (`/veaas`):** the dome close-up, a short overview, section icons (Overview, Six elements, How we work, Request a meeting) and the page with the details and the form (20c).
- **Classic look** (`/new-look?off=1`): BLong leaves its navigation and VEaaS is added; nothing else changes.
- Sign-in pages, emails and the link-preview card stay as they are.

## 20b. The model in the product (no database changes)

- BLong removed from the member app: house slide, dock icons, `/blong/*` pages (redirect to `/eureka/blong`), Messages › Members, My space › Privacy and the BLong parts of the feed and member pages. Database tables and data stay untouched. Admin › Community is hidden from navigation but kept for staff, so reports and history stay readable.
- Eureka copy and the house kicker updated ("Product lab · QuidQuo, Handlr, BLong").
- Terms and Privacy: BLong community paragraphs reworded to say the community features are not available for now.
- `CLAUDE.md` updated: the spaces table, the brand rules (hyper-realistic architecture, no people and no text in images, replacing the cartoon-scene rules) and a decisions-log entry.

## 20c. Database changes (waiting for OK)

- **VEaaS meeting requests:** a form in the member app (signed-in members): organisation, organisation type (Government or development agency, University, Corporate, Accelerator or fund, Other), scope (a complete market, or a cohort or programme), country, the elements they're interested in (any of the six), timeline, and a message. Saved as a new request kind `veaas` in the Requests inbox (Admin › Requests › VEaaS) with statuses New → Reviewed → Meeting link sent → Closed. Both partners get an email; the member is told in their bell when the status changes, and the partner pastes or picks the Calendly link to send. Limits: 3 requests a day per member. Viewing needs Requests (view), changing needs Requests (manage).
- **BLong as a Eureka product:** the product list in `qq_stages`, `qq_log` and `waitlist` gains `blong`, starting with a copy of Handlr's stages. Waitlist roles for organisations: Government or development agency, University, Corporate, Accelerator or fund, Community organiser, Other. Admin › Eureka gets a BLong tab.
- **Product logos from the admin:** a new `eureka_products` table (name, tagline, description, main logo, white mark, brand colours) that partners edit in Admin › Eureka; logos go to a public bucket `product-logos` (PNG, SVG or WebP up to 2 MB, admin-only writes). QuidQuo and Handlr keep their current logos as the starting values; BLong starts with a text logo.

## Not in this phase

- **Arabic:** on hold.
- **Images still to make in AI Studio:** two interiors are needed (the Outloud stage for Open Floor, the TVS classroom for TVAC); three more interiors (BRICKR, Eureka, VEaaS) and the VEaaS six-element image are recommended. Until they arrive, the wing close-ups stand in.

## Checks before release

- `npm run build`, `npm run lint`, `npm test`.
- Browser checks at desktop and phone sizes: hotspots line up with each wing, labels never cover a wing, the walk-through stops land on each wing, scrolling never skips or sticks, and reduced motion shows still images.
- Image weight and loading speed on a mid-range phone.
- Production deployment in Vercel, then checks on the live site.

## Order

20c first (database), then 20a and 20b together (the look and the model are one change for visitors).
