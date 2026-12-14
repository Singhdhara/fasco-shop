(() => {
  const KEY = 'fasco-cart', FREE = 150, WRAP = 10, money = n => '$' + n.toFixed(2);
  let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  st = st && st.items ? st : { items: [], wrap: false };
  const subs = [];
  const badge = () => { const n = st.items.reduce((a, i) => a + i.qty, 0); document.querySelectorAll('.tools').forEach(t => { let b = t.querySelector('.cb'); if (!b) { b = document.createElement('span'); b.className = 'cb'; t.appendChild(b); } b.textContent = n; b.hidden = !n; }); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } badge(); subs.forEach(f => f(st)); };
  document.body.insertAdjacentHTML('beforeend', `<div class="mc-ov" id="mcOv"></div>
  <aside class="mc" id="mc" aria-hidden="true" aria-label="Shopping cart">
   <div class="mc-h"><h2>Shopping Cart</h2><button data-a="close" aria-label="Close cart"><img src="assets/cancel.svg" alt=""></button></div>
   <p class="mc-ship" id="mcShip"></p><div class="mc-items" id="mcItems"></div>
   <label class="mc-wrap"><input type="checkbox" id="mcWrap"><span>For <b>${money(WRAP)}</b> Please Wrap The Product</span></label>
   <div class="mc-sub"><span>Subtotal</span><span id="mcSub"></span></div>
   <a class="btn" href="checkout.html" id="mcCo">Checkout</a><a class="mc-vc" href="cart.html">View Cart</a></aside>`);
  const $ = s => document.querySelector(s), box = $('#mc'), ov = $('#mcOv');
  const render = () => {
    const sub = st.items.reduce((s, i) => s + i.price * i.qty, 0), left = FREE - sub;
    $('#mcShip').innerHTML = left > 0 ? `Buy <b>${money(left)}</b> more and get <b>free shipping</b>` : 'You’ve got <b>free shipping</b>!';
    $('#mcItems').innerHTML = st.items.length ? st.items.map((i, k) => `<div class="mc-it">
      <div class="c mc-img"><img src="assets/${i.img}" style="height:100%;left:-50.05%;top:0;width:200.11%" alt=""></div>
      <div><h3>${i.name}</h3><p class="g">Color : ${i.color}${i.size ? ' · Size : ' + i.size : ''}</p><p>${money(i.price)}</p>
      <div class="mc-q"><button data-a="-" data-k="${k}" aria-label="Less">−</button><span>${String(i.qty).padStart(2, '0')}</span><button data-a="+" data-k="${k}" aria-label="More">+</button></div></div>
      <button class="mc-x" data-a="x" data-k="${k}" aria-label="Remove">×</button></div>`).join('') : '<p class="mc-empty">Your cart is empty.</p>';
    $('#mcWrap').checked = st.wrap; $('#mcSub').textContent = money(sub + (st.wrap && st.items.length ? WRAP : 0));
  };
  const open = () => { render(); box.classList.add('open'); ov.classList.add('open'); box.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; };
  const close = () => { box.classList.remove('open'); ov.classList.remove('open'); box.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, k = +b.dataset.k;
    if (a === 'close') return close();
    if (a === '+') st.items[k].qty++; if (a === '-') st.items[k].qty = Math.max(1, st.items[k].qty - 1); if (a === 'x') st.items.splice(k, 1);
    save(); render();
  });
  $('#mcWrap').onchange = e => { st.wrap = e.target.checked; save(); render(); };
  ov.onclick = close; addEventListener('keydown', e => e.key === 'Escape' && close());
  document.querySelectorAll('[data-cart]').forEach(el => { el.style.cursor = 'pointer'; el.addEventListener('click', e => { e.preventDefault(); open(); }); });
  badge();
  window.FascoCart = {
    get: () => st, on: f => subs.push(f), save, FREE, WRAP,
    open, close, add(it) {
      const f = st.items.find(x => x.id === it.id && x.color === it.color && x.size === it.size);
      f ? f.qty += it.qty : st.items.push(it); save(); open();
    }
  };
})();
