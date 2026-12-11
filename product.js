const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const A = f => `assets/${f}`, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const crop = i => { const [h, l, t, w] = i.dataset.c.split(','); Object.assign(i.style, { height: h + '%', left: l + '%', top: t + '%', width: w + '%' }); };
const pic = (f, c) => c ? `<img data-c="${c}" src="${A(f)}" alt="">` : `<img style="inset:0;width:100%;height:100%;object-fit:cover" src="${A(f)}" alt="">`;

/* ---------- gallery ---------- */
const G = [['pd1.png'], ['shop6.png', '100,-50.05,0,200.11'], ['pd3.png'], ['pd4.png'], ['pd5.png'], ['pd6.png'], ['pd7.png']];
$('#th7').innerHTML = G.map((g, i) => `<button class="${i === 1 ? 'on' : ''}" data-i="${i}" aria-label="Photo ${i + 1}"><div class="c">${pic(g[0], g[1])}</div></button>`).join('');
const show = i => { $('#main').innerHTML = pic(G[i][0], G[i][1]); $$('#main img[data-c]').forEach(crop); if (!reduce) gsap.from('#main img', { opacity: 0, scale: 1.04, duration: .45 }); $$('#th7 button').forEach((b, k) => b.classList.toggle('on', k === i)); };
$('#th7').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };
show(1);

/* ---------- options + add to cart ---------- */
let qty = 1, size = 'M', color = 'Blue';
$('#sizes').onclick = e => { const b = e.target.closest('button'); if (!b) return; size = b.textContent; $('#sizeL').textContent = size; $$('#sizes button').forEach(x => x.classList.toggle('on', x === b)); };
$('#cols').onclick = e => { const c = e.target.closest('i'); if (!c) return; color = c.dataset.n; $('#colL').textContent = color; $$('#cols i').forEach(x => x.classList.toggle('on', x === c)); };
$('#qm').onclick = () => { qty = Math.max(1, qty - 1); $('#qv').textContent = qty; };
$('#qp').onclick = () => { qty = Math.min(9, qty + 1); $('#qv').textContent = qty; };
$('#atc').onclick = () => FascoCart.add({ id: 'denim-jacket', name: 'Denim Jacket', price: 39, color, size, qty, img: 'shop6.png' });
$('#heart').onclick = e => e.currentTarget.classList.toggle('on');
$('#share').onclick = e => { e.preventDefault(); if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(() => { }); else navigator.clipboard && navigator.clipboard.writeText(location.href); };

/* ---------- countdowns ---------- */
const p2 = n => String(n).padStart(2, '0'), t0 = Date.now();
const saleEnd = t0 + ((5 * 60 + 59) * 60 + 47) * 1000, dealEnd = t0 + ((2 * 24 + 6) * 3600 + 5 * 60 + 30) * 1000;
setInterval(() => {
  let s = Math.max(0, (saleEnd - Date.now()) / 1000 | 0);
  $('#hc').innerHTML = [s / 86400 | 0, s % 86400 / 3600 | 0, s % 3600 / 60 | 0, s % 60].map(n => `<i>${p2(n)}</i>`).join(':');
  s = Math.max(0, (dealEnd - Date.now()) / 1000 | 0);
  $('#td').textContent = p2(s / 86400 | 0); $('#th').textContent = p2(s % 86400 / 3600 | 0); $('#tm').textContent = p2(s % 3600 / 60 | 0); $('#ts').textContent = p2(s % 60);
}, 1000);

/* ---------- People Also Loved carousel ---------- */
const deal = [['image13.png', '100,-76.9,0,216.14', '01'], ['image14.png', '100,-41.59,0,196.02', '02'], ['image15.png', '148.15,-127.17,0,290.29', '03']];
const track = $('#track'), dots = $('#dots');
track.innerHTML = deal.map(d => `<div class="item"><div class="c">${pic(d[0], d[1])}</div><div class="off"><span>${d[2]} — Spring Sale</span><b>30% OFF</b></div></div>`).join('');
dots.innerHTML = deal.map(() => '<i></i>').join('');
let di = 0, busy = false; const setDot = () => [...dots.children].forEach((d, k) => d.classList.toggle('on', k === di)); setDot();
const sz = () => { const f = track.firstElementChild, n = track.children[1]; return { bw: f.offsetWidth, bh: f.offsetHeight, sw: n.offsetWidth, sh: n.offsetHeight }; };
$('#dnext').onclick = () => {
  if (busy) return; busy = true; const [a, b] = track.children, S = sz();
  gsap.timeline({ defaults: { duration: .6, ease: 'power3.inOut' }, onComplete: () => { track.append(a); gsap.set([a, b], { clearProps: 'all' }); di = (di + 1) % deal.length; setDot(); busy = false; } })
    .to(a, { width: 0, marginRight: -24, opacity: 0 }).to(b, { width: S.bw, height: S.bh }, 0);
};
$('#dprev').onclick = () => {
  if (busy) return; busy = true; const last = track.lastElementChild, first = track.firstElementChild, S = sz();
  gsap.set(first, { width: S.bw, height: S.bh }); gsap.set(last, { width: 0, marginRight: -24, opacity: 0 }); track.prepend(last);
  gsap.timeline({ defaults: { duration: .6, ease: 'power3.inOut' }, onComplete: () => { gsap.set([last, first], { clearProps: 'all' }); di = (di + deal.length - 1) % deal.length; setDot(); busy = false; } })
    .to(last, { width: S.bw, height: S.bh, marginRight: 0, opacity: 1 }).to(first, { width: S.sw, height: S.sh }, 0);
};

/* ---------- spotlight, menu, misc ---------- */
const spots = [['Flat Cap', 619, 55, 514, 19, 0], ['Hugo Boss', 572, 236, 467, 200, 0], ['Santoni', 576, 508, 471, 472, 0], ['Suspender', 202, 167, 287, 133, 1], ['Hugo Boss', 158, 333, 243, 299, 1]];
$('#stage').insertAdjacentHTML('beforeend', spots.map(s => `<img class="pl" src="${A(s[5] ? 'point1.svg' : 'point.svg')}" style="left:${s[3]}px;top:${s[4]}px;${s[5] ? 'width:164px;transform:scaleX(-1)' : ''}" alt=""><span class="pt" style="left:${s[1]}px;top:${s[2]}px">${s[0]}</span>`).join(''));
$$('img[data-c]').forEach(crop);
const fit = () => { const s = Math.min(1, innerWidth / 1920); $('#stage').style.transform = `scale(${s})`; $('.spot').style.height = 570 * s + 'px'; };
fit(); addEventListener('resize', fit);
const spotEl = $('.spot'); $$('.pt').forEach((p, i) => p.style.transitionDelay = i * .12 + 's');
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; spotEl.classList.add('in'); o.disconnect(); setTimeout(() => $$('.pt').forEach(p => p.style.transitionDelay = ''), 1200); }, { threshold: .1 }).observe(spotEl);
setInterval(() => { const v = $('#viewers'); v.textContent = Math.max(12, +v.textContent + (Math.random() < .5 ? -1 : 1)); }, 4000);
$('.burger').onclick = () => $('.links').classList.toggle('open');
if (!reduce) gsap.from('.nav > *, .pd-g, .pd-i > *', { y: 24, opacity: 0, stagger: .04, duration: .6, ease: 'power3.out' });
