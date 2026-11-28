/* Chip: the chip from the Technotronics logo, come to life in the home hero.
   - turns in 3D towards the mouse (its face sits in front of its body, so it has real depth),
     and its eyes follow it; on phones it looks around by itself and follows your taps;
   - blinks, gets excited when the cursor comes close, smiles at products, jumps when something
     goes into the cart (and looks at the cart), falls asleep when left alone, wakes when you move;
   - press it for a tip; its status light is green while the shop is open, amber when closed.
   Runs only while it is on screen. With reduced motion it stays still but still gives tips. */
import { $, on, reduced, finePointer, P, count, openState, TT } from '../core.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MOUTH = {
    smile: 'M108 143 Q120 152 132 143',
    grin: 'M106 140 Q120 158 134 140 Q120 146 106 140',
    o: 'M114 146 a6 6.5 0 1 0 12 0 a6 6.5 0 1 0 -12 0',
    flat: 'M110 146 L130 146'
};

export function initBot() {
    const stage = $('.bot-stage'); if (!stage) return;
    const bot = $('.bot', stage), body = $('.bot-body', stage), look = $('.bot-look', stage), mouth = $('.bot-mouth', stage), say = $('.bot-say', stage);

    // the status light follows the real opening hours
    const led = () => bot.classList.toggle('open', openState().open);
    led(); setInterval(led, 60000);

    // tips, in turn
    const tips = () => {
        const st = openState();
        return [
            finePointer ? "Hi, I'm Chip! I keep an eye on your mouse." : "Hi, I'm Chip! Tap me again for another tip.",
            `Looking for a gaming PC? All ${count('gaming', 'pcs')} are on the Gaming page.`,
            'Pick your own parts in the PC Builder: it checks they fit together.',
            'Laptop playing up? The workshop fixes screens, batteries and slow machines.',
            `${TT.delivery}.`,
            st.open ? `We're open until ${st.close} today. Come and say hi!` : `We're closed right now. ${(st.long.split('· ')[1] || 'See you soon').replace('opens', 'We open')}.`,
            `Press / to search all ${P.length} products.`
        ];
    };
    let tipN = 0, sayT = 0;
    const speak = text => { say.textContent = text; say.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 4200); };

    let mood = '', moodT = 0;
    const setMouth = k => { if (mouth.getAttribute('d') !== MOUTH[k]) mouth.setAttribute('d', MOUTH[k]); };
    const express = () => {
        const near = bot.classList.contains('near');
        bot.classList.toggle('happy', mood === 'happy');
        setMouth(bot.classList.contains('sleep') ? 'flat' : mood === 'happy' ? 'grin' : mood === 'wow' || near ? 'o' : mood === 'pleased' ? 'grin' : 'smile');
    };
    const feel = (m, ms = 1400) => { mood = m; express(); clearTimeout(moodT); moodT = setTimeout(() => { mood = ''; express(); }, ms); };
    const jump = () => { bot.classList.remove('jump'); void bot.offsetWidth; bot.classList.add('jump'); };

    on(bot, 'click', () => { const t = tips(); speak(t[tipN++ % t.length]); feel('happy'); if (!reduced) { jump(); wake(); } });

    if (reduced) { express(); return; }

    // ---------------- looking: aim at a point on the screen, ease towards it
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, visible = false, lastMove = Date.now(), lockT = 0, locked = false, bw = 200;
    // until the mouse moves it looks at the middle of the screen; on phones, down at the headline
    let px = innerWidth * (finePointer ? .5 : .3), py = innerHeight * (finePointer ? .34 : .62);
    const centre = () => { const r = bot.getBoundingClientRect(); bw = r.width; return [r.left + r.width / 2, r.top + r.height * .45]; };
    const frame = () => {
        raf = 0;
        cx += (tx - cx) * .12; cy += (ty - cy) * .12;
        body.style.transform = `rotateX(${clamp(-cy / 14, -22, 22).toFixed(2)}deg) rotateY(${clamp(cx / 12, -28, 28).toFixed(2)}deg)`;
        look.style.transform = `translate(${clamp(cx / 38, -10, 10).toFixed(2)}px, ${clamp(cy / 44, -8, 8).toFixed(2)}px)`;
        const near = finePointer && Math.hypot(tx, ty) < bw * .8;
        if (near !== bot.classList.contains('near')) { bot.classList.toggle('near', near); express(); }
        if (visible && Math.abs(tx - cx) + Math.abs(ty - cy) > .4) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (visible && !raf) raf = requestAnimationFrame(frame); };
    const aim = (x, y) => { const [bx, by] = centre(); tx = x - bx; ty = y - by; kick(); };

    // ---------------- sleep when left alone, wake on any movement
    const wake = () => {
        lastMove = Date.now();
        if (bot.classList.contains('sleep')) { bot.classList.remove('sleep'); bot.classList.add('wake'); setTimeout(() => bot.classList.remove('wake'), 600); express(); }
    };
    setInterval(() => { if (visible && !bot.classList.contains('sleep') && Date.now() - lastMove > 12000) { bot.classList.add('sleep'); tx = 0; ty = 40; kick(); express(); } }, 1000);

    // ---------------- blinking
    const blink = () => {
        if (visible && !bot.classList.contains('sleep')) {
            bot.classList.add('blink'); setTimeout(() => bot.classList.remove('blink'), 130);
            if (Math.random() < .25) setTimeout(() => { bot.classList.add('blink'); setTimeout(() => bot.classList.remove('blink'), 120); }, 260);
        }
        setTimeout(blink, 2200 + Math.random() * 3600);
    };
    setTimeout(blink, 1800);

    // ---------------- what it looks at
    if (finePointer) {
        on(document, 'pointermove', e => {
            if (e.pointerType !== 'mouse') return;
            px = e.clientX; py = e.clientY; wake();
            if (locked) return;
            aim(px, py);
            const t = e.target;
            if (t && t.closest) {
                const m = t.closest('.hb-deal') ? 'wow' : t.closest('.pc, [data-add], .cat-t') ? 'pleased' : '';
                if (mood !== 'happy' && m !== mood) { mood = m; express(); }
            }
        }, { passive: true });
        on(window, 'scroll', () => { if (!locked) aim(px, py); }, { passive: true });
    } else {
        // phones: follow taps, and look around now and then
        on(document, 'pointerdown', e => { if (e.pointerType === 'mouse') return; wake(); aim(e.clientX, e.clientY); }, { passive: true });
        on(window, 'scroll', wake, { passive: true });
        setInterval(() => {
            if (!visible || bot.classList.contains('sleep') || Date.now() - lastMove < 2500) return;
            const [bx, by] = centre(); aim(bx + (Math.random() - .5) * 520, by + (Math.random() - .6) * 360);
        }, 2600);
    }

    // something goes into the cart: a happy jump, then a look at the cart
    on(document, 'click', e => {
        if (!visible || !e.target.closest || !e.target.closest('[data-add]')) return;
        const cart = $('.hd [data-cart]'); feel('happy', 1600); jump();
        if (cart) { const r = cart.getBoundingClientRect(); locked = true; aim(r.left + r.width / 2, r.top + r.height / 2); clearTimeout(lockT); lockT = setTimeout(() => { locked = false; aim(px, py); }, 1300); }
        speak('Nice pick! It is in your cart.');
    }, true);

    // only while on screen
    new IntersectionObserver(es => { visible = es[0].isIntersecting; stage.classList.toggle('off', !visible); if (visible) { lastMove = Date.now(); aim(px, py); } }).observe(stage);
    express();
}
