#!/usr/bin/env node
/* =============================================================================
   Technotronics build: npm run build   (npm run watch rebuilds on every save)
   - src/scss/main.scss            -> assets/css/site.css   (sass, compressed)
   - src/js/app.js (+ modules)     -> assets/js/app.js      (esbuild, minified)
   - src/data/catalog.json         -> assets/js/catalog.js
   - src/layout + src/pages        -> *.html                (pre-rendered with the catalogue)
   - every product                 -> products/<id>.html    (own title, price and share picture)
   - sitemap.xml, robots.txt, site.webmanifest, sw.js
   ============================================================================= */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as sass from 'sass';
import * as esbuild from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wr = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };

async function build() {
    const t0 = Date.now();
    const bust = '?t=' + Date.now(); // fresh imports in watch mode
    const TT = (await import(pathToFileURL(path.join(SRC, 'data/config.mjs')).href + bust)).default;
    const P = JSON.parse(rd('src/data/catalog.json'));
    // render.js must be the same module instance sections.mjs uses (it holds the root path), so no cache-busting here
    const R = await import(pathToFileURL(path.join(SRC, 'js/render.js')).href);
    const { sprite } = await import(pathToFileURL(path.join(SRC, 'js/sprite.js')).href);
    const { makeSections } = await import(pathToFileURL(path.join(ROOT, 'tools/sections.mjs')).href + bust);
    const { S, deals } = makeSections(P, TT);

    /* ---------------------------------------------------------------- styles */
    const css = sass.compile(path.join(SRC, 'scss/main.scss'), { style: 'compressed', loadPaths: [path.join(SRC, 'scss')] }).css;
    wr('assets/css/site.css', css);

    /* ---------------------------------------------------------------- scripts */
    const js = await esbuild.build({ entryPoints: [path.join(SRC, 'js/app.js')], bundle: true, minify: true, format: 'iife', target: ['es2020', 'chrome90', 'firefox90', 'safari15'], write: false, legalComments: 'none' });
    wr('assets/js/app.js', js.outputFiles[0].text);
    // the browser copy leaves out what only the pre-rendered product pages need (specs, highlights, posters, gallery)
    const lite = P.map(({ specs, feats, poster, img, warranty, ...rest }) => rest);
    const catalog = `/* Technotronics catalogue: built from src/data/catalog.json */\nwindow.TT_PRODUCTS=${JSON.stringify(lite)};\n`;
    wr('assets/js/catalog.js', catalog);
    const v = crypto.createHash('sha1').update(css + js.outputFiles[0].text + catalog).digest('hex').slice(0, 8);

    /* ---------------------------------------------------------------- templates */
    const layout = name => rd(`src/layout/${name}.html`);
    const spriteSvg = sprite().svg;
    const tel = n => 'tel:+230' + String(n).replace(/\D/g, '');
    const demo = TT.demo ? `<div class="demo-sheet" id="demo" role="dialog" aria-modal="true" aria-label="Demo"><div class="demo-card"><button class="x" type="button" aria-label="Close">${R.icon('x')}</button><div class="body"></div></div></div>
<div class="demo-chip" hidden><em>Demo</em><span>New website proposal · buttons show a preview</span><a href="https://webluxe.github.io/WebLuxe/" target="_blank" rel="noopener">WebLuxe</a><button type="button" aria-label="Hide the demo label">${R.icon('x')}</button></div>` : '';
    // runs before first paint: marks JS, decides on the boot screen / shutter, hides a shop list that is about to be re-filtered.
    // If the main script never starts (blocked, offline), everything shows after 8 s.
    const inline = boot => `(function(){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.TT_APP)d.classList.remove('js','tt-boot','tt-nav','tt-q')},8000);try{var s=sessionStorage;if(d.dataset.page==='shop'&&(/[?&](d|s|q|b|st|min|max|sort)=/.test(location.search)||localStorage.getItem('tt_view')==='"list"'))d.classList.add('tt-q');${boot ? '' : "s.setItem('tt_boot','1');"}if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;${boot ? "if(/[?&]boot\\b/.test(location.search)||!s.getItem('tt_boot'))d.classList.add('tt-boot');else " : ''}if(s.getItem('tt_nav'))d.classList.add('tt-nav')}catch(e){}})()`;
    const storeLd = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'ComputerStore', name: TT.legal, url: TT.siteUrl, image: TT.siteUrl + 'assets/img/og.jpg', email: TT.email, telephone: '+230 ' + TT.phones[0], foundingDate: String(TT.since), priceRange: 'Rs', sameAs: Object.values(TT.social || {}).filter(Boolean).length ? Object.values(TT.social).filter(Boolean) : undefined, address: { '@type': 'PostalAddress', streetAddress: 'Vacoas Square Mall, Quinze Canton', addressLocality: 'Vacoas', addressCountry: 'MU' }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: TT.hours[1][0], closes: TT.hours[1][1] }, { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: TT.hours[0][0], closes: TT.hours[0][1] }] })}</script>`;

    // the opening screen (home page, first visit) is in the HTML so it paints with the very first frame; the script then runs it
    const bootHtml = `<div id="boot" aria-hidden="true"><div class="bt-wm"><span class="o">TECHNO<b>TRONICS</b></span><span class="f">TECHNO<b>TRONICS</b></span></div><div class="bt-row"><span>Vacoas Square Mall · since ${TT.since}</span><span class="num" data-pct>000</span></div></div>`;
    function render(tpl, ctx) {
        let out = tpl;
        for (let i = 0; i < 4 && out.includes('{{> '); i++) out = out.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, n) => layout(n));
        out = out.replace(/\{\{@\s*([\w]+)(?:\s+([\w-]+))?\s*\}\}/g, (_, n, arg) => {
            if (typeof S[n] !== 'function') throw new Error(`Unknown section {{@ ${n}}} in ${ctx.page}`);
            return String(S[n](ctx, arg));
        });
        out = out.replace(/\{\{icon:([\w-]+)\}\}/g, (_, n) => R.icon(n));
        out = out.replace(/\{\{cur:([\w-]+)\}\}/g, (_, n) => ctx.tab === n ? ' aria-current="page"' : '');
        out = out.replace(/\{\{([\w]+)\}\}/g, (m, n) => (n in ctx ? String(ctx[n]) : m));
        return out;
    }
    function page(body, meta, root) {
        R.setRoot(root);
        const ctx = {
            root, v, page: meta.page, tab: meta.tab || meta.page, title: meta.title, ogTitle: meta.ogTitle || meta.title, description: R.esc(meta.description),
            canonical: TT.siteUrl + (meta.path ?? (meta.page === 'home' ? '' : meta.page + '.html')), ogImage: meta.ogImage || TT.siteUrl + 'assets/img/og.jpg', ogType: meta.ogType || 'website',
            robots: TT.demo || meta.noindex ? '<meta name="robots" content="noindex">' : '', over: meta.over ? ' data-over' : '',
            baseScript: meta.absRoot ? `<script>(function(){var p=${JSON.stringify(TT.previewPath || '/')},b=document.createElement('base');b.href=location.pathname.indexOf(p)===0?p:${JSON.stringify(new URL(TT.siteUrl).pathname)};document.head.appendChild(b)})()</script>` : '', inline: inline(!meta.noBoot), bootHtml: meta.noBoot ? '' : bootHtml, preload: meta.preload || '', jsonld: meta.jsonld || '',
            sprite: spriteSvg, chip: R.chipMark, demo, delivery: TT.delivery, finance: TT.finance, since: TT.since, legal: TT.legal, email: TT.email,
            phone0: TT.phones[0], phone1: TT.phones[1], phones: TT.phones.join(' · '), tel0: tel(TT.phones[0]), waHello: 'https://wa.me/' + TT.whatsapp + '?text=' + encodeURIComponent('Hello Technotronics, '),
            address2: TT.address.slice(0, 2).map(R.esc).join('<br>'), year: new Date().getFullYear(), count: P.length, dealCount: deals.length,
            map: TT.map, directions: TT.directions, email0: TT.email,
            waAdvice: 'https://wa.me/' + TT.whatsapp + '?text=' + encodeURIComponent('Hello Technotronics, I need some advice: '),
            waGaming: 'https://wa.me/' + TT.whatsapp + '?text=' + encodeURIComponent('Hello Technotronics, I want a gaming PC. My budget is Rs … and I play: '),
            waBusiness: 'https://wa.me/' + TT.whatsapp + '?text=' + encodeURIComponent('Hello Technotronics, I would like a quote for my business: ')
        };
        if (meta.preloadHero) ctx.preload = S.heroPreload(ctx);
        const bodyHtml = render(body, ctx);
        return render(layout('page'), ctx).replace('{{body}}', () => bodyHtml);
    }

    /* ---------------------------------------------------------------- pages */
    const pages = fs.readdirSync(path.join(SRC, 'pages')).filter(f => f.endsWith('.html') && !f.startsWith('_'));
    const urls = [];
    for (const f of pages) {
        const raw = rd(`src/pages/${f}`);
        const m = raw.match(/^<!---\s*([\s\S]*?)\s*--->\s*/);
        const meta = m ? JSON.parse(m[1]) : {};
        const body = m ? raw.slice(m[0].length) : raw;
        if (meta.page === 'home') meta.jsonld = storeLd;
        if (meta.raw) { R.setRoot(''); wr(f, render(body, { root: '', v, title: meta.title })); continue; }
        // 404 and offline pages can be shown at any address, so they link with absolute paths
        wr(f, page(body, meta, ''));
        if (!meta.noindex) urls.push(meta.page === 'home' ? '' : f);
    }

    /* ---------------------------------------------------------------- product pages */
    const keep = new Set();
    for (const p of P) {
        const ogPic = (p.photo || (p.poster || [])[0]);
        const html = page(S.product(p, { root: '../' }), {
            page: 'product', tab: 'shop', path: `products/${p.id}.html`, ogType: 'product', noBoot: true,
            title: `${p.name} · ${R.rs(p.price).replace(' ', ' ')} · Technotronics`, ogTitle: `${p.name} · ${R.rs(p.price).replace(' ', ' ')}`,
            description: `${p.name}${p.tag ? ', ' + p.tag : ''}. ${R.rs(p.price).replace(' ', ' ')} at Technotronics Ltd, Vacoas Square Mall. ${R.STOCK[p.stock][0]}.`,
            ogImage: ogPic ? TT.siteUrl + 'assets/img/p/' + ogPic : undefined, jsonld: S.productLd(p),
            preload: p.photo || (p.img || []).length ? `<link rel="preload" as="image" href="../assets/img/p/${(p.img && p.img[0]) || p.photo}" fetchpriority="high">` : ''
        }, '../');
        wr(`products/${p.id}.html`, html); keep.add(p.id + '.html'); urls.push(`products/${p.id}.html`);
    }
    for (const f of fs.readdirSync(path.join(ROOT, 'products'))) if (!keep.has(f)) fs.unlinkSync(path.join(ROOT, 'products', f)); // sold or renamed

    /* ---------------------------------------------------------------- sitemap, robots, manifest, service worker */
    const today = new Date().toISOString().slice(0, 10);
    wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${TT.siteUrl}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
    wr('robots.txt', TT.demo ? `# Demo: not for search engines yet\nUser-agent: *\nDisallow: /\n` : `User-agent: *\nAllow: /\n\nSitemap: ${TT.siteUrl}sitemap.xml\n`);
    wr('site.webmanifest', JSON.stringify({
        name: 'Technotronics', short_name: 'Technotronics', description: 'Computers, gaming PCs, parts and repairs in Vacoas, Mauritius',
        start_url: './index.html', scope: './', display: 'standalone', background_color: '#0c0d0f', theme_color: '#0c0d0f',
        icons: [{ src: 'assets/img/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/img/icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'assets/img/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
        shortcuts: [{ name: 'Shop', url: './shop.html' }, { name: 'PC Builder', url: './builder.html' }, { name: 'Repairs', url: './repairs.html' }]
    }, null, 2));
    const core = ['offline.html', `assets/css/site.css?v=${v}`, `assets/js/app.js?v=${v}`, `assets/js/catalog.js?v=${v}`, 'assets/fonts/archivo-latin.woff2', 'assets/fonts/jetbrains-mono-latin.woff2', 'assets/favicon.svg'];
    wr('sw.js', rd('src/sw.js').replace('__V__', v).replace('__CORE__', JSON.stringify(core)));

    console.log(`built ${pages.length} pages + ${P.length} products · css ${(css.length / 1024).toFixed(0)} KB · js ${(js.outputFiles[0].text.length / 1024).toFixed(0)} KB · v${v} · ${Date.now() - t0} ms`);
}

await build().catch(e => { console.error(e); process.exitCode = 1; });
if (process.argv.includes('--watch')) {
    let t; console.log('watching src/ …');
    fs.watch(SRC, { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => build().catch(e => console.error(e.message)), 150); });
    fs.watch(path.join(ROOT, 'tools'), () => { clearTimeout(t); t = setTimeout(() => build().catch(e => console.error(e.message)), 150); });
}
