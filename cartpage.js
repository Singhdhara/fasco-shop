const $ = s => document.querySelector(s), money = n => '$' + n.toFixed(2), C = FascoCart;
document.querySelectorAll('img[data-c]').forEach(i => { const [h, l, t, w] = i.dataset.c.split(','); Object.assign(i.style, { height: h + '%', left: l + '%', top: t + '%', width: w + '%' }); });
$('.burger').onclick = () => $('.links').classList.toggle('open');
const render = () => {
  const st = C.get();
  if (!st.items.length) { $('#ct').innerHTML = '<p class="empty">Your cart is empty. <a href="shop.html">Continue shopping</a></p>'; $('#cs').hidden = true; return; }
  $('#cs').hidden = false;
  $('#ct').innerHTML = '<div class="cr0"><span>Product</span><span>Price</span><span>Quantity</span><span>Total</span></div>' + st.items.map((i, k) => `<div class="crow">
    <div class="cprod"><div class="c cimg"><img src="assets/${i.img}" style="height:100%;left:-50.05%;top:0;width:200.11%" alt=""></div>
    <div><h3>${i.name}</h3><p>Color : ${i.color}${i.size ? ' · Size : ' + i.size : ''}</p><button class="rm" data-a="x" data-k="${k}">Remove</button></div></div>
    <div>${money(i.price)}</div>
    <div><div class="cq"><button data-a="-" data-k="${k}" aria-label="Less">-</button><span>${String(i.qty).padStart(2, '0')}</span><button data-a="+" data-k="${k}" aria-label="More">+</button></div></div>
    <div>${money(i.price * i.qty)}</div></div>`).join('');
  const sub = st.items.reduce((s, i) => s + i.price * i.qty, 0);
  $('#wrap').checked = st.wrap; $('#sub').textContent = money(sub + (st.wrap ? C.WRAP : 0));
};
$('#ct').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const st = C.get(), k = +b.dataset.k, a = b.dataset.a;
  if (a === '+') st.items[k].qty++; if (a === '-') st.items[k].qty = Math.max(1, st.items[k].qty - 1); if (a === 'x') st.items.splice(k, 1);
  C.save();
});
$('#wrap').onchange = e => { C.get().wrap = e.target.checked; C.save(); };
C.on(render); render();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from('.ptitle, .bc, .crow, .cs', { y: 24, opacity: 0, stagger: .08, duration: .6, ease: 'power3.out' });
