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
        const dd = subs.length ? `<div class="dd"><p class="dd-h">${esc(c.n)}</p><ul${subs.length > 5 ? ' class="two"' : ''}>${subs.map(([k, n]) => `<li><a href="${root}shop.html?d=${c.d}&amp;s=${k}">${esc(n)}<small>${count(c.d, k)}</small></a></li>`).join('')}</ul><a class="dd-all" href="${root}${catHref(c).replace('&', '&amp;')}">All ${esc(c.n)} · ${count(c.d, c.s)} ${arrow}</a></div>` : '';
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
    const PH = { hero: [960, 1600, 2400], build: [960, 1800], rig: [960, 1800], repair: [800, 1400], network: [960, 1800] };
    const photo = (root, name, { alt = '', sizes = '100vw', eager = false, cls = '' } = {}) => {
        const w = PH[name]; const big = w[w.length - 1]; const h = name === 'repair' ? Math.round(big * 4 / 3) : Math.round(big * 2 / 3);
        return `<img${cls ? ` class="${cls}"` : ''} src="${root}assets/img/ph/${name}-${w[1] || w[0]}.webp" srcset="${w.map(x => `${root}assets/img/ph/${name}-${x}.webp ${x}w`).join(', ')}" sizes="${sizes}" alt="${esc(alt)}" width="${big}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
    };
    S.photo = (ctx, name) => photo(ctx.root, name);
    S.heroPhoto = (ctx, name) => photo(ctx.root, name, { eager: true });
    S.heroImg = ({ root }) => photo(root, 'hero', { eager: true, sizes: '(max-width: 980px) 100vw, 66vw' });
    S.heroPreload = ({ root }) => `<link rel="preload" as="image" imagesrcset="${PH.hero.map(x => `${root}assets/img/ph/hero-${x}.webp ${x}w`).join(', ')}" imagesizes="(max-width: 980px) 100vw, 66vw" fetchpriority="high">`;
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
    S.homeCats = ({ root }) => CATS.map((c, i) => `<a class="cat-t" href="${root}${catHref(c).replace('&', '&amp;')}" data-r style="--i:${i % 5}">${draw(c.icon, 'ci')}<b>${esc(c.n)}</b><span>${count(c.d, c.s)} products · from ${rs(fromPrice(c.d, c.s))}</span></a>`).join('');
    const TIERS = [['all', 'All gaming PCs', ''], ['starter', 'Starter', '1080p'], ['mid', 'Mid-range', '1440p'], ['high', 'High-end', '1440p & 4K']];
    S.gamingTabs = () => TIERS.map(([k, n, r], i) => `<button type="button" role="tab" id="gt-${k}" aria-controls="gp-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}${r ? ` <small>${r}</small>` : ''}</button>`).join('');
    S.gamingPanels = () => TIERS.map(([k], i) => {
        const list = gamingPCs.filter(p => k === 'all' || tierOf(p) === k).sort((a, b) => shelfFirst(a, b) || a.price - b.price).slice(0, 10);
        return i ? `<div class="gpan" role="tabpanel" id="gp-${k}" aria-labelledby="gt-${k}" hidden data-ids="${list.map(p => p.id).join(',')}"></div>`
            : `<div class="gpan" role="tabpanel" id="gp-${k}" aria-labelledby="gt-${k}">${rail(list)}</div>`;
    }).join('');
    S.homeDeals = () => rail(deals.slice(0, 10), 'r-deals', { showSave: 1 });
    S.dealCount = () => deals.length;
    S.dealMax = () => off(deals[0]);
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
