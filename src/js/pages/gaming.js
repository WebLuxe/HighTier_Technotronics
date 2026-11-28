/* Gaming page: level tabs (all / starter / mid-range / high-end, built on first open, linkable as
   gaming.html#high) and "the bench": a gaming PC assembles part by part as you scroll. */
import { $, $$, on, reduced, finePointer, BYID } from '../core.js';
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
    const hands = handsOn(sec, steps);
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
        hands.power(step >= N - 1);
    };
    const onScroll = () => { if (active && !raf) raf = requestAnimationFrame(paint); };
    on(window, 'scroll', onScroll, { passive: true }); on(window, 'resize', onScroll);
    new IntersectionObserver(es => { active = es[0].isIntersecting; hands.visible(active); onScroll(); }, { rootMargin: '200px 0px' }).observe(sec);
    paint();
}

/* The bench, hands on:
   - point at a part (or its line in the list) to see what it is; lines for parts not fitted yet show where they go;
   - once it powers on, the fans spin, faster as the mouse comes close; click or tap the PC to rev them;
   - with a mouse, the drawing turns a little towards the cursor. */
function handsOn(sec, steps) {
    const art = $('.art', sec), svg = art && $('svg', art);
    const api = { power() {}, visible() {} };
    if (!svg) return api;
    const parts = $$('.part', svg);

    // ---- what is this part?
    const tip = document.createElement('div'); tip.className = 'btip'; tip.setAttribute('aria-hidden', 'true'); tip.innerHTML = '<b></b><small></small>';
    art.append(tip);
    let hov = -1;
    const mark = n => {
        if (n === hov) return; hov = n;
        parts.forEach(p => p.classList.toggle('hl', Number(p.dataset.step) === n));
        steps.forEach((li, i) => li.classList.toggle('hl', i === n));
    };
    const say = (part, x, y) => {
        const n = Number(part.dataset.step), li = steps[n];
        tip.firstChild.textContent = part.dataset.name || (li ? $('b', li).textContent : '');
        tip.lastChild.textContent = li ? $('small', li).textContent : '';
        const r = art.getBoundingClientRect(), w = tip.offsetWidth;
        const left = x - r.left + 18 + w > r.width ? x - r.left - 18 - w : x - r.left + 18;
        tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(y - r.top + 14)}px)`;
        tip.classList.add('on');
    };
    const unsay = () => { tip.classList.remove('on'); mark(-1); };
    on(svg, 'pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const part = e.target.closest && e.target.closest('.part.on');
        if (!part) return unsay();
        mark(Number(part.dataset.step)); say(part, e.clientX, e.clientY);
    });
    on(svg, 'pointerleave', unsay);
    steps.forEach((li, i) => { on(li, 'pointerenter', e => { if (e.pointerType === 'mouse') mark(i); }); on(li, 'pointerleave', () => mark(-1)); });

    if (reduced) return api;

    // ---- fans: off until it powers on, then spinning; the closer the mouse, the faster; click to rev
    const spins = $$('.fan', svg).filter(f => f.animate).map(f => { const a = f.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1000, iterations: Infinity }); a.pause(); return a; });
    let powered = false, shown = false, near = 0, revving = false, revT = 0, rate = 0, rraf = 0;
    const setRate = r => spins.forEach(a => { if (a.updatePlaybackRate) a.updatePlaybackRate(r); else a.playbackRate = r; });
    const ease = () => {
        rraf = 0;
        const want = powered && shown ? (revving ? 3.4 : .5 + near * 2.1) : 0;
        rate += (want - rate) * .07;
        if (Math.abs(want - rate) < .01) rate = want;
        if (rate < .02 && !want) { spins.forEach(a => a.pause()); rate = 0; return; }
        spins.forEach(a => { if (a.playState !== 'running') a.play(); });
        setRate(rate);
        if (rate !== want) rraf = requestAnimationFrame(ease);
    };
    const kick = () => { if (!rraf) rraf = requestAnimationFrame(ease); };
    api.power = v => { if (v !== powered) { powered = v; sec.classList.toggle('pwr', v); kick(); } };
    api.visible = v => { shown = v; if (!v) { spins.forEach(a => a.pause()); rate = 0; } else kick(); };

    // a hint under the drawing once it powers on (with a mouse; on phones the fans just spin, and a tap revs them)
    if (finePointer && spins.length) { const h = document.createElement('p'); h.className = 'art-hint'; h.setAttribute('aria-hidden', 'true'); h.textContent = 'Click the PC to rev its fans'; art.append(h); }
    on(art, 'click', () => {
        if (!powered) return;
        revving = true; sec.classList.add('rev'); kick();
        clearTimeout(revT); revT = setTimeout(() => { revving = false; sec.classList.remove('rev'); kick(); }, 1500);
    });

    // ---- with a mouse: the fans feel the cursor, the drawing turns towards it
    if (finePointer) {
        const stage = $('.stage', sec);
        let traf = 0, mx = 0, my = 0;
        const turn = () => {
            traf = 0;
            const r = svg.getBoundingClientRect();
            const px = (mx - (r.left + r.width / 2)) / r.width, py = (my - (r.top + r.height / 2)) / r.height;
            svg.style.transform = `perspective(1200px) rotateX(${(Math.max(-.6, Math.min(.6, py)) * -9).toFixed(2)}deg) rotateY(${(Math.max(-.6, Math.min(.6, px)) * 12).toFixed(2)}deg)`;
            near = Math.max(0, Math.min(1, 1 - Math.hypot(px, py) * 1.25));
            kick();
        };
        on(stage, 'pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; if (!traf) traf = requestAnimationFrame(turn); });
        on(stage, 'pointerleave', () => { svg.style.transform = ''; near = 0; kick(); });
    }
    return api;
}

// "Show all": the list just before the button shows the rest of its rows
function showAll() {
    on(document, 'click', e => {
        const b = e.target.closest && e.target.closest('[data-showall]'); if (!b) return;
        const list = b.previousElementSibling; if (!list) return;
        list.classList.remove('clamp'); b.remove();
        images(list); showNow(list);
    });
}

export default function gaming() { tabs(); bench(); showAll(); }
