/* PC Builder: pick parts from the shop's stock, check they fit, send the list on WhatsApp. */
import { $, $$, on, P, BYID, ROOT, store, reduced, wa } from '../core.js';
import { esc, rs, icon, plate, imgSrc, draw, STOCK } from '../render.js';
import { cart, toast, openDrawer, paintCount } from '../ui/cart.js';
import { onScrollState } from '../fx/motion.js';

const SLOTS = [
    { k: 'cpu', n: 'Processor', icon: 'cpu', sub: 'cpu', req: true },
    { k: 'board', n: 'Motherboard', icon: 'board', sub: 'motherboard', req: true },
    { k: 'ram', n: 'Memory', icon: 'ram', sub: 'ram', req: true, ok: p => !p.b?.laptop },
    { k: 'gpu', n: 'Graphics card', icon: 'gpu', sub: 'gpu' },
    { k: 'ssd', n: 'Storage', icon: 'ssd', sub: 'storage', req: true, ok: p => p.dept === 'components' },
    { k: 'psu', n: 'Power supply', icon: 'psu', sub: 'psu', req: true },
    { k: 'cool', n: 'CPU cooler', icon: 'aio', sub: 'cooler' },
    { k: 'case', n: 'Case', icon: 'case', sub: 'case', req: true }
];
const SLOT = Object.fromEntries(SLOTS.map(s => [s.k, s]));

export default function builder() {
    const slotsEl = $('#slots'), sumEl = $('#sum'); if (!slotsEl || !sumEl) return;
    const opts = Object.fromEntries(SLOTS.map(s => [s.k, P.filter(p => p.dept === 'components' && p.sub === s.sub && (!s.ok || s.ok(p)))]));
    const slotOf = p => SLOTS.find(s => opts[s.k].includes(p))?.k;

    /* state: a shared build (?b=), else the saved one; ?add= drops one part in */
    let sel = {};
    const q = new URLSearchParams(location.search);
    if (q.get('b')) q.get('b').split('~').forEach(id => { const p = BYID.get(id); const k = p && slotOf(p); if (k) sel[k] = id; });
    else sel = store.get('tt_build', {});
    Object.keys(sel).forEach(k => { if (!SLOT[k] || !BYID.has(sel[k])) delete sel[k]; });
    const added = q.get('add') && BYID.get(q.get('add'));
    if (added) { const k = slotOf(added); if (k) sel[k] = added.id; }
    if (q.get('b') || q.get('add')) history.replaceState(null, '', location.pathname);
    let openSlot = added ? null : (SLOTS.find(s => !sel[s.k])?.k || null);

    const get = k => sel[k] ? BYID.get(sel[k]) : null;
    const watts = () => { const c = get('cpu'), g = get('gpu'); return (c?.b?.tdp || 65) + (g?.b?.tdp || 0) + 75; };
    const recommend = () => Math.ceil(watts() * 1.4 / 50) * 50;

    /* why a part does not fit with what is already chosen ('' when it fits) */
    function why(k, p) {
        const cpu = get('cpu'), board = get('board'), ram = get('ram');
        if (k === 'cpu' && board?.b?.socket && p.b?.socket && board.b.socket !== p.b.socket) return `${p.b.socket}: your motherboard is ${board.b.socket}`;
        if (k === 'board') {
            if (cpu?.b?.socket && p.b?.socket && cpu.b.socket !== p.b.socket) return `${p.b.socket}: your processor needs ${cpu.b.socket}`;
            if (ram?.b?.ddr && p.b?.ddr && ram.b.ddr !== p.b.ddr) return `Takes ${p.b.ddr}: your memory is ${ram.b.ddr}`;
        }
        if (k === 'ram' && board?.b?.ddr && p.b?.ddr !== board.b.ddr) return `${p.b?.ddr}: this motherboard takes ${board.b.ddr}`;
        if (k === 'psu' && p.b?.watt && p.b.watt < watts()) return `${p.b.watt} W is less than this build draws (about ${watts()} W)`;
        if (k === 'case' && board?.b?.size === 'ATX' && /cube/i.test(p.name)) return 'Micro-ATX boards only';
        return '';
    }

    /* the checks shown in the summary */
    function checks() {
        const cpu = get('cpu'), board = get('board'), ram = get('ram'), gpu = get('gpu'), psu = get('psu'), cool = get('cool');
        const out = [];
        if (!cpu || !board) out.push(['wait', 'Processor and motherboard', 'Pick both to check the socket']);
        else if (cpu.b?.socket && board.b?.socket && cpu.b.socket !== board.b.socket) out.push(['bad', 'Socket mismatch', `${cpu.b.socket} processor on a ${board.b.socket} motherboard`]);
        else out.push(['ok', 'Socket', `${cpu.b?.socket || 'Matched'} processor and motherboard`]);
        if (!ram || !board) out.push(['wait', 'Memory', 'Pick memory and a motherboard']);
        else if (ram.b?.ddr !== board.b?.ddr) out.push(['bad', 'Memory type', `${ram.b?.ddr} memory on a ${board.b?.ddr} motherboard`]);
        else out.push(['ok', 'Memory', `${ram.b.ddr}, ${ram.b.gb || ''}GB`]);
        if (gpu) out.push(['ok', 'Graphics', gpu.code || gpu.name]);
        else if (!cpu) out.push(['wait', 'Graphics', 'Pick a processor first']);
        else if (cpu.b?.igpu) out.push(['ok', 'Graphics', 'Built into the processor (fine for office and light games)']);
        else out.push(['bad', 'No graphics', 'This processor has no built-in graphics. Add a graphics card']);
        const dw = watts(), rec = recommend();
        if (!psu) out.push(['wait', 'Power supply', `About ${dw} W needed, ${rec} W recommended`]);
        else if (psu.b.watt < dw) out.push(['bad', 'Power supply too small', `${psu.b.watt} W for about ${dw} W`]);
        else if (psu.b.watt < dw * 1.3) out.push(['warn', 'Power is tight', `${psu.b.watt} W for about ${dw} W. ${rec} W recommended`]);
        else out.push(['ok', 'Power', `${psu.b.watt} W for about ${dw} W`]);
        if (cool) out.push(['ok', 'Cooling', cool.code || cool.name]);
        else if (cpu) out.push(['warn', 'No cooler chosen', 'Most of these processors come without one. Ask us if yours does']);
        else out.push(['wait', 'Cooling', 'Optional']);
        out.push(get('ssd') ? ['ok', 'Storage', get('ssd').code + ' ' + (get('ssd').key || '')] : ['wait', 'Storage', 'Needed for Windows and games']);
        out.push(get('case') ? ['ok', 'Case', get('case').name] : ['wait', 'Case', 'Pick a case']);
        return out;
    }

    const thumb = p => p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="" loading="lazy">` : `<span class="mini-plate" style="width:100%;height:100%">${plate(p)}</span>`;
    function optionList(s) {
        const all = opts[s.k].map(p => ({ p, w: why(s.k, p) }))
            .sort((a, b) => (a.w ? 1 : 0) - (b.w ? 1 : 0) || (a.p.stock === 'order') - (b.p.stock === 'order') || a.p.price - b.p.price);
        const fits = all.filter(x => !x.w).length;
        return `<div class="bb" id="bb-${s.k}" role="group" aria-label="${esc(s.n)} options">
            <div class="bb-h"><span>${fits} of ${all.length} fit your build</span>${all.length > 8 ? `<input type="search" class="bf" placeholder="Filter ${s.n.toLowerCase()}…" aria-label="Filter ${esc(s.n)}">` : ''}</div>
            ${all.map(({ p, w }) => `<button type="button" class="opt${sel[s.k] === p.id ? ' on' : ''}${w ? ' no' : ''}" data-pick="${esc(p.id)}" ${w ? 'disabled' : ''} aria-pressed="${sel[s.k] === p.id}" data-t="${esc((p.name + ' ' + (p.brand || '') + ' ' + (p.key || '')).toLowerCase())}">
                ${p.photo ? `<img src="${imgSrc(p.photo, true)}" alt="" loading="lazy">` : `<span class="mini-plate opt-pl">${plate(p)}</span>`}
                <span><b>${esc(p.name)}</b><small>${esc(p.key || p.tag || '')} · ${STOCK[p.stock][0]}</small>${w ? `<small class="why">${esc(w)}</small>` : ''}</span>
                <span class="p num">${rs(p.price)}</span></button>`).join('')}
            ${sel[s.k] ? `<button type="button" class="clear" data-clear="${s.k}">Remove ${esc(s.n.toLowerCase())}</button>` : ''}
            <a class="clear" href="${ROOT}shop.html?d=components&amp;s=${s.sub}">See all ${esc(s.n.toLowerCase())}s in the shop</a>
        </div>`;
    }
    function renderSlots() {
        slotsEl.innerHTML = SLOTS.map(s => {
            const p = get(s.k), o = openSlot === s.k, conflict = p && why(s.k, p);
            const req = s.k === 'gpu' ? (get('cpu') && !get('cpu').b?.igpu) : s.req;
            return `<div class="bslot${o ? ' open' : ''}${conflict ? ' bad' : ''}${p ? ' set' : ''}" data-slot="${s.k}">
                <button class="bh" type="button" aria-expanded="${o}"${o ? ` aria-controls="bb-${s.k}"` : ''}>
                    <span class="ic">${p ? thumb(p) : draw(s.icon)}</span>
                    <span><span class="k">${s.n}${req ? ' <span class="req">· needed</span>' : ' · optional'}</span><span class="v${p ? '' : ' none'}">${p ? esc(p.name) : `Choose ${s.n.toLowerCase()}`}</span>${conflict ? `<span class="why">${icon('warn')} ${esc(conflict)}</span>` : ''}</span>
                    <span class="r">${p ? `<span class="num">${rs(p.price)}</span>` : ''}<span class="chev">${icon('chev')}</span></span>
                </button>${o ? optionList(s) : ''}</div>`;
        }).join('');
    }

    let shownTotal = 0, status = '', total = 0;
    function renderSum() {
        const parts = SLOTS.map(s => get(s.k)).filter(Boolean);
        total = parts.reduce((a, p) => a + p.price, 0);
        const cs = checks(); const bad = cs.filter(c => c[0] === 'bad').length;
        const missing = SLOTS.filter(s => (s.req || (s.k === 'gpu' && get('cpu') && !get('cpu').b?.igpu)) && !get(s.k)).length;
        status = bad ? `${bad} problem${bad > 1 ? 's' : ''} to fix` : missing ? `${missing} part${missing > 1 ? 's' : ''} to go` : 'Everything fits';
        const psu = get('psu'), dw = watts(), cap = psu?.b?.watt || recommend(), pct = Math.min(100, dw / cap * 100);
        sumEl.innerHTML = `<span class="eyebrow">Your build</span>
            <h2 class="st${bad ? ' bad' : missing ? '' : ' good'}">${status}</h2>
            <div class="tot num" id="tot">${rs(shownTotal)}</div>
            <div class="sub">${parts.length} of ${SLOTS.length} parts · parts only</div>
            <div class="meter"><div class="ml"><span>Power draw</span><b>~${dw} W / ${psu ? psu.b.watt + ' W' : recommend() + ' W recommended'}</b></div><div class="bar"><i class="${dw > cap ? 'bad' : pct > 77 ? 'warn' : ''}" style="width:${pct}%"></i></div></div>
            <ul class="clist">${cs.map(([t, h, d]) => `<li class="${t}">${icon(t)}<span><b>${esc(h)}</b><br>${esc(d)}</span></li>`).join('')}</ul>
            <a class="btn wa block" id="send" target="_blank" rel="noopener"${parts.length ? '' : ' aria-disabled="true"'}>${icon('wa')} Send build on WhatsApp</a>
            <button class="btn cyan block" type="button" id="all"${parts.length ? '' : ' disabled'}>${icon('bag')} Add all to cart</button>
            <div style="display:flex;gap:8px;margin-top:8px"><button class="btn line sm" type="button" id="share" style="flex:1"${parts.length ? '' : ' disabled'}>Copy link</button><button class="btn line sm" type="button" id="reset" style="flex:1"${parts.length ? '' : ' disabled'}>Start again</button></div>
            <p class="fine">Prices are for the parts. Ask us about assembly, Windows and testing. We check every list before you pay.</p>`;
        const lines = SLOTS.filter(s => get(s.k)).map(s => `• ${s.n}: ${get(s.k).name} (${rs(get(s.k).price)})`);
        const msg = `Hello Technotronics, I built this PC on your website:\n\n${lines.join('\n')}\n\nParts total: ${rs(total)}\nChecks: ${status}\n\nCan you confirm stock and the price with assembly?\nName: `;
        const send = $('#send');
        if (parts.length) send.href = wa(msg); else on(send, 'click', e => e.preventDefault());
        $('#all').onclick = () => { parts.forEach(p => cart.add(p.id, 1)); paintCount(true); toast(`<span>${parts.length} parts added to your cart</span>`, ['View cart', () => openDrawer(true)]); };
        $('#share').onclick = async () => {
            const url = location.origin + location.pathname + '?b=' + SLOTS.filter(s => get(s.k)).map(s => sel[s.k]).join('~');
            try { await navigator.clipboard.writeText(url); toast('<span>Link copied: anyone with it sees this build</span>'); } catch (e) { prompt('Copy this link', url); }
        };
        $('#reset').onclick = () => { sel = {}; openSlot = 'cpu'; save(); render(); };
        // phones: the bar at the bottom follows the build
        $('#bb-status').textContent = status; $('#bb-total').textContent = `${rs(total)} · ${parts.length} of ${SLOTS.length} parts`;
        $('#buildbar')?.classList.toggle('good', !bad && !missing);
        // count the total up or down
        const from = shownTotal, t0 = performance.now();
        const step = t => { const k = reduced ? 1 : Math.min(1, (t - t0) / 600); shownTotal = Math.round(from + (total - from) * (1 - Math.pow(1 - k, 3))); const el = $('#tot'); if (el) el.textContent = rs(shownTotal); if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
    }

    function presets() {
        const pick = ids => { const o = {}; Object.entries(ids).forEach(([k, pre]) => { const p = opts[k].find(x => x.id.startsWith(pre)); if (p) o[k] = p.id; }); return o; };
        const list = [
            ['Office & study', pick({ cpu: 'amd-ryzen-5-8600g', board: 'msi-am5-amd-motherboard-pro-b650m-b', ram: 'apacer-panther-rgb-ddr5', ssd: 'pny-cs2241', psu: 'acer-ac-650', cool: 'gamemax-gamma-600', case: 'gamemax-storm-2-mb-case' })],
            ['1440p gaming', pick({ cpu: 'amd-ryzen-7-9700x', board: 'msi-b650m-gaming-wifi', ram: 'crucial-32gb-ddr5-desktop', gpu: 'amd-radeon-rx-9060-xt', ssd: 'pny-cs2230-1tb', psu: 'lian-li-edge-750w', cool: 'frozen-warframe-240-black', case: 'jonsbo-d41-mesh-black' })],
            ['Intel creator', pick({ cpu: 'intel-core-ultra-7-265k-processor', board: 'msi-pro-z890-p', ram: 'crucial-32gb-ddr5-desktop', gpu: 'pny-geforce-rtx-5070', ssd: 'pny-cs2230-1tb', psu: 'asus-rog-strix-850g', cool: 'cooler-master-liquid-core-lcd-360-black', case: 'phanteks-xt-view-black' })],
            ['No compromise', pick({ cpu: 'amd-ryzen-7-9800x3d', board: 'msi-x870e-gaming-plus-wifi', ram: 'silicon-power-xpower-storm', gpu: 'msi-rtx-5080', ssd: 'wd-blue-sn5100', psu: 'lian-li-edge-eg1000', cool: 'thermalright-trofeo-vision-360-argb-white', case: 'gamemax-n90-wh' })]
        ];
        const box = $('#presets');
        box.insertAdjacentHTML('beforeend', list.map(([n, o], i) => `<button type="button" data-preset="${i}">${n}<small>${rs(Object.values(o).reduce((a, id) => a + BYID.get(id).price, 0))}</small></button>`).join(''));
        on(box, 'click', e => {
            const b = e.target.closest('[data-preset]'); if (!b) return;
            sel = { ...list[+b.dataset.preset][1] }; openSlot = null; save(); render();
            toast(`<span>Loaded “${esc(list[+b.dataset.preset][0])}”. Change any part you like.</span>`);
        });
    }

    function save() { store.set('tt_build', sel); }
    function render() { renderSlots(); renderSum(); }
    const near = el => el?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });

    on(slotsEl, 'click', e => {
        const h = e.target.closest('.bh');
        if (h) { const k = h.closest('[data-slot]').dataset.slot; openSlot = openSlot === k ? null : k; renderSlots(); const b = $(`[data-slot="${k}"] .bh`); b?.focus({ preventScroll: true }); if (openSlot) near(b.closest('.bslot')); return; }
        const o = e.target.closest('[data-pick]');
        if (o && !o.disabled) {
            const k = o.closest('[data-slot]').dataset.slot; sel[k] = o.dataset.pick; save();
            const i = SLOTS.findIndex(s => s.k === k); openSlot = SLOTS.slice(i + 1).find(s => !sel[s.k])?.k || null;
            render();
            const next = openSlot ? $(`[data-slot="${openSlot}"]`) : $(`[data-slot="${k}"]`);
            near(next); $('.bh', next)?.focus({ preventScroll: true });
            return;
        }
        const c = e.target.closest('[data-clear]');
        if (c) { const k = c.dataset.clear; delete sel[k]; save(); render(); $(`[data-slot="${k}"] .bh`)?.focus({ preventScroll: true }); }
    });
    on(slotsEl, 'input', e => {
        if (!e.target.classList.contains('bf')) return;
        const v = e.target.value.toLowerCase().trim();
        $$('.opt', e.target.closest('.bb')).forEach(o => { o.hidden = v && !o.dataset.t.includes(v); });
    });

    /* phones: the summary bar while the summary itself is off screen */
    const bar = $('#buildbar'), go = $('#bb-go');
    if (bar) {
        const phone = matchMedia('(max-width: 980px)');
        onScrollState(() => { if (!phone.matches) return false; const r = sumEl.getBoundingClientRect(); return r.top > innerHeight * .72 || r.bottom < 0; },
            show => { bar.classList.toggle('on', show); bar.setAttribute('aria-hidden', !show); go.tabIndex = show ? 0 : -1; });
        on(go, 'click', () => { sumEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => $('#send')?.focus({ preventScroll: true }), 500); });
    }

    presets(); render();
    if (added) toast(`<span>Added to your build: ${esc(added.name)}</span>`);
}
