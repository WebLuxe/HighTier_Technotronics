/* Mouse effects (desktop with a mouse only, never with reduced motion):
   - the cursor: a cyan dot and a ring that trails it, grows over links, says "View" on products
     and "Zoom" on product photos, and bursts on click;
   - the dark sections: the circuit board lights up around the cursor;
   - cards and tiles: tilt in 3D towards the cursor, with a glow that follows it;
   - the flagship and the hero: parallax depth; the main buttons: magnetic.
   One pointer listener, one animation frame at a time. Inputs keep the normal text cursor. */
import { on, reduced, finePointer } from '../core.js';

const TILT = '.pc, .cat-t, .sv, .brands a, .hb-side';
const GLOW = '.pc, .cat-t, .brands a, .usp .wrap > div, .hb-side, .sv, .tier-head, .gpus .row, .help-ask';
const ZONE = '.ph, .ft, .gz, .brz';
const MAG = '.hb-cta .btn, .phx .ctas .btn, .spot-cta .btn, .ask .btn, .cartb, .blk-h .more, .hd-svc a';
const TEXT = 'input, textarea, select, [contenteditable="true"]';

export function initMouse() {
    if (!finePointer || reduced || !window.requestAnimationFrame) return;
    const html = document.documentElement;
    const dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cur-dot'; ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
    dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
    document.body.append(dot, ring);
    html.classList.add('mfx');
    const label = ring.firstChild;

    let x = -200, y = -200, rx = x, ry = y, target = null, raf = 0, seen = false;
    let tiltEl = null, glowEl = null, zoneEl = null, magEl = null, heroEl = null, spotEl = null;
    const clear = (el, props) => { if (el) props.forEach(p => (p.startsWith('--') ? el.style.removeProperty(p) : (el.style[p] = ''))); };

    const frame = () => {
        raf = 0;
        // the ring trails the dot; keep animating until it has caught up
        rx += (x - rx) * .2; ry += (y - ry) * .2;
        dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        if (Math.abs(x - rx) + Math.abs(y - ry) > .3) raf = requestAnimationFrame(frame);
        const t = target; if (!t || !t.closest) return;

        // cursor state
        const text = t.closest(TEXT);
        html.classList.toggle('mfx-text', !!text);
        let k = '', word = '';
        if (!text) {
            if (t.closest('#mn') && !t.closest('.plate-mn')) { k = 'big'; word = 'Zoom'; }
            else if (t.closest('.pc') && !t.closest('button')) { k = 'big'; word = 'View'; }
            else if (t.closest('a, button, summary, label, [role="tab"], [data-add]')) k = 'link';
        }
        if (ring.dataset.k !== k) ring.dataset.k = k;
        if (label.textContent !== word) label.textContent = word;

        // glow that follows the cursor inside cards
        const g = t.closest(GLOW);
        if (g !== glowEl) { clear(glowEl, ['--gx', '--gy']); glowEl = g; }
        if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--gx', `${x - r.left}px`); g.style.setProperty('--gy', `${y - r.top}px`); }

        // the circuit board lights up around the cursor
        const z = t.closest(ZONE);
        if (z !== zoneEl) { if (zoneEl) zoneEl.classList.remove('zon'); zoneEl = z; if (z) z.classList.add('zon'); }
        if (z) { const r = z.getBoundingClientRect(); z.style.setProperty('--zx', `${x - r.left}px`); z.style.setProperty('--zy', `${y - r.top}px`); }

        // 3D tilt towards the cursor
        const tl = t.closest(TILT);
        if (tl !== tiltEl) { clear(tiltEl, ['transform', '--px', '--py']); tiltEl = tl; }
        if (tl) {
            const r = tl.getBoundingClientRect(), px = (x - r.left) / r.width - .5, py = (y - r.top) / r.height - .5;
            const big = r.width > 420, deg = big ? 3 : 7;
            tl.style.transform = `perspective(900px) rotateX(${(-py * deg).toFixed(2)}deg) rotateY(${(px * deg).toFixed(2)}deg) translateY(-4px)`;
            tl.style.setProperty('--px', px.toFixed(3)); tl.style.setProperty('--py', py.toFixed(3));
        }

        // the flagship: the case tilts, the part callouts drift in depth
        const s = t.closest('.spot-art');
        if (s !== spotEl) { clear(spotEl, ['transform', '--px', '--py']); spotEl = s; }
        if (s) {
            const r = s.getBoundingClientRect(), px = (x - r.left) / r.width - .5, py = (y - r.top) / r.height - .5;
            s.style.transform = `perspective(1100px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`;
            s.style.setProperty('--px', px.toFixed(3)); s.style.setProperty('--py', py.toFixed(3));
        }

        // hero: the photo moves against the cursor while a light follows it
        const h = t.closest('.hb-main');
        if (h !== heroEl) { clear(heroEl, ['--hx', '--hy', '--hpx', '--hpy']); if (heroEl) heroEl.classList.remove('lit'); heroEl = h; if (h) h.classList.add('lit'); }
        if (h) {
            const r = h.getBoundingClientRect();
            h.style.setProperty('--hx', `${x - r.left}px`); h.style.setProperty('--hy', `${y - r.top}px`);
            h.style.setProperty('--hpx', ((x - r.left) / r.width - .5).toFixed(3)); h.style.setProperty('--hpy', ((y - r.top) / r.height - .5).toFixed(3));
        }

        // magnetic buttons
        const m = t.closest(MAG);
        if (m !== magEl) { clear(magEl, ['transform']); magEl = m; }
        if (m) { const r = m.getBoundingClientRect(); m.style.transform = `translate(${((x - r.left - r.width / 2) * .22).toFixed(1)}px, ${((y - r.top - r.height / 2) * .3).toFixed(1)}px)`; }
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(frame); };

    on(document, 'pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        x = e.clientX; y = e.clientY; target = e.target;
        if (!seen) { seen = true; rx = x; ry = y; html.classList.add('mfx-in'); }
        req();
    }, { passive: true });
    // the page scrolls under a still mouse: re-read what is under it
    on(window, 'scroll', () => { if (!seen) return; target = document.elementFromPoint(x, y); req(); }, { passive: true });
    on(document, 'mouseleave', () => { html.classList.remove('mfx-in'); seen = false; });
    on(document, 'mouseenter', () => html.classList.add('mfx-in'));
    // a small burst where you click
    on(document, 'pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target.closest && e.target.closest(TEXT))) return;
        const b = document.createElement('span'); b.className = 'cur-burst'; b.setAttribute('aria-hidden', 'true');
        b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
        document.body.append(b); setTimeout(() => b.remove(), 650);
        ring.classList.add('press');
    });
    on(document, 'pointerup', () => ring.classList.remove('press'));
}
