/* Page transitions.
   - Browsers with cross-document View Transitions (Chrome, Edge, Safari 18.2+): the page slides in the
     direction of the tab you go to, the header and tab bar stay put, and a tapped product photo grows
     into the product page. A cyan scan line runs across as the page arrives.
   - Others: the shutter (dark screen, cyan line, the name of the page you are going to). */
import { $, $$, on, ss, reduced, BYID } from '../core.js';
import { esc, DEPT } from '../render.js';

export const VT = 'onpagereveal' in window && !!(window.CSS && CSS.supports('view-transition-name: none'));
const ORDER = ['home', 'gaming', 'shop', 'deals', 'product', 'builder', 'business', 'repairs', 'visit', '404', 'offline'];
const NAMES = { home: 'Home', shop: 'Shop', gaming: 'Gaming', business: 'Business', deals: 'Price drops', builder: 'PC Builder', repairs: 'Repairs', visit: 'Visit', product: 'Product' };
const keyOf = u => { if (/\/products\//.test(u.pathname)) return 'product'; const f = u.pathname.split('/').pop() || 'index.html'; return f === 'index.html' ? 'home' : f.replace(/\.html$/, ''); };
const here = keyOf(location);
const dir = (a, b) => { const x = ORDER.indexOf(a), y = ORDER.indexOf(b); return y > x ? 'forward' : y < x ? 'back' : 'same'; };

function labelFor(href) {
    try {
        const u = new URL(href, location.href), k = keyOf(u);
        if (k === 'shop') { const d = u.searchParams.get('d'), s = u.searchParams.get('s'), q = u.searchParams.get('q'); if (q) return 'Search · ' + q; if (d && DEPT[d]) return (s && DEPT[d].subs?.[s]) || DEPT[d].n; return 'Shop'; }
        if (k === 'product') { const p = BYID.get(u.pathname.split('/').pop().replace(/\.html$/, '')); return p ? p.name : 'Product'; }
        return NAMES[k] || 'Loading';
    } catch (e) { return 'Loading'; }
}

function internal(a, e) {
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return null;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || /^(mailto|tel):/i.test(href)) return null;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return null;
    if (u.pathname === location.pathname && u.search === location.search) return null;
    return u;
}

export function initTransitions() {
    if (reduced) return;
    if (VT) {
        // the tapped product photo grows into the product page
        on(document, 'click', e => {
            const a = e.target.closest('a[href]'); const u = internal(a, e);
            if (!u || keyOf(u) !== 'product') return;
            const box = a.id === 'sh-go' ? $('#sh-img img.on') : a.closest('.pc, .gz-c')?.querySelector('[data-morph]') || (a.matches('[data-morph]') ? a : null);
            if (!box) return;
            $$('[data-morph], #sh-img img').forEach(x => { x.style.viewTransitionName = ''; });
            const mn = $('#mn'); if (mn) mn.style.viewTransitionName = 'none';
            box.style.viewTransitionName = 'pimg';
        }, true);
        on(window, 'pageswap', e => {
            if (!e.viewTransition) return;
            const to = e.activation?.entry?.url; if (!to) return;
            const k = keyOf(new URL(to));
            if (k !== 'product') $$('[data-morph]').forEach(x => { x.style.viewTransitionName = ''; });
            e.viewTransition.types?.add(dir(here, k));
        });
        on(window, 'pagereveal', e => {
            if (!e.viewTransition) return;
            const from = window.navigation?.activation?.from?.url;
            if (from) {
                const fu = new URL(from), fk = keyOf(fu);
                e.viewTransition.types?.add(dir(fk, here));
                // coming back from a product: its photo shrinks back into its card, if the card is on screen
                if (fk === 'product' && here !== 'product') {
                    const id = fu.pathname.split('/').pop().replace(/\.html$/, '');
                    const box = $$('[data-add]').find(b => b.dataset.add === id)?.closest('.pc, .gz-c')?.querySelector('[data-morph]');
                    const r = box?.getBoundingClientRect();
                    if (r && r.bottom > 0 && r.top < innerHeight) { box.style.viewTransitionName = 'pimg'; e.viewTransition.finished.finally(() => { box.style.viewTransitionName = ''; }); }
                }
            }
            const h = document.documentElement; h.classList.add('vt-in'); setTimeout(() => h.classList.remove('vt-in'), 900);
        });
        // back/forward cache: clear the photo name so the next tap can claim it
        on(window, 'pageshow', e => { if (e.persisted) $$('[data-morph]').forEach(x => { x.style.viewTransitionName = ''; }); });
        return;
    }
    // ---------------- fallback: the shutter
    on(document, 'click', e => {
        const a = e.target.closest('a[href]'); const u = internal(a, e);
        if (!u || (u.pathname === location.pathname && u.hash)) return;
        e.preventDefault();
        const label = labelFor(a.href);
        ss.set('tt_nav', label);
        let sh = $('#shutter');
        if (!sh) { document.body.insertAdjacentHTML('beforeend', '<div id="shutter"><span></span></div>'); sh = $('#shutter'); }
        $('span', sh).textContent = label; sh.classList.remove('open'); void sh.offsetWidth; sh.classList.add('on');
        setTimeout(() => { location.href = u.href; }, 560);
    });
    on(window, 'pageshow', e => { if (e.persisted) { const sh = $('#shutter'); if (sh) { sh.classList.add('open'); sh.classList.remove('on'); } ss.del('tt_nav'); } });
}

/* the new page lifts the shutter (fallback only) */
export function openShutter(done) {
    const html = document.documentElement;
    if (!html.classList.contains('tt-nav')) return done(false);
    const label = ss.get('tt_nav') || ''; ss.del('tt_nav');
    if (reduced) { html.classList.remove('tt-nav'); return done(false); }
    document.body.insertAdjacentHTML('beforeend', `<div id="shutter" class="on" style="transition:none"><span>${esc(label)}</span></div>`);
    const sh = $('#shutter'); html.classList.remove('tt-nav');
    requestAnimationFrame(() => requestAnimationFrame(() => { sh.style.transition = ''; sh.classList.add('open'); sh.classList.remove('on'); setTimeout(() => done(true), 120); }));
}
