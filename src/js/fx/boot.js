/* Boot screen: the first page of a visit powers on like a PC (real numbers from the catalogue). */
import { $, ss, reduced, P, TT, openState } from '../core.js';

export function boot(done) {
    const html = document.documentElement;
    let el = $('#boot');
    if (!html.classList.contains('tt-boot')) { el?.remove(); return done(false); }
    if (reduced) { html.classList.remove('tt-boot'); el?.remove(); ss.set('tt_boot', '1'); return done(false); }
    ss.set('tt_boot', '1');
    const inStock = P.filter(p => p.stock !== 'order').length;
    const st = openState();
    if (!el) {
        el = document.createElement('div'); el.id = 'boot';
        el.innerHTML = `<div class="half t"></div><div class="half b"></div><div class="bt-in" aria-hidden="true"><pre class="bt-log"></pre>
            <div class="bt-logo">TECHNOTRONICS<span class="fill">TECHNO<span>TRONICS</span></span></div>
            <div class="bt-bar"><i></i></div><div class="bt-meta"><span data-pct>000%</span><span>Vacoas · Mauritius · since ${TT.since}</span></div></div>
            <button class="bt-skip" type="button">Skip intro</button>`;
        document.body.prepend(el);
    }
    el.classList.add('on');
    // the page entrances wait (paused) until the boot screen opens
    const open = shown => { html.classList.remove('tt-boot'); done(shown); };
    const log = $('.bt-log', el), bar = $('.bt-bar i', el), pct = $('[data-pct]', el);
    const dots = (k, v, n = 30) => `<b>${k}</b> ${'.'.repeat(Math.max(2, n - k.length))} ${v}`;
    const lines = [
        `<i>TECHNOTRONICS</i> BIOS v26.11 · Vacoas Square Mall`,
        dots('CPU', '<i>OK</i>'),
        dots('Memory test', '<span data-mem>0</span> MB <i>OK</i>'),
        dots('Storage', 'NVMe <i>ready</i>'),
        dots('Catalogue', `${P.length} products`),
        dots('On the shelf today', `${inStock} items`),
        dots('Workshop', st.open ? `<i>open</i> until ${st.close}` : st.short.toLowerCase()),
        `Booting technotronics.mu <span class="cur"></span>`
    ];
    let finished = false, p = 0, target = 0, i = log.textContent.trim() ? 1 : 0;
    const setP = v => { p = v; bar.style.setProperty('--p', v); pct.textContent = String(Math.round(v * 100)).padStart(3, '0') + '%'; };
    const addLine = () => {
        if (finished || i >= lines.length) return;
        $('.cur', log)?.remove();
        log.insertAdjacentHTML('beforeend', (i ? '\n' : '') + lines[i]);
        if (i === 2) { const mem = $('[data-mem]', log), t0 = performance.now(); const tick = t => { const k = Math.min(1, (t - t0) / 380); mem.textContent = Math.round(65536 * k); if (k < 1 && !finished) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
        i++; target = Math.min(.82, i / lines.length * .82);
        setTimeout(addLine, i === 3 ? 280 : 105);
    };
    const t0 = performance.now();
    const loop = t => {
        if (finished) return;
        if ((document.readyState === 'complete' || t - t0 > 2600) && i >= lines.length && t - t0 > 1000) target = 1;
        setP(p + (target - p) * .14 + (target === 1 ? .015 : 0));
        if (p >= .995 || t - t0 > 4000) return finish();
        requestAnimationFrame(loop);
    };
    const finish = () => {
        if (finished) return; finished = true; setP(1);
        el.classList.add('lit');
        setTimeout(() => { el.classList.add('out'); open(true); }, 480);
        setTimeout(() => el.remove(), 1700);
    };
    const skip = () => { if (finished) return; finished = true; el.classList.add('lit', 'out'); open(true); setTimeout(() => el.remove(), 1000); };
    $('.bt-skip', el).addEventListener('click', skip);
    addEventListener('keydown', function k(e) { if (['Escape', 'Enter', ' '].includes(e.key)) { skip(); removeEventListener('keydown', k); } });
    addLine(); requestAnimationFrame(loop);
}
