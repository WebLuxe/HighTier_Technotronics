/* Business page: the quote form (sent on WhatsApp or by email, nothing stored on the site). */
import { $, TT, wa } from '../core.js';
import { messageForm, val, checked, phoneOk, reference } from '../ui/forms.js';

export default function business() {
    const form = $('#qform');
    messageForm({
        form, mailBtn: $('#qmail'), okBox: $('#qok'), email: TT.email, whatsapp: wa,
        rules: [['qn2', f => val(f, 'name').length < 2], ['qp', f => !phoneOk(val(f, 'phone'))], ['qd', f => val(f, 'details').length < 4]],
        ref: () => reference('TQ'),
        subject: r => 'Quote request ' + r,
        text: r => {
            const needs = checked(form, 'need');
            return `Quote request ${r}\n\n${needs.length ? 'Needs: ' + needs.join(', ') + '\n' : ''}${val(form, 'co') ? 'Company: ' + val(form, 'co') + '\n' : ''}Details: ${val(form, 'details')}\n\nName: ${val(form, 'name')}\nPhone: ${val(form, 'phone')}${val(form, 'email') ? '\nEmail: ' + val(form, 'email') : ''}`;
        },
        doneText: { title: 'Request ready:', keep: 'Keep the reference: the shop uses it when they reply with the quote.', again: 'Send another request' }
    });
}
