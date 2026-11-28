/* Shop: departments, filters, search and sort. The state lives in the address bar, so a filtered
   list can be shared or bookmarked. The first 24 products are already in the HTML. */
import { $, $$, on, P, ROOT, store, reduced, count, search, wa } from '../core.js';
import { esc, rs, icon, card, chips, DEPTS, DEPT, STOCK, subOk } from '../render.js';
import { reveal, images, swapGrid } from '../fx/motion.js';

const PAGE = 24;
const rank = { in: 0, low: 1, order: 2 };
const pcFirst = p => (p.dept === 'gaming' && !['towers', 'sets'].includes(p.sub) ? 1 : 0);

export default function shop() {
    const html = document.documentElement;
    const q0 = new URLSearchParams(location.search);
    const S = {
        d: DEPT[q0.get('d')] ? q0.get('d') : '',
        s: q0.get('s') || '',
        q: (q0.get('q') || '').trim(),
        b: (q0.get('b') || '').split(',').filter(Boolean),
        st: (q0.get('st') || '').split(',').filter(x => STOCK[x]),
        min: Number(q0.get('min')) || '',
        max: Number(q0.get('max')) || '',
        sort: ['feat', 'pa', 'pd', 'save', 'az'].includes(q0.get('sort')) ? q0.get('sort') : 'feat',
        view: store.get('tt_view', 'grid') === 'list' ? 'list' : 'grid',
        n: PAGE
    };
    if (S.s && !(DEPT[S.d]?.subs || {})[S.s]) S.s = '';
    const isDefault = () => !S.d && !S.s && !S.q && !S.b.length && !S.st.length && !S.min && !S.max && S.sort === 'feat';

    let qKey = null, qSet = null;
    const textOk = p => { if (!S.q) return true; if (qKey !== S.q) { qKey = S.q; qSet = new Set(search(S.q, 1000).map(x => x.id)); } return qSet.has(p.id); };
    const inDept = p => (!S.d || p.dept === S.d) && subOk(p, S.s);
    const priceOk = p => (!S.min || p.price >= S.min) && (!S.max || p.price <= S.max);
    const stockOk = p => !S.st.length || S.st.includes(p.stock);
    const brandOk = p => !S.b.length || S.b.includes(p.brand);

    function list() {
        const r = P.filter(p => inDept(p) && textOk(p) && priceOk(p) && stockOk(p) && brandOk(p));
        if (S.sort === 'feat' && S.q) { const order = [...qSet]; return r.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); } // search relevance
        const by = {
            feat: (a, b) => pcFirst(a) - pcFirst(b) || rank[a.stock] - rank[b.stock] || (b.photo ? 1 : 0) - (a.photo ? 1 : 0) || b.price - a.price,
            pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price, az: (a, b) => a.name.localeCompare(b.name),
            save: (a, b) => ((b.was || b.price) - b.price) - ((a.was || a.price) - a.price) || a.price - b.price
        }[S.sort];
        r.sort(by);
        // "Everything", featured: take turns between departments so the first screen shows the whole shop
        if (S.sort === 'feat' && !S.d) {
            const lanes = DEPTS.map(d => r.filter(p => p.dept === d.k)); const mixed = [];
            for (let i = 0; mixed.length < r.length; i++) lanes.forEach(l => { if (l[i]) mixed.push(l[i]); });
            return mixed;
        }
        return r;
    }

    function head() {
        const d = DEPT[S.d]; const sub = d && S.s ? d.subs?.[S.s] : '';
        $('#title').textContent = S.q && !d ? `Search: “${S.q}”` : sub || d?.n || 'Shop everything';
        $('#lead').textContent = d ? d.d : S.q ? `Results from the shop's ${P.length} products.` : `${P.length} products from the shop's own stock, with the price you pay at the counter.`;
        $('#crumbs').innerHTML = `<a href="${ROOT}index.html">Home</a><span>${d || S.q ? `<a href="${ROOT}shop.html">Shop</a>` : 'Shop'}</span>${d ? `<span>${sub ? `<a href="${ROOT}shop.html?d=${S.d}">${esc(d.n)}</a>` : esc(d.n)}</span>` : ''}${sub ? `<span>${esc(sub)}</span>` : ''}`;
        document.title = `${sub || d?.n || (S.q ? `Search: ${S.q}` : 'Shop')} · Technotronics`;
        $('#chips').innerHTML = chips(S.d, S.s, count);
        $('#chips .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }

    function filters() {
        $('#f-dept').innerHTML = `<button type="button" data-d="" class="${!S.d ? 'on' : ''}" aria-pressed="${!S.d}">Everything <small>${P.length}</small></button>` + DEPTS.map(d => {
            const subs = d.subs && S.d === d.k ? `<div class="subs">${Object.entries(d.subs).filter(([k]) => count(d.k, k)).map(([k, n]) => `<button type="button" data-d="${d.k}" data-s="${k}" class="${S.s === k ? 'on' : ''}" aria-pressed="${S.s === k}">${n} <small>${count(d.k, k)}</small></button>`).join('')}</div>` : '';
            const curr = S.d === d.k && !S.s;
            return `<button type="button" data-d="${d.k}" class="${curr ? 'on' : ''}" aria-pressed="${curr}">${d.n} <small>${count(d.k)}</small></button>${subs}`;
        }).join('');
        const base = P.filter(p => inDept(p) && textOk(p));
        $('#f-stock').innerHTML = Object.entries(STOCK).map(([k, v]) => `<label class="chk"><input type="checkbox" value="${k}" ${S.st.includes(k) ? 'checked' : ''}> ${v[0]}<small>${base.filter(p => p.stock === k).length}</small></label>`).join('');
        const bc = {}; base.forEach(p => { if (p.brand) bc[p.brand] = (bc[p.brand] || 0) + 1; });
        S.b.forEach(b => { if (!(b in bc)) bc[b] = 0; });
        $('#f-brand').innerHTML = Object.entries(bc).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([b, n]) => `<label class="chk"><input type="checkbox" value="${esc(b)}" ${S.b.includes(b) ? 'checked' : ''}> ${esc(b)}<small>${n}</small></label>`).join('') || '<p style="margin:0;color:var(--mute);font-size:14px">No brands to filter</p>';
        $('#f-min').value = S.min || ''; $('#f-max').value = S.max || '';
        if (document.activeElement !== $('#q')) $('#q').value = S.q;
        $('#sort').value = S.sort;
        $$('[data-view]').forEach(b => { const v = b.dataset.view === S.view; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); });
        const n = S.st.length + S.b.length + (S.min ? 1 : 0) + (S.max ? 1 : 0);
        $('[data-fopen]').innerHTML = `${icon('filter')} Filters${n ? ` <b class="fn">${n}</b>` : ''}`;
    }

    function pills() {
        const out = [];
        if (S.q) out.push(['q', `“${S.q}”`]);
        S.st.forEach(k => out.push(['st:' + k, STOCK[k][0]]));
        S.b.forEach(b => out.push(['b:' + b, b]));
        if (S.min) out.push(['min', `from ${rs(S.min)}`]);
        if (S.max) out.push(['max', `up to ${rs(S.max)}`]);
        $('#pills').innerHTML = out.map(([k, t]) => `<button type="button" data-pill="${esc(k)}" aria-label="Remove filter ${esc(t)}">${esc(t)} ${icon('x')}</button>`).join('') + (out.length > 1 ? '<button type="button" class="clr" data-pill="all">Clear all</button>' : '');
    }

    const grid = $('#grid'), more = $('#loadmore');
    function paintGrid(r, from = 0) {
        const cards = r.slice(from, S.n).map((p, i) => card(p, { r: 1, i: i % 4 })).join('');
        if (from) grid.insertAdjacentHTML('beforeend', cards);
        else grid.innerHTML = r.length ? cards : `<div class="noresult"><b>Nothing matches these filters.</b>Try fewer filters, or ask us: we can often order it in.<br><br><a class="btn wa sm" style="display:inline-flex" href="${wa('Hello Technotronics, I am looking for: ' + (S.q || DEPT[S.d]?.n || ''))}" target="_blank" rel="noopener">${icon('wa')} Ask on WhatsApp</a></div>`;
        grid.classList.toggle('list', S.view === 'list');
        reveal(grid); images(grid);
    }
    function render(o = {}) {
        if (!o.keepN) S.n = PAGE;
        head(); filters(); pills();
        const r = list();
        $('#cnt').innerHTML = `<b>${r.length}</b> ${r.length === 1 ? 'product' : 'products'}${r.length ? ` · ${r.filter(p => p.stock !== 'order').length} on the shelf` : ''}`;
        if (o.grid !== false) { if (o.animate) swapGrid(grid, () => paintGrid(r)); else paintGrid(r); }
        else grid.classList.toggle('list', S.view === 'list');
        more.hidden = r.length <= S.n; more.textContent = `Show more (${r.length - S.n} left)`;
        // the address bar
        const u = new URLSearchParams();
        if (S.d) u.set('d', S.d); if (S.s) u.set('s', S.s); if (S.q) u.set('q', S.q); if (S.b.length) u.set('b', S.b.join(',')); if (S.st.length) u.set('st', S.st.join(','));
        if (S.min) u.set('min', S.min); if (S.max) u.set('max', S.max); if (S.sort !== 'feat') u.set('sort', S.sort);
        const qs = u.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
        return r;
    }
    const update = () => render({ animate: true });
    const toTop = () => { const y = $('.shop').getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' }); };

    /* events */
    const pickDept = e => { const b = e.target.closest('[data-d]'); if (!b) return; S.d = b.dataset.d; S.s = b.dataset.s || ''; S.b = []; update(); toTop(); };
    on($('#f-dept'), 'click', pickDept);
    on($('#chips'), 'click', pickDept);
    on($('#f-stock'), 'change', () => { S.st = $$('#f-stock input:checked').map(i => i.value); update(); });
    on($('#f-brand'), 'change', () => { S.b = $$('#f-brand input:checked').map(i => i.value); update(); });
    let pt; const priceChange = () => { clearTimeout(pt); pt = setTimeout(() => { S.min = Math.max(0, Number($('#f-min').value)) || ''; S.max = Math.max(0, Number($('#f-max').value)) || ''; update(); }, 500); };
    on($('#f-min'), 'input', priceChange); on($('#f-max'), 'input', priceChange);
    let qt; on($('#q'), 'input', e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim(); render(); }, 220); });
    on($('#sort'), 'change', e => { S.sort = e.target.value; update(); });
    $$('[data-view]').forEach(b => on(b, 'click', () => { S.view = b.dataset.view; store.set('tt_view', S.view); swapGrid(grid, () => render({ keepN: true, grid: false })); }));
    on($('#pills'), 'click', e => {
        const b = e.target.closest('[data-pill]'); if (!b) return; const k = b.dataset.pill;
        if (k === 'all') { S.q = ''; S.st = []; S.b = []; S.min = ''; S.max = ''; }
        else if (k === 'q') S.q = ''; else if (k === 'min') S.min = ''; else if (k === 'max') S.max = '';
        else if (k.startsWith('st:')) S.st = S.st.filter(x => x !== k.slice(3)); else if (k.startsWith('b:')) S.b = S.b.filter(x => x !== k.slice(2));
        update();
    });
    on(more, 'click', () => { const from = S.n; S.n += PAGE; const r = render({ keepN: true, grid: false }); paintGrid(r, from); grid.children[from]?.querySelector('a.stretch')?.focus({ preventScroll: true }); });

    // phones: filters slide in from the side
    const flt = $('#flt'), scrim = $('#scrim');
    let lastFocus;
    const phone = matchMedia('(max-width: 980px)');
    const setInert = () => { flt.inert = phone.matches && !flt.classList.contains('on'); };
    on(phone, 'change', setInert); setInert();
    const fOpen = v => {
        flt.classList.toggle('on', v); setInert(); scrim?.classList.toggle('on', v); document.body.classList.toggle('lock', v);
        if (v) { lastFocus = document.activeElement; setTimeout(() => $('[data-fclose]', flt)?.focus(), 60); } else lastFocus?.focus?.();
    };
    on($('[data-fopen]'), 'click', () => fOpen(true));
    $$('[data-fclose]').forEach(b => on(b, 'click', () => fOpen(false)));
    on(scrim, 'click', () => { if (flt.classList.contains('on')) fOpen(false); });
    on(document, 'keydown', e => { if (e.key === 'Escape' && flt.classList.contains('on')) fOpen(false); });

    // first paint: the HTML already shows the default list
    render({ grid: !isDefault() || S.view === 'list' ? true : false });
    html.classList.remove('tt-q');
}
