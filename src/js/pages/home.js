/* Home: hero entrance, the spec sheet carousel, the PC Builder teaser and the workshop terminal.
   Everything is already in the HTML; this only adds the movement. */
import { $, $$, on, reduced, ready } from '../core.js';
import { esc, rs } from '../render.js';
import { scramble, tilt } from '../fx/motion.js';

const pad = n => String(n).padStart(2, '0');
const inView = (el, fn, threshold = .35) => {
    if (!('IntersectionObserver' in window)) return fn();
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold });
    o.observe(el);
};

/* ------------------------------------------------------------------ spec sheet: four builds from the shop, one at a time */
function sheet() {
    const el = $('#sheet'); if (!el) return;
    let data = []; try { data = JSON.parse($('#sheet-data').textContent); } catch (e) { return; }
    if (data.length < 2) return;
    const imgs = $$('#sh-img img'), dots = $$('#sh-dots button'), box = $('#sh-img'), pause = $('#sh-pause');
    const DUR = 6500; el.style.setProperty('--dur', DUR + 'ms');
    let cur = 0, timer, typing, onScreen = true, hover = false, held = false;

    const typeInto = els => {
        clearInterval(typing); if (reduced) return;
        const full = els.map(e => e.textContent); els.forEach(e => { e.textContent = ''; e.classList.add('typed'); });
        let n = 0; const max = Math.max(...full.map(f => f.length));
        typing = setInterval(() => { n += 2; els.forEach((e, i) => { e.textContent = full[i].slice(0, n); if (n >= full[i].length) e.classList.remove('typed'); }); if (n >= max) clearInterval(typing); }, 22);
    };
    const running = () => !reduced && onScreen && !hover && !held && !document.hidden;
    const restartDot = () => dots.forEach((b, k) => { b.classList.remove('on'); if (k === cur) { void b.offsetWidth; b.classList.add('on'); } });
    const schedule = ms => { clearTimeout(timer); el.classList.toggle('paused', !running()); if (running()) timer = setTimeout(() => show(cur + 1), ms ?? DUR); };
    function show(i) {
        cur = (i + data.length) % data.length; const d = data[cur];
        imgs.forEach((im, k) => im.classList.toggle('on', k === cur));
        const next = imgs[(cur + 1) % imgs.length]; if (next?.loading === 'lazy') next.loading = 'eager'; // fetch the next photo early
        box.classList.remove('scan'); void box.offsetWidth; box.classList.add('scan');
        $('#sh-name').textContent = d.name; $('#sh-price').textContent = d.price;
        $('#sh-count').textContent = `Spec sheet · ${pad(cur + 1)}/${pad(data.length)}`;
        $('#sh-specs').innerHTML = d.cells.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
        typeInto($$('#sh-specs dd'));
        const go = $('#sh-go'); go.href = d.url; go.setAttribute('aria-label', `${d.name}, ${d.price}`);
        dots.forEach((b, k) => b.setAttribute('aria-current', k === cur ? 'true' : 'false'));
        restartDot(); schedule();
    }
    on($('#sh-dots'), 'click', e => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); show(Number(b.dataset.i)); } });
    on($('#sh-dots'), 'keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(cur + (e.key === 'ArrowRight' ? 1 : -1)); dots[cur].focus(); } });
    on(el, 'mouseenter', () => { hover = true; schedule(); });
    on(el, 'mouseleave', () => { hover = false; schedule(2200); });
    on(el, 'focusin', () => { hover = true; schedule(); });
    on(el, 'focusout', e => { if (!el.contains(e.relatedTarget)) { hover = false; schedule(2200); } });
    // a pause button, so the carousel can be stopped for good
    on(pause, 'click', e => {
        e.stopPropagation(); held = !held;
        pause.setAttribute('aria-pressed', held); pause.setAttribute('aria-label', held ? 'Play the slideshow' : 'Pause the slideshow');
        pause.classList.toggle('held', held);
        if (!held) restartDot(); schedule();
    });
    if (reduced && pause) pause.hidden = true;
    // swipe between builds on phones
    let x0 = null, y0 = 0;
    on(el, 'touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    on(el, 'touchend', e => {
        if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(cur + (dx < 0 ? 1 : -1));
    });
    // stop when scrolled away or in another tab
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { const was = onScreen; onScreen = es[0].isIntersecting; if (onScreen && !was) { restartDot(); schedule(); } else schedule(); }).observe(el);
    on(document, 'visibilitychange', () => { if (!document.hidden) restartDot(); schedule(); });
    tilt(el, 5);
    ready.then(() => show(0));
}

/* ------------------------------------------------------------------ the example build fills in, part by part */
function teaser() {
    const box = $('#slots'), tot = $('#bt-total'); if (!box || !tot) return;
    const rows = $$('.slot', box), total = Number(tot.dataset.total || 0);
    if (reduced || !('IntersectionObserver' in window)) { rows.forEach(r => r.classList.add('on')); return; }
    box.classList.add('armed'); tot.textContent = rs(0);
    inView(box, () => {
        rows.forEach((r, i) => setTimeout(() => r.classList.add('on'), 280 + i * 240));
        const t0 = performance.now() + 280 + rows.length * 240;
        const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / 900)); tot.textContent = rs(total * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
    });
}

/* ------------------------------------------------------------------ the repair ticket types itself out */
function terminal() {
    const term = $('#term'); if (!term) return;
    const lines = $$('.tl', term);
    if (reduced || !lines.length || !('IntersectionObserver' in window)) return;
    lines.forEach(l => l.classList.add('pend'));
    inView(term, () => {
        let i = 0;
        const next = () => {
            lines.forEach(l => l.classList.remove('cur'));
            const l = lines[i++]; if (!l) return;
            l.classList.remove('pend'); if (i < lines.length) { l.classList.add('cur'); setTimeout(next, i === 1 ? 520 : 400); }
        };
        next();
    }, .4);
}

export default function home() {
    const hero = $('#hero');
    ready.then(() => requestAnimationFrame(() => { hero?.classList.add('in'); scramble(hero, 160); }));
    sheet(); teaser(); terminal();
}
