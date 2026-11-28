/* Home: the gaming PC tabs (all / starter / mid-range / high-end). Arrow keys, Home and End move
   between tabs, as screen reader users expect. Everything else on the page is plain HTML. */
import { $, $$, on, BYID } from '../core.js';
import { card, icon } from '../render.js';
import { rail, images, showNow } from '../fx/motion.js';

const fill = panel => {
    const ids = panel.dataset.ids; if (!ids) return; delete panel.dataset.ids;
    const cards = ids.split(',').map(id => BYID.get(id)).filter(Boolean).map((p, i) => card(p, { r: 1, i: i % 5, dark: 1 })).join('');
    panel.innerHTML = `<div class="rail-w sides"><div class="rail">${cards}</div><div class="rail-ctl"><button type="button" data-dir="-1" aria-label="Scroll back">${icon('back')}</button><button type="button" data-dir="1" aria-label="Scroll forward">${icon('arrow')}</button></div><div class="rail-prog"><i></i></div></div>`;
};

export default function home() {
    const tabs = $$('#gaming [role="tab"]');
    if (!tabs.length) return;
    const select = (t, focus) => {
        tabs.forEach(x => {
            const on_ = x === t; x.setAttribute('aria-selected', on_); x.tabIndex = on_ ? 0 : -1;
            const panel = document.getElementById(x.getAttribute('aria-controls'));
            panel.hidden = !on_;
            if (on_) { fill(panel); showNow(panel); images(panel); $$('.rail-w', panel).forEach(rail); const r = $('.rail', panel); if (r) r.scrollLeft = 0; dispatchEvent(new Event('resize')); }
        });
        if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
        on(t, 'click', () => select(t));
        on(t, 'keydown', e => {
            const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
            if (k == null) return; e.preventDefault(); select(tabs[(k + tabs.length) % tabs.length], true);
        });
    });
}
