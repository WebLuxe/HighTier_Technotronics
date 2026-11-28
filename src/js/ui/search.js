/* Search palette: press "/" (or Ctrl/Cmd K) anywhere. Full screen on phones. */
import { $, $$, on, P, ROOT, count, search, markWords, wa, openState } from '../core.js';
import { esc, rs, icon, plate, imgSrc, purl, DEPT, STOCK } from '../render.js';

let pal, sel = 0, lastFocus;

function build() {
    document.body.insertAdjacentHTML('beforeend', `<div class="pal" id="pal" role="dialog" aria-modal="true" aria-label="Search">
        <div class="pal-b"><label class="pal-i">${icon('search')}<input type="search" placeholder="Laptops, RTX 5060, Ryzen 7, UPS…" autocomplete="off" spellcheck="false" aria-label="Search products" enterkeyhint="search"><kbd>Esc</kbd><button class="ib" type="button" data-pclose aria-label="Close search" style="color:var(--ink-mute)">${icon('x')}</button></label>
        <div class="pal-r" role="listbox"></div>
        <div class="pal-f"><span>↑ ↓ to move</span><span>Enter to open</span><span>${P.length} products</span></div></div></div>`);
    pal = $('#pal');
    const inp = $('input', pal), res = $('.pal-r', pal);
    const quick = () => `<div class="grp">Go to</div>` + [
        ['shop.html?d=laptops', 'Laptops', count('laptops') + ' products', 'grid'], ['shop.html?d=gaming', 'Gaming PCs', count('gaming') + ' products', 'pad'],
        ['shop.html?sort=save', 'Price drops', 'Biggest savings first', 'tag'], ['builder.html', 'Build a PC', 'Pick parts, we check they fit', 'build'],
        ['repairs.html', 'Repairs', 'Open a repair ticket', 'wrench'], ['visit.html', 'Visit the shop', openState().long, 'pin']
    ].map(([h, n, s, i]) => `<a href="${ROOT}${h}" role="option"><span class="ic">${icon(i)}</span><span><b>${n}</b><small>${esc(s)}</small></span><span></span></a>`).join('');
    const paint = () => { const a = $$('a[role=option]', res); a.forEach((x, i) => x.classList.toggle('sel', i === sel)); a[sel]?.scrollIntoView({ block: 'nearest' }); };
    const render = () => {
        const q = inp.value.trim();
        if (!q) { res.innerHTML = quick(); sel = 0; paint(); return; }
        const r = search(q, 30);
        res.innerHTML = r.length
            ? `<div class="grp">${r.length === 30 ? 'Top 30 matches' : r.length + ' match' + (r.length > 1 ? 'es' : '')}</div>` + r.map(p => `<a href="${purl(p)}" role="option">${p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="" loading="lazy">` : `<span class="ic mini-plate">${plate(p)}</span>`}<span><b>${markWords(esc(p.name), q)}</b><small>${esc(DEPT[p.dept]?.n || '')} · ${(STOCK[p.stock] || STOCK.in)[0]}</small></span><span class="pr num">${rs(p.price)}</span></a>`).join('') +
              `<a href="${ROOT}shop.html?q=${encodeURIComponent(q)}" role="option"><span class="ic">${icon('search')}</span><span><b>See all results for “${esc(q)}”</b><small>In the shop, with filters</small></span><span></span></a>`
            : `<div class="none">Nothing matches “${esc(q)}”.<br>Ask us on WhatsApp: we can often order it in.<br><br><a class="btn wa sm" style="display:inline-flex" href="${wa('Hello Technotronics, do you have: ' + q + '?')}" target="_blank" rel="noopener">${icon('wa')} Ask about “${esc(q)}”</a></div>`;
        sel = 0; paint();
    };
    on(inp, 'input', render);
    on(inp, 'keydown', e => {
        const a = $$('a[role=option]', res);
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(a.length - 1, sel + 1); paint(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); paint(); }
        else if (e.key === 'Enter' && a[sel]) { e.preventDefault(); a[sel].click(); }
    });
    on(pal, 'click', e => { if (e.target === pal || e.target.closest('[data-pclose]')) openSearch(false); });
    render();
}

export function openSearch(v, q) {
    if (!pal) build();
    pal.classList.toggle('on', v); document.body.classList.toggle('lock', v);
    const inp = $('input', pal);
    if (v) { lastFocus = document.activeElement; if (q != null) { inp.value = q; inp.dispatchEvent(new Event('input')); } setTimeout(() => inp.focus(), 30); }
    else lastFocus?.focus?.();
}

export function initSearch() {
    on(document, 'click', e => { const s = e.target.closest('[data-search]'); if (s) { e.preventDefault(); openSearch(true, s.dataset.search || null); } });
    on(document, 'keydown', e => {
        const typing = /input|textarea|select/i.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
        if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(true); }
        if (e.key === 'Escape' && pal?.classList.contains('on')) openSearch(false);
    });
}
