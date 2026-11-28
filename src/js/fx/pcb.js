/* Circuit board: traces with signal pulses behind the hero and page headers.
   The board lights up around the mouse. Pauses off screen; static for reduced motion. */
import { reduced, lowPower } from '../core.js';

export function pcb(canvas, o = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const dpr = lowPower ? 1 : Math.min(2, devicePixelRatio || 1);
    let W, H, traces = [], dim, bright, pulses = [], mouse = { x: -999, y: -999, on: false }, raf, onScreen = true, docShown = !document.hidden, last = 0, spawnT = 0, lastW = 0, lastH = 0;
    const G = (o.grid || 26) * dpr;
    function build() {
        const r = canvas.getBoundingClientRect(); lastW = r.width; lastH = r.height; W = canvas.width = Math.max(1, r.width * dpr); H = canvas.height = Math.max(1, r.height * dpr);
        const cols = Math.ceil(W / G) + 1, rows = Math.ceil(H / G) + 1, used = new Set();
        const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
        traces = [];
        const n = Math.round(cols * rows / (o.density || 7));
        let seed = o.seed || 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let t = 0; t < n; t++) {
            let x = Math.floor(rnd() * cols), y = Math.floor(rnd() * rows);
            if (used.has(x + ',' + y)) continue;
            let d = rnd() < .7 ? (rnd() < .5 ? 0 : 4) : (rnd() < .5 ? 2 : 6);
            const pts = [[x, y]]; used.add(x + ',' + y);
            const len = 3 + Math.floor(rnd() * 14);
            for (let s = 0; s < len; s++) {
                if (rnd() < .28) d = (d + (rnd() < .5 ? 1 : 7)) % 8;
                const nx = x + dirs[d][0], ny = y + dirs[d][1];
                if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || used.has(nx + ',' + ny)) break;
                x = nx; y = ny; used.add(x + ',' + y); pts.push([x, y]);
            }
            if (pts.length < 3) continue;
            const simp = [pts[0]];
            for (let k = 1; k < pts.length - 1; k++) { const a = pts[k - 1], b = pts[k], c = pts[k + 1]; if ((b[0] - a[0]) !== (c[0] - b[0]) || (b[1] - a[1]) !== (c[1] - b[1])) simp.push(b); }
            simp.push(pts[pts.length - 1]);
            const px = simp.map(([a, b]) => [a * G, b * G]); let L = 0; const seg = [];
            for (let k = 1; k < px.length; k++) { const l = Math.hypot(px[k][0] - px[k - 1][0], px[k][1] - px[k - 1][1]); seg.push(l); L += l; }
            traces.push({ px, seg, L });
        }
        const draw = (alpha, glow) => {
            const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
            g.lineCap = 'round'; g.lineJoin = 'round';
            g.strokeStyle = glow ? `rgba(111,227,247,${alpha})` : `rgba(255,255,255,${alpha})`; g.lineWidth = 1.2 * dpr;
            for (const t of traces) { g.beginPath(); t.px.forEach(([a, b], k) => k ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }
            g.fillStyle = o.bg || '#0c0d0f';
            for (const t of traces) for (const e of [t.px[0], t.px[t.px.length - 1]]) { g.beginPath(); g.arc(e[0], e[1], 2.6 * dpr, 0, 7); g.fill(); g.stroke(); }
            // a few chips
            let s2 = 99; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
            for (let k = 0; k < (o.chips ?? 5); k++) {
                const w = (2 + Math.floor(r2() * 3)) * G, h = (2 + Math.floor(r2() * 2)) * G, x0 = Math.floor(r2() * (W / G - 4)) * G, y0 = Math.floor(r2() * (H / G - 3)) * G;
                g.fillRect(x0, y0, w, h); g.strokeRect(x0, y0, w, h);
                for (let px = x0 + G / 2; px < x0 + w; px += G / 2) { g.beginPath(); g.moveTo(px, y0); g.lineTo(px, y0 - 5 * dpr); g.moveTo(px, y0 + h); g.lineTo(px, y0 + h + 5 * dpr); g.stroke(); }
            }
            return c;
        };
        dim = draw(o.alpha || .075); bright = draw(.55, true);
        pulses = []; for (let k = 0; k < (lowPower ? Math.ceil((o.pulses || 12) / 2) : (o.pulses || 12)); k++) spawn(true);
        if (reduced) { ctx.clearRect(0, 0, W, H); ctx.drawImage(dim, 0, 0); }
    }
    function spawn(rand, near) {
        if (!traces.length) return;
        let t;
        if (near) { let best = 1e9; for (const tr of traces) { const e = tr.px[0], d = Math.hypot(e[0] - near.x, e[1] - near.y); if (d < best) { best = d; t = tr; } } if (best > 180 * dpr) return; }
        else t = traces[Math.floor(Math.random() * traces.length)];
        pulses.push({ t, d: rand ? Math.random() * t.L : 0, v: (70 + Math.random() * 110) * dpr, tail: (50 + Math.random() * 60) * dpr });
        if (pulses.length > 40) pulses.shift();
    }
    const at = (t, d) => { d = Math.max(0, Math.min(t.L, d)); for (let k = 0; k < t.seg.length; k++) { if (d <= t.seg[k]) { const a = t.px[k], b = t.px[k + 1], f = d / t.seg[k]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d -= t.seg[k]; } return t.px[t.px.length - 1]; };
    const tmp = document.createElement('canvas'), tg = tmp.getContext('2d');
    function frame(ts) {
        if (!onScreen || !docShown) { raf = 0; last = 0; return; }
        raf = requestAnimationFrame(frame);
        const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
        ctx.clearRect(0, 0, W, H); ctx.drawImage(dim, 0, 0);
        if (mouse.on) {
            const R = 170 * dpr, S = R * 2; tmp.width = S; tmp.height = S;
            tg.clearRect(0, 0, S, S); tg.globalCompositeOperation = 'source-over';
            tg.drawImage(bright, mouse.x - R, mouse.y - R, S, S, 0, 0, S, S);
            tg.globalCompositeOperation = 'destination-in';
            const gr = tg.createRadialGradient(R, R, 0, R, R, R); gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
            tg.fillStyle = gr; tg.fillRect(0, 0, S, S);
            ctx.drawImage(tmp, mouse.x - R, mouse.y - R);
            spawnT -= dt; if (spawnT < 0) { spawn(false, mouse); spawnT = .25; }
        }
        ctx.lineCap = 'round';
        for (let k = pulses.length - 1; k >= 0; k--) {
            const pu = pulses[k]; pu.d += pu.v * dt;
            if (pu.d - pu.tail > pu.t.L) { pulses.splice(k, 1); spawn(false); continue; }
            const head = at(pu.t, pu.d), tail = at(pu.t, pu.d - pu.tail);
            const g = ctx.createLinearGradient(tail[0], tail[1], head[0], head[1]);
            g.addColorStop(0, 'rgba(23,200,233,0)'); g.addColorStop(1, 'rgba(111,227,247,.95)');
            ctx.strokeStyle = g; ctx.lineWidth = 1.8 * dpr; ctx.beginPath();
            const steps = 10; for (let s = 0; s <= steps; s++) { const q = at(pu.t, pu.d - pu.tail + pu.tail * s / steps); s ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
            ctx.stroke();
            if (pu.d <= pu.t.L) { ctx.fillStyle = 'rgba(160,240,255,.9)'; ctx.beginPath(); ctx.arc(head[0], head[1], 1.8 * dpr, 0, 7); ctx.fill(); }
        }
    }
    build();
    const run = () => { if (!reduced && !raf && onScreen && docShown) raf = requestAnimationFrame(frame); };
    run();
    const host = o.host || canvas.parentElement;
    host.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * dpr; mouse.y = (e.clientY - r.top) * dpr; mouse.on = e.pointerType === 'mouse'; });
    host.addEventListener('pointerleave', () => { mouse.on = false; });
    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; run(); }).observe(canvas);
    // phones resize the viewport when the address bar slides: only rebuild when the size really changes
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const r = canvas.getBoundingClientRect(); if (Math.abs(r.width - lastW) > 2 || Math.abs(r.height - lastH) > 120) build(); }, 200); });
    document.addEventListener('visibilitychange', () => { docShown = !document.hidden; last = 0; run(); });
}
