/* =============================================================================
   Pure renderers: strings in, strings out. No window, no document.
   Used by the build (pre-rendered pages) and in the browser (live lists).
   ============================================================================= */

let ROOT = '';
export const setRoot = r => { ROOT = r || ''; };
export const root = () => ROOT;

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rs = n => 'Rs ' + Math.round(Number(n) || 0).toLocaleString('en-US');
export const purl = p => `${ROOT}products/${p.id}.html`;
export const imgSrc = (f, small) => `${ROOT}assets/img/p/` + (small ? f.replace(/\.webp$/, '-s.webp') : f);

/* ------------------------------------------------------------------ departments */
export const DEPTS = [
    { k: 'laptops', n: 'Laptops', d: 'Dell, HP, ASUS, Lenovo, Acer and MSI, for school, office and gaming.', icon: 'laptop' },
    { k: 'gaming', n: 'Gaming', d: 'Ready-built gaming PCs and complete sets, controllers, chairs and desks.', icon: 'tower', subs: { pcs: 'Gaming PCs', towers: 'Gaming towers', sets: 'Complete sets with screen', consoles: 'Controllers & wheels', chairs: 'Chairs & desks' } },
    { k: 'desktops', n: 'Desktops', d: 'Office PCs and complete sets, all-in-ones, mini PCs and servers.', icon: 'desktop', subs: { servers: 'Servers' } },
    { k: 'components', n: 'Components', d: 'Every part for a build or an upgrade, checked to fit before you pay.', icon: 'gpu', subs: { cpu: 'Processors', motherboard: 'Motherboards', ram: 'Memory', gpu: 'Graphics cards', storage: 'Storage', psu: 'Power supplies', cooler: 'CPU coolers', fans: 'Case fans', case: 'Cases' } },
    { k: 'monitors', n: 'Monitors', d: 'Office screens to 240 Hz OLED.', icon: 'monitor' },
    { k: 'accessories', n: 'Accessories', d: 'Headsets, speakers, mice, webcams, screen extenders and storage.', icon: 'headset', subs: { audio: 'Headsets & speakers', input: 'Keyboards & mice', webcams: 'Webcams', stands: 'Screens & capture', storage: 'External storage', tablets: 'Tablets' } },
    { k: 'networking', n: 'Networking', d: 'Routers, mesh WiFi, switches and adapters.', icon: 'router', subs: { routers: 'Routers', mesh: 'Mesh & bridges', switches: 'Switches & PoE', adapters: 'Adapters & cards' } },
    { k: 'power', n: 'Power & UPS', d: 'UPS backup for the power cuts, power banks and surge protection.', icon: 'ups', subs: { ups: 'UPS', powerbanks: 'Power banks', surge: 'Power strips' } },
    { k: 'printers', n: 'Printers', d: 'Ink tank, inkjet and laser, for home and office.', icon: 'printer' },
    { k: 'renewed', n: 'Renewed', d: 'Business-grade PCs and laptops, tested in our workshop.', icon: 'desktop', subs: { desktops: 'Renewed desktops', laptops: 'Renewed laptops', servers: 'Renewed servers' } }
];
export const DEPT = Object.fromEntries(DEPTS.map(d => [d.k, d]));
// sub-departments that group others ("Gaming PCs" = towers + complete sets)
export const VSUB = { pcs: ['towers', 'sets'] };
export const subOk = (p, s) => !s || p.sub === s || (VSUB[s] || []).includes(p.sub);
// the store's main categories, in the order shoppers look for them (header, menu, home page)
export const CATS = [
    { n: 'Gaming PCs', d: 'gaming', s: 'pcs', icon: 'tower', href: 'gaming.html' },
    { n: 'Laptops', d: 'laptops', icon: 'laptop' },
    { n: 'Components', d: 'components', icon: 'gpu' },
    { n: 'Monitors', d: 'monitors', icon: 'monitor' },
    { n: 'Desktops', d: 'desktops', icon: 'desktop' },
    { n: 'Accessories', d: 'accessories', icon: 'headset' },
    { n: 'Networking', d: 'networking', icon: 'router' },
    { n: 'Power & UPS', d: 'power', icon: 'ups' },
    { n: 'Printers', d: 'printers', icon: 'printer' },
    { n: 'Renewed', d: 'renewed', icon: 'desktop' }
];
export const catHref = c => c.href || `shop.html?d=${c.d}${c.s ? '&s=' + c.s : ''}`;
// the chip row on the shop: the main categories, or the sub-departments of the one you are in
export function chips(d, s, count) {
    const chip = (dd, ss, label, n, on) => `<button type="button" data-d="${dd}" data-s="${ss}"${on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${esc(label)}${n != null ? ` <small>${n}</small>` : ''}</button>`;
    const dep = DEPT[d];
    if (dep && dep.subs) {
        const subs = Object.entries(dep.subs).filter(([k]) => count(d, k));
        return chip('', '', 'All categories', null, false) + chip(d, '', `All ${dep.n.toLowerCase()}`, count(d), !s) + subs.map(([k, n]) => chip(d, k, n, count(d, k), s === k)).join('');
    }
    return CATS.map(c => chip(c.d, c.s || '', c.n, count(c.d, c.s), d === c.d && (s || '') === (c.s || ''))).join('');
}
export const STOCK = {
    in: ['In stock', 'On the shelf in Vacoas'],
    low: ['Few left', 'Only a few on the shelf'],
    order: ['Order in', 'Not on the shelf today. We order it in for you']
};
export const CAT = { laptop: 'Notebook', laptopg: 'Gaming laptop', desktop: 'Desktop', mini: 'Mini PC', aiopc: 'All-in-one', server: 'Server', tower: 'Gaming PC', set: 'Complete set', monitor: 'Display', cpu: 'CPU', board: 'Mainboard', ram: 'Memory', gpu: 'GPU', ssd: 'M.2 SSD', ssd25: 'SATA SSD', hdd: 'Drive', psu: 'PSU', aio: 'Liquid', air: 'Air', fan: 'Fans', case: 'Case', headset: 'Audio', speaker: 'Audio', mouse: 'Input', keyboard: 'Input', webcam: 'Camera', tablet: 'Tablet', router: 'Router', mesh: 'Mesh', switch: 'Switch', ap: 'Access point', pcie: 'Adapter', dongle: 'Adapter', ups: 'UPS', powerbank: 'Power', strip: 'Power', printer: 'Printer', pad: 'Controller', wheel: 'Wheel', chair: 'Chair', desk: 'Desk', capture: 'Capture', cable: 'Cable', box: 'Item' };

/* ------------------------------------------------------------------ interface icons */
const IC = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    phone: '<path d="M6.6 3.5h3l1.6 4.4-2.1 1.3a11 11 0 0 0 5.7 5.7l1.3-2.1 4.4 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6 8.5-6"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    truck: '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.5V16h-7z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.6 17.4a1.6 1.6 0 0 0 2.3 2.3l5.7-5.7a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.3-.6-.6-2.3z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.3"/>',
    bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    laptop: '<rect x="4.5" y="5" width="15" height="10.5" rx="1.5"/><path d="M2.5 19h19"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9h3.5M2.5 15h3.5M18 9h3.5M18 15h3.5"/>',
    home: '<path d="M3.5 10.5L12 4l8.5 6.5V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',
    shop: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13v7M13 16.5h7"/>',
    pad: '<path d="M7 7h10a5 5 0 0 1 4.9 4l.9 4.7a2.6 2.6 0 0 1-4.6 2.1L16 15.5H8l-2.2 2.3a2.6 2.6 0 0 1-4.6-2.1l.9-4.7A5 5 0 0 1 7 7z"/><path d="M8 10v3M6.5 11.5h3"/><circle cx="15.5" cy="10.5" r=".8"/><circle cx="17" cy="12.5" r=".8"/>',
    build: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><rect x="8" y="8" width="8" height="8" rx="1.2"/><path d="M8 1.5v2M12 1.5v2M16 1.5v2M8 20.5v2M12 20.5v2M16 20.5v2"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    tag: '<path d="M3.5 12.3V4.5a1 1 0 0 1 1-1h7.8l8.2 8.2a1.4 1.4 0 0 1 0 2l-6.8 6.8a1.4 1.4 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
    warn: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.2v.3"/>',
    bad: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    wait: '<circle cx="12" cy="12" r="9" stroke-dasharray="3 3"/>',
    wa: '<path fill="currentColor" stroke="none" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/>'
};
export const icon = (k, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ''}</svg>`;
export const chipMark = '<svg class="chip" viewBox="0 0 28 28" aria-hidden="true"><rect x="5" y="5" width="18" height="18" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="10" y="10" width="8" height="8" rx="1.5" fill="#17c8e9"/><path d="M10 1.5v3M14 1.5v3M18 1.5v3M10 23.5v3M14 23.5v3M18 23.5v3M1.5 10h3M1.5 14h3M1.5 18h3M23.5 10h3M23.5 14h3M23.5 18h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
export const draw = (k, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 120 96" aria-hidden="true"><use href="#i-${k}" width="120" height="96"/></svg>`;

/* ------------------------------------------------------------------ product media */
export function plate(p, o = {}) {
    const code = p.code || p.name; const L = code.length <= 6 ? 1 : code.length <= 11 ? 2 : 3;
    return `<div class="plate${o.dark ? ' dk' : ''}${o.big ? ' big' : ''}" data-l="${L}" role="img" aria-label="${esc(p.name)}">` +
        `<span class="pl-b">${esc(p.brand || 'Technotronics')}</span><span class="pl-c">${esc(CAT[p.icon] || '')}</span>` +
        `${draw(p.icon || 'box', 'pl-i')}<b class="pl-k">${esc(code)}</b>${p.key ? `<span class="pl-s">${esc(p.key)}</span>` : ''}</div>`;
}
export function media(p, o = {}) {
    if (!p.photo) return plate(p, o);
    const alt = p.photoNote ? `${p.name}, shown in its case` : p.name;
    if (o.big) return `<img src="${imgSrc(p.photo)}" alt="${esc(alt)}" width="720" height="720"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
    return `<img src="${imgSrc(p.photo, true)}" srcset="${imgSrc(p.photo, true)} 380w, ${imgSrc(p.photo)} 720w" sizes="(max-width: 640px) 46vw, (max-width: 1180px) 30vw, 300px" alt="${esc(alt)}" width="380" height="380"${o.eager ? '' : ' loading="lazy"'} decoding="async">`;
}
export const stockTag = p => { const s = STOCK[p.stock] || STOCK.in; return `<span class="stk ${p.stock}" title="${esc(s[1])}"><i></i>${s[0]}</span>`; };
export const off = p => p.was ? Math.round((1 - p.price / p.was) * 100) : 0;

export function card(p, o = {}) {
    const pct = off(p);
    return `<article class="pc${o.dark ? ' dk' : ''}"${o.r ? ` data-r style="--i:${o.i || 0}"` : ''}>` +
        `<div class="pc-img${p.photo ? ' sk' : ''}" data-morph>${pct >= 3 ? `<span class="flag sale${o.bigSave ? ' big' : ''}">−${pct}%</span>` : ''}${media(p, { dark: o.dark, eager: o.eager })}</div>` +
        `<div class="pc-b"><span class="br">${esc(p.brand || ' ')}</span><h3 class="nm">${esc(p.name)}</h3>` +
        `${p.tag ? `<p class="tg">${esc(p.tag)}</p>` : ''}${stockTag(p)}` +
        `<div class="pc-f"><span class="pr num">${p.was ? `<s>${rs(p.was)}</s>` : ''}${rs(p.price)}${o.showSave && p.was ? `<span class="save">You save ${rs(p.was - p.price)}</span>` : ''}</span>` +
        `<button class="add" type="button" data-add="${esc(p.id)}" aria-label="Add ${esc(p.name)} to cart">${icon('plus')}</button></div></div>` +
        `<a class="stretch" href="${purl(p)}" aria-label="${esc(p.name)}, ${rs(p.price)}"></a></article>`;
}

/* ------------------------------------------------------------------ opening hours (pure: pass the current day/minute) */
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export function openAt(H, day, m) {
    const t = H[day];
    if (t && m >= mins(t[0]) && m < mins(t[1])) return { open: true, day, close: t[1], short: `Open until ${t[1]}`, long: `Open now · until ${t[1]}` };
    for (let i = 0; i < 8; i++) {
        const d = (day + i) % 7, h = H[d];
        if (!h) continue;
        if (i === 0 && m < mins(h[0])) return { open: false, day, short: `Opens ${h[0]}`, long: `Closed · opens today at ${h[0]}` };
        if (i > 0) return { open: false, day, short: `Opens ${i === 1 ? 'tomorrow' : DAYN[d]} ${h[0]}`, long: `Closed · opens ${i === 1 ? 'tomorrow' : DAYN[d]} at ${h[0]}` };
    }
    return { open: false, day, short: 'Closed', long: 'Closed' };
}
export function hoursTable(H, today = -1) {
    const rows = [];
    for (const d of [1, 2, 3, 4, 5, 6, 0]) {
        const v = H[d] ? `${H[d][0]} – ${H[d][1]}` : 'Closed';
        const last = rows[rows.length - 1];
        if (last && last.v === v) { last.to = d; last.days.push(d); } else rows.push({ from: d, to: d, v, days: [d] });
    }
    return '<div class="hrs">' + rows.map(r => `<div data-days="${r.days.join(',')}"${r.days.includes(today) ? ' class="today"' : ''}><span>${DAYS[r.from]}${r.to !== r.from ? '–' + DAYS[r.to] : ''}${r.days.includes(0) ? ' & public holidays' : ''}</span><span>${r.v}</span></div>`).join('') + '</div>';
}
