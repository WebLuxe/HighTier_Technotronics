/* Opening screen (home page, first visit only): the wordmark fills with light while the page loads,
   then the screen lifts away and the hero comes up underneath. About a second; tap or any key skips it. */
import { $, on, ss, reduced } from '../core.js';

export function boot(done) {
    const html = document.documentElement;
    const el = $('#boot');
    if (!html.classList.contains('tt-boot') || !el) { el?.remove(); html.classList.remove('tt-boot'); return done(false); }
    ss.set('tt_boot', '1');
    if (reduced) { html.classList.remove('tt-boot'); el.remove(); return done(false); }

    const pct = $('[data-pct]', el);
    let p = 0, finished = false;
    const t0 = performance.now();
    const set = v => { p = v; el.style.setProperty('--p', v.toFixed(4)); pct.textContent = String(Math.round(v * 100)).padStart(3, '0'); };
    const loop = t => {
        if (finished) return;
        const loaded = document.readyState === 'complete';
        // eases towards 90 % on its own, and to 100 % once the page has loaded (never shorter than 0.9 s, never longer than 2.6 s)
        const goal = loaded && t - t0 > 900 ? 1 : Math.min(.9, (t - t0) / 1100);
        set(p + (goal - p) * .12 + (goal === 1 ? .01 : 0));
        if (p >= .998 || t - t0 > 2600) return finish();
        requestAnimationFrame(loop);
    };
    const finish = () => {
        if (finished) return; finished = true; set(1);
        setTimeout(() => {
            el.classList.add('out');
            html.classList.remove('tt-boot'); // the hero entrance starts as the screen lifts
            done(true);
            setTimeout(() => el.remove(), 1200);
        }, 160);
    };
    on(el, 'click', finish);
    on(window, 'keydown', finish, { once: true });
    requestAnimationFrame(loop);
}
