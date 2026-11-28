/* Repairs: the service cards fill in the ticket; the ticket goes out on WhatsApp or by email. */
import { $, on, TT, wa, reduced } from '../core.js';
import { messageForm, val, radio, phoneOk, reference } from '../ui/forms.js';

export default function repairs() {
    const form = $('#form');
    on($('.svc-grid'), 'click', e => {
        const b = e.target.closest('[data-svc]'); if (!b) return;
        $('#svc-sel').value = b.dataset.svc;
        if (/hydrogel/i.test(b.dataset.svc)) { const r = $('#dev input[value="Phone or tablet"]'); if (r) r.checked = true; }
        $('#ticket').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        setTimeout(() => $('#brand').focus({ preventScroll: true }), reduced ? 0 : 600);
    });
    messageForm({
        form, mailBtn: $('#send-mail'), okBox: $('#ok'), email: TT.email, whatsapp: wa,
        rules: [['issue', f => val(f, 'issue').length < 4], ['name', f => val(f, 'name').length < 2], ['phone', f => !phoneOk(val(f, 'phone'))]],
        ref: () => reference('TT'),
        subject: r => 'Repair ticket ' + r,
        text: r => `Repair ticket ${r}\n\nDevice: ${radio(form, 'dev')}${val(form, 'brand') ? ', ' + val(form, 'brand') : ''}\nService: ${val(form, 'svc')}\nProblem: ${val(form, 'issue')}\n\nName: ${val(form, 'name')}\nPhone: ${val(form, 'phone')}\nBest way to reach me: ${radio(form, 'pref')}`,
        doneText: { title: 'Ticket ready:', keep: 'Keep the reference: the shop uses it when they reply.', again: 'Open another ticket' }
    });
}
