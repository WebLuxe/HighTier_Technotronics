/* =============================================================================
   Technotronics: one script for every page (bundled by esbuild into assets/js/app.js).
   Order: chrome and cart first (so buttons work at once), then the page,
   then the intro (opening screen, or the page transition), then the reveals.
   ============================================================================= */
import { $, on, ROOT, markReady } from './core.js';
import { initChrome } from './ui/chrome.js';
import { initCart } from './ui/cart.js';
import { initSearch } from './ui/search.js';
import { initDemo } from './ui/demo.js';
import { boot } from './fx/boot.js';
import { initTransitions, openShutter } from './fx/transitions.js';
import { initMotion, reveal } from './fx/motion.js';
import { initMouse } from './fx/mouse.js';
import { initBot } from './fx/bot.js';
import { initSparks } from './fx/sparks.js';
import home from './pages/home.js';
import shop from './pages/shop.js';
import product from './pages/product.js';
import builder from './pages/builder.js';
import gaming from './pages/gaming.js';
import business from './pages/business.js';
import repairs from './pages/repairs.js';

window.TT_APP = 1;
const html = document.documentElement;
const page = html.dataset.page;
const PAGES = {
    home, shop, product, builder, gaming, business, repairs,
    404: () => { const p = $('#path'); if (p) { const path = decodeURIComponent(location.pathname); p.textContent = path.length > 44 ? '…' + path.slice(-43) : path; } }
};

const safe = (name, fn) => { try { fn(); } catch (e) { console.error(`[technotronics] ${name}`, e); } };

safe('demo', initDemo);
safe('chrome', initChrome);
safe('cart', initCart);
safe('search', initSearch);
safe('transitions', initTransitions);
safe('page', () => PAGES[page]?.());
safe('motion', initMotion);
safe('mouse', initMouse);
safe('bot', initBot);
safe('sparks', initSparks);

/* intro: the opening screen on the first visit to the home page, the shutter on later pages
   (browsers without View Transitions), then everything below the fold reveals as it scrolls in */
const go = () => { html.classList.add('tt-ready'); markReady(); reveal(); };
const start = () => boot(shown => (shown ? go() : openShutter(go)));
// pages prerendered by the browser wait until they are actually shown
if (document.prerendering) on(document, 'prerenderingchange', start, { once: true }); else start();

/* offline support: pages you have opened keep working without signal */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    on(window, 'load', () => navigator.serviceWorker.register(ROOT + 'sw.js').catch(() => { /* no offline mode, that's fine */ }));
}
