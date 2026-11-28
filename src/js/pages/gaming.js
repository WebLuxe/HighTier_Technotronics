/* Gaming page: level tabs (all / starter / mid-range / high-end, built on first open, linkable as
   gaming.html#high) and "the bench": a gaming PC assembles part by part as you scroll. */
import { $, $$, on, reduced, BYID } from '../core.js';
import { card } from '../render.js';
import { images, showNow } from '../fx/motion.js';

function tabs() {
    const btns = $$('#tiers [role="tab"]'); if (!btns.length) return;
    const fill = panel => {
        const ids = panel.dataset.ids; if (!ids) return; delete panel.dataset.ids;
        $('.grid', panel).innerHTML = ids.split(',').map(id => BYID.get(id)).filter(Boolean).map((p, i) => card(p, { r: 1, i: i % 4 })).join('');
    };
    const select = (b, focus) => {
        btns.forEach(x => {
            const v = x === b; x.setAttribute('aria-selected', v); x.tabIndex = v ? 0 : -1;
            const panel = $('#' + x.getAttribute('aria-controls'));
            panel.hidden = !v;
            if (v) { fill(panel); showNow(panel); images(panel); }
        });
        if (focus) b.focus();
        history.replaceState(null, '', b.dataset.tier === 'all' ? location.pathname : '#' + b.dataset.tier);
    };
    btns.forEach((b, i) => {
        on(b, 'click', () => select(b));
        on(b, 'keydown', e => {
            const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: btns.length - 1 }[e.key];
            if (k == null) return; e.preventDefault(); select(btns[(k + btns.length) % btns.length], true);
        });
    });
    // open a level from the address: gaming.html#high
    const fromHash = btns.find(b => '#' + b.dataset.tier === location.hash);
    if (fromHash) { select(fromHash); requestAnimationFrame(() => $('#tiers')?.scrollIntoView()); }
}

function bench() {
    const sec = $('#bench'); if (!sec) return;
    const parts = $$('.part, .rgb', sec), steps = $$('#bsteps li', sec), num = $('#bstep'), prog = $('#bprog'), done = $('#bdone');
    const N = steps.length || 9;
    if (reduced) { parts.forEach(p => p.classList.add('on')); steps.forEach(s => s.classList.add('on')); done?.classList.add('on'); if (num) num.textContent = String(N).padStart(2, '0'); prog?.style.setProperty('--p', 1); return; }
    let last = -2, raf = 0, active = false;
    const paint = () => {
        raf = 0;
        const r = sec.getBoundingClientRect(), span = sec.offsetHeight - innerHeight;
        const p = Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
        prog?.style.setProperty('--p', p.toFixed(3));
        const step = p <= .02 ? -1 : Math.min(N - 1, Math.floor(p * N * 1.06)); // the last part lands a little before the end
        if (step === last) return; last = step;
        parts.forEach(el => el.classList.toggle('on', Number(el.dataset.step) <= step));
        steps.forEach((el, i) => { el.classList.toggle('on', i <= step); el.classList.toggle('cur', i === Math.max(0, step)); });
        if (num) num.textContent = String(Math.max(1, step + 1)).padStart(2, '0');
        done?.classList.toggle('on', step >= N - 1);
    };
    const onScroll = () => { if (active && !raf) raf = requestAnimationFrame(paint); };
    on(window, 'scroll', onScroll, { passive: true }); on(window, 'resize', onScroll);
    new IntersectionObserver(es => { active = es[0].isIntersecting; onScroll(); }, { rootMargin: '200px 0px' }).observe(sec);
    paint();
}

export default function gaming() { tabs(); bench(); }
