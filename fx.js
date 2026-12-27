// হেডার, ফুটার ও অ্যানিমেশন (দুই পেজেই চলে)।
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = s => [...document.querySelectorAll(s)];
all('[data-tel]').forEach(a => { a.textContent = C.phone; a.href = 'tel:' + C.phone });
all('[data-wa]').forEach(a => a.href = 'https://wa.me/' + C.whatsapp);
all('[data-ms]').forEach(a => a.href = C.messenger); all('[data-fb]').forEach(a => a.href = C.facebook);
all('[data-hrs]').forEach(p => p.textContent = EN && C.hoursEn || C.hours);
const nt = C.notice && C.notice[EN ? 'en' : 'bn']; if (nt) $('#note').textContent = nt;

const nav = $('#nav'), bur = $('#burger'), menu = on => { nav.classList.toggle('open', on); bur.setAttribute('aria-expanded', on) };
bur.onclick = () => menu(!nav.classList.contains('open'));
nav.addEventListener('click', e => e.target.closest('a') && menu(false));
document.addEventListener('keydown', e => e.key === 'Escape' && menu(false));
addEventListener('scroll', () => $('#hd').classList.toggle('down', scrollY > 40), { passive: true });
addEventListener('pointerdown', e => { const a = e.target.closest('a.lang'); if (a && location.hash) a.hash = location.hash });

// স্ক্রল করলে একে একে ভেসে ওঠা
if (!calm) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
    setTimeout(() => e.target.classList.remove('rv', 'in'), 1800);
  }), { rootMargin: '0px 0px -8% 0px' });
  for (const g of ['.facts li', '.cats a', '#shop h2', '.how h2', '.how li', '.app .wrap>:first-child', '.st h2', '.st article', '.big', '.why li', '#order h2', '.pk label', '#box', '.fq h2', '.fq details', '.gd h2', '.gd a.g', '.day .in>*', '.rel h2', '.uses>*', 'footer.site .cols>div'])
    all(g).forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight) return; el.style.setProperty('--d', (i % 4) * .11 + 's'); el.classList.add('rv'); io.observe(el) });

  // সংখ্যা গুনে ওঠা
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target); const n = +e.target.dataset.count, t0 = performance.now();
    (function step(t) { const k = Math.min(1, Math.max(0, t - t0) / 1500); e.target.textContent = bn(Math.round(n * (1 - (1 - k) ** 3))); k < 1 && requestAnimationFrame(step) })(t0);
  }), { threshold: .6 });
  all('[data-count]').forEach(e => co.observe(e));

  // শিরোনামের নিচে সোনালি সুতা বোনা
  const th = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('wv'), th.unobserve(e.target))), { threshold: .5 });
  all('.thread').forEach(e => th.observe(e));

  // কার্ডে মাউস ধরলে হালকা কাত হয়
  if (matchMedia('(hover:hover)').matches) document.addEventListener('pointermove', e => { const t = e.target.closest?.('.tile'); if (window._t && window._t !== t) window._t.style.transform = ''; window._t = t; if (!t) return; const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${y * -7}deg)`; t.style.setProperty('--mx', (x + .5) * 100 + '%'); t.style.setProperty('--my', (y + .5) * 100 + '%') });

  // হিরো ছবিতে সোনালি কণা
  const pic = $('.pic'); if (pic) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'); pic.append(cv);
  let W, H, on = true; const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { W = pic.clientWidth; H = pic.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0) }; new ResizeObserver(size).observe(pic); size();
  const P = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.9, v: .012 + Math.random() * .03, s: Math.random() * 7 }));
  let last = 0; const loop = t => {
    if (!on) return; const dt = Math.min(.05, (t - last) / 1000); last = t; x.clearRect(0, 0, W, H);
    for (const p of P) { p.y -= p.v * dt; if (p.y < -.02) { p.y = 1.02; p.x = Math.random() } const a = .5 + .5 * Math.sin(t / 700 + p.s); x.globalAlpha = a * .85 * Math.min(1, p.y * 4); x.fillStyle = '#ffdf93'; x.beginPath(); x.arc((p.x + Math.sin(t / 2600 + p.s) * .02) * W, p.y * H, p.r, 0, 7); x.fill() }
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop) }).observe(pic); requestAnimationFrame(loop);

  // মাউস নড়লে ছবি হালকা নড়ে
  if (matchMedia('(hover:hover)').matches && !pic.classList.contains('fix')) pic.parentElement.addEventListener('pointermove', e => { const r = pic.getBoundingClientRect(); pic.style.transition = 'transform .5s ease-out'; pic.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * -14}px,${((e.clientY - r.top) / r.height - .5) * -10}px)` });
  }
}

// স্ক্রলের সাথে তিন ধাপের দৃশ্য বদলায়
const rit = $('#ritual');
if (rit) {
  const go = () => { const r = rit.getBoundingClientRect(), k = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))), n = Math.min(2, Math.floor(k * 3)); rit.dataset.n = n; rit.style.setProperty('--k', k) };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
}
// আজকের বাছাই: তারিখ বদলালে নিজে থেকে বদলায়
const day = $('#day');
if (day) {
  const p = pickOf(today()); if (day.dataset.id !== p.id) { day.dataset.id = p.id; $('#dp').innerHTML = scene(p); $('#dn').textContent = p.name; $('#dm').innerHTML = meta(p); $('#dt').textContent = dsc(p); const a = $('#da'); a.href = built(p) ? page(p) : '#'; a.dataset.p = p.id }
  $('#dc').innerHTML = price(p); $('#tip').textContent = tipOf(today());
}
// পরের পাতায় ছবিটি ভেসে যায় (যে ব্রাউজারে সম্ভব)
document.addEventListener('click', e => { const a = e.target.closest('a[data-p]'), im = a && a.closest('.card,.day')?.querySelector('.sc img:last-child'); if (im && !calm) im.style.viewTransitionName = 'pv' });
window.flyToBag = id => {
  const n = $('#n'); if (!n || calm) return;
  const bump = () => { n.style.animation = 'none'; n.offsetWidth; n.style.animation = 'bump .45s ease' };
  const from = all(`#pd[open] .tile img, .tile[data-p="${id}"] .sc img, #pdp .sc img`)[0]; if (!from) return bump();
  const a = from.getBoundingClientRect(), b = n.getBoundingClientRect(), f = from.cloneNode();
  f.style.cssText = `position:fixed;z-index:70;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;object-fit:contain;pointer-events:none;margin:0`; document.body.append(f);
  f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.08)`, opacity: .5 }], { duration: 750, easing: 'cubic-bezier(.5,-.1,.3,1)' }).onfinish = () => { f.remove(); bump() };
};
}
