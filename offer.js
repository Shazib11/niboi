// ল্যান্ডিং পেজের অর্ডার ফর্ম।
{
const ids = ['mega-shampoo-200', 'mega-shampoo-350', 'mega-masque', 'mega-serum'], sel = byId('mega-shampoo-200').out ? {} : { 'mega-shampoo-200': 1 }, f = $('#f');
const p0 = byId(ids[0]); $('#hp').textContent = tk(p0.price); $('#hw').textContent = p0.was ? tk(p0.was) : '';
$('#pk').innerHTML = ids.map(id => { const p = byId(id); return `<label><input type="checkbox" id="c-${id}" value="${id}" ${sel[id] ? 'checked' : ''} ${p.out ? 'disabled' : ''}><img src="${pic(p)}" alt=""><span><b>${esc(p.name)}</b><small>${esc(siz(p))}${p.out ? ' · স্টক শেষ' : ''}</small></span><span class="c">${p.was ? `<del>${tk(p.was)}</del>` : ''}${tk(p.price)}</span><span class="qty"><button type="button" data-id="${id}" data-q="-1" aria-label="কমান">−</button><b>${bn(1)}</b><button type="button" data-id="${id}" data-q="1" aria-label="বাড়ান">+</button></span></label>` }).join('');
f.innerHTML = fields + `<div id="s"></div><p class="err" role="alert"></p><button class="btn dark">অর্ডার নিশ্চিত করুন</button><small>এখন কোনো টাকা দিতে হবে না।</small>`;
bindDraft(f);
const lines = () => ids.filter(i => sel[i]).map(i => ({ ...byId(i), qty: sel[i] }));
const upd = () => { $('#s').innerHTML = sumHTML(lines(), f.elements.area.value); $('#stot').textContent = tk(totals(lines(), 'x').sub) };
$('#pk').addEventListener('change', e => { sel[e.target.value] = e.target.checked ? 1 : 0; e.target.closest('label').querySelector('.qty b').textContent = bn(1); upd() });
$('#pk').addEventListener('click', e => { const d = e.target.dataset; if (!d.q) { if (e.target.closest('.qty')) e.preventDefault(); return } e.preventDefault(); sel[d.id] = Math.min(20, Math.max(1, sel[d.id] + +d.q)); e.target.parentNode.querySelector('b').textContent = bn(sel[d.id]); upd() });
f.addEventListener('change', upd); upd();
f.onsubmit = async e => {
  e.preventDefault(); const er = f.querySelector('.err');
  if (!lines().length) { er.textContent = 'অন্তত একটি পণ্য বেছে নিন।'; return }
  const c = readForm(f, er); if (!c) return; const L = lines(), b = $('#box'); b.innerHTML = 'পাঠানো হচ্ছে…'; $('#stick').remove(); await placeOrder(c, L, b); b.scrollIntoView({ block: 'center' });
};
const near = {}, bar = () => $('#stick')?.classList.toggle('on', !near.h && !near.order && !near.contact);
const io = new IntersectionObserver(es => { es.forEach(e => near[e.target.id || 'h'] = e.isIntersecting); bar() }); [$('.h'), $('#order'), $('#contact')].forEach(e => io.observe(e));
const d = C.delivery; $('#dc').textContent = d.dhaka == null ? 'এলাকা অনুযায়ী চার্জ অর্ডার নিশ্চিত করার ফোনে জানিয়ে দেওয়া হয়।' : `ঢাকার ভেতর ${tk(d.dhaka)}, ঢাকার বাইরে ${tk(d.outside)}।`;
track('ViewContent', { value: p0.price, content_ids: ids, content_type: 'product' });
}
