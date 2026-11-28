/* Sparks: tiny cyan sparks trail the cursor across the dark sections, and burst out where you click.
   One canvas over the page, drawn only while sparks are alive (nothing runs when the mouse is still).
   Desktop with a mouse only; never with reduced motion or on low-power devices. */
import { on, reduced, finePointer, lowPower } from '../core.js';

const DARK = '.dz, .ph, .ft, .gz, .brz, .hb-main, .hb-side, .phx, .spot, .bench, .usp .wrap > div, .tier-head, .ask, .menu';
const TEXT = 'input, textarea, select, [contenteditable="true"]';
const MAX = 150;
const rnd = k => (Math.random() - .5) * 2 * k;

// a soft round glow, drawn once and stamped for every spark
const sprite = stops => {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return c;
};

export function initSparks() {
    if (!finePointer || reduced || lowPower || !window.requestAnimationFrame) return;
    const cv = document.createElement('canvas'); cv.className = 'sparks'; cv.setAttribute('aria-hidden', 'true');
    const cx = cv.getContext('2d'); if (!cx) return;
    document.body.append(cv);
    const glow = sprite([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(170,244,255,.95)'], [.55, 'rgba(23,200,233,.35)'], [1, 'rgba(23,200,233,0)']]);
    const dot = sprite([[0, 'rgba(8,150,180,1)'], [.45, 'rgba(23,200,233,.75)'], [1, 'rgba(23,200,233,0)']]);

    let W = 0, H = 0;
    const size = () => {
        const d = Math.min(1.5, devicePixelRatio || 1);
        W = innerWidth; H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0);
    };
    size(); on(window, 'resize', size, { passive: true });

    const S = [];
    let raf = 0, t0 = 0, lx = -1, ly = -1;
    const add = (x, y, vx, vy, life, r, lit, g) => { if (S.length < MAX) S.push({ x, y, vx, vy, life, max: life, r, lit, g }); };
    const tick = now => {
        const f = t0 ? Math.min(3, (now - t0) / 16.7) : 1; t0 = now;
        cx.clearRect(0, 0, W, H);
        for (let i = S.length - 1; i >= 0; i--) {
            const s = S[i];
            s.life -= f;
            if (s.life <= 0) { S.splice(i, 1); continue; }
            const drag = Math.pow(.93, f);
            s.vx *= drag; s.vy = s.vy * drag + s.g * f; s.x += s.vx * f; s.y += s.vy * f;
            const k = s.life / s.max, z = s.r * (2.2 + 3.2 * k);
            cx.globalCompositeOperation = s.lit ? 'lighter' : 'source-over';
            cx.globalAlpha = Math.min(1, k * 1.4);
            cx.drawImage(s.lit ? glow : dot, s.x - z / 2, s.y - z / 2, z, z);
        }
        cx.globalAlpha = 1;
        if (S.length) raf = requestAnimationFrame(tick); else { raf = 0; t0 = 0; }
    };
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const darkAt = t => t && t.closest && !t.closest(TEXT) && t.closest(DARK);

    // a trail over the dark sections, a few sparks per stretch of movement
    on(document, 'pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const x = e.clientX, y = e.clientY;
        if (lx < 0) { lx = x; ly = y; return; }
        const dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy);
        if (d < 12) return;
        lx = x; ly = y;
        if (!darkAt(e.target)) return;
        const n = Math.min(3, Math.floor(d / 14));
        for (let i = 0; i < n; i++) add(x - dx * i / n + rnd(3), y - dy * i / n + rnd(3), -dx * .025 + rnd(.6), -dy * .025 + rnd(.6) - .15, 20 + Math.random() * 22, 1.6 + Math.random() * 2.2, 1, .02);
        run();
    }, { passive: true });
    on(document, 'pointerleave', () => { lx = -1; });

    // a burst where you click: bright over the dark sections, small and darker over the light ones
    on(document, 'pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target.closest && e.target.closest(TEXT))) return;
        const lit = !!darkAt(e.target), n = lit ? 18 : 10;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + rnd(.3), v = (lit ? 2.6 : 2) + Math.random() * 3;
            add(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 1, 26 + Math.random() * 22, lit ? 2 + Math.random() * 2 : 1.4 + Math.random() * 1.4, lit, .12);
        }
        run();
    }, { passive: true });
}
