/* Cart: saved on this device, sent to the shop as one WhatsApp message. */
import { $, $$, on, store, reduced, BYID, TT, wa, orderText } from '../core.js';
import { esc, rs, icon, plate, imgSrc, STOCK } from '../render.js';

export const cart = {
    items: store.get('tt_cart', []).filter(i => BYID.has(i.id)),
    save() { store.set('tt_cart', this.items); paintCount(); renderDrawer(); },
    add(id, q = 1) { const it = this.items.find(i => i.id === id); if (it) it.q = Math.min(20, it.q + q); else this.items.push({ id, q }); this.save(); },
    set(id, q) { const it = this.items.find(i => i.id === id); if (!it) return; if (q <= 0) this.items = this.items.filter(i => i.id !== id); else it.q = Math.min(20, q); this.save(); },
    count() { return this.items.reduce((a, i) => a + i.q, 0); },
    total() { return this.items.reduce((a, i) => a + (BYID.get(i.id)?.price || 0) * i.q, 0); }
};

export function paintCount(bump) {
    const n = cart.count();
    $$('[data-count]').forEach(el => {
        el.dataset.n = n; el.classList.toggle('on', n > 0);
        el.closest('button')?.setAttribute('aria-label', n ? `Open cart, ${n} item${n > 1 ? 's' : ''}` : 'Open cart');
        if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
}

const thumb = p => p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="">` : `<span class="mini-plate">${plate(p)}</span>`;
function renderDrawer() {
    const drawer = $('#drawer'); if (!drawer) return;
    const list = $('.dl', drawer), foot = $('.df', drawer);
    if (!cart.items.length) {
        list.innerHTML = `<div class="empty">${icon('bag')}<b>Your cart is empty</b>Add something from the shop, or send us a list on WhatsApp.</div>`;
        foot.hidden = true; return;
    }
    foot.hidden = false;
    list.innerHTML = cart.items.map(i => {
        const p = BYID.get(i.id);
        return `<div class="ci">${thumb(p)}<div><div class="n">${esc(p.name)}</div><div class="p">${rs(p.price)} · ${(STOCK[p.stock] || STOCK.in)[0]}</div>
            <div class="qty"><button type="button" data-q="${esc(p.id)}" data-d="-1" aria-label="One less">${icon('minus')}</button><span>${i.q}</span><button type="button" data-q="${esc(p.id)}" data-d="1" aria-label="One more">${icon('plus')}</button></div></div>
            <button class="rm" type="button" data-rm="${esc(p.id)}">Remove</button></div>`;
    }).join('');
    const tot = cart.total(), free = TT.freeDelivery;
    $('[data-total]', drawer).textContent = rs(tot);
    $('.freebar i', drawer).style.width = Math.min(100, tot / free * 100) + '%';
    $('[data-free]', drawer).textContent = tot >= free ? 'Free island-wide delivery on this order.' : `${rs(free - tot)} more for free island-wide delivery.`;
    $('[data-wa-order]', drawer).href = wa(orderText(cart.items));
}

let lastFocus;
export function openDrawer(v) {
    const drawer = $('#drawer'), scrim = $('#scrim'); if (!drawer) return;
    drawer.classList.toggle('on', v); drawer.inert = !v;
    scrim.classList.toggle('on', v); document.body.classList.toggle('lock', v);
    if (v) { lastFocus = document.activeElement; setTimeout(() => $('[data-close]', drawer)?.focus(), 50); } else lastFocus?.focus?.();
}

function fly(from, p) {
    if (reduced || !from) return;
    const target = ($('#tabbar') && getComputedStyle($('#tabbar')).display !== 'none' ? $('.hd [data-cart]') : $('[data-cart]'))?.getBoundingClientRect();
    if (!target) return;
    const r = from.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'fly';
    if (p.photo) f.style.backgroundImage = `url("${imgSrc(p.photo, true)}")`; else f.innerHTML = `<span class="mini-plate">${plate(p)}</span>`;
    f.style.left = (r.left + r.width / 2 - 30) + 'px'; f.style.top = (r.top + r.height / 2 - 30) + 'px';
    document.body.append(f);
    requestAnimationFrame(() => { f.style.transform = `translate(${target.left + target.width / 2 - (r.left + r.width / 2)}px, ${target.top + target.height / 2 - (r.top + r.height / 2)}px) scale(.25)`; f.style.opacity = '.4'; });
    setTimeout(() => f.remove(), 800);
}

let tt;
export function toast(html, action) {
    const t = $('#toast'); if (!t) return;
    t.innerHTML = html + (action ? `<button class="btn cyan" type="button">${action[0]}</button>` : '');
    if (action) $('button', t).onclick = () => { action[1](); t.classList.remove('on'); };
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
}

export function addToCart(id, q = 1, fromEl) {
    const p = BYID.get(id); if (!p) return;
    cart.add(id, q); fly(fromEl, p); setTimeout(() => paintCount(true), reduced ? 0 : 650);
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* */ }
    toast(`${p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="">` : ''}<span>Added: ${esc(p.name)}</span>`, ['View cart', () => openDrawer(true)]);
}

export function initCart() {
    const drawer = $('#drawer');
    on(drawer, 'click', e => {
        const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
        if (q) { const it = cart.items.find(i => i.id === q.dataset.q); cart.set(q.dataset.q, (it?.q || 0) + Number(q.dataset.d)); }
        if (rm) cart.set(rm.dataset.rm, 0);
        if (e.target.closest('[data-close]')) openDrawer(false);
    });
    on($('#scrim'), 'click', () => { if (drawer?.classList.contains('on')) openDrawer(false); });
    on(document, 'keydown', e => { if (e.key === 'Escape' && drawer?.classList.contains('on')) openDrawer(false); });
    on(document, 'click', e => {
        const add = e.target.closest('[data-add]');
        if (add) {
            e.preventDefault(); if (add.dataset.busy) return; add.dataset.busy = '1';
            addToCart(add.dataset.add, Number(add.dataset.qty || 1), add.closest('.pc, .gz-c, .row')?.querySelector('.pc-img, .im, .pic') || add);
            const html = add.innerHTML; add.classList.add('done'); add.innerHTML = icon('check') + (add.classList.contains('add') ? '' : ' Added');
            setTimeout(() => { add.classList.remove('done'); add.innerHTML = html; delete add.dataset.busy; }, 1400);
            return;
        }
        if (e.target.closest('[data-cart]')) openDrawer(true);
    });
    paintCount(); renderDrawer();
}
