/* Motion: scroll reveals, word-by-word headings, decoding text, counters, magnetic buttons,
   tilt, product image loading, horizontal rails, and animated grid swaps.
   All of it switches off for "reduce motion", and nothing hides content when JavaScript is off. */
import { $, $$, on, reduced, finePointer, lowPower } from '../core.js';

/* ------------------------------------------------------------------ reveal on scroll */
let io;
export function reveal(root = document) {
    const els = $$('[data-r]:not(.in), [data-split]:not(.in)', root);
    if (!('IntersectionObserver' in window) || reduced) { els.forEach(e => e.classList.add('in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    els.forEach(e => io.observe(e));
}
// for content swapped in while the user watches (filters, tabs): show it straight away
export const showNow = (root = document) => $$('[data-r]', root).forEach(e => e.classList.add('in'));

/* ------------------------------------------------------------------ headings rise word by word */
export function splitWords(root = document) {
    if (reduced) return;
    $$('[data-split]:not([data-split-done])', root).forEach(el => {
        el.setAttribute('data-split-done', '');
        let i = 0;
        const walk = node => [...node.childNodes].forEach(n => {
            if (n.nodeType === 3) {
                const frag = document.createDocumentFragment();
                n.textContent.split(/(\s+)/).forEach(t => {
                    if (!t) return;
                    if (/^\s+$/.test(t)) { frag.append(t); return; }
                    const w = document.createElement('span'), s = document.createElement('span');
                    w.className = 'w'; s.textContent = t; s.style.setProperty('--i', i++); w.append(s); frag.append(w);
                });
                n.replaceWith(frag);
            } else if (n.nodeType === 1 && n.tagName !== 'BR' && !n.classList.contains('w')) walk(n);
        });
        walk(el);
    });
}

/* ------------------------------------------------------------------ text that decodes like a terminal */
const GLYPHS = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&/<>*+=';
export function scramble(root = document, delay = 0) {
    const els = $$('[data-scramble]', root);
    if (reduced || !els.length) return;
    const heads = new Set(els.map(e => e.closest('h1, h2, h3')).filter(Boolean));
    heads.forEach(h => { if (!h.hasAttribute('aria-label')) h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim()); });
    els.forEach((el, k) => {
        const text = el.textContent;
        // hold the width so nothing around it moves while the letters change
        const w = el.getBoundingClientRect().width;
        el.style.display = 'inline-block'; el.style.width = w + 'px'; el.style.whiteSpace = 'nowrap'; el.style.textAlign = 'left';
        const start = performance.now() + delay + k * 140;
        const at = [...text].map((c, i) => 120 + i * 42 + Math.random() * 260);
        const end = Math.max(...at);
        const tick = t => {
            const dt = t - start;
            if (dt < 0) { requestAnimationFrame(tick); return; }
            let out = '';
            [...text].forEach((c, i) => {
                if (c === ' ' || dt >= at[i]) out += c === '<' ? '&lt;' : c === '&' ? '&amp;' : c;
                else out += `<span class="g">${GLYPHS[(Math.random() * GLYPHS.length) | 0].replace('<', '&lt;').replace('&', '&amp;')}</span>`;
            });
            el.innerHTML = out;
            if (dt < end) requestAnimationFrame(tick);
            else { el.textContent = text; el.style.width = el.style.display = el.style.whiteSpace = el.style.textAlign = ''; }
        };
        el.classList.add('scr');
        requestAnimationFrame(tick);
    });
}

/* ------------------------------------------------------------------ numbers count up when they come into view */
export function counters(root = document) {
    const els = $$('[data-count-to]:not([data-counted])', root);
    if (reduced || !('IntersectionObserver' in window)) return;
    els.forEach(el => {
        el.setAttribute('data-counted', '');
        const to = Number(el.dataset.countTo); if (!to) return;
        const fmt = n => Math.round(n).toLocaleString('en-US');
        el.textContent = '0';
        const o = new IntersectionObserver(es => {
            if (!es[0].isIntersecting) return; o.disconnect();
            const t0 = performance.now() + 150, D = 1300;
            const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / D)); el.textContent = fmt(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
            requestAnimationFrame(step);
        }, { threshold: .4 });
        o.observe(el);
    });
}

/* ------------------------------------------------------------------ buttons lean towards the mouse */
export function magnetic(root = document) {
    if (reduced || !finePointer) return;
    $$('.btn.mag:not([data-mag])', root).forEach(b => {
        b.setAttribute('data-mag', '');
        on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; b.style.transform = `translate(${x * .22}px, ${y * .32}px)`; });
        on(b, 'pointerleave', () => { b.style.transform = ''; });
    });
}

/* ------------------------------------------------------------------ cards tilt a little under the mouse */
export function tilt(el, max = 5) {
    if (!el || reduced || !finePointer) return;
    el.style.transition = 'transform .6s cubic-bezier(.2,.7,.1,1)';
    on(el, 'pointermove', e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(1200px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`; });
    on(el, 'pointerleave', () => { el.style.transform = ''; });
}

/* ------------------------------------------------------------------ product photos fade in as they load */
const loaded = img => { img.classList.add('ld'); img.closest('.sk')?.classList.add('done'); };
export function images(root = document) {
    $$('.pc-img img, .sh-img img, .gz-c img, .way img, .dp-img img', root).forEach(img => {
        if (img.complete && img.naturalWidth) loaded(img);
        else { on(img, 'load', () => loaded(img), { once: true }); on(img, 'error', () => img.closest('.sk')?.classList.add('done'), { once: true }); }
    });
}

/* ------------------------------------------------------------------ horizontal rails: arrows, progress, drag with the mouse */
export function rail(wrap) {
    const r = $('.rail', wrap); if (!r || r.dataset.rail) return; r.dataset.rail = '1';
    const prog = $('.rail-prog i', wrap);
    const step = () => (r.firstElementChild?.getBoundingClientRect().width || 260) + 14;
    const btns = $$('[data-dir]', wrap);
    btns.forEach(b => on(b, 'click', () => r.scrollBy({ left: step() * Number(b.dataset.dir) * (innerWidth < 700 ? 1 : 2), behavior: reduced ? 'auto' : 'smooth' })));
    const upd = () => {
        const max = r.scrollWidth - r.clientWidth;
        btns.forEach(b => { b.disabled = Number(b.dataset.dir) < 0 ? r.scrollLeft <= 2 : r.scrollLeft >= max - 2; });
        if (!prog) return; const vis = r.clientWidth / r.scrollWidth;
        prog.style.width = (vis * 100) + '%'; prog.style.transform = `translateX(${max > 0 ? (r.scrollLeft / max) * ((1 - vis) / vis) * 100 : 0}%)`;
    };
    on(r, 'scroll', upd, { passive: true }); on(window, 'resize', upd); upd();
    let down = false, sx = 0, sl = 0, moved = false;
    on(r, 'pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = r.scrollLeft; });
    on(window, 'pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; r.classList.add('drag'); } r.scrollLeft = sl - dx; });
    on(window, 'pointerup', () => { if (!down) return; down = false; setTimeout(() => r.classList.remove('drag'), 0); });
    on(r, 'click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    on(r, 'dragstart', e => e.preventDefault());
}

/* ------------------------------------------------------------------ a grid re-sorts or filters: cards glide to their new places
   (same-page View Transition; plain swap elsewhere) */
const vtName = el => { const id = el.querySelector('[data-add]')?.dataset.add; return id ? 'k-' + id.replace(/[^a-zA-Z0-9_-]/g, '_') : ''; };
export function swapGrid(grid, update) {
    if (!document.startViewTransition || reduced || lowPower || document.hidden) { update(); return null; }
    const tag = () => $$(':scope > article', grid).slice(0, 48).forEach(el => { el.style.viewTransitionName = vtName(el); });
    const clear = () => $$(':scope > article', grid).forEach(el => { el.style.viewTransitionName = ''; });
    tag(); document.documentElement.classList.add('vt-grid');
    const t = document.startViewTransition(() => { clear(); update(); showNow(grid); tag(); });
    t.finished.finally(() => { clear(); document.documentElement.classList.remove('vt-grid'); });
    return t;
}

/* run apply(state) whenever test() changes while scrolling (an IntersectionObserver can miss a jump straight past an element) */
export function onScrollState(test, apply) {
    let last, raf = 0;
    const run = () => { raf = 0; const v = test(); if (v !== last) { last = v; apply(v); } };
    const req = () => { if (!raf) raf = requestAnimationFrame(run); };
    on(window, 'scroll', req, { passive: true }); on(window, 'resize', req); run();
}

export function initMotion() {
    splitWords(); counters(); magnetic(); images();
    $$('.rail-w').forEach(rail);
}
