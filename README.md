# Technotronics · WebLuxe High tier

New website proposal for **Technotronics Ltd**, the computer and gaming shop at Vacoas Square Mall, Mauritius.

The finished site is plain static files (HTML, CSS, JavaScript, images). It is ready to upload to GitHub Pages, Netlify or any web host, with nothing to install on the server. The source is SCSS and JavaScript modules in `src/`, built with one command.

> **Demo mode is on.** WhatsApp, call, email and map buttons show a preview of what would happen instead of contacting the shop, and search engines are asked not to index the site. See *Before launch*.

## Quick start

```bash
npm install        # once: sass + esbuild
npm run build      # src/ → the site (a second or so)
npm run watch      # rebuild on every save while editing
npm run serve      # http://localhost:8000
```

The built files are already in the folder, so the site can be hosted without building. Rebuild after any change in `src/`.
Add `?boot` to the home address to see the opening screen again (it shows once per visit).

## The idea

A computer shop that started as a repair bench. A dark graphite frame, warm light grey for shopping, and the shop's own cyan (from the *TRONICS* half of their logo) as the one signal colour. Archivo (variable, up to 125 % wide) for headlines, JetBrains Mono for specs and labels. Both are hosted with the site, with no Google Fonts.

## Pages ("tabs")

| Page | What it is |
|---|---|
| `index.html` | **Home.** Hero with a live spec-sheet carousel of real builds, departments, the shelf, gaming and business doors, PC Builder teaser, gaming PCs, price drops, the workshop, renewed and pay monthly, brands, visit with live open/closed. |
| `gaming.html` | **Gaming landing page.** Decoding headline and spinning-frame hero, PCs sorted into Starter / Mid-range / High-end tabs by graphics card, **"On the bench"**: a gaming PC assembles part by part as you scroll, then shows its price. Graphics card guide (1080p / 1440p / 4K) and gear rail. |
| `business.html` | **Business landing page.** Live office-network diagram, solutions (networking, servers, UPS, office PCs, printers, Palladium ERP), product rails, services, and a quote form that goes to WhatsApp or email. |
| `deals.html` | **Price drops.** Every product below the shop's own previous price (no invented "was" prices). Filter by department, sort by % or rupees saved; the cards glide to their new places. |
| `shop.html` | All 358 products. Departments and sub-departments, availability, price and brand filters, search, sort, grid or list. Filters live in the address bar, so a filtered list can be shared (`shop.html?d=components&s=gpu`). |
| `products/<id>.html` | **358 product pages**, each a real page with its own title, description, share picture and Google data. Gallery (zoom on desktop, swipe on phones), stock, quantity, cart, WhatsApp, call, delivery / pay monthly / warranty / collect, specifications, **the shop's own posters**, similar products. |
| `builder.html` | PC Builder. Pick parts from what the shop stocks; it checks socket, DDR4/DDR5, built-in graphics and power supply headroom, greys out parts that don't fit and says why. Four ready builds, send on WhatsApp, add all to cart, or copy a link. |
| `repairs.html` | Services, a repair ticket that goes to WhatsApp or email with a reference, what happens next, questions. |
| `visit.html` | Address, hours (live), phones, map, the story since 2009, CIM Finance / Rogers Capital, delivery. |
| `404.html`, `offline.html` | Not found; and the screen shown without signal for pages not opened before. |

On every page: header with mega menu, search palette (press `/` or Ctrl K), live "Open until 19:30", cart drawer that becomes a WhatsApp order, footer.

## Intro, transitions and motion

- **Boot screen** on the first page of a visit (Home, Gaming, Business): a BIOS-style power-on test with real numbers from the catalogue and the workshop's live open/closed, the wordmark scans in and the screen splits open. It is part of the HTML, so it shows at once; skippable with the button, Esc or Enter. Shop, product and tool pages open straight away.
- **Page transitions** (Chrome, Edge, Safari 18.2+): the page slides in the direction of the tab you go to, while the header and the phone tab bar stay put. A tapped product photo grows into the product page and shrinks back into its card on the way back, and a cyan scan line runs across as the page arrives. Other browsers get the shutter: a dark screen with the name of the page you are going to.
- **Instant pages**: Chrome prepares the page under your mouse or finger before you click (speculation rules).
- **Entrances** in pure CSS, so content is on screen from the first paint; headings rise word by word, numbers count up, hero words decode like a terminal, cards reveal as you scroll.
- **Circuit board** behind the heroes: signal pulses run along the traces and the board lights up around the mouse. It pauses off screen and is lighter on modest phones.
- Magnetic buttons, a gliding underline in the menu, tilt on the spec sheet, skeleton shimmer while photos load, products fly into the cart, the builder teaser fills its slots, a repair ticket types itself out.
- Everything turns off for visitors who ask their device for reduced motion.

## Phone and desktop

- **Phone**: a bottom tab bar (Home, Shop, Gaming, Build, More) with a sliding highlight that hides while you scroll down; a "More" sheet you can drag closed; filters in a side panel; a sticky "Add" bar on product pages and a build summary bar in the PC Builder; swipe through product photos; safe areas for notched phones; 16 px form fields so iPhones don't zoom.
- **Desktop**: mega menu, hover zoom on product photos, drag-to-scroll rails with arrows and progress, keyboard shortcuts.
- **Installable** (manifest and icons) and **works offline**: pages already opened keep working without signal, and the cart is saved on the device.

## Measured quality

Lighthouse (mobile, throttled, served compressed as on GitHub Pages) on Home, Gaming, Business, Shop, Price drops, PC Builder, Repairs, Visit and a product page:

| | Score |
|---|---|
| Performance | 95–99 (LCP 2.1–2.8 s, layout shift ≤ 0.02, blocking time ≤ 80 ms) |
| Accessibility | 100 on every page tested |
| Best practices | 100 |
| SEO | 100 with `demo: false`. In demo mode it reads about 60, because the demo deliberately asks search engines not to index it. |

axe accessibility checks: **0 violations** on all pages, desktop and phone. Keyboard friendly, visible focus, labelled controls, enough contrast, closed panels can't be reached by Tab.
Weight: JavaScript 29 KB, CSS 20 KB, catalogue 16 KB (compressed).

**Google**: every product page has its own title, description, canonical address and share picture, with Product and Breadcrumb structured data; the home page describes the shop (ComputerStore, opening hours); `sitemap.xml` lists all 366 public pages.

## What is real

Everything comes from technotronics.mu (November 2026):
- **358 products**: names, brands, prices, old prices, stock (in stock / few left / order in) and descriptions, from the shop's own listings. Names and specs were cleaned up: no emojis, no ALL CAPS, no phone numbers inside descriptions. Spy cameras are left out.
- Address, the three phone numbers, WhatsApp 5290 4333, info@technotronics.mu, opening hours, free delivery over Rs 10,000, CIM Finance and Rogers Capital, founded 2009, and the four services (laptop repairs, hydrogel screen protection, Palladium ERP, accounting).

What the site does **not** do: no star ratings, no review counts, no "73 people viewing", no invented warranties, deals or delivery times. The current site shows fake ratings (4.6 stars with 0 reviews) and leftover sample products; none of that is here.

## Photos

Most of the shop's product photos are Facebook posters (purple, full of text, with prices printed on them that go out of date). So:
- **94 products with a clean photo** show it. Ready-built gaming PCs show the photo of the case they are built in, marked "Case photo".
- **The others show a drawn plate**: brand, model in big type ("RTX 5080", "9800X3D"), key spec and a line drawing of the kind of product. Every grid stays clean.
- **The posters are kept**: each product page has an *As posted by Technotronics* section, with a note that the price at the top is the current one.

The biggest upgrade from here: clean photos on white for the best sellers. Add them to `assets/img/p/` (WebP, about 720 px, plus a small `…-s.webp` copy about 380 px), list the file in the product's `img`, set `photo`, and rebuild.

## Editing

| What | Where |
|---|---|
| The business: phones, WhatsApp, email, address, hours, delivery, finance, social links, web address, demo mode | `src/data/config.mjs` |
| Products | `src/data/catalog.json` (one object per product, see below) |
| Page text and layout | `src/pages/*.html` (one per page) and `src/layout/*.html` (head, header, footer, tab bar, overlays) |
| Sections built from the catalogue (rails, grids, the bench, the product page…) | `tools/sections.mjs` |
| Styles | `src/scss/` (tokens and mixins in `_abstracts.scss`, then base, chrome, components, motion, and one file per page group in `pages/`) |
| Behaviour | `src/js/` (`core.js`, `render.js` shared with the build, `ui/` cart, search, menus, forms, demo; `fx/` boot screen, transitions, motion, circuit board; `pages/` one per page) |
| The build | `tools/build.mjs` |

A product:

```json
{ "id": "amd-ryzen-7-9800x3d-processor", "name": "AMD Ryzen 7 9800X3D Processor", "brand": "AMD",
  "dept": "components", "sub": "cpu", "price": 27500, "was": 29900, "stock": "low",
  "img": [], "photo": "file.webp", "poster": ["poster.webp"],
  "code": "9800X3D", "key": "Ryzen 7 · AM5", "icon": "cpu",
  "specs": [["Socket", "AM5"]], "feats": ["8 Cores / 16 Threads"],
  "b": { "socket": "AM5", "tdp": 120, "igpu": false } }
```

- `stock`: `in`, `low` or `order`. `was` is the shop's previous price; products 2 % or more below it appear in Price drops.
- `dept` / `sub`: see `DEPTS` in `src/js/render.js`.
- `code`, `key`, `icon`: the text and drawing on the plate (drawings in `src/js/sprite.js`).
- `b`: what the PC Builder needs. Processors: `socket`, `tdp`, `igpu`. Motherboards: `socket`, `ddr`, `size`. Memory: `ddr`, `gb`. Graphics: `tdp`. Power supplies: `watt`.

The build writes: every page, `products/*.html` (and removes pages for products that are gone), `assets/css/site.css`, `assets/js/app.js`, `assets/js/catalog.js`, `sitemap.xml`, `robots.txt`, `site.webmanifest`, `sw.js`.

## Before launch

1. In `src/data/config.mjs`: set `demo: false`, set `siteUrl` to the final address (for example `https://technotronics.mu/`), fill `social` with the shop's pages. Run `npm run build`. The build then removes the "do not index" tags, opens robots.txt and points the sitemap at the real address.
2. **Check these with the shop** (written from their site and posts, but worth confirming):
   - the repair process wording ("we send the price before any work", "nothing is repaired until you say yes");
   - "we assemble and test it in the workshop" for PC Builder builds, and whether there is an assembly fee;
   - the finance steps on `visit.html` and which products finance applies to;
   - delivery cost for orders under Rs 10,000;
   - warranty: 16 products say "warranty included" because their posts say so; the rest say "ask us";
   - the hydrogel, Palladium ERP and accounting descriptions.
3. Refresh stock and prices from a new export just before launch.

Website by [WebLuxe](https://webluxe.github.io/WebLuxe/).
