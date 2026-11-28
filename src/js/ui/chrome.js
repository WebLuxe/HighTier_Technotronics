/* Chrome: the header (hides while you scroll down, comes back when you scroll up), the side menu
   on phones and tablets, open/closed state, lazy map. The category drop-downs are pure CSS
   (hover, and keyboard focus), so they work before this script runs. */
import { $, $$, on, openState, nowMU } from '../core.js';

const docEl = document.documentElement;

/* ------------------------------------------------------------------ header */
function header() {
    const hd = $('#hd'); if (!hd) return;
    let lastY = scrollY, acc = 0, raf = 0;
    const run = () => {
        raf = 0;
        const y = scrollY, dy = y - lastY; lastY = y;
        acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
        hd.classList.toggle('scrolled', y > 40);
        if (document.body.classList.contains('menu-on')) return;
        const top = ($('.ub')?.offsetHeight || 0) + hd.offsetHeight; // where the header ends before it sticks
        if (y < top + 80 || acc < -10) hd.classList.remove('hide');
        else if (acc > 24 && !hd.contains(document.activeElement)) hd.classList.add('hide');
    };
    on(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
    on(hd, 'focusin', () => hd.classList.remove('hide'));
    run();
}

/* ------------------------------------------------------------------ side menu (phones and tablets) */
function menu() {
    const m = $('#menu'), btn = $('#burger'), scrim = $('#scrim'); if (!m || !btn) return;
    const set = v => {
        m.classList.toggle('on', v); m.inert = !v;
        btn.setAttribute('aria-expanded', v);
        scrim?.classList.toggle('on', v); scrim?.classList.toggle('hi', v);
        document.body.classList.toggle('menu-on', v);
        if (v) setTimeout(() => $('[data-mclose]', m)?.focus({ preventScroll: true }), 300);
    };
    on(btn, 'click', () => set(true));
    on($('[data-mclose]', m), 'click', () => { set(false); btn.focus(); });
    on(scrim, 'click', () => { if (m.classList.contains('on')) set(false); });
    on(document, 'keydown', e => { if (e.key === 'Escape' && m.classList.contains('on')) { set(false); btn.focus(); } });
    $$('a', m).forEach(a => on(a, 'click', () => setTimeout(() => set(false), 60)));
    on(matchMedia('(min-width: 981px)'), 'change', e => { if (e.matches) set(false); });
    // swipe the menu closed
    let x0 = null;
    on(m, 'touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    on(m, 'touchend', e => { if (x0 != null && x0 - e.changedTouches[0].clientX > 70) set(false); x0 = null; });
}

/* ------------------------------------------------------------------ open / closed, everywhere it is shown */
export function paintOpen() {
    const st = openState(); const today = nowMU().day;
    $$('[data-open]').forEach(el => { el.classList.toggle('on', st.open); const s = $('span', el); if (s) s.textContent = st.short; });
    $$('[data-open-text]').forEach(el => { el.textContent = st.long; });
    $$('[data-open-long]').forEach(el => { el.textContent = st.long; el.classList.toggle('on', st.open); });
    $$('.hrs [data-days]').forEach(el => el.classList.toggle('today', el.dataset.days.split(',').map(Number).includes(today)));
}

/* ------------------------------------------------------------------ lazy map */
function maps() {
    $$('iframe[data-src]').forEach(f => {
        new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { f.src = f.dataset.src; on(f, 'load', () => f.parentNode.querySelector('.map-load')?.remove(), { once: true }); o.disconnect(); } }, { rootMargin: '400px' }).observe(f);
    });
}

export function initChrome() {
    header(); menu(); paintOpen(); maps();
    setInterval(paintOpen, 60000);
}
