// দোকান, ব্যাগ ও পণ্যের পাতা (হোম, ক্যাটাগরি, পণ্য ও গাইড পেজে চলে)।
{
let cat = $('#grid')?.dataset.cat || '', fix = !!cat, bag = store.get('bag', []).filter(b => byId(b.id) && !byId(b.id).out);
const img = p => `<img src="${esc(pic(p))}" alt="${esc(p.brand + ' ' + p.name)}" loading="lazy">`;
let tt; const toast = m => { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 1800) };
const lines = () => bag.map(b => ({ ...byId(b.id), qty: b.qty, opt: b.opt }));
function save() { store.set('bag', bag); $('#n').textContent = bn(bag.reduce((s, b) => s + b.qty, 0)) }
function add(id, opt, qty = 1) {
  const f = bag.find(b => b.id === id && b.opt === opt); f ? f.qty += qty : bag.push({ id, opt, qty });
  save(); toast('ব্যাগে যোগ হয়েছে'); flyToBag(id); track('AddToCart', { value: byId(id).price * qty, content_ids: [id], content_type: 'product' });
}
const picker = (p, opt) => (p.options ? `<div>শেড<div class="opts">${p.options.map(o => `<button type="button" data-o="${esc(o)}" aria-pressed="${o === opt}">${esc(o)}</button>`).join('')}</div></div>` : '')
  + `<div class="acts"><span class="qty"><button type="button" data-q="-1" aria-label="কমান">−</button><b>${bn(1)}</b><button type="button" data-q="1" aria-label="বাড়ান">+</button></span><button type="button" class="btn ${$('#pdp') ? 'gold' : 'dark'}" data-buy ${p.out ? 'disabled' : ''}>${p.out ? 'স্টক শেষ' : 'ব্যাগে রাখুন'}</button></div>`;
function choose(box, p, done) {
  let opt = p.options?.[0], qty = 1;
  box.addEventListener('click', e => {
    const d = e.target.dataset;
    if (d.o) { opt = d.o; box.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b === e.target)) }
    if (d.q) { qty = Math.min(20, Math.max(1, qty + +d.q)); box.querySelector('.qty b').textContent = bn(qty) }
    if (d.buy !== undefined) { add(p.id, opt, qty); done?.() }
  });
}
function detail(id) {
  const p = byId(id), box = $('#pd');
  box.innerHTML = `<button class="x" data-x aria-label="বন্ধ করুন">×</button><div class="in"><div class="tile">${img(p)}</div><div class="b"><small>${meta(p)}</small><h2>${esc(p.name)}</h2><div class="p">${price(p)}</div><p>${esc(dsc(p))}</p><ul>${pts(p).map(x => `<li>${esc(x)}</li>`).join('')}</ul><div id="pk0">${picker(p, p.options?.[0])}</div><small>ক্যাশ অন ডেলিভারি, অগ্রিম লাগবে না।</small></div></div>`;
  choose($('#pk0'), p, () => box.close()); box.onclick = e => { if (e.target === box || e.target.dataset.x !== undefined) box.close() };
  box.showModal(); track('ViewContent', { value: p.price, content_ids: [id], content_type: 'product' });
}
function cart() {
  const c = $('#cart');
  c.innerHTML = `<button class="x" data-x aria-label="বন্ধ করুন">×</button><h2>আপনার ব্যাগ</h2>` + (bag.length ? `<div id="rows"></div><div id="cs"></div><form novalidate>${fields}<p class="err" role="alert"></p><button class="btn dark">অর্ডার করুন</button></form>` : `<p>ব্যাগ খালি। পছন্দের পণ্য যোগ করুন।</p>`);
  if (!bag.length) return;
  const form = c.querySelector('form'), rows = () => {
    $('#rows').innerHTML = bag.map((b, i) => { const p = byId(b.id); return `<div class="row"><div class="tile">${img(p)}</div><div><b class="n">${esc(p.name)}</b><small>${esc(p.brand)}${b.opt ? ' · শেড ' + esc(b.opt) : siz(p) ? ' · ' + esc(siz(p)) : ''}</small><div>${tk(p.price * b.qty)}</div></div><span class="qty"><button type="button" data-i="${i}" data-q="-1" aria-label="কমান">−</button><b>${bn(b.qty)}</b><button type="button" data-i="${i}" data-q="1" aria-label="বাড়ান">+</button></span></div>` }).join('');
    $('#cs').innerHTML = sumHTML(lines(), form.elements.area.value);
  };
  bindDraft(form); rows(); form.addEventListener('change', rows);
  $('#rows').onclick = e => { const t = e.target; if (!t.dataset.q) return; bag[t.dataset.i].qty += +t.dataset.q; bag = bag.filter(b => b.qty > 0); save(); bag.length ? rows() : cart() };
  form.onsubmit = async e => {
    e.preventDefault(); const cust = readForm(form, form.querySelector('.err')); if (!cust) return;
    const L = lines(); c.innerHTML = `<button class="x" data-x aria-label="বন্ধ করুন">×</button><div id="done">পাঠানো হচ্ছে…</div>`; c.scrollTop = 0;
    await placeOrder(cust, L, $('#done')); bag = []; save();
  };
}
$('#cart').addEventListener('click', e => { if (e.target === $('#cart') && e.offsetX < 0 || e.target.dataset.x !== undefined) $('#cart').close() });
$('#opencart').onclick = () => { cart(); $('#cart').showModal() };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-cat],[data-c],[data-add],a[data-p]'); if (!a) return; const d = a.dataset;
  if (d.add) byId(d.add).options ? detail(d.add) : add(d.add);
  else if (d.p) { const p = byId(d.p); if (p && !built(p)) { e.preventDefault(); detail(p.id) } }
  else if ($('#grid') && !fix && (d.c ?? d.cat) !== undefined) { cat = d.c ?? d.cat; $('#q').value = ''; $('#grid').classList.remove('still'); draw() }
});
const G = $('#grid');
function draw() {
  if (!fix) $('#chips').innerHTML = [{ id: '', name: 'সব', nameEn: 'All' }, ...N.categories].map(c => `<button data-c="${c.id}" aria-pressed="${c.id === cat}">${catName(c)}</button>`).join('');
  const q = $('#q')?.value.trim().toLowerCase(), s = $('#sort').value;
  let L = N.products.filter(p => (!cat || p.cat === cat) && (!q || (p.brand + ' ' + p.name + ' ' + dsc(p) + ' ' + catName(catOf(p.cat))).toLowerCase().includes(q)));
  L = [...L].sort(s === 'lo' ? (a, b) => a.price - b.price : s === 'hi' ? (a, b) => b.price - a.price : s === 'off' ? (a, b) => off(b) - off(a) : (a, b) => (b.top || 0) - (a.top || 0));
  G.innerHTML = L.map(card).join(''); $('#none').hidden = L.length > 0;
}
if (G) {
  if ($('#q')) $('#q').oninput = () => { if ($('#q').value.trim()) cat = ''; G.classList.add('still'); draw() };
  $('#sort').onchange = draw; draw();
}
const P = $('#pdp');
if (P) {
  const p = byId(P.dataset.id);
  if (p) { $('#pp').innerHTML = price(p); $('#buy').innerHTML = picker(p, p.options?.[0]); choose($('#buy'), p, () => setTimeout(() => { cart(); $('#cart').showModal() }, 850)); track('ViewContent', { value: p.price, content_ids: [p.id], content_type: 'product' }) }
  else $('#buy').innerHTML = '<p>এই পণ্যটি এখন আর পাওয়া যাচ্ছে না।</p>';
}
save();
}
