/* Demo mode: WhatsApp, call, email and map buttons show what would happen. Turn off in src/data/config.mjs. */
import { $, on, ss, TT } from '../core.js';
import { esc } from '../render.js';

export let demoOpen = null;

export function initDemo() {
    if (!TT.demo) return;
    const sh = $('#demo'), chip = $('.demo-chip');
    if (!sh) return;
    if (chip && !ss.get('tt_chip')) chip.hidden = false;
    on($('button', chip), 'click', () => { chip.hidden = true; ss.set('tt_chip', '1'); });
    const body = $('.body', sh);
    const close = () => sh.classList.remove('on');
    on(sh, 'click', e => { if (e.target === sh || e.target.closest('.x')) close(); });
    on(document, 'keydown', e => { if (e.key === 'Escape') close(); });
    const show = (t, h) => { body.innerHTML = `<span class="eyebrow">Demo website</span><h3>${t}</h3>${h}<p class="nt">On the live site this opens for real and reaches Technotronics.</p>`; sh.classList.add('on'); setTimeout(() => $('.x', sh).focus(), 50); };
    demoOpen = u => {
        if (/wa\.me/.test(u)) { let text = ''; try { text = new URL(u).searchParams.get('text') || ''; } catch (e) { /* */ } show('This opens WhatsApp', text ? `<p>The message arrives at ${esc(TT.phones[1])}, ready to send:</p><div class="bub">${esc(text)}<small>now ✓✓</small></div>` : `<p>The customer chats with the shop on ${esc(TT.phones[1])} straight away.</p>`); }
        else if (/^tel:/.test(u)) show('This calls the shop', `<p>One tap dials ${esc(u.replace('tel:+230', '').replace(/(\d{4})(\d{4})/, '$1 $2'))} on a phone.</p>`);
        else if (/^mailto:/.test(u)) show('This writes an email', `<p>The customer's email app opens, addressed to ${esc(TT.email)}.</p>`);
        else show('This opens a map', '<p>Google Maps opens with directions to Vacoas Square Mall.</p>');
    };
    const isOut = h => /wa\.me|^tel:|^mailto:|google\.[a-z.]+\/maps\/dir/i.test(h || '');
    on(document, 'click', e => { const a = e.target.closest('a[href]'); if (!a || !isOut(a.getAttribute('href'))) return; e.preventDefault(); e.stopPropagation(); demoOpen(a.getAttribute('href')); }, true);
}

// forms call this instead of window.open, so demo mode can show the message
export const openExternal = url => { if (TT.demo && demoOpen) demoOpen(url); else window.open(url, '_blank', 'noopener'); };
