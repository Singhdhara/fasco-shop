const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const A = f => `assets/${f}`, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const crop = i => { const [h, l, t, w] = i.dataset.c.split(','); Object.assign(i.style, { height: h + '%', left: l + '%', top: t + '%', width: w + '%' }); };
const pic = (f, c) => c ? `<img data-c="${c}" src="${A(f)}" alt="">` : `<img style="inset:0;width:100%;height:100%;object-fit:cover" src="${A(f)}" alt="">`;
const $$$ = s => $$(s).forEach(crop);

/* ---------- products ---------- */
// name, price, old price, image, crop, swatches, sold out
const P = [
  ['Rounded Red Hat', 8, 0, 'shop1.png', '100,-91.42,0,222.01', ['#ffd700', '#000']],
  ['Linen-blend Shirt', 17, 0, 'shop2.png', '111.77,-24.5,-0.62,149.01', ['#8db4d2', '#ffd1dc'], 1],
  ['Long-sleeve Coat', 106, 0, 'shop3.png', '100,-15.43,0,187.2', ['#ebe6db', '#c1e1c1']],
  ['Boxy Denim Hat', 25, 0, 'shop4.png', '100,-40.64,0,200.11', ['#b1c5d4', '#063e66']],
  ['Linen Plain Top', 25, 0, 'shop5.png', '129.7,-63.83,-6.27,227.67', ['#c1e1c1', 'img']],
  ['Oversized T-shirt', 11, 14, 'shop6.png', '100,-50.05,0,200.11', ['#ffd1dc', '#c6aec7', '#fff']],
  ['Polarised Sunglasses', 18, 21, 'shop7.png', '100,-64.88,0,200.11', ['#000', '#836953']],
  ['Rockstar Jacket', 22, 0, 'shop8.png', 0, ['#c6aec7', '#bedce3']],
  ['Dotted Black Dress', 20, 0, 'shop9.png', '107.75,-78.04,-7.75,215.19', ['#063e66', '#000', '#b1c5d4']]
];
const $p = n => '$' + n.toFixed(2);
const card = p => `<article class="pc"><a class="c pimg" href="product.html" aria-label="${p[0]}">${pic(p[3], p[4])}${p[6] ? '<span class="sold">Sold<br>Out</span>' : ''}</a>
  <h3><a href="product.html">${p[0]}</a></h3><div class="pp">${p[2] ? `<b>${$p(p[1])}</b><s>${$p(p[2])}</s>` : $p(p[1])}</div>
  <div class="sws">${p[5].map((c, i) => `<i class="sw${i ? '' : ' on'}" style="background:${c === 'img' ? `url(${A('swatch.png')})` : c}"></i>`).join('')}</div></article>`;

let cols = 3, sort = 'best', range = null;
const draw = (anim = true) => {
  let l = P.filter(p => !range || (p[1] >= range[0] && p[1] <= range[1]));
  if (sort === 'low') l = [...l].sort((a, b) => a[1] - b[1]);
  if (sort === 'high') l = [...l].sort((a, b) => b[1] - a[1]);
  if (sort === 'az') l = [...l].sort((a, b) => a[0].localeCompare(b[0]));
  $('#pg').innerHTML = l.map(card).join(''); $('#none').hidden = !!l.length;
  $('#pg').style.setProperty('--cols', cols); $$$('#pg img[data-c]');
  if (anim && !reduce) gsap.from('.pc', { y: 30, opacity: 0, stagger: .05, duration: .5, ease: 'power3.out' });
};
$('#pg').addEventListener('click', e => { const s = e.target.closest('.sw'); if (!s) return; $$('.sw', s.parentNode).forEach(x => x.classList.toggle('on', x === s)); });
$('#sort').onchange = e => { sort = e.target.value; draw(); };

/* ---------- sidebar filters ---------- */
const ranges = [['$0-$50', 0, 50], ['$50-$100', 50, 100], ['$100-$150', 100, 150], ['$150-$200', 150, 200], ['$300-$400', 300, 400]];
const colors = ['#ff6c6c', '#ff7629', '#fff06c', '#9bff6c', '#6cff9e', '#6cffdc', '#6cb9ff', '#6cf6ff', '#6ca7ff', '#6c7bff', '#8a6cff', '#b66cff', '#fc6cff', '#ff6c6c'];
const list = (a, c = '') => `<div class="ls ${c}">${a.map(x => `<div>${x}</div>`).join('')}</div>`;
$('#side').innerHTML = `<h3 id="ft">Filters</h3><div class="fb">
 <div class="fg"><h4>Size</h4><div class="sz">${['S', 'M', 'L', 'XL'].map(s => `<button>${s}</button>`).join('')}</div></div>
 <div class="fg"><h4>Colors</h4><div class="cl">${colors.map(c => `<i style="--c:${c}"></i>`).join('')}</div></div>
 <div class="fg"><h4>Prices</h4><div class="ls" id="pr">${ranges.map((r, i) => `<div data-i="${i}">${r[0]}</div>`).join('')}</div></div>
 <div class="fg"><h4>Brands</h4>${list(['Minimog', 'Retrolie', 'Abby', 'Brook', 'Learts', 'Vagabond'], 't')}</div>
 <div class="fg"><h4>Collections</h4>${list(['All products', 'Best sellers', 'New arrivals', 'Accessories'])}</div>
 <div class="fg"><h4>Tags</h4>${list(['Fashion', 'Hats', 'Sandal', 'Belt', 'Bags', 'Snacker', 'Denim', 'Minimog', 'Vagabond', 'Sunglasses', 'Beachwear'], 't')}</div></div>`;
$('#ft').onclick = () => $('#side').classList.toggle('open');
$('#side').addEventListener('click', e => {
  const t = e.target;
  if (t.matches('.sz button')) t.classList.toggle('on');
  else if (t.matches('.cl i')) t.classList.toggle('on');
  else if (t.closest('#pr') && t.dataset.i !== undefined) {
    const on = t.classList.contains('on'); $$('#pr div').forEach(d => d.classList.remove('on'));
    if (!on) t.classList.add('on'); range = on ? null : ranges[t.dataset.i].slice(1); draw();
  } else if (t.closest('.ls') && !t.closest('#pr') && t.matches('.ls div')) t.classList.toggle('on');
});

/* ---------- view style + pagination ---------- */
const vi = [['v1.svg', 2], ['v2.svg', 1], ['v3.svg', 3], ['v4.svg', 4], ['v5.svg', 5]];
$('#vs').innerHTML = vi.map(v => `<button data-c="${v[1]}" class="${v[1] === 3 ? 'on' : ''}" aria-label="${v[1]} columns"><img src="${A(v[0])}" alt=""></button>`).join('');
$('#vs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#vs button').forEach(x => x.classList.toggle('on', x === b)); cols = +b.dataset.c; draw(false); };
$('#pag').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.textContent !== '»') { $$('#pag button').forEach(x => x.classList.toggle('on', x === b)); } draw(); scrollTo({ top: $('.shop').offsetTop - 20, behavior: 'smooth' }); };
draw(false);

/* ---------- gallery + spotlight ---------- */
const gal = [['image5.png', 320, 308, '212.55,-18.2,-30.84,136.41'], ['image7.png', 256, 380, '103.82,0,-0.24,100'], ['image10.png', 256, 308], ['image8.png', 256, 380], ['image11.png', 256, 308], ['image9.png', 256, 380, '100,-106.18,0,222.71'], ['image6.png', 320, 308, '100,-38.86,0,144.41']];
$('#gal').innerHTML = gal.map(g => `<div class="c" style="--w:${g[1]};height:${g[2]}px">${pic(g[0], g[3])}</div>`).join('');
const spots = [['Flat Cap', 619, 55, 514, 19, 0], ['Hugo Boss', 572, 236, 467, 200, 0], ['Santoni', 576, 508, 471, 472, 0], ['Suspender', 202, 167, 287, 133, 1], ['Hugo Boss', 158, 333, 243, 299, 1]];
$('#stage').insertAdjacentHTML('beforeend', spots.map(s => `<img class="pl" src="${A(s[5] ? 'point1.svg' : 'point.svg')}" style="left:${s[3]}px;top:${s[4]}px;${s[5] ? 'width:164px;transform:scaleX(-1)' : ''}" alt=""><span class="pt" style="left:${s[1]}px;top:${s[2]}px">${s[0]}</span>`).join(''));
$$$('img[data-c]');
const fit = () => { const s = Math.min(1, innerWidth / 1920); $('#stage').style.transform = `scale(${s})`; $('.spot').style.height = 570 * s + 'px'; };
fit(); addEventListener('resize', fit);
const spotEl = $('.spot'); $$('.pt').forEach((p, i) => p.style.transitionDelay = i * .12 + 's');
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; spotEl.classList.add('in'); o.disconnect(); setTimeout(() => $$('.pt').forEach(p => p.style.transitionDelay = ''), 1200); }, { threshold: .1 }).observe(spotEl);

/* ---------- menu + intro motion ---------- */
$('.burger').onclick = () => $('.links').classList.toggle('open');
if (!reduce) gsap.from('.nav > *, .ptitle, .bc, .fside > *', { y: 24, opacity: 0, stagger: .06, duration: .7, ease: 'power3.out' });
