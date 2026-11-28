/* Gaming landing: decoding headline, level tabs (Starter / Mid-range / High-end),
   and "the bench": a gaming PC assembles part by part as you scroll. */
import { $, $$, on, reduced, ready } from '../core.js';
import { scramble, images } from '../fx/motion.js';

function tabs() {
    const list = $('#tiertabs'); if (!list) return;
    const btns = $$('[role=tab]', list), ind = $('.ind', list);
    const place = (b, instant) => {
        if (!ind || !b) return;
        if (instant) ind.style.transition = 'none';
        ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`;
        if (instant) requestAnimationFrame(() => { ind.style.transition = ''; });
    };
    let busy = false;
    const select = (b, focus) => {
        const curB = btns.find(x => x.getAttribute('aria-selected') === 'true');
        if (b === curB || busy) { if (focus) b.focus(); return; }
        btns.forEach(x => { const v = x === b; x.setAttribute('aria-selected', v); x.tabIndex = v ? 0 : -1; });
        if (focus) b.focus();
        place(b);
        const from = $('#' + curB.getAttribute('aria-controls')), to = $('#' + b.getAttribute('aria-controls'));
        const swap = () => { from.hidden = true; to.hidden = false; to.classList.add('out'); images(to); requestAnimationFrame(() => requestAnimationFrame(() => to.classList.remove('out'))); busy = false; };
        if (reduced) { busy = false; from.hidden = true; to.hidden = false; images(to); return; }
        busy = true; from.classList.add('out'); setTimeout(swap, 220);
        history.replaceState(null, '', '#' + b.dataset.tier);
    };
    btns.forEach(b => on(b, 'click', () => select(b)));
    on(list, 'keydown', e => {
        const i = btns.indexOf(document.activeElement); if (i < 0) return;
        const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: btns.length - 1 }[e.key];
        if (k == null) return; e.preventDefault(); select(btns[(k + btns.length) % btns.length], true);
    });
    // open a level from the address: gaming.html#high
    const fromHash = btns.find(b => '#' + b.dataset.tier === location.hash);
    if (fromHash) { btns.forEach(x => { const v = x === fromHash; x.setAttribute('aria-selected', v); x.tabIndex = v ? 0 : -1; }); btns.forEach(x => { $('#' + x.getAttribute('aria-controls')).hidden = x !== fromHash; }); requestAnimationFrame(() => $('#tiers')?.scrollIntoView()); }
    const sel = () => btns.find(x => x.getAttribute('aria-selected') === 'true');
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => place(sel(), true));
    on(window, 'resize', () => place(sel(), true));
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

export default function gaming() {
    ready.then(() => scramble($('#gx'), 120));
    tabs(); bench();
}
