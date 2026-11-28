/* Chrome: header, mega menu, gliding nav indicator, phone tab bar, "More" sheet,
   open/closed state, lazy map. */
import { $, $$, on, openState, nowMU } from '../core.js';

const docEl = document.documentElement;

/* ------------------------------------------------------------------ header */
function header() {
    const hd = $('#hd'); if (!hd) return;
    let ticking = false;
    on(window, 'scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { hd.classList.toggle('scrolled', scrollY > 10); ticking = false; }); }, { passive: true });

    // mega menu
    const mm = $('#mm');
    if (mm) {
        const btn = $('button', mm); let t;
        const set = v => { mm.classList.toggle('open', v); btn.setAttribute('aria-expanded', v); };
        on(btn, 'click', () => set(!mm.classList.contains('open')));
        on(mm, 'mouseenter', () => { clearTimeout(t); if (matchMedia('(hover:hover)').matches) set(true); });
        on(mm, 'mouseleave', () => { t = setTimeout(() => set(false), 180); });
        on(document, 'click', e => { if (!mm.contains(e.target)) set(false); });
        on(document, 'keydown', e => { if (e.key === 'Escape') set(false); });
    }

    // one underline that glides to whichever link you point at, and back to the current page
    const nav = $('.nav'), ind = $('.nav .ind');
    if (nav && ind) {
        const links = $$('.nav > a, .nav > .mm > button');
        const current = $('.nav > a[aria-current="page"]');
        const move = el => {
            if (!el) { ind.style.opacity = 0; return; }
            const r = el.getBoundingClientRect(), n = nav.getBoundingClientRect();
            ind.style.width = (r.width - 26) + 'px'; ind.style.transform = `translateX(${r.left - n.left + 13}px)`; ind.style.opacity = 1;
        };
        links.forEach(l => { on(l, 'mouseenter', () => move(l)); on(l, 'focus', () => move(l)); });
        on(nav, 'mouseleave', () => move(current));
        // fonts change link widths: position after they load
        (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { ind.style.transition = 'none'; move(current); requestAnimationFrame(() => { ind.style.transition = ''; }); });
        on(window, 'resize', () => move(current));
    }
}

/* ------------------------------------------------------------------ phone tab bar + "More" sheet */
function tabbar() {
    const tb = $('#tabbar'); if (!tb) return;
    const pill = $('.pill', tb);
    const items = $$('a, button', tb);
    const cur = $('[aria-current="page"]', tb);
    const place = el => { if (!el || !pill) { if (pill) pill.style.opacity = 0; return; } const r = el.getBoundingClientRect(), b = tb.getBoundingClientRect(); pill.style.opacity = 1; pill.style.width = r.width + 'px'; pill.style.transform = `translateX(${r.left - b.left - 6}px)`; };
    const visible = () => getComputedStyle(tb).display !== 'none';
    const setTb = () => docEl.style.setProperty('--tb', visible() && !tb.classList.contains('away') ? tb.offsetHeight + 'px' : '0px');
    requestAnimationFrame(() => { pill.style.transition = 'none'; place(cur); requestAnimationFrame(() => { pill.style.transition = ''; }); setTb(); });
    on(window, 'resize', () => { place(cur); setTb(); });
    items.forEach(it => on(it, 'pointerdown', () => place(it)));

    // hide while scrolling down, back when scrolling up (and always near the top)
    let lastY = scrollY, acc = 0;
    on(window, 'scroll', () => {
        if (!visible()) return;
        const y = scrollY, dy = y - lastY; lastY = y; acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
        const away = y > 160 && acc > 24;
        const back = acc < -12 || y < 160 || (innerHeight + y) >= document.documentElement.scrollHeight - 40;
        if (away && !tb.classList.contains('away')) { tb.classList.add('away'); setTb(); }
        else if (back && tb.classList.contains('away')) { tb.classList.remove('away'); setTb(); }
    }, { passive: true });

    // the "More" sheet
    const sheet = $('#moresheet'), scrim = $('#scrim'), btn = $('[data-sheet]');
    if (!sheet || !btn) return;
    const open = v => {
        sheet.classList.toggle('on', v); sheet.inert = !v; btn.setAttribute('aria-expanded', v); btn.classList.toggle('on', v);
        scrim.classList.toggle('on', v); scrim.classList.toggle('hi', v); document.body.classList.toggle('lock', v);
        place(v ? btn : cur);
        if (v) setTimeout(() => $('a', sheet)?.focus({ preventScroll: true }), 300);
    };
    on(btn, 'click', () => open(!sheet.classList.contains('on')));
    on(scrim, 'click', () => { if (sheet.classList.contains('on')) open(false); });
    on(document, 'keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('on')) open(false); });
    // drag the sheet down to close
    let y0 = null;
    on(sheet, 'touchstart', e => { if (sheet.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    on(sheet, 'touchmove', e => { if (y0 == null) return; const dy = e.touches[0].clientY - y0; if (dy > 0) sheet.style.transform = `translateY(${dy}px)`; }, { passive: true });
    on(sheet, 'touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; sheet.style.transform = ''; y0 = null; if (dy > 90) open(false); });
}

/* ------------------------------------------------------------------ open / closed, everywhere it is shown */
export function paintOpen() {
    const st = openState(); const today = nowMU().day;
    $$('[data-open]').forEach(el => { el.classList.toggle('on', st.open); const s = $('span', el); if (s) s.textContent = st.short; });
    $$('[data-open-text]').forEach(el => { el.textContent = st.long; });
    $$('[data-open-long]').forEach(el => { el.textContent = (el.closest('.perks') ? 'Vacoas Square Mall · ' : '') + st.long; el.classList.toggle('on', st.open); if (el.tagName === 'B' && el.closest('.ph')) el.style.color = st.open ? '#2fd27a' : ''; });
    $$('[data-open-fact]').forEach(el => { const b = $('b', el), s = $('span', el); if (st.open) { b.textContent = 'Open'; s.textContent = `until ${st.close} today`; } else { b.textContent = (st.short.match(/\d\d:\d\d/) || ['—'])[0]; s.textContent = st.short.replace(/\s?\d\d:\d\d/, '').toLowerCase(); } });
    $$('.hrs [data-days]').forEach(el => el.classList.toggle('today', el.dataset.days.split(',').map(Number).includes(today)));
}

/* ------------------------------------------------------------------ lazy map */
function maps() {
    $$('iframe[data-src]').forEach(f => {
        new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { f.src = f.dataset.src; on(f, 'load', () => f.parentNode.querySelector('.map-load')?.remove(), { once: true }); o.disconnect(); } }, { rootMargin: '400px' }).observe(f);
    });
}

export function initChrome() {
    header(); tabbar(); paintOpen(); maps();
    setInterval(paintOpen, 60000);
}
