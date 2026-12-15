const $ = s => document.querySelector(s), money = n => '$' + n.toFixed(2), C = FascoCart;
document.querySelectorAll('img[data-c]').forEach(i => { const [h, l, t, w] = i.dataset.c.split(','); Object.assign(i.style, { height: h + '%', left: l + '%', top: t + '%', width: w + '%' }); });
$('.burger').onclick = () => $('.links').classList.toggle('open');
let disc = 0;
const calc = () => {
  const st = C.get(), sub = st.items.reduce((s, i) => s + i.price * i.qty, 0), wrap = st.wrap && st.items.length ? C.WRAP : 0;
  const d = +(sub * disc).toFixed(2), ship = !st.items.length || sub >= C.FREE ? 0 : 40;
  return { st, sub, wrap, d, ship, total: sub + wrap - d + ship };
};
const render = () => {
  const { st, sub, wrap, d, ship, total } = calc();
  $('#items').innerHTML = st.items.length ? st.items.map(i => `<div class="ci"><div class="c"><div class="in"><img src="assets/${i.img}" style="position:absolute;max-width:none;height:100%;left:-50.05%;top:0;width:200.11%" alt=""></div><span class="qb">${i.qty}</span></div>
    <div class="meta"><div><h4>${i.name}</h4><p>${i.color}${i.size ? ' / ' + i.size : ''}</p></div><b>${money(i.price * i.qty)}</b></div></div>`).join('') : '<p class="dmsg">Your cart is empty. <a href="shop.html" style="text-decoration:underline">Continue shopping</a></p>';
  $('#pr3').innerHTML = `<div><span>Subtotal</span><span>${money(sub)}</span></div>${wrap ? `<div><span>Gift wrap</span><span>${money(wrap)}</span></div>` : ''}${d ? `<div><span>Discount</span><span>-${money(d)}</span></div>` : ''}<div><span>Shipping</span><span>${ship ? money(ship) : 'Free'}</span></div><div><span>Total</span><span>${money(total)}</span></div>`;
  $('#pay').disabled = !st.items.length;
};
C.on(render); render();
$('#apply').onclick = () => {
  const v = $('#code').value.trim().toUpperCase(), m = $('#dmsg');
  disc = v === 'FASCO10' ? .1 : 0; m.className = 'dmsg ' + (disc ? 'ok' : 'no');
  m.textContent = disc ? 'Code applied: 10% off.' : (v ? 'Invalid discount code.' : 'Enter a code first.'); render();
};
const f = $('#cf');
f.card.oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); };
f.exp.oninput = e => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; };
f.cvc.oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); };
const luhn = n => { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; };
f.addEventListener('submit', async e => {
  e.preventDefault(); const bad = [], v = n => f[n].value.trim();
  ['email', 'country', 'first', 'last', 'address', 'city', 'zip', 'card', 'exp', 'cvc', 'holder'].forEach(n => f[n].classList.remove('bad'));
  if (!/^\S+@\S+\.\S+$/.test(v('email'))) bad.push('email');
  ['country', 'first', 'last', 'address', 'city', 'zip', 'holder'].forEach(n => { if (!v(n)) bad.push(n); });
  const num = v('card').replace(/\s/g, ''); if (num.length < 13 || !luhn(num)) bad.push('card');
  const m = v('exp').match(/^(\d{2})\/(\d{2})$/), now = new Date();
  if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1]) <= now) bad.push('exp');
  if (!/^\d{3,4}$/.test(v('cvc'))) bad.push('cvc');
  const err = $('#err'); err.hidden = !bad.length;
  if (bad.length) { bad.forEach(n => f[n].classList.add('bad')); err.textContent = 'Please check the highlighted fields.'; f[bad[0]].focus(); return; }
  const { st } = calc(), btn = $('#pay'); btn.disabled = true;
  // Card details stay in this browser and are never sent. The server re-prices the order itself.
  const res = await FascoAPI.post('/orders', { email: v('email'), wrap: st.wrap, code: disc ? $('#code').value.trim() : '',
    ship: { country: v('country'), first: v('first'), last: v('last'), address: v('address'), city: v('city'), zip: v('zip') },
    items: st.items.map(i => ({ id: i.id, qty: i.qty, color: i.color, size: i.size })) });
  btn.disabled = false;
  if (!res.ok) { err.hidden = false; err.textContent = res.error; return; }
  st.items = []; st.wrap = false; C.save();
  f.innerHTML = `<div class="thanks"><h2>Thank you!</h2><p>Order <b>${res.order.code}</b> received. Total ${money(res.order.total)}.</p><a class="btn" href="shop.html">Continue Shopping</a></div>`;
  scrollTo({ top: 0, behavior: 'smooth' });
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from('.cot, .cf > *, .cr > *', { y: 20, opacity: 0, stagger: .04, duration: .5, ease: 'power3.out' });
