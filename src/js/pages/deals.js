/* Price drops: filter by department, sort by % or rupees saved. Cards glide to their new places. */
import { $, $$, on, P } from '../core.js';
import { card, off } from '../render.js';
import { reveal, images, swapGrid } from '../fx/motion.js';

export default function deals() {
    const grid = $('#dgrid'), chips = $('#dchips'), sort = $('#dsort'); if (!grid) return;
    const all = P.filter(p => p.was && off(p) >= 2);
    const S = { d: '', sort: 'pct' };
    const by = {
        pct: (a, b) => off(b) - off(a) || (b.was - b.price) - (a.was - a.price),
        rs: (a, b) => (b.was - b.price) - (a.was - a.price),
        pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price
    };
    const render = () => swapGrid(grid, () => {
        const r = all.filter(p => !S.d || p.dept === S.d).sort(by[S.sort]);
        grid.innerHTML = r.map((p, i) => card(p, { r: 1, i: i % 4, showSave: 1, bigSave: 1 })).join('');
        reveal(grid); images(grid);
    });
    on(chips, 'click', e => {
        const b = e.target.closest('[data-dd]'); if (!b || b.classList.contains('on')) return;
        $$('[data-dd]', chips).forEach(x => { const v = x === b; x.classList.toggle('on', v); x.setAttribute('aria-pressed', v); });
        S.d = b.dataset.dd; render();
    });
    $$('[data-dd]', chips).forEach(x => x.setAttribute('aria-pressed', x.classList.contains('on')));
    on(sort, 'change', () => { S.sort = sort.value; render(); });
}
