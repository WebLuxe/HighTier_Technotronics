/* Chrome: the header (hides while you scroll down, comes back when you scroll up, turns solid
   once it leaves a photo hero), the full-screen menu, open/closed state, lazy map. */
import { $, $$, on, openState, nowMU } from '../core.js';

const docEl = document.documentElement;

/* ------------------------------------------------------------------ header */
function header() {
    const hd = $('#hd'); if (!hd) return;
    const over = docEl.hasAttribute('data-over');
    let lastY = scrollY, acc = 0, raf = 0;
    const run = () => {
        raf = 0;
        const y = scrollY, dy = y - lastY; lastY = y;
        acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
        if (over) hd.classList.toggle('solid', y > innerHeight * .6);
        hd.classList.toggle('scrolled', y > 8);
        if (document.body.classList.contains('menu-on') || docEl.classList.contains('tt-lock')) return;
        if (y < 120 || acc < -10) hd.classList.remove('hide');
        else if (acc > 18 && !hd.contains(document.activeElement)) hd.classList.add('hide');
    };
    on(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
    on(hd, 'focusin', () => hd.classList.remove('hide'));
    run();
}

/* ------------------------------------------------------------------ full-screen menu (phones and tablets) */
function menu() {
    const m = $('#menu'), btn = $('#burger'); if (!m || !btn) return;
    const set = v => {
        m.classList.toggle('on', v); m.inert = !v;
        btn.setAttribute('aria-expanded', v); btn.setAttribute('aria-label', v ? 'Close menu' : 'Menu');
        document.body.classList.toggle('menu-on', v);
        if (v) setTimeout(() => $('.m-main a', m)?.focus({ preventScroll: true }), 350);
    };
    on(btn, 'click', () => set(!m.classList.contains('on')));
    on(document, 'keydown', e => { if (e.key === 'Escape' && m.classList.contains('on')) { set(false); btn.focus(); } });
    // links inside the menu close it (same-page anchors would otherwise leave it open)
    $$('a', m).forEach(a => on(a, 'click', () => setTimeout(() => set(false), 60)));
    on(matchMedia('(min-width: 981px)'), 'change', e => { if (e.matches) set(false); });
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
