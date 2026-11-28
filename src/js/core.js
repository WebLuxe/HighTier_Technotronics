/* Core: data, helpers, opening hours, links, search. */
import TT from '../data/config.mjs';
import { setRoot, rs, openAt, DEPT } from './render.js';

export { TT };
export const P = window.TT_PRODUCTS || [];
export const BYID = new Map(P.map(p => [p.id, p]));
export const ROOT = document.documentElement.dataset.root || '';
setRoot(ROOT);

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const on = (el, ev, fn, o) => el && el.addEventListener(ev, fn, o);
export const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
};
export const ss = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* */ } }
};
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
// modest phones and data-saver get lighter effects
export const lowPower = (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && !finePointer);

export const count = (d, s) => P.filter(p => p.dept === d && (!s || p.sub === s)).length;
export const tel = n => 'tel:+230' + String(n).replace(/\D/g, '');
export const wa = text => 'https://wa.me/' + TT.whatsapp + (text ? '?text=' + encodeURIComponent(text) : '');

/* ------------------------------------------------------------------ opening hours in Mauritius time */
export function nowMU() {
    try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TT.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
        const g = t => parts.find(x => x.type === t)?.value;
        return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), m: Number(g('hour')) * 60 + Number(g('minute')) };
    } catch (e) { const d = new Date(); return { day: d.getDay(), m: d.getHours() * 60 + d.getMinutes() }; }
}
export const openState = () => { const n = nowMU(); return openAt(TT.hours, n.day, n.m); };

/* ------------------------------------------------------------------ order message */
export function orderText(items) {
    const lines = items.map(i => { const p = BYID.get(i.id); return `• ${i.q} × ${p.name} (${rs(p.price * i.q)})`; });
    const tot = items.reduce((a, i) => a + BYID.get(i.id).price * i.q, 0);
    return `Hello Technotronics, I would like to order:\n\n${lines.join('\n')}\n\nTotal: ${rs(tot)}\nDelivery or pickup in Vacoas: \nName: `;
}

/* ------------------------------------------------------------------ search */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
let INDEX;
export function search(q, limit = 40) {
    INDEX = INDEX || P.map(p => ({ p, t: norm([p.name, p.brand, p.tag, p.code, p.key, DEPT[p.dept]?.n, (DEPT[p.dept]?.subs || {})[p.sub]].filter(Boolean).join(' ')) }));
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return INDEX.filter(x => words.every(w => x.t.includes(w)))
        .map(x => ({ p: x.p, s: (norm(x.p.name).startsWith(words[0]) ? 0 : 1) + (x.p.stock === 'order' ? .5 : 0) - (norm(x.p.name).includes(words.join(' ')) ? .5 : 0) }))
        .sort((a, b) => a.s - b.s).slice(0, limit).map(x => x.p);
}
export const markWords = (html, q) => { norm(q).split(/\s+/).filter(w => w.length > 1).forEach(w => { html = html.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return html; };

/* ------------------------------------------------------------------ "ready": fires after the boot screen / page transition */
let readyRes; export const ready = new Promise(r => { readyRes = r; });
export const markReady = () => readyRes();
