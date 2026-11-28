/* =============================================================================
   Build-time sections: render the catalogue into the HTML so every page is
   readable without JavaScript, fast on first paint and indexable by Google.
   The browser scripts then add the interaction on top.
   ============================================================================= */
import { esc, rs, purl, imgSrc, DEPTS, DEPT, STOCK, icon, draw, plate, media, card, off, hoursTable } from '../src/js/render.js';

export function makeSections(P, TT) {
    const BYID = new Map(P.map(p => [p.id, p]));
    const pre = s => P.find(p => p.id.startsWith(s));
    const count = (d, s) => P.filter(p => p.dept === d && (!s || p.sub === s)).length;
    const fromPrice = (d, s) => Math.min(...P.filter(p => p.dept === d && (!s || p.sub === s)).map(p => p.price));
    const deals = P.filter(p => p.was && off(p) >= 2).sort((a, b) => off(b) - off(a) || (b.was - b.price) - (a.was - a.price));
    const tel = n => 'tel:+230' + String(n).replace(/\D/g, '');
    const wa = text => 'https://wa.me/' + TT.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');
    const arrow = icon('arrow');
    const spec = (p, k) => (p.specs || []).find(r => r[0] === k)?.[1] || '';
    const gpuOf = p => {
        const t = [spec(p, 'Graphics'), p.tag || '', p.name].join(' · ');
        const m = t.match(/RTX\s?\d{4}(\s?Ti)?|RX\s?\d{4}(\s?(XTX|XT|GRE))?|Arc\s?[AB]\d{3}/i);
        if (m) return m[0].replace(/\s+/g, ' ').replace(/ti$/i, 'Ti');
        return /\d{4}G\b/.test(spec(p, 'Processor') + ' ' + (p.tag || '')) ? 'Built-in Radeon' : '';
    };
    const tierOf = p => { const g = gpuOf(p); return /5080|5070|7900|9070/.test(g) ? 'high' : /5060|4060|9060/.test(g) ? 'mid' : 'starter'; };
    const gamingPCs = P.filter(p => p.dept === 'gaming' && (p.sub === 'towers' || p.sub === 'sets'));

    const S = {};

    /* ------------------------------------------------------------- chrome */
    S.mega = ({ root }) => {
        const col = (t, items) => `<div><p class="mh">${t}</p><ul>${items.map(([h, n, c, cls]) => `<li><a href="${root}${h}"${cls ? ` class="${cls}"` : ''}>${n}<small>${c}</small></a></li>`).join('')}</ul></div>`;
        const feat = pre('gamemax-n90-white-black-edition-gaming-tower');
        return `<div class="mega" id="mega"><div class="wrap">
            ${col('Computers', [['shop.html?d=laptops', 'Laptops', count('laptops')], ['gaming.html', 'Gaming PCs', gamingPCs.length], ['shop.html?d=desktops', 'Desktops & sets', count('desktops')], ['shop.html?d=renewed', 'Renewed', count('renewed')], ['shop.html?d=monitors', 'Monitors', count('monitors')]])}
            ${col('Components', Object.entries(DEPT.components.subs).map(([k, n]) => [`shop.html?d=components&amp;s=${k}`, n, count('components', k)]))}
            ${col('Everything else', [['deals.html', 'Price drops', deals.length, 'hot'], ['shop.html?d=accessories', 'Accessories', count('accessories')], ['shop.html?d=networking', 'Networking', count('networking')], ['shop.html?d=power', 'Power & UPS', count('power')], ['shop.html?d=printers', 'Printers', count('printers')], ['shop.html', 'Everything', P.length]])}
            ${feat ? `<a class="feat" href="${purl(feat)}"><span class="eyebrow">Flagship build</span><img src="${imgSrc(feat.photo, true)}" alt="" loading="lazy" width="380" height="238"><b>${esc(feat.name)}</b><small>${rs(feat.price)} · ${esc(feat.tag || '')}</small></a>` : ''}
        </div></div>`;
    };
    S.navLinks = ({ root, page }) => [['gaming', 'gaming.html', 'Gaming'], ['business', 'business.html', 'Business'], ['builder', 'builder.html', 'PC Builder'], ['repairs', 'repairs.html', 'Repairs'], ['visit', 'visit.html', 'Visit']]
        .map(([k, h, n]) => `<a href="${root}${h}"${page === k ? ' aria-current="page"' : ''}>${n}</a>`).join('');
    S.footerShop = ({ root }) => DEPTS.slice(0, 7).map(d => `<li><a href="${root}shop.html?d=${d.k}">${d.n}</a></li>`).join('') + `<li><a href="${root}deals.html">Price drops</a></li>`;
    const SOC = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
    S.footerSocial = () => { const s = Object.entries(TT.social || {}).filter(([, u]) => u); return s.length ? `<div class="soc">${s.map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${SOC[k] || esc(k)}</a>`).join('')}</div>` : ''; };
    S.sheetDepts = ({ root }) => DEPTS.map(d => `<a href="${root}shop.html?d=${d.k}">${d.n}</a>`).join('');

    /* ------------------------------------------------------------- home */
    const inStock = P.filter(p => p.stock !== 'order').length;
    S.homeFacts = () => [[P.length, 'products listed', 'num'], [inStock, 'on the shelf today', 'num'], ['10:30', 'Mon–Sat until 19:30', 'open'], ['Rs 10k', 'free delivery from', '']]
        .map(([b, s, k]) => `<div${k === 'open' ? ' data-open-fact' : ''}><b class="num"${k === 'num' ? ` data-count-to="${b}"` : ''}>${b}</b><span>${s}</span></div>`).join('');
    S.homeTicker = () => {
        const t = [`<b>${P.length}</b> products with real prices`, `<b>${inStock}</b> on the shelf today`, `<b>${deals.length}</b> price drops`, `Free island-wide delivery over <b>Rs 10,000</b>`,
            `Pay monthly · <b>CIM Finance</b> · <b>Rogers Capital</b>`, `Laptop repairs · <b>hydrogel screen protection</b>`, `<b>Palladium ERP</b> and accounting services`, `Mon–Sat <b>10:30–19:30</b> · Sun <b>10:30–15:00</b>`, `Vacoas Square Mall · <b>since ${TT.since}</b>`]
            .map(x => `<span>${x}</span>`).join('');
        return t + t;
    };
    const slides = ['gamemax-n90-white', 'jonsbo-d41-mesh-screen', 'gamemax-time-bandit-gaming', 'frozen-warframe-360-white'].map(pre).filter(Boolean);
    const sheetCells = p => {
        const s = (p.specs || []).filter(r => ['Processor', 'Graphics', 'Memory', 'Storage', 'Cooling'].includes(r[0])).slice(0, 4);
        const rows = s.length >= 4 ? s : [['Type', p.key || p.tag || ''], ['Brand', p.brand], ['Radiator', '360 mm, three ARGB fans'], ['Availability', STOCK[p.stock][0]]].filter(r => r[1]).slice(0, 4);
        return rows.map(([k, v]) => [{ Graphics: 'GPU', Processor: 'CPU', Memory: 'RAM' }[k] || k, v.replace(/\s*\(.*?\)\s*/g, ' ').trim()]);
    };
    S.homeSheetData = () => JSON.stringify(slides.map(p => ({ id: p.id, name: p.name, price: rs(p.price), url: purl(p), cells: sheetCells(p) }))).replace(/</g, '\\u003c');
    S.homeSheetImgs = () => slides.map((p, i) => `<img src="${imgSrc(p.photo)}" alt="${esc(p.name)}" width="720" height="720"${i ? ' loading="lazy"' : ' class="on" fetchpriority="high"'} decoding="async">`).join('');
    S.homeSheetFirst = () => { const p = slides[0]; return `<div class="sh-name"><b id="sh-name">${esc(p.name)}</b><span class="pr num" id="sh-price">${rs(p.price)}</span></div><dl id="sh-specs">${sheetCells(p).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`; };
    S.homeSheetDots = () => slides.map((p, i) => `<button type="button" aria-label="Show ${esc(p.name)}" data-i="${i}"${i ? '' : ' class="on"'}></button>`).join('');
    S.homeSheetUrl = () => purl(slides[0]);
    S.heroPreload = ({ root }) => `<link rel="preload" as="image" href="${root}assets/img/p/${slides[0].photo}" fetchpriority="high">`;
    S.homeDepts = ({ root }) => {
        const tiles = [['gaming', 'w6 ink'], ['laptops', 'w6'], ['components', 'w4'], ['desktops', 'w4'], ['monitors', 'w4'], ['accessories', ''], ['networking', ''], ['power', ''], ['printers', '']];
        return tiles.map(([k, cls], i) => {
            const d = DEPT[k]; const href = k === 'gaming' ? `${root}gaming.html` : `${root}shop.html?d=${k}`;
            const vis = k === 'gaming' ? `<div class="dp-img"><img src="${root}assets/img/p/gamemax-n90-wh-0.webp" alt="" loading="lazy" width="720" height="720"></div><div class="glow"></div>` : `<div class="dp-img">${draw(d.icon)}</div>`;
            return `<a class="dp ${cls}" href="${href}" data-r style="--i:${i % 4}"><span class="dp-n mono">${String(i + 1).padStart(2, '0')} · ${count(k)} products</span><h3>${d.n}</h3><p>${esc(d.d)}</p>${vis}<div class="dp-f"><span class="mono">From ${rs(fromPrice(k))}</span><span class="arw">${arrow}</span></div></a>`;
        }).join('');
    };
    S.homeShelf = () => ['phanteks-xt-view-tower', 'asus-tuf-gaming-a16-ultimate', 'amd-ryzen-7-9800x3d', 'samsung-odyssey-g5-27', 'thermaltake-ak47-gaming-tower', 'rtx-5060-ti', 'frozen-warframe-360',
        'hikvision-ds-ups2000', 'intel-arc-a750', 'gamemax-n90-wh', 'd-link-dgs', 'hp-smart-tank-670', 'msi-b650m-gaming-wifi', 'jonsbo-d41-mesh-white'].map(pre).filter(Boolean).map((p, i) => card(p, { r: 1, i: i % 5 })).join('');
    S.homeDeals = () => deals.slice(0, 10).map((p, i) => card(p, { r: 1, i: i % 5, showSave: 1 })).join('');
    S.dealCount = () => deals.length;
    S.dealMax = () => off(deals[0]);
    S.dealMaxRs = () => rs(Math.max(...deals.map(p => p.was - p.price)));
    const teaser = [['CPU', 'amd-ryzen-7-9800x3d'], ['Board', 'msi-b650m-gaming-wifi'], ['Memory', 'crucial-32gb-ddr5-desktop'], ['Graphics', 'amd-radeon-rx-9070-xt-steel'], ['Storage', 'pny-cs2230-1tb'], ['Power', 'asus-rog-strix-850g'], ['Cooling', 'frozen-warframe-360-white'], ['Case', 'jonsbo-d41-mesh-white']].map(([k, id]) => [k, pre(id)]).filter(([, p]) => p);
    S.homeSlots = () => teaser.map(([k, p]) => `<div class="slot"><span class="k">${k}</span><span class="v">${esc(p.name)}</span><span class="ok">${icon('check')}</span></div>`).join('') +
        `<div class="sum"><span>Example build · all parts fit<br>${teaser.length} parts from the shop</span><b class="num" id="bt-total" data-total="${teaser.reduce((a, [, p]) => a + p.price, 0)}">${rs(teaser.reduce((a, [, p]) => a + p.price, 0))}</b></div>`;
    S.homeTerm = () => [['$', 'ticket --new'], ['device', 'ASUS Vivobook 15'], ['issue', 'battery lasts an hour'], ['check', 'battery health 41%'], ['quote', 'sent on WhatsApp'], ['approved', '<i>yes</i>'], ['status', '<span class="g">ready to collect ✓</span>']]
        .map(([k, v]) => `<span class="tl">${k === '$' ? `<i>$</i> <b>${v}</b>` : `${k.padEnd(10, '.')} <b>${v}</b>`}</span>`).join('');
    S.homeChecks = () => ['Processor ↔ motherboard socket', 'DDR4 or DDR5 memory', 'Power supply headroom', 'Graphics output'].map(c => `<span>${icon('check')}${c}</span>`).join('');
    const gzCard = (p, i, dark = true) => {
        const rows = (p.specs || []).filter(r => ['Processor', 'Graphics', 'Memory', 'Storage'].includes(r[0])).map(([k, v]) => `<li><span>${{ Processor: 'CPU', Graphics: 'GPU', Memory: 'RAM', Storage: 'SSD' }[k]}</span>${esc(v)}</li>`).join('');
        return `<article class="gz-c" data-r style="--i:${i}"><a class="im" href="${purl(p)}" aria-label="${esc(p.name)}" data-morph>${p.photo ? `<img src="${imgSrc(p.photo)}" alt="${esc(p.name)}, shown in its case" loading="lazy" width="720" height="720">` : plate(p, { dark })}</a>
            <div class="bd"><span class="br">${esc(p.brand)} · ${STOCK[p.stock][0]}</span><h3><a href="${purl(p)}">${esc(p.name)}</a></h3><ul>${rows}</ul>
            <div class="ft"><b class="num">${p.was ? `<s>${rs(p.was)}</s>` : ''}${rs(p.price)}</b><button class="btn cyan sm" type="button" data-add="${esc(p.id)}">${icon('plus')} Add</button></div></div></article>`;
    };
    S.homeGaming = () => ['phanteks-xt-view-tower', 'gamemax-vista-2-ab-gaming', 'thermaltake-ak47-gaming-tower'].map(pre).filter(Boolean).map((p, i) => gzCard(p, i)).join('');
    S.gamingCount = () => gamingPCs.length;
    const SVC = [
        ['Laptop and PC repairs', 'Screens, keyboards, batteries, charging ports, overheating and slow machines, plus SSD and memory upgrades. Bring it in or open a ticket first so we know what to expect.'],
        ['Hydrogel screen protection', 'Self-healing hydrogel film cut to fit the screen of your phone, tablet or laptop.'],
        ['Palladium ERP system', 'Palladium business software for accounting, stock and invoicing, set up and supported for your company.'],
        ['Accounting services', 'Bookkeeping and accounting support for small businesses, from the same team.']
    ];
    S.homeSvc = ({ root }) => SVC.map(([h, t], i) => `<details${i ? '' : ' open'}><summary><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${h}</h3><span class="pl">${icon('plus')}</span></summary><div class="ans"><p>${t}</p><a class="link" href="${root}repairs.html">Ask about it ${arrow}</a></div></details>`).join('');
    S.homeSteps = () => [['Open a ticket', 'Online in a minute, or at the counter.'], ['We diagnose', 'We look at it and find the fault.'], ['You approve', 'We send the price on WhatsApp first.'], ['Collect', 'We message you when it is ready.']]
        .map(([b, t], i) => `<div><span class="n">STEP ${String(i + 1).padStart(2, '0')}</span><b>${b}</b><p>${t}</p></div>`).join('');
    S.homeBrands = ({ root }) => {
        const bc = {}; P.forEach(p => { if (p.brand) bc[p.brand] = (bc[p.brand] || 0) + 1; });
        const b = Object.entries(bc).sort((a, c) => c[1] - a[1]).slice(0, 18).map(([n]) => `<a href="${root}shop.html?q=${encodeURIComponent(n)}">${esc(n)}</a>`).join('');
        return b + b.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');
    };
    S.renewedFrom = () => rs(fromPrice('renewed'));
    S.renewedCount = () => count('renewed');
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
    S.shopCount = () => `<b>${P.length}</b> products · ${inStock} on the shelf`;

    /* ------------------------------------------------------------- deals */
    S.dealChips = () => {
        const by = {}; deals.forEach(p => { by[p.dept] = (by[p.dept] || 0) + 1; });
        return `<button type="button" class="on" data-dd="">All <small>${deals.length}</small></button>` + DEPTS.filter(d => by[d.k]).map(d => `<button type="button" data-dd="${d.k}">${d.n} <small>${by[d.k]}</small></button>`).join('');
    };
    S.dealGrid = () => deals.map((p, i) => card(p, { r: 1, i: i % 4, showSave: 1, bigSave: 1 })).join('');
    S.dealTotal = () => rs(deals.reduce((a, p) => a + (p.was - p.price), 0));

    /* ------------------------------------------------------------- builder */
    S.builderPresets = () => '<span>Start from</span>';

    /* ------------------------------------------------------------- gaming */
    S.gxFrom = () => rs(Math.min(...gamingPCs.map(p => p.price)));
    S.gxHeroImg = ({ root }) => `${root}assets/img/p/gamemax-n90-wh-0.webp`;
    const flag = pre('gamemax-n90-white-black-edition-gaming-tower');
    S.gxFlag = () => flag ? `<a class="rig-cap" href="${purl(flag)}"><span>Shown: ${esc(flag.name)}</span><b class="num">${rs(flag.price)}</b>${arrow}</a>` : '';
    // the range of graphics cards across the ready-built PCs on the shelf, weakest to strongest
    const GPU_ORDER = ['3050', 'A750', '5060', '4060 Ti', '5060 Ti', '9060 XT', '7900 GRE', '7900 XT', '5070', '9070', '5080', '5090'];
    S.gxRange = () => {
        const idx = gamingPCs.filter(p => p.stock !== 'order').map(p => { const g = gpuOf(p); let k = -1; GPU_ORDER.forEach((n, i) => { if (g.includes(n)) k = i; }); return k; }).filter(k => k >= 0);
        const lo = GPU_ORDER[Math.min(...idx)], hi = GPU_ORDER[Math.max(...idx)];
        const brand = n => /^\d{4}( Ti)?$/.test(n) ? 'RTX ' + n : /^A\d/.test(n) ? 'Arc ' + n : 'RX ' + n;
        return `${brand(lo)} → ${hi.replace(/^(\d{4})$/, '$1')}`;
    };
    const TIERS = [
        ['starter', 'Starter', '1080p and esports', 'Fortnite, Valorant, CS2 and GTA V at 1080p. A good first gaming PC, and an easy one to upgrade later.'],
        ['mid', 'Mid-range', '1080p ultra and 1440p', 'The sweet spot: high settings at 1080p, smooth 1440p in most games, ray tracing in many.'],
        ['high', 'High-end', '1440p ultra and 4K', 'Top graphics cards and processors for 1440p at high refresh rates and 4K, streaming and creative work.']
    ];
    S.gxTabs = () => TIERS.map(([k, n], i) => `<button type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 1}" tabindex="${i === 1 ? 0 : -1}" data-tier="${k}">${n}</button>`).join('') + '<span class="ind" aria-hidden="true"></span>';
    S.gxPanels = () => TIERS.map(([k, n, target, desc], i) => {
        const list = gamingPCs.filter(p => tierOf(p) === k).sort((a, b) => a.price - b.price);
        const gpus = [...new Set(list.map(gpuOf).filter(Boolean))];
        return `<div class="tier-panel" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i === 1 ? '' : ' hidden'}>
            <div class="tier-head"><div><span class="eyebrow">${n} · ${target}</span><h3 style="margin-top:14px">${esc(target.charAt(0).toUpperCase() + target.slice(1))}</h3><p>${desc}</p><div class="gpu-chips">${gpus.map(g => `<span>${esc(g)}</span>`).join('')}</div></div>
            <div class="from">${list.length} PCs from<b class="num">${list.length ? rs(list[0].price) : '—'}</b></div></div>
            <div class="grid">${list.map((p, j) => card(p, { dark: 1, i: j % 4 })).join('')}</div></div>`;
    }).join('');
    const bench = pre('thermaltake-steel-shadow-gaming-tower');
    S.benchSteps = () => {
        const b = bench; const v = k => esc(spec(b, k));
        const steps = [['Case', v('Case') || 'Thermaltake Steel Shadow'], ['Motherboard', v('Motherboard')], ['Processor', v('Processor')], ['CPU cooler', v('Cooling')], ['Memory', v('Memory')], ['Graphics card', v('Graphics')], ['Storage', v('Storage')], ['Power supply', v('Power supply')], ['Power on', 'Lights, fans and a first boot on our bench']];
        return steps.map(([k, val], i) => `<li data-step="${i}"><b>${k}</b><small>${val}</small></li>`).join('');
    };
    S.benchPrice = () => rs(bench.price);
    S.benchUrl = () => purl(bench);
    S.benchName = () => esc(bench.name);
    S.benchArt = () => `<svg viewBox="0 0 420 500" role="img" aria-label="A gaming PC being assembled, part by part" fill="none" stroke="#e3e5e7" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <g class="part" data-step="0" style="--dy:40px"><rect x="40" y="20" width="340" height="460" rx="18"/><rect x="54" y="34" width="312" height="432" rx="10" stroke="#3a3e44"/><path d="M60 470v8M360 470v8" stroke="#3a3e44"/></g>
        <g class="part" data-step="1" style="--dx:-60px;--dy:0"><rect x="74" y="56" width="214" height="276" rx="5" stroke="#9ba1a9"/><path d="M90 300h60M90 310h40M252 72v80M262 72v80" stroke="#5d626a"/><rect x="230" y="270" width="36" height="36" rx="3" stroke="#5d626a"/><rect x="90" y="72" width="30" height="58" rx="2" stroke="#5d626a"/></g>
        <g class="part" data-step="2" style="--dy:-50px"><rect x="150" y="112" width="44" height="44" rx="3"/><rect x="158" y="120" width="28" height="28" rx="2" stroke="#17c8e9"/></g>
        <g class="part" data-step="3" style="--dy:-70px"><rect x="128" y="88" width="88" height="92" rx="5"/><path d="M128 100h88M128 110h88M128 120h88M128 130h88M128 140h88M128 150h88M128 160h88M128 170h88" stroke="#3a3e44"/><circle cx="172" cy="134" r="34" stroke="#17c8e9"/><circle cx="172" cy="134" r="8"/></g>
        <g class="part" data-step="4" style="--dx:40px;--dy:-40px"><rect x="232" y="78" width="9" height="104" rx="2"/><rect x="247" y="78" width="9" height="104" rx="2"/><path d="M232 74h9M247 74h9" stroke="#17c8e9" stroke-width="2.4"/></g>
        <g class="part" data-step="5" style="--dx:-80px;--dy:20px"><rect x="80" y="226" width="234" height="52" rx="7"/><circle cx="128" cy="252" r="19" stroke="#17c8e9"/><circle cx="182" cy="252" r="19" stroke="#17c8e9"/><circle cx="236" cy="252" r="19" stroke="#17c8e9"/><circle cx="128" cy="252" r="4"/><circle cx="182" cy="252" r="4"/><circle cx="236" cy="252" r="4"/><path d="M284 236h20M284 268h20" stroke="#5d626a"/></g>
        <g class="part" data-step="6" style="--dx:-40px;--dy:0"><rect x="150" y="196" width="64" height="12" rx="2" stroke="#17c8e9"/><path d="M162 202h20" stroke="#5d626a"/></g>
        <g class="part" data-step="7" style="--dy:60px"><rect x="62" y="372" width="296" height="84" rx="8"/><circle cx="128" cy="414" r="26" stroke="#5d626a"/><circle cx="128" cy="414" r="16" stroke="#17c8e9"/><path d="M196 400h120M196 414h90M196 428h110" stroke="#3a3e44"/></g>
        <g class="part" data-step="8" style="--dx:50px;--dy:0"><circle cx="342" cy="96" r="20"/><circle cx="342" cy="170" r="20"/><circle cx="342" cy="244" r="20"/><circle cx="342" cy="96" r="5"/><circle cx="342" cy="170" r="5"/><circle cx="342" cy="244" r="5"/></g>
        <g class="rgb glowfx" data-step="8" stroke="#17c8e9" stroke-width="2.2"><circle cx="342" cy="96" r="14.5"/><circle cx="342" cy="170" r="14.5"/><circle cx="342" cy="244" r="14.5"/><path d="M74 344h214"/><path d="M80 282h234" stroke-opacity=".6"/></g>
    </svg>`;
    const GPU_RES = [[/5080|9070 XT|7900 XT\b/i, 3], [/5070|9070 GRE|7900 GRE|9060 XT/i, 2], [/5060 Ti|4060 Ti|5060/i, 2], [/.*/, 1]];
    S.gxGpus = () => {
        const g = P.filter(p => p.dept === 'components' && p.sub === 'gpu').sort((a, b) => b.price - a.price);
        const head = `<div class="row th" aria-hidden="true"><span></span><span>Graphics card</span><span class="vr">Memory</span><span>Best at (a guide)</span><span>Price</span><span></span></div>`;
        return head + g.map(p => {
            const lvl = GPU_RES.find(([re]) => re.test(p.name + ' ' + (p.code || '')))[1];
            const vr = (p.key || '').split(' · ')[0];
            return `<div class="row"><span class="pic mini-plate">${p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="">` : plate(p, { dark: 1 })}</span>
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
        return [...mon, ...gear, ...audio].map((p, i) => card(p, { dark: 1, r: 1, i: i % 5 })).join('');
    };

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
