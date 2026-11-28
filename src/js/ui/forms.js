/* Forms that become a WhatsApp message or an email. Nothing is stored on the website. */
import { $, $$, on } from '../core.js';
import { icon } from '../render.js';
import { openExternal } from './demo.js';

export const val = (form, n) => (form.elements[n]?.value || '').trim();
export const radio = (form, n) => form.querySelector(`input[name="${n}"]:checked`)?.value || '';
export const checked = (form, n) => $$(`input[name="${n}"]:checked`, form).map(i => i.value);
export const phoneOk = v => /^\d{7,8}$/.test(String(v).replace(/\D/g, '').replace(/^230/, ''));
export const reference = pre => { const d = new Date(); return `${pre}-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; };

/* rules: [[inputId, isBad(form) → bool], …]. Marks the fields, focuses the first problem. */
export function check(form, rules) {
    let ok = true;
    rules.forEach(([id, bad]) => {
        const el = $('#' + id), f = el?.closest('.fld'); if (!f) return;
        const b = bad(form); f.classList.toggle('bad', b); el.setAttribute('aria-invalid', b);
        const err = $('.err', f); if (err) { err.id = err.id || id + '-err'; el.setAttribute('aria-describedby', err.id); }
        if (b && ok) { el.focus(); ok = false; }
    });
    return ok;
}

/* wire a form: submit → WhatsApp, the second button → email */
export function messageForm({ form, mailBtn, okBox, rules, ref, text, subject, email, whatsapp, doneText }) {
    if (!form) return;
    const done = (r, how) => {
        form.hidden = true; okBox.classList.add('on');
        okBox.innerHTML = `<div class="tick">${icon('check')}</div><h3 class="h3">${doneText.title} <code>${r}</code></h3>
            <p style="color:var(--mute);max-width:44ch;margin:10px auto 18px">${how === 'mail' ? 'Your email app opened with the message. Press send there.' : 'WhatsApp opened with the message. Press send there.'} ${doneText.keep}</p>
            <button class="btn line sm" type="button" data-again>${doneText.again}</button>`;
        okBox.focus();
        on($('[data-again]', okBox), 'click', () => { form.reset(); form.hidden = false; okBox.classList.remove('on'); okBox.innerHTML = ''; $$('.fld.bad', form).forEach(f => f.classList.remove('bad')); form.querySelector('input:not([type=radio]):not([type=checkbox]), textarea')?.focus(); });
    };
    on(form, 'submit', e => { e.preventDefault(); if (!check(form, rules)) return; const r = ref(); openExternal(whatsapp(text(r))); done(r, 'wa'); });
    on(mailBtn, 'click', () => { if (!check(form, rules)) return; const r = ref(); openExternal(`mailto:${email}?subject=${encodeURIComponent(subject(r))}&body=${encodeURIComponent(text(r))}`); done(r, 'mail'); });
    on(form, 'input', e => { const f = e.target.closest('.fld'); if (f?.classList.contains('bad')) { f.classList.remove('bad'); e.target.setAttribute('aria-invalid', false); } });
}
