# Technotronics · WebLuxe High tier

New website proposal for **Technotronics Ltd**, the computer and gaming shop at Vacoas Square Mall, Mauritius.

The finished site is plain static files (HTML, CSS, JavaScript, images). It is ready for GitHub Pages, Netlify or any web host, with nothing to install on the server. The source is SCSS and JavaScript modules in `src/`, built with one command.

> **Demo mode is on.** WhatsApp, call, email and map buttons show a preview of what would happen instead of contacting the shop, and search engines are asked not to index the site. See *Before launch*.

## Quick start

```bash
npm install        # once: sass + esbuild
npm run build      # src/ → the site (about a second)
npm run watch      # rebuild on every save while editing
npm run serve      # http://localhost:8000
```

The built files are already in the folder, so the site can be hosted without building. Rebuild after any change in `src/`.
Add `?boot` to the home address to see the opening screen again (it shows once per visit).

## The idea

A computer shop website that works the way shoppers expect, finished to a high standard. People arrive looking for a gaming PC, a laptop or a graphics card, so **every category is one click away from every page**, and the search is the biggest thing in the header.

- **Header, on every page:** a slim info strip (free delivery over Rs 10,000, pay monthly, live open/closed, phone, WhatsApp), then logo, a large search bar, *Build a PC*, *Repairs* and the cart, then the category row: **Gaming PCs** first, Laptops, Components, Monitors, Desktops, Accessories, Networking, Power & UPS, Printers, Renewed, and *Price drops*. Categories with sub-departments open a drop-down (Components → Processors, Graphics cards, Motherboards…), by mouse or keyboard.
- **On phones:** logo, menu and cart, the search bar right under them, and a row of category chips you can swipe (Gaming PCs first), so a gaming PC is one tap from the home page. The menu slides in from the side with every category and its sub-departments.
- **One format everywhere:** every product appears in the same card (image on white, brand, name, key specs, stock, price, add to cart), and every block on the home page has the same head: a title, and "see all" on the right.
- **Look:** near-black graphite and warm light grey, real photography, and the shop's own cyan (from the *TRONICS* half of their logo). Archivo (variable, up to 125 % wide) for headlines, JetBrains Mono for small labels. Both are hosted with the site.

## Pages ("tabs")

| Page | What it is |
|---|---|
| `index.html` | **Home (the shop front).** Hero with *Shop gaming PCs* and *Build your PC*, two side panels (price drops, repairs), the reasons to buy here, **shop by category** (10 tiles), **gaming PCs by what they play** (Starter 1080p / Mid-range 1440p / High-end), **price drops**, and the services (PC Builder, repairs, IT for business). |
| `shop.html` | All 358 products. A row of category chips at the top (the main categories, or the sub-departments of the one you are in: Gaming PCs → Gaming towers, Complete sets…), then departments, availability, price and brand filters, search, sort, grid or list. Filters live in the address bar, so a list can be shared: `shop.html?d=gaming&s=pcs` (gaming PCs), `shop.html?d=components&s=gpu` (graphics cards), `shop.html?sort=save` (price drops). |
| `products/<id>.html` | **358 product pages**, each a real page with its own title, description, share picture and Google data. Gallery (zoom on desktop, swipe on phones), stock, quantity, cart, WhatsApp, call, delivery / pay monthly / warranty / collect, specifications, the shop's own posters, similar products. |
| `builder.html` | Build a PC from the parts the shop stocks. It checks socket, DDR4/DDR5, built-in graphics and power supply headroom, greys out parts that don't fit and says why. Four ready builds, send on WhatsApp, add all to cart, or copy a link. |
| `repairs.html` | Photo hero, services, a repair ticket that goes to WhatsApp or email with a reference, what happens next, questions. |
| `business.html` | Photo hero, what the shop supplies to offices (networking, servers, UPS, office PCs, printers, Palladium ERP), services, and a quote form that goes to WhatsApp or email. |
| `visit.html` | Address, hours (live), phones, map, the story since 2009, CIM Finance / Rogers Capital, delivery. |
| `404.html`, `offline.html` | Not found; and the screen shown without signal for pages not opened before. |

On every page: the store header, search (press `/` or Ctrl K), the cart drawer that becomes a WhatsApp order, and the footer ("Come and see it" with address, live opening hours, WhatsApp, call and email).

## Intro, transitions and motion

- **Opening screen** (first visit, home page only, about a second): the TECHNOTRONICS wordmark fills with light as the page loads, then the screen lifts away and the hero photo settles while the headline rises line by line and the side panels follow. It is part of the HTML, so it shows at once; a tap or any key skips it.
- **Page transitions** (Chrome, Edge, Safari 18.2+): the new page rises over the old one like a sheet, and comes down from the top when you go back. The header stays put. A tapped product photo grows into the product page and shrinks back into its card on the way back. Other browsers get a short dark shutter with the name of the page.
- **Instant pages**: Chrome prepares the page under your mouse or finger before you click (speculation rules).
- **While you shop**: product rows slide sideways (arrows on desktop, swipe on phones), cards reveal as you scroll, skeleton shimmer while product photos load, products fly into the cart, filtered grids glide to their new places, the header hides while you scroll down and comes back as soon as you scroll up.
- Everything turns off for visitors who ask their device for reduced motion.

## Phone and desktop

- **Phone**: search bar always at the top, swipeable category chips, side menu with every category and sub-department, filters in a side panel, a sticky "Add" bar on product pages and a build summary bar in the PC Builder, swipe through product photos, safe areas for notched phones, 16 px form fields so iPhones don't zoom.
- **Desktop**: category drop-downs, hover zoom on product photos, product rows with arrows, keyboard shortcuts (`/` to search).
- **Installable** (manifest and icons) and **works offline**: pages already opened keep working without signal, and the cart is saved on the device.

## Measured quality

Lighthouse (mobile, throttled, served compressed as on GitHub Pages):

| Page | Performance | Accessibility | Best practices | Largest paint | Layout shift |
|---|---|---|---|---|---|
| Home | 95 | 100 | 100 | 2.9 s | 0 |
| Shop | 97 | 100 | 100 | 2.5 s | 0 |
| Product page | 98 | 100 | 100 | 2.3 s | 0 |
| PC Builder | 99 | 100 | 100 | 2.2 s | 0 |
| Repairs | 98 | 100 | 100 | 2.4 s | 0 |
| Business | 99 | 100 | 100 | 2.1 s | 0 |
| Visit | 99 | 100 | 100 | 2.0 s | 0 |

SEO reads 100 with `demo: false` (in demo mode it reads lower, because the demo deliberately asks search engines not to index it).
axe accessibility checks: **0 violations** on every page, desktop and phone. Tested: 44 interaction checks (search, category drop-downs, Gaming PCs in one click or tap, gaming tabs, product rows, cart, shop chips, filters and sort, product page, builder, forms, phone menu), and no sideways scrolling on any page at phone or desktop size.

**Google**: every product page has its own title, description, canonical address and share picture, with Product and Breadcrumb structured data; the home page describes the shop (ComputerStore, opening hours); `sitemap.xml` lists every public page.

## What is real

Everything about the shop comes from technotronics.mu (November 2026):
- **358 products**: names, brands, prices, old prices, stock (in stock / few left / order in) and descriptions, from the shop's own listings. Names and specs were cleaned up: no emojis, no ALL CAPS, no phone numbers inside descriptions. Spy cameras are left out.
- Address, the three phone numbers, WhatsApp 5290 4333, info@technotronics.mu, opening hours, free delivery over Rs 10,000, CIM Finance and Rogers Capital, founded 2009, and the services (laptop repairs, hydrogel screen protection, Palladium ERP, accounting).

What the site does **not** do: no star ratings, no review counts, no "73 people viewing", no invented warranties, deals or delivery times.

## Photos

**Atmosphere photos** (home hero and side panel, services, repairs and business heroes) are from Unsplash, free for commercial use under the Unsplash License. They are not of the shop, so the site never says they are. Credits:

| File (`assets/img/ph/`) | Photographer |
|---|---|
| `hero-*` (PC with blue light) | Maverick Timotius |
| `build-*` (installing a graphics card) | JESHOOTS.COM |
| `rig-*` (inside a liquid-cooled PC) | Tai Bui |
| `repair-*` (laptop repair) | Samsung Memory |
| `network-*` (network switch) | Manuel Luikenga |

**The best upgrade from here:** a half-day photo shoot at the shop (the counter, the workshop bench, a build in progress, the team). Replace the files above with the same names and sizes (WebP, the widths in the file names) and rebuild.

**Product photos**: most of the shop's product photos are Facebook posters (purple, full of text, with prices printed on them that go out of date). So:
- **94 products with a clean photo** show it. Ready-built gaming PCs show the photo of the case they are built in, marked "Case photo".
- **The others show a drawn plate**: brand, model in big type ("RTX 5080", "9800X3D"), key spec and a line drawing of the kind of product. Every grid stays clean.
- **The posters are kept**: each product page has an *As posted by Technotronics* section, with a note that the price at the top is the current one.

To add a clean product photo: put it in `assets/img/p/` (WebP, about 720 px, plus a small `…-s.webp` copy about 380 px), list the file in the product's `img`, set `photo`, and rebuild.

## Editing

| What | Where |
|---|---|
| The business: phones, WhatsApp, email, address, hours, delivery, finance, social links, web address, demo mode | `src/data/config.mjs` |
| Products | `src/data/catalog.json` (one object per product, see below) |
| Page text and layout | `src/pages/*.html` (one per page) and `src/layout/*.html` (head, header and menu, footer, overlays) |
| The main categories (order and names in the header, menu and home page) | `CATS` in `src/js/render.js` |
| Sections built from the catalogue (navigation, shop grid, product page, photos…) | `tools/sections.mjs` |
| Styles | `src/scss/` (tokens and mixins in `_abstracts.scss`, then base, chrome, components, motion, and one file per page group in `pages/`) |
| Behaviour | `src/js/` (`core.js`, `render.js` shared with the build, `ui/` cart, search, header and menu, forms, demo; `fx/` opening screen, transitions, motion; `pages/` one per page) |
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

- `stock`: `in`, `low` or `order`. `was` is the shop's previous price; "Biggest saving" in the shop sorts by it.
- `dept` / `sub`: see `DEPTS` in `src/js/render.js`.
- `code`, `key`, `icon`: the text and drawing on the plate (drawings in `src/js/sprite.js`).
- `b`: what the PC Builder needs. Processors: `socket`, `tdp`, `igpu`. Motherboards: `socket`, `ddr`, `size`. Memory: `ddr`, `gb`. Graphics: `tdp`. Power supplies: `watt`.

The build writes: every page, `products/*.html` (and removes pages for products that are gone), `assets/css/site.css`, `assets/js/app.js`, `assets/js/catalog.js`, `sitemap.xml`, `robots.txt`, `site.webmanifest`, `sw.js`.

## Before launch

1. In `src/data/config.mjs`: set `demo: false`, set `siteUrl` to the final address (for example `https://technotronics.mu/`), fill `social` with the shop's pages. Run `npm run build`. The build then removes the "do not index" tags, opens robots.txt and points the sitemap at the real address.
2. **Check these with the shop** (written from their site and posts, but worth confirming):
   - the repair process wording ("we send the price before any work starts");
   - "we put it together in the workshop" for PC Builder builds, and whether there is an assembly fee;
   - the finance steps on `visit.html` and which products finance applies to;
   - delivery cost for orders under Rs 10,000;
   - warranty: 16 products say "warranty included" because their posts say so; the rest say "ask us";
   - the hydrogel, Palladium ERP and accounting descriptions.
3. Refresh stock and prices from a new export just before launch.
4. Ideally, replace the atmosphere photos with the shop's own (see *Photos*).

Website by [WebLuxe](https://webluxe.github.io/WebLuxe/).
