/* TASEER: shared script for every page. Plain JavaScript, no build step. */
/* 1. Business details: change these first. Phone in international format without + (92 for Pakistan). */
const BUSINESS = {
  name: "TASEER",
  city: "Karachi",
  whatsapp: '923001234567', // TODO: put the real WhatsApp number here
};
/* 2. Items and prices shown on the site (same order as on the pages). Numbers are rupees; text means "ask". */
const ITEMS = [["Oud Royale (100 ml)", 6500], ["Amber Musk (50 ml)", 3800], ["Rose Attar (12 ml)", 1500], ["White Oud Attar (6 ml)", 2200], ["Gift Box (3 x 30 ml)", 5900]];

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rs = n => 'Rs ' + Number(n).toLocaleString('en-PK');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wa = text => `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;
$$('[data-wa]').forEach(a => { a.href = wa(`Assalam o alaikum ${BUSINESS.name}, I have a question.`); a.target = '_blank'; a.rel = 'noopener'; });
const pre = new URLSearchParams(location.search).get('item');
if (pre !== null) $$('select[name=item]').forEach(s => { s.value = pre; });

/* Reveal on scroll (Oil Motion: content settles in once, never re-animates) */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -10% 0px' }) : null;
$$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

/* Run a canvas animation only while it is on screen (saves battery) */
function loop(canvas, draw) {
  if (!canvas || reduce) return;
  const ctx = canvas.getContext('2d'); let on = false, t0 = performance.now();
  const fit = () => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); canvas.width = r.width * d; canvas.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener('resize', fit);
  new IntersectionObserver(([x]) => { on = x.isIntersecting; if (on) requestAnimationFrame(tick); }).observe(canvas);
  function tick(now) { if (!on) return; const r = canvas.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height); draw(ctx, r.width, r.height, (now - t0) / 1000); requestAnimationFrame(tick); }
}
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

/* Day chips: the next days, labelled automatically */
$$('[data-days]').forEach(box => {
  const btns = $$('[data-day]', box);
  btns.forEach((b, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); b.dataset.date = d.toDateString(); b.textContent = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); });
  box.addEventListener('click', ev => { const b = ev.target.closest('[data-day]'); if (!b) return; btns.forEach(x => x.setAttribute('aria-pressed', x === b)); });
});
$$('[data-times]').forEach(box => box.addEventListener('click', ev => { const b = ev.target.closest('[data-time]'); if (!b) return; $$('[data-time]', box).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
const picked = (root, attr) => { const b = $(`[${attr}][aria-pressed=true]`, root); return b ? (attr === 'data-day' ? b.dataset.date : b.dataset.time) : ''; };
function need(form, names) { for (const n of names) { const el = form.elements[n]; if (!el.value.trim()) { $('[data-err]', form).textContent = 'Please fill in ' + n + '.'; el.focus(); return false; } } $('[data-err]', form).textContent = ''; return true; }
function itemName(i) { return ITEMS[i] ? ITEMS[i][0] : ''; }

const book = $('[data-book]');
if (book) book.addEventListener('submit', ev => {
  ev.preventDefault(); if (!need(book, ['name', 'phone'])) return;
  const day = picked(book, 'data-day'), time = picked(book, 'data-time');
  if (!time) { $('[data-err]', book).textContent = 'Please choose a time.'; return; }
  const f = book.elements;
  open(wa(`Booking request for ${BUSINESS.name}\nService: ${itemName(f.item.value)}\nDay: ${day}\nTime: ${time}\nName: ${f.name.value}\nPhone: ${f.phone.value}` + (f.notes.value ? `\nNotes: ${f.notes.value}` : '')), '_blank', 'noopener');
});
const quote = $('[data-quote]');
if (quote) quote.addEventListener('submit', ev => {
  ev.preventDefault(); if (!need(quote, ['name', 'phone'])) return; const f = quote.elements;
  open(wa(`Quote request for ${BUSINESS.name}\nInterested in: ${itemName(f.item.value)}\nName: ${f.name.value}\nPhone: ${f.phone.value}\nCity: ${f.city.value}` + (f.notes.value ? `\nDetails: ${f.notes.value}` : '')), '_blank', 'noopener');
});

/* Cart (kept in this browser with localStorage) */
const KEY = 'cart:' + BUSINESS.name;
const store = (() => { try { localStorage.setItem('t', '1'); return localStorage; } catch { const m = {}; return { getItem: k => m[k] || null, setItem: (k, v) => { m[k] = v; } }; } })(); // falls back to memory inside sandboxed previews
let cart = JSON.parse(store.getItem(KEY) || '{}');
const save = () => { store.setItem(KEY, JSON.stringify(cart)); drawCart(); };
function drawCart() {
  const ids = Object.keys(cart).filter(i => cart[i] > 0 && ITEMS[i]);
  const total = ids.reduce((s, i) => s + ITEMS[i][1] * cart[i], 0), count = ids.reduce((s, i) => s + cart[i], 0);
  $$('[data-cart-count]').forEach(el => { el.textContent = count; });
  $$('[data-cart-total]').forEach(el => { el.textContent = rs(total); });
  $$('[data-cart-lines]').forEach(box => {
    box.innerHTML = ids.length ? ids.map(i => `<div class="line"><span>${ITEMS[i][0]}</span><span class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="One less">-</button><b>${cart[i]}</b><button type="button" data-q="${i}" data-d="1" aria-label="One more">+</button></span></div>`).join('') : '<p class="muted">Your cart is empty.</p>';
  });
}
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-add]');
  if (a) { const i = a.dataset.add; cart[i] = (cart[i] || 0) + 1; save(); a.classList.add('done'); a.textContent = 'Added'; setTimeout(() => { a.classList.remove('done'); a.textContent = 'Add'; }, 1200); }
  const q = ev.target.closest('[data-q]');
  if (q) { const i = q.dataset.q; cart[i] = Math.max(0, (cart[i] || 0) + Number(q.dataset.d)); if (!cart[i]) delete cart[i]; save(); }
  if (ev.target.closest('[data-open-cart]')) toggleCart(true);
  if (ev.target.closest('[data-close-cart]') || ev.target.closest('[data-scrim]')) toggleCart(false);
});
function toggleCart(open) { const d = $('[data-drawer]'); if (!d) return; d.classList.toggle('open', open); d.setAttribute('aria-hidden', !open); $('[data-scrim]').classList.toggle('open', open); if (open) $('[data-close-cart]').focus(); }
addEventListener('keydown', ev => { if (ev.key === 'Escape') toggleCart(false); });
const checkout = $('[data-checkout]');
if (checkout) checkout.addEventListener('submit', ev => {
  ev.preventDefault();
  const ids = Object.keys(cart).filter(i => cart[i] > 0 && ITEMS[i]);
  if (!ids.length) { $('[data-err]', checkout).textContent = 'Your cart is empty. Add something first.'; return; }
  if (!need(checkout, ['name', 'phone', 'address'])) return;
  const f = checkout.elements, total = ids.reduce((s, i) => s + ITEMS[i][1] * cart[i], 0);
  const lines = ids.map(i => `- ${ITEMS[i][0]} x ${cart[i]} = ${rs(ITEMS[i][1] * cart[i])}`).join('\n');
  open(wa(`New order for ${BUSINESS.name}\n${lines}\nTotal: ${rs(total)}\n\nName: ${f.name.value}\nPhone: ${f.phone.value}\nAddress: ${f.address.value}`), '_blank', 'noopener');
});
drawCart();

/* Signature (Animate skill): one thread drawn across the hero */
loop($('[data-thread]'), (c, w, h, t) => {
  c.beginPath();
  for (let x = 0; x <= w; x += 6) { const y = h * .16 + Math.sin(x * .006 + t * .9) * h * .06 + Math.sin(x * .017 - t * .6) * 14; x ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.strokeStyle = css('--accent'); c.lineWidth = 2; c.stroke();
});
/* Oil Motion: vertical scroll moves the collection rail sideways (scrub) */
const outer = $('[data-rail]'), rail = $('.rail');
if (outer && rail && !reduce && matchMedia('(min-width: 861px)').matches) {
  const set = () => { const extra = rail.scrollWidth - rail.parentElement.clientWidth; outer.style.height = (innerHeight + Math.max(0, extra)) + 'px'; };
  set(); addEventListener('resize', set);
  addEventListener('scroll', () => { const r = outer.getBoundingClientRect(), extra = rail.scrollWidth - rail.parentElement.clientWidth; const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); rail.style.transform = `translateX(${-p * Math.max(0, extra)}px)`; }, { passive: true });
}
/* React Bits idea: spotlight follows the pointer on each card */
$$('.card').forEach(cd => cd.addEventListener('pointermove', ev => { const r = cd.getBoundingClientRect(); cd.style.setProperty('--mx', ev.clientX - r.left + 'px'); cd.style.setProperty('--my', ev.clientY - r.top + 'px'); }));