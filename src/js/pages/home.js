/* Home (landing page): the hero drifts and fades as you scroll away, the sentence about the shop lights up
   word by word, and each chapter card sinks back as the next one slides over it.
   Everything is in the HTML already; this only adds the movement (none of it for reduced motion). */
import { $, $$, on, reduced } from '../core.js';

export default function home() {
    const hero = $('.hx'), media = $('.hx-media img'), heroIn = $('.hx-in');
    const sentence = $('[data-words]');
    const cards = $$('.ch-c');

    // split the sentence into words (kept readable for screen readers as one sentence)
    let words = [];
    if (sentence) {
        const text = sentence.textContent.trim();
        sentence.innerHTML = `<span class="sr">${text}</span>` + text.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
        words = $$('.w', sentence);
    }
    if (reduced) { words.forEach(w => w.classList.add('on')); return; }

    let raf = 0;
    const frame = () => {
        raf = 0;
        const vh = innerHeight;
        // hero: the photo moves slower than the page, the type fades as it leaves
        if (hero) {
            const y = scrollY;
            if (y < vh * 1.2) {
                if (media) media.parentElement.style.transform = `translate3d(0, ${(y * .28).toFixed(1)}px, 0)`;
                if (heroIn) { heroIn.style.transform = `translate3d(0, ${(y * -.08).toFixed(1)}px, 0)`; heroIn.style.opacity = Math.max(0, 1 - y / (vh * .75)).toFixed(3); }
            }
        }
        // sentence: words light up between 85 % and 35 % of the screen height
        if (sentence) {
            const r = sentence.getBoundingClientRect();
            const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5 + r.height * .6)));
            const n = Math.round(p * words.length);
            words.forEach((w, i) => w.classList.toggle('on', i < n));
        }
        // chapters: a card sinks back while the next one covers it; each photo drifts as its card arrives
        cards.forEach((c, i) => {
            const inner = c.firstElementChild;
            const next = cards[i + 1];
            const p = next ? Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh)) : 0;
            inner.style.setProperty('--p', p.toFixed(3));
            const top = c.getBoundingClientRect().top;
            inner.style.setProperty('--y', `${(Math.max(0, Math.min(vh, top)) * -.09).toFixed(1)}px`);
        });
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
    on(window, 'scroll', req, { passive: true });
    on(window, 'resize', req);
    frame();
}
