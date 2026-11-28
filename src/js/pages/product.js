/* Product page: gallery (thumbnails, zoom, swipe on phones), lightbox, quantity, the shop's posters,
   the sticky "Add" bar on phones, and "recently viewed". The page itself is pre-rendered. */
import { $, $$, on, store, finePointer, BYID } from '../core.js';
import { onScrollState } from '../fx/motion.js';

export default function product() {
    const root = $('#pd-root'); if (!root) return;
    const id = root.dataset.id;

    /* gallery */
    const mn = $('#mn'), imgs = mn ? $$(':scope > img', mn) : [], thumbs = $$('[data-g]'), dots = $$('.gal .dots i');
    let cur = 0;
    const pick = i => {
        cur = i; thumbs.forEach((x, k) => { x.classList.toggle('on', k === i); x.setAttribute('aria-pressed', k === i); });
        dots.forEach((x, k) => x.classList.toggle('on', k === i));
        if (mn.classList.contains('swipe') && getComputedStyle(mn).overflowX === 'auto') { mn.scrollTo({ left: mn.clientWidth * i, behavior: 'smooth' }); return; }
        mn.classList.add('picked');
        imgs.forEach((im, k) => { im.classList.toggle('show', k === i); if (k === i && im.loading === 'lazy') im.loading = 'eager'; });
    };
    thumbs.forEach(b => on(b, 'click', () => pick(Number(b.dataset.g))));
    if (thumbs.length) { thumbs.forEach((x, k) => x.setAttribute('aria-pressed', k === 0)); imgs[0]?.classList.add('show'); }
    // phones: swipe through the photos, dots follow
    on(mn, 'scroll', () => { if (!imgs.length) return; const i = Math.round(mn.scrollLeft / mn.clientWidth); if (i !== cur) { cur = i; dots.forEach((x, k) => x.classList.toggle('on', k === i)); thumbs.forEach((x, k) => x.classList.toggle('on', k === i)); } }, { passive: true });
    // desktop: zoom under the mouse
    if (mn && imgs.length && finePointer) {
        on(mn, 'mouseenter', () => mn.classList.add('zoom'));
        on(mn, 'mouseleave', () => mn.classList.remove('zoom'));
        on(mn, 'mousemove', e => { const r = mn.getBoundingClientRect(); const im = imgs[cur] || imgs[0]; im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; });
    }

    /* lightbox */
    const lb = $('#lb');
    let lastFocus;
    const openLb = src => { lastFocus = document.activeElement; $('img', lb).src = src; lb.hidden = false; requestAnimationFrame(() => lb.classList.add('on')); document.body.classList.add('lock'); $('[data-lbx]', lb).focus(); };
    const closeLb = () => { lb.classList.remove('on'); document.body.classList.remove('lock'); setTimeout(() => { lb.hidden = true; lastFocus?.focus?.(); }, 250); };
    on(lb, 'click', e => { if (e.target === lb || e.target.closest('[data-lbx]')) closeLb(); });
    on(document, 'keydown', e => { if (e.key === 'Escape' && lb && !lb.hidden) closeLb(); });
    on(mn, 'click', () => { if (imgs.length && !finePointer) openLb((imgs[cur] || imgs[0]).currentSrc || imgs[0].src); });
    $$('.posters [data-src]').forEach(b => on(b, 'click', () => openLb(b.dataset.src)));

    /* quantity */
    let qn = 1; const add = $('#add');
    $$('[data-qd]').forEach(b => on(b, 'click', () => { qn = Math.max(1, Math.min(20, qn + Number(b.dataset.qd))); $('#qn').textContent = qn; add.dataset.qty = qn; }));

    /* phones: a slim "Add" bar while the buy buttons are off screen */
    const bar = $('#actbar'), buy = $('#buy');
    if (bar && buy) {
        const btn = $('button', bar);
        onScrollState(() => buy.getBoundingClientRect().bottom < 0, show => { bar.classList.toggle('on', show); bar.setAttribute('aria-hidden', !show); btn.tabIndex = show ? 0 : -1; });
    }

    /* remember it for "recently viewed" on the home page and in the shop */
    if (BYID.has(id)) store.set('tt_seen', [id, ...store.get('tt_seen', []).filter(x => x !== id && BYID.has(x))].slice(0, 12));
}
