// সব পেজের সাধারণ কাজ: দাম লেখা, পণ্যের কার্ড, ফর্ম যাচাই, অর্ডার পাঠানো।
// en/ ফোল্ডারের ফাইলগুলো _src/build.mjs নিজে বানায়; বদলাতে হলে এই ফাইলটি বদলান।
// অ্যাডমিন প্যানেলে বদলানো দাম, স্টক, নতুন পণ্য, নোটিশ ইত্যাদি (NIBOI_SET) এখানে বসে।
const applySet = (n, o) => {
  if (!o) return n; const c = n.config;
  for (const k of ['delivery', 'pixelId', 'notice', 'pick']) if (o[k] !== undefined) c[k] = o[k];
  for (const p of o.custom || []) if (!n.products.some(x => x.id === p.id)) n.products.push({ ...p, custom: true });
  for (const p of n.products) { const x = (o.products || {})[p.id]; if (!x) continue; if (x.price) p.price = x.price; if (x.was !== undefined) { if (x.was) p.was = x.was; else delete p.was } p.out = !!x.out }
  n.products = n.products.filter(p => !((o.products || {})[p.id] || {}).hide); return n;
};
const N = applySet(window.NIBOI, window.NIBOI_SET), C = N.config, byId = id => N.products.find(p => p.id === id);
const ROOT = document.documentElement.dataset.r || '', HOME = document.documentElement.dataset.l || '', EN = document.documentElement.lang === 'en';
const $ = s => document.querySelector(s);
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const tk = n => '৳' + bn(Number(n).toLocaleString('en-IN'));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dsc = p => EN && p.descEn || p.desc || '', pts = p => EN && p.pointsEn || p.points || [], siz = p => EN && p.sizeEn || p.size || '', use = p => EN && p.useEn || p.use || '';
const catOf = id => N.categories.find(c => c.id === id), catName = c => EN && c.nameEn || c.name;
const slug = p => { const s = (p.brand + ' ' + p.name + ' ' + (p.sizeEn || p.size || '')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return p.custom ? (s + '-' + p.id).replace(/^-/, '') : s || p.id };
const page = p => HOME + 'p/' + slug(p) + '.html', built = p => !p.custom || (window.NIBOI_PAGES || []).includes(p.id);
const pic = p => p.img || ROOT + 'img/' + p.id + '.webp';
const off = p => p.was ? p.was - p.price : 0, meta = p => esc(p.brand) + (siz(p) ? ' · ' + esc(siz(p)) : '');
const price = p => tk(p.price) + (p.was ? `<del>${tk(p.was)}</del>` : '');
const scene = p => p.img ? `<span class="sc own"><img src="${ROOT}img/scene/podium.webp" alt=""><img class="on" src="${esc(p.img)}" alt="${esc(p.brand + ' ' + p.name)}" loading="lazy"></span>` : `<span class="sc"><img src="${ROOT}img/scene/${p.id}.webp" alt="${esc(p.brand + ' ' + p.name + ' ' + siz(p))}" width="908" height="908" loading="lazy"></span>`;
const card = (p, i = 0) => `<article class="card" style="--i:${Math.min(i, 11)}"><a class="tile" href="${built(p) ? page(p) : '#'}" data-p="${p.id}">${p.out ? '<span class="off">স্টক শেষ</span>' : off(p) ? `<span class="off">${tk(off(p))} ছাড়</span>` : ''}${scene(p)}</a><small>${meta(p)}</small><h3><a href="${built(p) ? page(p) : '#'}" data-p="${p.id}">${esc(p.name)}</a></h3><div class="p">${price(p)}</div><button class="btn dark" data-add="${p.id}" ${p.out ? 'disabled' : ''}>${p.out ? 'স্টক শেষ' : p.options ? 'শেড বাছুন' : 'ব্যাগে রাখুন'}</button></article>`;
// প্রতিদিন ঢাকার রাত ১২টায় নিজে থেকে বদলায়
const today = () => Math.floor((Date.now() + 216e5) / 864e5);
const pickOf = d => { const L = N.products.filter(p => !p.out), s = byId(C.pick); return s && !s.out ? s : L[(d * 7) % L.length] }, tipOf = d => N.tips[d % N.tips.length][EN ? 1 : 0];
const en = s => s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('niboi_' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('niboi_' + k, JSON.stringify(v)) } catch {} }
};
if (C.pixelId) {
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', C.pixelId); fbq('track', 'PageView');
}
const track = (ev, d) => window.fbq && fbq('track', ev, { currency: 'BDT', ...d });

function totals(lines, area) {
  const sub = lines.reduce((s, l) => s + l.price * l.qty, 0), d = C.delivery[area];
  return { sub, delivery: d, total: sub + (d || 0) };
}
function sumHTML(lines, area) {
  const t = totals(lines, area);
  return `<div class="sum"><div><span>পণ্যের দাম</span><span>${tk(t.sub)}</span></div>
  <div><span>ডেলিভারি চার্জ</span><span>${t.delivery == null ? 'ফোনে জানানো হবে' : tk(t.delivery)}</span></div>
  <div class="t"><span>${t.delivery == null ? 'মোট (ডেলিভারি ছাড়া)' : 'মোট'}</span><span>${tk(t.total)}</span></div></div>`;
}
const charge = a => C.delivery[a] == null ? '' : ' <b>' + tk(C.delivery[a]) + '</b>';
const fields = `<label>আপনার নাম<input id="f-name" name="name" autocomplete="name" maxlength="60"></label>
<label>মোবাইল নম্বর<input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" maxlength="18"></label>
<div class="choice"><label><input type="radio" name="area" value="dhaka" checked><span>ঢাকার ভেতর${charge('dhaka')}</span></label><label><input type="radio" name="area" value="outside"><span>ঢাকার বাইরে${charge('outside')}</span></label></div>
<label>পুরো ঠিকানা<textarea id="f-addr" name="address" rows="3" autocomplete="street-address" placeholder="বাসা, রোড, এলাকা, থানা, জেলা" maxlength="300"></textarea></label>
<label>নোট (না দিলেও চলবে)<input id="f-note" name="note" maxlength="200"></label>`;
function bindDraft(form) {
  const d = store.get('customer', {});
  for (const k of ['name', 'phone', 'address']) if (d[k]) form.elements[k].value = d[k];
  if (d.area) form.elements.area.value = d.area;
  form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); form.querySelector('.err').textContent = ''; store.set('customer', { name: form.elements.name.value, phone: form.elements.phone.value, address: form.elements.address.value, area: form.elements.area.value }) });
}
function readForm(form, errBox) {
  const e = form.elements, phone = en(e.phone.value).replace(/[\s-]/g, '').replace(/^\+?88(?=01)/, '');
  const bad = [];
  const mark = (el, ok, msg) => { el.setAttribute('aria-invalid', !ok); if (!ok) bad.push([el, msg]) };
  mark(e.name, e.name.value.trim().length > 1, 'আপনার নাম লিখুন।');
  mark(e.phone, /^01[3-9]\d{8}$/.test(phone), 'সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন।');
  mark(e.address, e.address.value.trim().length > 7, 'পুরো ঠিকানা লিখুন, যেন ডেলিভারি পৌঁছায়।');
  errBox.textContent = bad.length ? bad[0][1] : '';
  if (bad.length) { bad[0][0].focus(); return null }
  return { name: e.name.value.trim(), phone, area: e.area.value, address: e.address.value.trim(), note: e.note.value.trim() };
}
function orderText(o) {
  const t = totals(o.lines, o.area);
  return `নিবই অর্ডার ${o.id}\n\n` + o.lines.map(l => `• ${l.brand} ${l.name}${siz(l) ? ' ' + siz(l) : ''}${l.opt ? ' (শেড: ' + l.opt + ')' : ''} × ${l.qty} = ${l.price * l.qty} টাকা`).join('\n')
    + `\n\nপণ্যের দাম: ${t.sub} টাকা\nডেলিভারি: ${t.delivery == null ? 'জানিয়ে দেবেন' : t.delivery + ' টাকা'}\n\nনাম: ${o.name}\nমোবাইল: ${o.phone}\nঠিকানা: ${o.address} (${o.area === 'dhaka' ? 'ঢাকার ভেতর' : 'ঢাকার বাইরে'})${o.note ? '\nনোট: ' + o.note : ''}\nপেমেন্ট: ক্যাশ অন ডেলিভারি`;
}
// orderUrl দেওয়া থাকলে অর্ডার সরাসরি অ্যাডমিন প্যানেলে যায়; ব্যর্থ হলে WhatsApp-এ পাঠাতে হয়।
async function placeOrder(cust, lines, box) {
  const d = new Date(), id = 'NB' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
  const o = { id, ...cust, lines, source: document.querySelector('#pk') ? 'offer' : 'web' }, text = orderText(o), t = totals(lines, cust.area);
  let saved = false;
  if (C.orderUrl) {
    try { const r = await fetch(C.orderUrl, { method: 'POST', body: JSON.stringify({ ...o, total: t.total, text }), signal: AbortSignal.timeout?.(12000) }); saved = (await r.json()).ok === true } catch {}
  }
  track(saved ? 'Purchase' : 'InitiateCheckout', { value: t.total, content_ids: lines.map(l => l.id), content_type: 'product' });
  box.innerHTML = `<div class="sent" tabindex="-1"><h3>${saved ? 'অর্ডার জমা হয়েছে' : 'আর একটি ধাপ বাকি'}</h3>
  <p>${saved ? 'আমরা ফোন করে অর্ডার নিশ্চিত করব।' : 'নিচের বাটনে চাপ দিয়ে অর্ডারটি WhatsApp-এ পাঠান। পাঠানোর পরই আমরা অর্ডারটি পাব।'}</p>
  <pre></pre>
  <a class="btn dark" id="wa" target="_blank" rel="noopener" href="https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}">WhatsApp-এ ${saved ? 'কপি ' : 'অর্ডার '}পাঠান</a>
  <button class="btn" id="copy" type="button" style="border:1px solid currentColor">লেখাটি কপি করুন</button>
  <p>WhatsApp না থাকলে কপি করে <a href="${C.messenger}" target="_blank" rel="noopener">Messenger</a>-এ দিন, অথবা কল করুন <a href="tel:${C.phone}">${C.phone}</a>।</p></div>`;
  box.querySelector('pre').textContent = text;
  box.querySelector('#wa').onclick = () => { if (!saved) track('Lead', { value: t.total }) };
  box.querySelector('#copy').onclick = async e => { try { await navigator.clipboard.writeText(text); e.target.textContent = 'কপি হয়েছে' } catch { const r = document.createRange(); r.selectNodeContents(box.querySelector('pre')); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = 'লেখা সিলেক্ট হয়েছে, কপি করুন' } };
  box.querySelector('.sent').focus();
}
