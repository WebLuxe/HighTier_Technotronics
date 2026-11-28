/* =============================================================================
   Technotronics: one script for every page (bundled by esbuild into assets/js/app.js).
   Order: chrome and cart first (so buttons work at once), then the page,
   then the intro (boot screen, or the page transition), then the reveals.
   ============================================================================= */
import { $, on, ROOT, markReady } from './core.js';
import { initChrome } from './ui/chrome.js';
import { initCart } from './ui/cart.js';
import { initSearch } from './ui/search.js';
import { initDemo } from './ui/demo.js';
import { boot } from './fx/boot.js';
import { initTransitions, openShutter } from './fx/transitions.js';
import { pcb } from './fx/pcb.js';
import { initMotion, reveal } from './fx/motion.js';
import home from './pages/home.js';
import shop from './pages/shop.js';
import deals from './pages/deals.js';
import product from './pages/product.js';
import builder from './pages/builder.js';
import gaming from './pages/gaming.js';
import business from './pages/business.js';
import repairs from './pages/repairs.js';

window.TT_APP = 1;
const html = document.documentElement;
const page = html.dataset.page;
const PAGES = {
    home, shop, deals, product, builder, gaming, business, repairs,
    404: () => { const p = $('#path'); if (p) { const path = decodeURIComponent(location.pathname); p.textContent = path.length > 44 ? '…' + path.slice(-43) : path; } }
};
// circuit board behind each hero / page header (a different board on each page)
const BOARDS = { home: [6.5, 14, 5, 7], gaming: [6, 16, 4, 31], shop: [7, 8, 3, 3], deals: [7, 8, 3, 17], builder: [7, 8, 3, 11], repairs: [7, 8, 3, 23], visit: [7, 8, 3, 5] };

const safe = (name, fn) => { try { fn(); } catch (e) { console.error(`[technotronics] ${name}`, e); } };

safe('demo', initDemo);
safe('chrome', initChrome);
safe('cart', initCart);
safe('search', initSearch);
safe('transitions', initTransitions);
safe('board', () => { const c = $('#pcb'); const b = BOARDS[page] || BOARDS.shop; if (c) pcb(c, { host: c.parentElement, density: b[0], pulses: b[1], chips: b[2], seed: b[3] }); });
safe('page', () => PAGES[page]?.());
safe('motion', initMotion);

/* intro: the boot screen on the first page of a visit, the shutter on later pages
   (browsers without View Transitions), then everything below the fold reveals as it scrolls in */
const go = () => { html.classList.add('tt-ready'); markReady(); reveal(); };
const start = () => boot(shown => (shown ? go() : openShutter(go)));
// pages prerendered by the browser wait until they are actually shown
if (document.prerendering) on(document, 'prerenderingchange', start, { once: true }); else start();

/* offline support: pages you have opened keep working without signal */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    on(window, 'load', () => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => { /* no offline mode, that's fine */ }));
}
