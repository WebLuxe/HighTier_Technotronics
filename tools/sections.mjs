/* =============================================================================
   Build-time sections: render the catalogue into the HTML so every page is
   readable without JavaScript, fast on first paint and indexable by Google.
   The browser scripts then add the interaction on top.
   ============================================================================= */
import { esc, rs, purl, imgSrc, DEPTS, DEPT, STOCK, CATS, catHref, subOk, chips, VSUB, icon, draw, plate, media, card, off, hoursTable } from '../src/js/render.js';

export function makeSections(P, TT) {
    const BYID = new Map(P.map(p => [p.id, p]));
    const pre = s => P.find(p => p.id.startsWith(s));
    const count = (d, s) => P.filter(p => p.dept === d && subOk(p, s)).length;
    const fromPrice = (d, s) => Math.min(...P.filter(p => p.dept === d && subOk(p, s)).map(p => p.price));
    const deals = P.filter(p => p.was && off(p) >= 2).sort((a, b) => off(b) - off(a) || (b.was - b.price) - (a.was - a.price));
    const tel = n => 'tel:+230' + String(n).replace(/\D/g, '');
    const wa = text => 'https://wa.me/' + TT.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
    const arrow = icon('arrow');
    const S = {};

    /* ------------------------------------------------------------- chrome */
    // categories: the header row (with a drop-down of sub-departments on desktop), the phone chip row and the menu
    const subsOf = c => Object.entries(DEPT[c.d].subs || {}).filter(([k]) => k !== c.s && !VSUB[k] && count(c.d, k));
    S.catBar = ({ root }) => CATS.map(c => {
        const subs = subsOf(c);
        const extra = c.href ? `<li><a href="${root}shop.html?d=${c.d}&amp;s=${c.s}">All, with filters<small>${count(c.d, c.s)}</small></a></li>` : '';
        const dd = subs.length ? `<div class="dd"><p class="dd-h">${esc(c.n)}</p><ul${subs.length > 5 ? ' class="two"' : ''}>${extra}${subs.map(([k, n]) => `<li><a href="${root}shop.html?d=${c.d}&amp;s=${k}">${esc(n)}<small>${count(c.d, k)}</small></a></li>`).join('')}</ul><a class="dd-all" href="${root}${catHref(c).replace('&', '&amp;')}">All ${esc(c.n)} · ${count(c.d, c.s)} ${arrow}</a></div>` : '';
        return `<div class="cat${subs.length ? ' has' : ''}"><a href="${root}${catHref(c).replace('&', '&amp;')}">${esc(c.n)}${subs.length ? icon('chev') : ''}</a>${dd}</div>`;
    }).join('') + `<a class="cat-deal" href="${root}shop.html?sort=save">${icon('tag')}Price drops</a>`;
    S.catChips = ({ root }) => CATS.map(c => `<a href="${root}${catHref(c).replace('&', '&amp;')}">${esc(c.n)}</a>`).join('') + `<a class="deal" href="${root}shop.html?sort=save">Price drops</a>`;
    S.menuCats = ({ root }) => CATS.map(c => {
        const subs = subsOf(c); const href = `${root}${catHref(c).replace('&', '&amp;')}`;
        if (!subs.length) return `<a class="m-cat" href="${href}">${draw(c.icon, 'mi')}<span>${esc(c.n)}</span><small>${count(c.d, c.s)}</small></a>`;
        return `<details class="m-grp"><summary>${draw(c.icon, 'mi')}<span>${esc(c.n)}</span><small>${count(c.d, c.s)}</small>${icon('chev', 'mc')}</summary><div class="m-subs"><a href="${href}">All ${esc(c.n)} <small>${count(c.d, c.s)}</small></a>${subs.map(([k, n]) => `<a href="${root}shop.html?d=${c.d}&amp;s=${k}">${esc(n)} <small>${count(c.d, k)}</small></a>`).join('')}</div></details>`;
    }).join('');
    S.footerShop = ({ root }) => CATS.slice(0, 6).map(c => `<li><a href="${root}${catHref(c).replace('&', '&amp;')}">${esc(c.n)}</a></li>`).join('') + `<li><a href="${root}shop.html?sort=save">Price drops</a></li>`;
    const SOC = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
    S.footerSocial = () => { const s = Object.entries(TT.social || {}).filter(([, u]) => u); return s.length ? `<div class="soc">${s.map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${SOC[k] || esc(k)}</a>`).join('')}</div>` : ''; };

    /* ------------------------------------------------------------- home (landing page) */
    const inStock = P.filter(p => p.stock !== 'order').length;
    // responsive photo from assets/img/ph (name-<width>.webp)
    const PH = { hero: [960, 1600, 2400], build: [960, 1800], rig: [960, 1800], repair: [480, 800, 1400], network: [960, 1800] };
    // photos behind text are dimmed, so phones get the 960 version, not the retina 1600/1800 one (a third of the bytes)
    const PHONE = '(max-width: 640px) 62vw';
    const photo = (root, name, { alt = '', sizes = `${PHONE}, 100vw`, eager = false, cls = '' } = {}) => {
        const w = PH[name]; const big = w[w.length - 1]; const h = name === 'repair' ? Math.round(big * 4 / 3) : Math.round(big * 2 / 3);
        return `<img${cls ? ` class="${cls}"` : ''} src="${root}assets/img/ph/${name}-${w[1] || w[0]}.webp" srcset="${w.map(x => `${root}assets/img/ph/${name}-${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" alt="${esc(alt)}" width="${big}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
    };
    S.photo = (ctx, name) => photo(ctx.root, name, { sizes: `${PHONE}, (max-width: 980px) 50vw, 34vw` });
    S.panelPhoto = (ctx, name) => photo(ctx.root, name, { sizes: '(max-width: 640px) 40vw, (max-width: 980px) 50vw, 29vw' });
    S.heroPhoto = (ctx, name) => photo(ctx.root, name, { eager: true });
    const HERO_SIZES = `${PHONE}, (max-width: 980px) 100vw, 66vw`;
    S.heroImg = ({ root }) => photo(root, 'hero', { eager: true, sizes: HERO_SIZES });
    S.heroPreload = ({ root }) => `<link rel="preload" as="image" imagesrcset="${PH.hero.map(x => `${root}assets/img/ph/hero-${x}.webp ${x}w`).join(', ')}" imagesizes="${HERO_SIZES}" fetchpriority="high">`;
    const gamingPCs = P.filter(p => p.dept === 'gaming' && (p.sub === 'towers' || p.sub === 'sets'));
    S.inStock = () => inStock;
    S.gamingCount = () => gamingPCs.length;
    S.gamingFrom = () => rs(Math.min(...gamingPCs.map(p => p.price)));
    // ---- store home
    const spec = (p, k) => (p.specs || []).find(r => r[0] === k)?.[1] || '';
    const gpuOf = p => {
        const t = [spec(p, 'Graphics'), p.tag || '', p.name].join(' · ');
        const m = t.match(/RTX\s?\d{4}(\s?Ti)?|RX\s?\d{4}(\s?(XTX|XT|GRE))?|Arc\s?[AB]\d{3}/i);
        if (m) return m[0].replace(/\s+/g, ' ').replace(/ti$/i, 'Ti');
        return /\d{4}G\b/.test(spec(p, 'Processor') + ' ' + (p.tag || '')) ? 'Built-in Radeon' : '';
    };
    const tierOf = p => { const g = gpuOf(p); return /5080|5070|7900|9070/.test(g) ? 'high' : /5060|4060|9060/.test(g) ? 'mid' : 'starter'; };
    const shelfFirst = (a, b) => ({ in: 0, low: 1, order: 2 }[a.stock] - { in: 0, low: 1, order: 2 }[b.stock]) || (b.photo ? 1 : 0) - (a.photo ? 1 : 0);
    const railArrows = `<div class="rail-ctl"><button type="button" data-dir="-1" aria-label="Scroll back">${icon('back')}</button><button type="button" data-dir="1" aria-label="Scroll forward">${icon('arrow')}</button></div>`;
    const rail = (list, id, o = {}) => `<div class="rail-w sides"${id ? ` id="${id}"` : ''}><div class="rail">${list.map((p, i) => card(p, { r: 1, i: i % 5, ...o })).join('')}</div>${railArrows}<div class="rail-prog"><i></i></div></div>`;
    S.usp = () => [['truck', 'Free island-wide delivery', 'On orders over Rs 10,000'], ['card', 'Pay monthly', 'With CIM Finance or Rogers Capital'], ['wrench', 'Our own workshop', 'Builds, upgrades and repairs since ' + TT.since], ['pin', 'Collect in Vacoas', 'Vacoas Square Mall, Quinze Canton']]
        .map(([ic, b, t]) => `<div>${icon(ic)}<p><b>${b}</b><span>${t}</span></p></div>`).join('');
    S.homeCats = ({ root }) => CATS.map((c, i) => `<a class="cat-t" href="${root}${catHref(c).replace('&', '&amp;')}" data-r style="--i:${i % 5}">${draw(c.icon, 'ci')}<b>${esc(c.n)}</b><span>${count(c.d, c.s)} products<span class="cf"> · from ${rs(fromPrice(c.d, c.s))}</span></span></a>`).join('');
    const TIERS = [['all', 'All gaming PCs', ''], ['starter', 'Starter', '1080p'], ['mid', 'Mid-range', '1440p'], ['high', 'High-end', '1440p & 4K']];
    S.gamingTabs = () => TIERS.map(([k, n, r], i) => `<button type="button" role="tab" id="gt-${k}" aria-controls="gp-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}${r ? ` <small>${r}</small>` : ''}</button>`).join('');
    S.gamingPanels = () => TIERS.map(([k], i) => {
        const list = gamingPCs.filter(p => k === 'all' || tierOf(p) === k).sort((a, b) => shelfFirst(a, b) || a.price - b.price).slice(0, 10);
        return i ? `<div class="gpan" role="tabpanel" id="gp-${k}" aria-labelledby="gt-${k}" hidden data-ids="${list.map(p => p.id).join(',')}"></div>`
            : `<div class="gpan" role="tabpanel" id="gp-${k}" aria-labelledby="gt-${k}">${rail(list, null, { dark: 1 })}</div>`;
    }).join('');
    S.homeDeals = () => rail(deals.slice(0, 10), 'r-deals', { showSave: 1 });
    S.dealCount = () => deals.length;
    S.dealMax = () => off(deals[0]);
    // ---- Chip: the logo's chip come to life (home hero). Four stacked layers so it has real depth when it turns.
    S.bot = () => {
        const v = 'viewBox="0 0 240 240"';
        const pinsAt = [80, 120, 160];
        const pins = pinsAt.map(c => `<rect x="16" y="${c - 6}" width="28" height="12" rx="4"/><rect x="196" y="${c - 6}" width="28" height="12" rx="4"/><rect x="${c - 6}" y="16" width="12" height="28" rx="4"/><rect x="${c - 6}" y="196" width="12" height="28" rx="4"/>`).join('');
        return `<div class="bot-stage">
            <span class="bot-floor" aria-hidden="true"></span>
            <button class="bot" type="button" aria-label="Chip, the Technotronics mascot: press for a tip">
                <span class="bot-bob"><span class="bot-body">
                    <svg class="bot-l bot-pins" ${v} aria-hidden="true"><defs><linearGradient id="bot-pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d7dc"/><stop offset="1" stop-color="#6b7078"/></linearGradient></defs><g fill="url(#bot-pin)">${pins}</g></svg>
                    <svg class="bot-l bot-pkg" ${v} aria-hidden="true"><defs><linearGradient id="bot-pkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#353a43"/><stop offset=".55" stop-color="#1a1d22"/><stop offset="1" stop-color="#0d0e11"/></linearGradient></defs>
                        <rect x="38" y="38" width="164" height="164" rx="28" fill="url(#bot-pkg)" stroke="#4a515c" stroke-width="1.5"/>
                        <rect x="47" y="47" width="146" height="146" rx="21" fill="none" stroke="rgba(255,255,255,.07)"/>
                        <circle class="bot-led" cx="60" cy="60" r="5"/></svg>
                    <svg class="bot-l bot-face" ${v} aria-hidden="true"><defs><linearGradient id="bot-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ef0ff"/><stop offset=".5" stop-color="#17c8e9"/><stop offset="1" stop-color="#0894b3"/></linearGradient>
                        <pattern id="bot-scan" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 .5H6" stroke="rgba(255,255,255,.16)" stroke-width="1"/></pattern></defs>
                        <rect x="66" y="66" width="108" height="108" rx="18" fill="url(#bot-face)"/><rect x="66" y="66" width="108" height="108" rx="18" fill="url(#bot-scan)"/>
                        <path d="M72 86 Q72 72 86 72 H126 L74 124 Q72 126 72 120 Z" fill="rgba(255,255,255,.26)"/></svg>
                    <svg class="bot-l bot-eyes" ${v} aria-hidden="true">
                        <ellipse class="bot-cheek" cx="83" cy="141" rx="8" ry="4.5"/><ellipse class="bot-cheek" cx="157" cy="141" rx="8" ry="4.5"/>
                        <g class="bot-look">
                            <g class="bot-eye"><ellipse cx="101" cy="116" rx="11.5" ry="14.5"/><circle class="bot-glint" cx="97" cy="110" r="3.4"/></g>
                            <g class="bot-eye"><ellipse cx="139" cy="116" rx="11.5" ry="14.5"/><circle class="bot-glint" cx="135" cy="110" r="3.4"/></g>
                            <path class="bot-happy" d="M90 120 Q101 105 112 120M128 120 Q139 105 150 120"/>
                            <path class="bot-mouth" d="M108 143 Q120 152 132 143"/>
                        </g></svg>
                </span></span>
                <span class="bot-z" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
            </button>
            <p class="bot-say" role="status" aria-live="polite"></p>
        </div>`;
    };

    // ---- home: flagship spotlight, more rows, brands, questions
    const flagship = pre('gamemax-n90-white-black-edition-gaming-tower') || gamingPCs[0];
    const short = v => v.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+@\s*\d+\s*MHz/i, '').trim();
    S.spotlight = ({ root }) => {
        const f = flagship; const sp = k => short(spec(f, k));
        const call = [['Processor', sp('Processor')], ['Graphics', (gpuOf(f) || sp('Graphics')) + (/16GB/.test(spec(f, 'Graphics')) ? ' 16GB' : '')], ['Memory', sp('Memory').replace(/Apacer\s*/i, '')], ['Storage', sp('Storage')]].filter(r => r[1]);
        const rows = (f.specs || []).filter(r => ['Processor', 'Graphics', 'Memory', 'Storage', 'Motherboard', 'Cooling', 'Power supply', 'Case'].includes(r[0]));
        return `<div class="spot-art" data-r>
                <div class="spot-ring" aria-hidden="true"></div>
                <img src="${imgSrc(f.photo)}" alt="${esc(f.name)}" width="720" height="720" loading="lazy" decoding="async">
                ${call.map(([k, v], i) => `<span class="callout c${i + 1}" style="--d:${i}" aria-hidden="true"><small>${k}</small>${esc(v)}</span>`).join('')}
            </div>
            <div class="spot-t">
                <p class="kick">Flagship build · on the shelf</p>
                <h2 id="spot-h">${esc(f.name.replace(/ Gaming Tower$/, ''))}</h2>
                ${f.tag ? `<p class="spot-tag">${esc(f.tag)}</p>` : ''}
                <dl class="spot-specs">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
                <div class="spot-buy"><b class="num">${rs(f.price)}</b>${STOCK[f.stock] ? `<span class="stk ${f.stock}"><i></i>${STOCK[f.stock][0]}</span>` : ''}</div>
                <div class="spot-cta"><button class="btn cyan" type="button" data-add="${esc(f.id)}">${icon('bag')} Add to cart</button><a class="btn glass" href="${purl(f)}">See every part ${arrow}</a></div>
                <p class="spot-fin">${esc(TT.finance)}.</p>
            </div>`;
    };
    S.laptopRail = () => rail(P.filter(p => p.dept === 'laptops').sort((a, b) => shelfFirst(a, b) || a.price - b.price).slice(0, 10), 'r-laptops');
    S.upgradeRail = () => {
        const pick = sub => P.filter(p => p.dept === 'components' && p.sub === sub && p.stock !== 'order').sort((a, b) => b.price - a.price);
        const mix = []; const lanes = ['gpu', 'cpu', 'ram', 'storage', 'psu', 'motherboard'].map(pick);
        for (let i = 0; mix.length < 12 && i < 6; i++) lanes.forEach(l => { if (l[i] && mix.length < 12) mix.push(l[i]); });
        return rail(mix, 'r-upgrade');
    };
    S.brands = ({ root }) => {
        const bc = {}; P.forEach(p => { if (p.brand) bc[p.brand] = (bc[p.brand] || 0) + 1; });
        return Object.entries(bc).sort((a, b) => b[1] - a[1]).slice(0, 12)
            .map(([n, c]) => `<a href="${root}shop.html?b=${encodeURIComponent(n)}"><b>${esc(n)}</b><span>${c} products</span></a>`).join('');
    };
    // questions: only what the shop states (site, listings, posts). Anything not confirmed says "ask us".
    const FAQ = [
        ['order', 'How do I order?', `Add products to the cart and send the order on WhatsApp (${TT.phones[1]}), or call ${TT.phones[0]}. We confirm stock, delivery and payment with you before anything is charged. You can also come to the counter at Vacoas Square Mall.`],
        ['order', 'What does "Order in" mean?', 'The product is not on the shelf today. We order it in for you: ask us on WhatsApp how long it takes for that item.'],
        ['delivery', 'Do you deliver?', `Yes. ${TT.delivery}. For smaller orders, ask us about the delivery cost to your area.`],
        ['delivery', 'Can I collect in the shop?', 'Yes. Collect at Vacoas Square Mall, Quinze Canton, during opening hours: Monday to Saturday 10:30 to 19:30, Sunday 10:30 to 15:00.'],
        ['pay', 'Can I pay monthly?', `Yes. ${TT.finance}. Choose the laptop, PC or set, then ask at the counter or on WhatsApp: we tell you what the finance company needs, they approve the plan, and you take it home.`],
        ['pay', 'Do the prices on the website match the shop?', 'Yes. Every price on this website is the price you pay at the counter, in Mauritian rupees. Where a product was cheaper than before, the old price is shown crossed out.'],
        ['warranty', 'Is there a warranty?', 'When a product comes with a warranty, its page says so. For everything else, ask us before you buy and we tell you exactly what applies to that product.'],
        ['build', 'Can you build a PC for me?', 'Yes. Pick the parts in the PC Builder: it checks that they fit together, and you send the list to us on WhatsApp. We confirm stock and price, then put it together in the workshop. Or tell us your budget and we suggest a build.'],
        ['repair', 'Do you repair laptops and PCs?', 'Yes, in our Vacoas workshop: screens, keyboards, batteries, charging ports, overheating and slow machines, plus SSD and memory upgrades. Open a ticket online or bring it in; we find the fault and send you the price before any work starts.'],
        ['business', 'Do you work with businesses?', 'Yes: networks and WiFi, servers, UPS, office PCs and printers, plus Palladium ERP and accounting services. Send a request from the business page and we reply with a quote.']
    ];
    const faqItem = ([, q, a], i, open) => `<details${open && !i ? ' open' : ''}><summary><h3>${esc(q)}</h3><span class="pl">${icon('plus')}</span></summary><div class="ans"><p>${esc(a)}</p></div></details>`;
    S.faqHome = () => [0, 2, 4, 6, 7, 8].map(i => FAQ[i]).map((f, i) => faqItem(f, i, false)).join('');
    const HELP = [['order', 'Ordering'], ['delivery', 'Delivery and collection'], ['pay', 'Paying'], ['warranty', 'Warranty'], ['build', 'PC builds'], ['repair', 'Repairs'], ['business', 'Business']];
    S.helpNav = () => HELP.map(([k, n]) => `<a href="#${k}">${n}</a>`).join('');
    S.helpBody = () => HELP.map(([k, n]) => `<section class="help-s" id="${k}" aria-labelledby="h-${k}"><h2 id="h-${k}">${n}</h2><div class="faq">${FAQ.filter(f => f[0] === k).map((f, i) => faqItem(f, i, false)).join('')}</div></section>`).join('');
    S.helpLd = () => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([, q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }).replace(/</g, '\\u003c')}</script>`;

    // ---- gaming page
    const GPU_ORDER = ['3050', 'A750', '5060', '4060 Ti', '5060 Ti', '9060 XT', '7900 GRE', '7900 XT', '5070', '9070', '5080', '5090'];
    S.gxRange = () => {
        const idx = gamingPCs.filter(p => p.stock !== 'order').map(p => { const g = gpuOf(p); let k = -1; GPU_ORDER.forEach((n, i) => { if (g.includes(n)) k = i; }); return k; }).filter(k => k >= 0);
        const brand = n => /^\d{4}( Ti)?$/.test(n) ? 'RTX ' + n : /^A\d/.test(n) ? 'Arc ' + n : 'RX ' + n;
        return `${brand(GPU_ORDER[Math.min(...idx)])} → ${GPU_ORDER[Math.max(...idx)]}`;
    };
    const GTIERS = [
        ['all', 'All gaming PCs', '', ''],
        ['starter', 'Starter', '1080p and esports', 'Fortnite, Valorant, CS2 and GTA V at 1080p. A good first gaming PC, and an easy one to upgrade later.'],
        ['mid', 'Mid-range', '1080p ultra and 1440p', 'The sweet spot: high settings at 1080p, smooth 1440p in most games, ray tracing in many.'],
        ['high', 'High-end', '1440p ultra and 4K', 'Top graphics cards and processors for 1440p at high refresh rates and 4K, streaming and creative work.']
    ];
    const tierList = k => gamingPCs.filter(p => k === 'all' || tierOf(p) === k).sort((a, b) => shelfFirst(a, b) || a.price - b.price);
    // long lists show their first rows (8 on phones, 12 on bigger screens), then a button shows the rest
    const showAll = (n, what, phone = 8, big = 12) => n > phone ? `<button type="button" class="btn line showall${n > big ? '' : ' sm-only'}" data-showall>Show all ${n} ${what}</button>` : '';
    S.gxTabs = () => GTIERS.map(([k, n, t], i) => `<button type="button" role="tab" id="gt-${k}" aria-controls="gp-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''} data-tier="${k}">${n} <small>${k === 'all' ? gamingPCs.length : tierList(k).length}</small></button>`).join('');
    S.gxPanels = () => GTIERS.map(([k, n, target, desc], i) => {
        const list = tierList(k);
        const gpus = [...new Set(list.map(gpuOf).filter(Boolean))];
        const head = k === 'all' ? '' : `<div class="tier-head"><div><h3>${esc(target.charAt(0).toUpperCase() + target.slice(1))}</h3><p>${desc}</p><div class="gpu-chips">${gpus.map(g => `<span>${esc(g)}</span>`).join('')}</div></div><div class="from">${list.length} PCs from<b class="num">${rs(list[0].price)}</b></div></div>`;
        const more = showAll(list.length, k === 'all' ? 'gaming PCs' : `${n.toLowerCase()} PCs`);
        return i ? `<div class="gpan" role="tabpanel" id="gp-${k}" aria-labelledby="gt-${k}" hidden data-ids="${list.map(p => p.id).join(',')}">${head}<div class="grid${more ? ' clamp' : ''}"></div>${more}</div>`
            : `<div class="gpan" role="tabpanel" id="gp-${k}" aria-labelledby="gt-${k}">${head}<div class="grid${more ? ' clamp' : ''}">${list.map((p, j) => card(p, { r: 1, i: j % 4 })).join('')}</div>${more}</div>`;
    }).join('');
    const bench = pre('thermaltake-steel-shadow-gaming-tower') || gamingPCs[0];
    S.benchSteps = () => {
        const v = k => esc(spec(bench, k));
        const steps = [['Case', v('Case') || 'Thermaltake Steel Shadow'], ['Motherboard', v('Motherboard')], ['Processor', v('Processor')], ['CPU cooler', v('Cooling')], ['Memory', v('Memory')], ['Graphics card', v('Graphics')], ['Storage', v('Storage')], ['Power supply', v('Power supply')], ['Power on', 'Lights, fans and a first boot on our bench']];
        return steps.map(([k, val], i) => `<li data-step="${i}" data-n="${String(i + 1).padStart(2, '0')}"><b>${k}</b><small>${val}</small></li>`).join('');
    };
    S.benchPrice = () => rs(bench.price);
    S.benchUrl = () => purl(bench);
    S.benchName = () => esc(bench.name);
    // fan blades for the bench: n leaf-shaped blades between the hub (h) and the rim (R); they spin about (cx, cy)
    const fan = (cx, cy, R, h, n = 7) => {
        const pt = (r, t) => `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
        let d = '';
        for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; d += `M${pt(h, t)}Q${pt(R * .78, t + .12)} ${pt(R, t + .66)}Q${pt(R * .6, t + .64)} ${pt(h, t + .5)}Z`; }
        return `<g class="fan" style="transform-origin:${cx}px ${cy}px"><path d="${d}" fill="#16181c" stroke="#7b818a" stroke-width="1.2"/></g>`;
    };
    S.benchArt = () => `<svg viewBox="0 0 420 500" role="img" aria-label="A gaming PC being assembled, part by part" fill="none" stroke="#e3e5e7" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <g class="part" data-step="0" style="--dy:40px"><rect x="40" y="20" width="340" height="460" rx="18"/><rect x="54" y="34" width="312" height="432" rx="10" stroke="#3a3e44"/><path d="M60 470v8M360 470v8" stroke="#3a3e44"/></g>
        <g class="part" data-step="1" style="--dx:-60px;--dy:0"><rect x="74" y="56" width="214" height="276" rx="5" stroke="#9ba1a9"/><path d="M90 300h60M90 310h40M252 72v80M262 72v80" stroke="#5d626a"/><rect x="230" y="270" width="36" height="36" rx="3" stroke="#5d626a"/><rect x="90" y="72" width="30" height="58" rx="2" stroke="#5d626a"/></g>
        <g class="part" data-step="2" style="--dy:-50px"><rect x="150" y="112" width="44" height="44" rx="3"/><rect x="158" y="120" width="28" height="28" rx="2" stroke="#17c8e9"/></g>
        <g class="part" data-step="3" style="--dy:-70px"><rect x="128" y="88" width="88" height="92" rx="5"/><path d="M128 100h88M128 110h88M128 120h88M128 130h88M128 140h88M128 150h88M128 160h88M128 170h88" stroke="#3a3e44"/><circle cx="172" cy="134" r="34" stroke="#17c8e9" fill="#0c0d0f"/>${fan(172, 134, 31, 9)}<circle cx="172" cy="134" r="8" fill="#0c0d0f"/></g>
        <g class="part" data-step="4" style="--dx:40px;--dy:-40px"><rect x="232" y="78" width="9" height="104" rx="2"/><rect x="247" y="78" width="9" height="104" rx="2"/><path d="M232 74h9M247 74h9" stroke="#17c8e9" stroke-width="2.4"/></g>
        <g class="part" data-step="5" style="--dx:-80px;--dy:20px"><rect x="80" y="226" width="234" height="52" rx="7"/>${[128, 182, 236].map(x => `<circle cx="${x}" cy="252" r="19" stroke="#17c8e9"/>${fan(x, 252, 17, 5, 5)}<circle cx="${x}" cy="252" r="4" fill="#0c0d0f"/>`).join('')}<path d="M284 236h20M284 268h20" stroke="#5d626a"/></g>
        <g class="part" data-step="6" style="--dx:-40px;--dy:0"><rect x="150" y="196" width="64" height="12" rx="2" stroke="#17c8e9"/><path d="M162 202h20" stroke="#5d626a"/></g>
        <g class="part" data-step="7" style="--dy:60px"><rect x="62" y="372" width="296" height="84" rx="8"/><circle cx="128" cy="414" r="26" stroke="#5d626a"/><circle cx="128" cy="414" r="16" stroke="#17c8e9"/>${fan(128, 414, 14.5, 4, 5)}<circle cx="128" cy="414" r="3.5" fill="#0c0d0f"/><path d="M196 400h120M196 414h90M196 428h110" stroke="#3a3e44"/></g>
        <g class="part" data-step="8" data-name="Case fans" style="--dx:50px;--dy:0">${[96, 170, 244].map(y => `<circle cx="342" cy="${y}" r="20"/>${fan(342, y, 18, 6)}<circle cx="342" cy="${y}" r="5" fill="#0c0d0f"/>`).join('')}</g>
        <g class="rgb glowfx" data-step="8" stroke="#17c8e9" stroke-width="2.2"><circle cx="342" cy="96" r="14.5"/><circle cx="342" cy="170" r="14.5"/><circle cx="342" cy="244" r="14.5"/><path d="M74 344h214"/><path d="M80 282h234" stroke-opacity=".6"/></g>
    </svg>`;
    const GPU_RES = [[/5080|9070 XT|7900 XT\b/i, 3], [/5070|9070 GRE|7900 GRE|9060 XT/i, 2], [/5060 Ti|4060 Ti|5060/i, 2], [/.*/, 1]];
    const allGpus = () => P.filter(p => p.dept === 'components' && p.sub === 'gpu');
    S.gxGpuMore = () => showAll(allGpus().length, 'graphics cards', 6, 10);
    S.gxGpuClamp = () => allGpus().length > 6 ? ' clamp' : '';
    S.gxGpus = () => {
        const g = P.filter(p => p.dept === 'components' && p.sub === 'gpu').sort((a, b) => b.price - a.price);
        const head = `<div class="row th" aria-hidden="true"><span></span><span>Graphics card</span><span class="vr">Memory</span><span>Best at (a guide)</span><span>Price</span><span></span></div>`;
        return head + g.map(p => {
            const lvl = GPU_RES.find(([re]) => re.test(p.name + ' ' + (p.code || '')))[1];
            const vr = (p.key || '').split(' · ')[0];
            return `<div class="row"><span class="pic mini-plate">${p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="">` : plate(p)}</span>
                <span class="nm"><b>${esc(p.code || p.name)}</b><small>${esc(p.brand || '')} · ${STOCK[p.stock][0]}</small></span><span class="vr mono">${esc(vr)}</span>
                <span class="res">${['1080p', '1440p', '4K'].map((r, i) => `<span class="${i < lvl ? 'y' : ''}">${r}</span>`).join('')}</span>
                <span class="p">${rs(p.price)}</span><button class="add" type="button" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to cart">${icon('plus')}</button>
                <a class="stretch" href="${purl(p)}" aria-label="${esc(p.name)}"></a></div>`;
        }).join('');
    };
    S.gxGear = () => {
        const mon = P.filter(p => p.dept === 'monitors' && /1[4-9]\dHz|2\d\dHz/.test(p.tag || '')).sort((a, b) => a.price - b.price);
        const gear = P.filter(p => p.dept === 'gaming' && (p.sub === 'consoles' || p.sub === 'chairs'));
        const audio = P.filter(p => p.dept === 'accessories' && /gaming|rog|deathadder|vertux/i.test(p.name));
        return rail([...mon, ...gear, ...audio], 'gear');
    };
    const SVC = [
        ['Laptop and PC repairs', 'Screens, keyboards, batteries, charging ports, overheating and slow machines, plus SSD and memory upgrades. Bring it in or open a ticket first so we know what to expect.'],
        ['Hydrogel screen protection', 'Self-healing hydrogel film cut to fit the screen of your phone, tablet or laptop.'],
        ['Palladium ERP system', 'Palladium business software for accounting, stock and invoicing, set up and supported for your company.'],
        ['Accounting services', 'Bookkeeping and accounting support for small businesses, from the same team.']
    ];
    S.vcard = () => `
        <div class="row"><span>Address</span><div>${TT.address.map(esc).join('<br>')}<br><a class="link" href="${TT.directions}" target="_blank" rel="noopener" style="margin-top:8px">Directions ${arrow}</a></div></div>
        <div class="row"><span>Hours</span><div><p class="state" data-open-long>Mon–Sat 10:30–19:30 · Sun 10:30–15:00</p>${hoursTable(TT.hours)}</div></div>
        <div class="row"><span>Call</span><div>${TT.phones.map(n => `<a href="${tel(n)}">${esc(n)}</a>`).join('<br>')}</div></div>
        <div class="row"><span>WhatsApp</span><div><a href="${wa('Hello Technotronics, ')}" target="_blank" rel="noopener">${esc(TT.phones[1])}</a></div></div>
        <div class="row"><span>Email</span><div><a href="mailto:${TT.email}">${esc(TT.email)}</a></div></div>`;

    /* ------------------------------------------------------------- shop (default view, for first paint + Google) */
    const rank = { in: 0, low: 1, order: 2 };
    const featured = list => {
        const r = [...list].sort((a, b) => rank[a.stock] - rank[b.stock] || (b.photo ? 1 : 0) - (a.photo ? 1 : 0) || b.price - a.price);
        const lanes = DEPTS.map(d => r.filter(p => p.dept === d.k)); const out = [];
        for (let i = 0; out.length < r.length; i++) lanes.forEach(l => { if (l[i]) out.push(l[i]); });
        return out;
    };
    S.shopDepts = () => `<button type="button" data-d="" class="on">Everything <small>${P.length}</small></button>` + DEPTS.map(d => `<button type="button" data-d="${d.k}">${d.n} <small>${count(d.k)}</small></button>`).join('');
    S.shopStock = () => Object.entries(STOCK).map(([k, v]) => `<label class="chk"><input type="checkbox" value="${k}"> ${v[0]}<small>${P.filter(p => p.stock === k).length}</small></label>`).join('');
    S.shopBrands = () => { const bc = {}; P.forEach(p => { if (p.brand) bc[p.brand] = (bc[p.brand] || 0) + 1; }); return Object.entries(bc).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([b, n]) => `<label class="chk"><input type="checkbox" value="${esc(b)}"> ${esc(b)}<small>${n}</small></label>`).join(''); };
    S.shopGrid = () => featured(P).slice(0, 24).map((p, i) => card(p, { r: 1, i: i % 4, eager: i < 4 })).join('');
    S.shopChips = () => chips('', '', count);
    S.shopCount = () => `<b>${P.length}</b> products · ${inStock} on the shelf`;

    /* ------------------------------------------------------------- builder */
    S.builderPresets = () => '<span>Start from</span>';

    /* ------------------------------------------------------------- business */
    const bzCount = { net: count('networking'), srv: count('desktops', 'servers') + count('renewed', 'servers'), pwr: count('power'), office: P.filter(p => (p.dept === 'desktops' && p.sub !== 'servers') || (p.dept === 'renewed' && p.sub !== 'servers')).length, prn: count('printers') };
    S.bzSolutions = ({ root }) => [
        ['router', 'Networking and WiFi', 'Switches and PoE for cameras and phones, routers, mesh WiFi, ceiling access points and wireless bridges.', `${bzCount.net} products · from ${rs(fromPrice('networking'))}`, `${root}shop.html?d=networking`],
        ['server', 'Servers', 'Dell PowerEdge, HP ProLiant and Acer servers for files, accounts and backups.', `${bzCount.srv} servers`, `${root}shop.html?q=server`],
        ['ups', 'Power and UPS', 'UPS backup from 1 to 3 kVA for the power cuts, surge protection and power strips.', `${bzCount.pwr} products · from ${rs(fromPrice('power'))}`, `${root}shop.html?d=power`],
        ['set', 'Office PCs and fleets', 'New office desktops and complete sets, plus renewed OptiPlex and EliteDesk machines for less.', `${bzCount.office} PCs · from ${rs(Math.min(...P.filter(p => ['desktops', 'renewed'].includes(p.dept)).map(p => p.price)))}`, `${root}shop.html?d=desktops`],
        ['printer', 'Printers', 'Laser and ink tank printers for offices, with scanning, copying and fax.', `${bzCount.prn} printers · from ${rs(fromPrice('printers'))}`, `${root}shop.html?d=printers`],
        ['box', 'Software and services', 'Palladium ERP, accounting services, repairs and on-site support from the same team.', 'Ask for a quote', '#quote', 'dk']
    ].map(([ic, h, t, f, href, cls], i) => `<a class="sol-c${cls ? ' ' + cls : ''}" href="${href}" data-r style="--i:${i % 3}">${draw(ic, 'art')}<span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3><p>${t}</p><span class="f"><span>${f}</span><span class="arw">${arrow}</span></span></a>`).join('');
    S.bzRail = (ctx, which) => {
        const sets = {
            net: P.filter(p => p.dept === 'networking').sort((a, b) => (a.stock === 'order') - (b.stock === 'order') || (b.photo ? 1 : 0) - (a.photo ? 1 : 0)),
            srv: P.filter(p => p.sub === 'servers' || (p.dept === 'power' && p.sub === 'ups')),
            office: P.filter(p => (p.dept === 'desktops' && p.sub !== 'servers') || (p.dept === 'renewed' && p.sub === 'desktops') || p.dept === 'printers')
        };
        return (sets[which] || []).slice(0, 14).map((p, i) => card(p, { r: 1, i: i % 5 })).join('');
    };
    S.bzNet = () => {
        const n = (x, y, w, h, label, acc) => `<g class="node" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8"${acc ? ' class="acc"' : ''}/><text y="${h / 2 + 16}" text-anchor="middle">${label}</text></g>`;
        const wires = ['M260 74 V128', 'M260 156 V204', 'M260 216 C200 216 120 230 112 268', 'M260 216 C230 236 214 250 210 272', 'M260 216 C290 236 306 250 310 272', 'M260 216 C320 216 400 230 410 268', 'M260 216 V352', 'M112 318 V352'];
        return `<svg viewBox="0 0 520 420" role="img" aria-label="An office network: internet, router, switch, server with UPS, PCs, WiFi and a printer">
            ${wires.map(d => `<path class="wire" d="${d}"/>`).join('')}
            ${wires.map((d, i) => `<circle class="pulse" r="3.2"><animateMotion dur="${2.4 + (i % 3) * .6}s" begin="-${(i * .35).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`).join('')}
            ${n(260, 52, 92, 40, 'Internet', 1)}${n(260, 142, 80, 26, 'Router')}${n(260, 210, 120, 20, 'Switch · PoE', 1)}
            ${n(112, 292, 64, 46, 'Server')}${n(210, 292, 52, 36, 'PC')}${n(310, 292, 52, 36, 'PC')}${n(410, 292, 60, 20, 'WiFi', 1)}
            ${n(112, 372, 56, 32, 'UPS', 1)}${n(260, 372, 70, 36, 'Printer')}
        </svg>`;
    };

    /* ------------------------------------------------------------- repairs + visit */
    S.repairSvc = () => [['laptop', ...SVC[0], 'Repair'], ['tablet', SVC[1][0], 'Self-healing hydrogel film cut to fit the screen of your phone, tablet or laptop. Ask which models we can cut for.', 'Hydrogel screen protection'], ['server', ...SVC[2], 'Palladium ERP'], ['box', ...SVC[3], 'Accounting services']]
        .map(([ic, h, t, v], i) => `<article class="svc-card" data-r style="--i:${i}">${draw(ic, 'art')}<span class="n">${String(i + 1).padStart(2, '0')}</span><h3 class="h3">${h}</h3><p>${t}</p><button class="link" type="button" data-svc="${esc(v)}">Open a ticket ${arrow}</button></article>`).join('');
    S.repairFaq = () => [
        ['Do I need a ticket to come in?', 'No. You can walk in with the device. The ticket just tells us what to expect, so the right person can look at it.'],
        ['Can my laptop be upgraded?', 'Many can take a bigger SSD, and some more memory. Send us the exact model in a ticket and we check what fits before you come.'],
        ['Will I know the price first?', 'Yes. We find the fault, then send you the price. Nothing is repaired until you say yes.'],
        ['Do you sell the parts too?', 'The shop stocks SSDs, memory, power supplies, chargers and batteries for many laptops. Search the catalogue, or ask us.']
    ].map(([q, a], i) => `<details${i ? '' : ' open'}><summary><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${q}</h3><span class="pl">${icon('plus')}</span></summary><div class="ans"><p>${a}</p></div></details>`).join('');
    S.years = () => [[TT.since, 'the year the workshop opened'], [(new Date().getFullYear() - TT.since) + ' years', 'of repairs and custom builds'], [P.length, 'products in the catalogue today']].map(([b, s]) => `<div><b class="num">${b}</b><span>${s}</span></div>`).join('');
    S.finSteps = () => [['Choose', 'Pick the laptop, PC or set, in the shop or on the website.'], ['Ask us', 'At the counter or on WhatsApp. We tell you what the finance company needs.'], ['Approval', 'CIM Finance or Rogers Capital approves the plan.'], ['Take it home', 'Collect in Vacoas or have it delivered.']]
        .map(([b, t], i) => `<div><span class="n">STEP ${String(i + 1).padStart(2, '0')}</span><b>${b}</b><p>${t}</p></div>`).join('');

    /* ------------------------------------------------------------- product page */
    S.product = (p, ctx) => {
        const d = DEPT[p.dept]; const subName = d?.subs?.[p.sub];
        const photos = p.img && p.img.length ? p.img : (p.photo ? [p.photo] : []);
        const pct = off(p); const st = STOCK[p.stock] || STOCK.in;
        const buildable = p.dept === 'components' && ['cpu', 'motherboard', 'ram', 'gpu', 'psu', 'storage', 'cooler', 'case'].includes(p.sub);
        const url = TT.siteUrl + 'products/' + p.id + '.html';
        const askText = `Hello Technotronics, is this available?\n${p.name} (${rs(p.price)})\n${url}`;
        const free = TT.freeDelivery;
        const r = ctx.root;
        const gallery = photos.length
            ? `<div class="gal${photos.length < 2 ? ' one' : ''}"><div class="th">${photos.map((f, i) => `<button type="button" class="${i ? '' : 'on'}" data-g="${i}" aria-label="Photo ${i + 1}"><img src="${imgSrc(f, true)}" alt="" width="380" height="380"></button>`).join('')}</div>
                <div><div class="mn${photos.length > 1 ? ' swipe' : ''}" id="mn">${photos.map((f, i) => `<img src="${imgSrc(f)}" alt="${esc(p.name)}${i ? `, photo ${i + 1}` : ''}" width="720" height="720"${i ? ' class="xtra" loading="lazy"' : ' id="mn-img" fetchpriority="high"'} decoding="async">`).join('')}<span class="hint">${p.photoNote ? 'Case photo' : '<span class="hm">Hover to zoom</span><span class="ht">Tap to enlarge</span>'}</span></div>
                ${photos.length > 1 ? `<div class="dots" aria-hidden="true">${photos.map((f, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}</div></div>
                ${p.photoNote ? `<p class="gal-note">${icon('info')} ${esc(p.photoNote)}.${p.poster ? ' The shop\'s photo of the finished PC is below.' : ''}</p>` : ''}`
            : `<div class="gal one"><div class="mn plate-mn" id="mn">${plate(p, { big: 1 })}</div></div>
                ${p.poster ? `<p class="gal-note">${icon('info')} Drawn tile until the shop adds a clean photo. <a href="#posters-sec">See the shop's own poster ↓</a></p>` : ''}`;
        const specs = (p.specs && p.specs.length) || (p.feats && p.feats.length)
            ? `<div class="specs">${p.specs && p.specs.length ? `<h2>Specifications</h2><table><tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''}
                ${p.feats && p.feats.length ? `<h2 style="margin-top:${p.specs && p.specs.length ? '34px' : '0'}">Highlights</h2><ul>${p.feats.map(f => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>` : ''}</div>`
            : `<div class="specs"><h2>Specifications</h2><p style="color:var(--mute);margin:0">Ask us for the full specifications of this item: we will send them on WhatsApp.</p></div>`;
        const sim = P.filter(x => x.id !== p.id && x.dept === p.dept && (!p.sub || x.sub === p.sub)).sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 10);
        return `<div class="wrap" id="pd-root" data-id="${esc(p.id)}"><div class="pd">
            <div><nav class="crumbs lt" aria-label="Breadcrumb"><a href="${r}index.html">Home</a><span><a href="${r}shop.html">Shop</a></span><span><a href="${r}shop.html?d=${p.dept}">${esc(d?.n || '')}</a></span>${subName ? `<span><a href="${r}shop.html?d=${p.dept}&amp;s=${p.sub}">${esc(subName)}</a></span>` : ''}</nav>${gallery}</div>
            <div class="pi">
                <div class="br">${esc(p.brand || 'Technotronics')}${subName ? ' · ' + esc(subName) : d ? ' · ' + esc(d.n) : ''}</div>
                <h1>${esc(p.name)}</h1>${p.tag ? `<p class="tg">${esc(p.tag)}</p>` : ''}
                <div class="prw"><b class="num">${rs(p.price)}</b>${p.was ? `<s class="num">${rs(p.was)}</s><span class="save">Save ${rs(p.was - p.price)} · ${pct}%</span>` : ''}</div>
                <div class="stockline"><span class="stk ${p.stock}"><i></i>${st[0]}</span><small>${p.stock === 'order' ? 'Ask us for the delivery date' : esc(st[1])}</small></div>
                <div class="buy" id="buy"><div class="qty" aria-label="Quantity"><button type="button" data-qd="-1" aria-label="One less">${icon('minus')}</button><span id="qn">1</span><button type="button" data-qd="1" aria-label="One more">${icon('plus')}</button></div>
                    <button class="btn block" type="button" id="add" data-add="${esc(p.id)}" data-qty="1">${icon('bag')} Add to cart</button></div>
                <div class="alt"><a class="btn wa" href="${wa(askText)}" target="_blank" rel="noopener">${icon('wa')} Ask on WhatsApp</a><a class="btn line" href="${tel(TT.phones[0])}">${icon('phone')} Call ${esc(TT.phones[0])}</a></div>
                ${buildable ? `<a class="link" href="${r}builder.html?add=${encodeURIComponent(p.id)}">${icon('cpu')} Use it in the PC Builder</a>` : ''}
                <div class="perks">
                    <div>${icon('truck')}<span><b>Delivery</b>${p.price >= free ? 'Free island-wide delivery on this item.' : `Free island-wide delivery from ${rs(free)}. ${rs(free - p.price)} more and it's free.`}</span></div>
                    <div>${icon('card')}<span><b>Pay monthly</b>CIM Finance or Rogers Capital. Ask at the counter or on WhatsApp.</span></div>
                    <div>${icon('shield')}<span><b>Warranty</b>${p.warranty ? 'Warranty included. Ask us for the terms on this item.' : 'Ask us about the warranty on this item.'}</span></div>
                    <div>${icon('pin')}<span><b>Collect in Vacoas</b><span data-open-long>Vacoas Square Mall · Mon–Sat 10:30–19:30, Sun 10:30–15:00</span></span></div>
                </div>
                ${specs}
            </div></div></div>
            ${p.poster && p.poster.length ? `<section class="sec tight dark" id="posters-sec"><div class="wrap"><div class="sec-h"><div><span class="eyebrow">As posted by Technotronics</span><h2 class="h2">From the shop's page</h2></div>
                <p class="lead">The shop's own posters for this product. Prices on older posters can be out of date: the price at the top of this page is the current one.</p></div>
                <div class="posters">${p.poster.map((f, i) => `<button type="button" class="poster" data-src="${imgSrc(f)}" aria-label="Open poster ${i + 1}"><img src="${imgSrc(f, true)}" alt="Technotronics poster for ${esc(p.name)}" loading="lazy" width="380" height="380"></button>`).join('')}</div></div></section>` : ''}
            ${sim.length ? `<section class="sec tight"><div class="wrap rail-w" id="rel"><div class="sec-h"><div><span class="eyebrow">Similar</span><h2 class="h2">${subName ? `More ${esc(subName.toLowerCase())}` : `More in ${esc(d?.n || 'the shop')}`}</h2></div>
                <div class="rail-ctl"><button type="button" data-dir="-1" aria-label="Scroll back">${icon('back')}</button><button type="button" data-dir="1" aria-label="Scroll forward">${arrow}</button></div></div>
                <div class="rail">${sim.map((x, i) => card(x, { r: 1, i: i % 5 })).join('')}</div><div class="rail-prog"><i></i></div></div></section>` : ''}
            <div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Image" hidden><button class="ib" type="button" data-lbx aria-label="Close">${icon('x')}</button><img alt=""></div>
            <div class="actbar" id="actbar" aria-hidden="true">${p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="">` : `<span class="mini-plate">${plate(p)}</span>`}<span class="t"><b>${esc(p.name)}</b><small>${rs(p.price)}</small></span><button class="btn cyan" type="button" data-add="${esc(p.id)}" tabindex="-1">${icon('bag')} Add</button></div>`;
    };
    S.productLd = (p) => {
        const photos = p.img && p.img.length ? p.img : (p.photo ? [p.photo] : (p.poster || []));
        const d = DEPT[p.dept];
        const ld = [{
            '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.id, brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
            image: photos.map(f => TT.siteUrl + 'assets/img/p/' + f), description: p.tag || p.name, category: d?.n,
            offers: { '@type': 'Offer', url: TT.siteUrl + 'products/' + p.id + '.html', priceCurrency: 'MUR', price: p.price, availability: p.stock === 'order' ? 'https://schema.org/BackOrder' : p.stock === 'low' ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/InStock', seller: { '@type': 'Organization', name: TT.legal } }
        }, {
            '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Shop', 'shop.html'], [d?.n, `shop.html?d=${p.dept}`], [p.name, `products/${p.id}.html`]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: TT.siteUrl + u }))
        }];
        return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
    };

    return { S, deals, gamingPCs, BYID, count };
}
