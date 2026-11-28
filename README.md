# Technotronics · WebLuxe High tier

New website proposal for **Technotronics Ltd**, the computer and gaming shop at Vacoas Square Mall, Mauritius.

The finished site is plain static files (HTML, CSS, JavaScript, images). It is ready for GitHub Pages, Netlify or any web host, with nothing to install on the server. The source is SCSS and JavaScript modules in `src/`, built with one command.

> **Demo mode is on (proposal).** The WhatsApp, call, email and map buttons show a preview of what would happen instead of contacting the shop, a small label says it is a new website proposal by WebLuxe, and search engines are asked not to list it. Everything else is ready for **https://technotronics.mu/**: when the shop signs, set `demo: false` in `src/data/config.mjs`, run `npm run build`, and follow *Launch on technotronics.mu*.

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
| `index.html` | **Home (the shop front).** Hero with *Shop gaming PCs* and *Build your PC*, two side panels (price drops, repairs), the reasons to buy here, **shop by category** (10 tiles), **gaming PCs by what they play** (Starter 1080p / Mid-range 1440p / High-end), the **flagship build spotlight** (its parts fly in around the case), **price drops**, **laptops**, **upgrade your PC**, the services (PC Builder, repairs, IT for business), **shop by brand** and **questions, answered**. |
| `gaming.html` | **Gaming PCs** (the header's first link). Photo hero, **all 35 gaming PCs** with tabs by level (linkable: `gaming.html#high`), **"On the bench"**: a gaming PC assembles part by part as you scroll and ends on its price, the graphics card guide (1080p / 1440p / 4K), screens, controllers and seats, and "Not sure which one? WhatsApp us". |
| `shop.html` | All 358 products. A row of category chips at the top (the main categories, or the sub-departments of the one you are in: Gaming PCs → Gaming towers, Complete sets…), then departments, availability, price and brand filters, search, sort, grid or list. Filters live in the address bar, so a list can be shared: `shop.html?d=gaming&s=pcs` (gaming PCs), `shop.html?d=components&s=gpu` (graphics cards), `shop.html?sort=save` (price drops). |
| `products/<id>.html` | **358 product pages**, each a real page with its own title, description, share picture and Google data. Gallery (zoom on desktop, swipe on phones), stock, quantity, cart, WhatsApp, call, delivery / pay monthly / warranty / collect, specifications, the shop's own posters, similar products. |
| `builder.html` | Build a PC from the parts the shop stocks. It checks socket, DDR4/DDR5, built-in graphics and power supply headroom, greys out parts that don't fit and says why. Four ready builds, send on WhatsApp, add all to cart, or copy a link. |
| `repairs.html` | Photo hero, services, a repair ticket that goes to WhatsApp or email with a reference, what happens next, questions. |
| `business.html` | Photo hero, what the shop supplies to offices (networking, servers, UPS, office PCs, printers, Palladium ERP), services, and a quote form that goes to WhatsApp or email. |
| `help.html` | **Help and questions**: ordering, delivery and collection, paying (monthly with CIM Finance or Rogers Capital), warranty, PC builds, repairs, business, with FAQ data for Google. Every answer uses only what the shop states; anything not confirmed says "ask us". |
| `visit.html` | Address, hours (live), phones, map, the story since 2009, CIM Finance / Rogers Capital, delivery. |
| `404.html`, `offline.html` | Not found; and the screen shown without signal for pages not opened before. |

On every page: the store header, search (press `/` or Ctrl K), the cart drawer that becomes a WhatsApp order, and the footer ("Come and see it" with address, live opening hours, WhatsApp, call and email).

## Intro, transitions and motion

- **Chip, the mascot** (home hero), in `src/js/fx/bot.js`, drawn from the chip in the Technotronics logo (four stacked layers, so it has real depth when it turns):
  - it turns in 3D towards the mouse and its eyes follow it; on phones it looks around by itself and follows your taps;
  - it blinks, gets excited when the cursor comes close, looks impressed at the price drops, smiles at products, jumps and looks at the cart when something goes into it, falls asleep after 12 seconds alone and wakes when you move;
  - press it (or Enter on the keyboard) for a tip: the gaming PCs, the PC Builder, repairs, delivery, today's opening hours, search;
  - its status light is green while the shop is open and amber when it is closed (the same live hours as the header).
- **Sparks** (desktop with a mouse), in `src/js/fx/sparks.js`: cyan sparks trail the cursor across the dark areas and burst out where you click. One canvas, drawn only while sparks are alive.
- **Mouse effects** (desktop with a mouse; off on phones and for reduced motion), in `src/js/fx/mouse.js` and `src/scss/_fx.scss`:
  - a cyan cursor: a dot with a ring that trails it, grows over links and buttons, says **"View"** on products and **"Zoom"** on product photos, and bursts on click (text fields keep the normal cursor);
  - the **circuit board lights up** under the cursor in the dark areas (page headers, the gaming zone, brands, footer);
  - product cards, category tiles, brand tiles and service cards **tilt in 3D** towards the cursor with a glow that follows it, and their pictures float a little further;
  - the hero photo moves against the cursor while a light follows it; the flagship PC tilts and its part callouts drift in depth; the main buttons are magnetic.
- **On the bench** (gaming page): a line drawing of a gaming PC assembles part by part as you scroll (case, motherboard, processor, cooler, memory, graphics card, storage, power supply, then the fans light up), with the real parts of a real PC from the shop listed alongside, and its price at the end. It is hands-on: point at a part to see what it is (or at a step in the list to see where that part goes); at power-on its eight fans start spinning, faster as the mouse comes close, and a click or tap revs them; with a mouse the drawing turns towards the cursor.
- **Flagship spotlight** (home): the case rises into view, a light ring turns behind it, and its processor, graphics card, memory and storage fly in around it.
- **Opening screen** (first visit, home page only, about a second): the TECHNOTRONICS wordmark fills with light as the page loads, then the screen lifts away and the hero photo settles while the headline rises line by line and the side panels follow. It is part of the HTML, so it shows at once; a tap or any key skips it.
- **Page transitions** (Chrome, Edge, Safari 18.2+): the new page rises over the old one like a sheet, and comes down from the top when you go back. The header stays put. A tapped product photo grows into the product page and shrinks back into its card on the way back. Other browsers get a short dark shutter with the name of the page.
- **Instant pages**: Chrome prepares the page under your mouse or finger before you click (speculation rules).
- **While you shop**: product rows slide sideways (arrows on desktop, swipe on phones), cards reveal as you scroll, skeleton shimmer while product photos load, products fly into the cart, filtered grids glide to their new places, the header hides while you scroll down and comes back as soon as you scroll up.
- Everything turns off for visitors who ask their device for reduced motion.

## Phone and desktop

- **Phone**, sized for a hand (`src/scss/_phone.scss`): a compact header (search and category chips, no info strip), the home hero and its two banners in the first screen, compact category tiles, products two to a row in every sliding row, the flagship's four key parts, services in a sliding row, the gaming PCs and graphics cards showing their first rows with a "Show all" button, the price and Add to cart in the first screen of every product page, finger-sized links in the footer and section heads, and no text under 10 px. The home page is 7.6 phone screens long instead of 10.5, the gaming page 9 instead of 16.
- **Phone speed**: phones get photos sized for them (the dimmed hero photos in their 960 px version instead of 1600 to 2400 px, a 480 px workshop photo, 380 px product thumbnails), product photos below the first screen wait their turn, the two fonts are trimmed to the weights and characters the site uses (121 KB down to 44 KB), and Chip pauses when it is off screen.
- **Phone basics**: search bar always at the top, swipeable category chips, side menu with every category and sub-department, filters in a side panel, a sticky "Add" bar on product pages and a build summary bar in the PC Builder, swipe through product photos, safe areas for notched phones, 16 px form fields so iPhones don't zoom.
- **Desktop**: category drop-downs, hover zoom on product photos, product rows with arrows, keyboard shortcuts (`/` to search).
- **Installable** (manifest and icons) and **works offline**: pages already opened keep working without signal, and the cart is saved on the device.

## Measured quality

Lighthouse (mobile, throttled, served compressed as on GitHub Pages), with the live settings:

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Layout shift |
|---|---|---|---|---|---|---|
| Home | 97 | 100 | 100 | 100 | 2.4 s | 0 |
| Gaming PCs | 97 | 100 | 100 | 100 | 2.5 s | 0 |
| Shop | 99 | 100 | 100 | 100 | 2.1 s | 0 |
| Product page | 100 | 100 | 100 | 100 | 1.8 s | 0 |
| PC Builder | 99 | 100 | 100 | 100 | 2.2 s | 0 |
| Repairs | 97 | 100 | 100 | 100 | 2.6 s | 0 |
| Business | 98 | 100 | 100 | 100 | 2.3 s | 0 |
| Help | 99 | 100 | 100 | 100 | 2.1 s | 0 |
| Visit | 99 | 100 | 100 | 100 | 2.0 s | 0 |

axe accessibility checks: **0 violations** on every page, desktop and phone. Tested: 57 interaction checks plus 40 for Chip, the sparks and the hands-on bench (search, category drop-downs, every gaming PC in one click or tap, gaming tabs, the bench, the flagship spotlight, product rows, cart, shop chips, filters and sort, product page, builder, repair ticket and quote opening the shop's WhatsApp, help page, phone menu), and no sideways scrolling on any page at phone or desktop size.

**Google**: every product page has its own title, description, canonical address and share picture, with Product and Breadcrumb structured data; the home page describes the shop (ComputerStore, opening hours); `sitemap.xml` lists every public page.

## What is real

Everything about the shop comes from technotronics.mu (November 2026):
- **358 products**: names, brands, prices, old prices, stock (in stock / few left / order in) and descriptions, from the shop's own listings. Names and specs were cleaned up: no emojis, no ALL CAPS, no phone numbers inside descriptions. Spy cameras are left out.
- Address, the three phone numbers, WhatsApp 5290 4333, info@technotronics.mu, opening hours, free delivery over Rs 10,000, CIM Finance and Rogers Capital, founded 2009, and the services (laptop repairs, hydrogel screen protection, Palladium ERP, accounting).

What the site does **not** do: no star ratings, no review counts, no "73 people viewing", no invented warranties, deals or delivery times.

## Photos

**Atmosphere photos** (home hero and side panel, services, gaming, repairs and business heroes) are from Unsplash, free for commercial use under the Unsplash License. They are not of the shop, so the site never says they are. Credits:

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
| Behaviour | `src/js/` (`core.js`, `render.js` shared with the build, `ui/` cart, search, header and menu, forms, demo; `fx/` opening screen, transitions, motion, mouse effects, Chip, sparks; `pages/` one per page) |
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

## Launch on technotronics.mu

The site is already built for **technotronics.mu** (`siteUrl` in `src/data/config.mjs`): the sitemap, every page's canonical address and the share previews point to the domain. **First set `demo: false` and run `npm run build`** so the buttons contact the shop for real and Google may list the site. Until the domain points here, the same site keeps running as a preview at https://webluxe.github.io/HighTier_Technotronics/ (the 404 and offline pages work at both addresses).

To switch the domain over (whoever manages technotronics.mu's DNS; it currently points to the old site):

1. **DNS** at the domain's registrar or DNS host:
   - for `technotronics.mu`, replace the existing **A** records with GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and, if the host supports IPv6, **AAAA**: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`);
   - for `www.technotronics.mu`, a **CNAME** to `webluxe.github.io`;
   - **leave the MX and other email records alone**, so info@technotronics.mu keeps working.
2. **GitHub**: repository *Settings → Pages → Custom domain*: enter `technotronics.mu`, save, and tick *Enforce HTTPS* once GitHub has issued the certificate (usually within an hour). This adds a `CNAME` file to the site. From then on the preview address forwards to technotronics.mu, so only do this step once the DNS has changed.
3. Optional but worth it: add the site to Google Search Console and submit `https://technotronics.mu/sitemap.xml`.

Before or right after the switch:
- fill `social` in `src/data/config.mjs` with the shop's Facebook / Instagram / TikTok pages and run `npm run build` (they appear in the footer and in Google's data about the shop);
- **check these with the shop** (written from their site and posts, but worth confirming):
   - the repair process wording ("we send the price before any work starts");
   - "we put it together in the workshop" for PC Builder builds, and whether there is an assembly fee;
   - the finance steps on `visit.html` and `help.html`, and which products finance applies to;
   - delivery cost for orders under Rs 10,000;
   - warranty: 16 products say "warranty included" because their posts say so; the rest say "ask us";
   - the hydrogel, Palladium ERP and accounting descriptions;
- refresh stock and prices from a new export;
- ideally, replace the atmosphere photos with the shop's own (see *Photos*).

To go back to demo mode (for example to show a redesign to someone before it goes live), set `demo: true` and rebuild.

Website by [WebLuxe](https://webluxe.github.io/WebLuxe/).
