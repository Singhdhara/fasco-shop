const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const A = f => `assets/${f}`;
const crop = img => { const [h, l, t, w] = img.dataset.c.split(','); Object.assign(img.style, { height: h + '%', left: l + '%', top: t + '%', width: w + '%' }); };
const cropImg = (f, c) => c ? `<img data-c="${c}" src="${A(f)}" alt="">` : `<img style="inset:0;width:100%;height:100%;object-fit:cover" src="${A(f)}" alt="">`;

/* ---------- data-driven markup ---------- */
const products = [
  ['Shiny Dress', 'images.png', '193.24,-50.08,-2.26,210.47', 'w wa'],
  ['White Dress', 'images1.png', 0, 'w d'],
  ['Long Dress', 'images2.png', '128.69,-20.08,0,140.16', 'w d'],
  ['Colorful Dress', 'images3.png', '145.91,-54.46,-22.96,158.92', 'w wa'],
  ['Full Sweater', 'images4.png', '108.39,-2.2,-0.07,115.43', 'w m ma'],
  ['White Shirt', 'images5.png', '128.96,-1.78,-3,140.47', 'w m ma d']
];
const cats = [["Men’s Fashion", 'm'], ["Women’s Fashion", 'w'], ['Women Accessories', 'wa'], ['Men Accessories', 'ma'], ['Discount Deals', 'd']];
const drawGrid = tag => {
  $('#grid').innerHTML = products.filter(p => p[3].split(' ').includes(tag)).map(p => `
  <article class="card"><div class="c">${cropImg(p[1], p[2])}</div>
   <div class="row nm"><div><small>Al Karam</small><h4>${p[0]}</h4></div><img src="${A('stars2.svg')}" width="95" height="19" alt="5 stars"></div>
   <div class="rv">(4.1k) Customer Reviews</div>
   <div class="row pr"><span>$95.50</span><small>Almost Sold Out</small></div></article>`).join('');
  document.querySelectorAll('#grid img[data-c]').forEach(crop);
};
$('#tabs').innerHTML = cats.map(c => `<button data-t="${c[1]}" class="${c[1] === 'w' ? 'on' : ''}">${c[0]}</button>`).join('');
drawGrid('w');
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  gsap.to('#grid', { opacity: 0, y: 14, duration: .2, onComplete: () => { drawGrid(b.dataset.t); gsap.to('#grid', { opacity: 1, y: 0, duration: .4 }); } });
});

const gal = [['image5.png', 320, 308, '212.55,-18.2,-30.84,136.41'], ['image7.png', 256, 380, '103.82,0,-0.24,100'], ['image10.png', 256, 308], ['image8.png', 256, 380], ['image11.png', 256, 308], ['image9.png', 256, 380, '100,-106.18,0,222.71'], ['image6.png', 320, 308, '100,-38.86,0,144.41']];
$('#gal').innerHTML = gal.map(g => `<div class="c" style="--w:${g[1]};height:${g[2]}px">${cropImg(g[0], g[3])}</div>`).join('');

const spots = [['Flat Cap', 619, 55, 514, 19, 0], ['Hugo Boss', 572, 236, 467, 200, 0], ['Santoni', 576, 508, 471, 472, 0], ['Suspender', 202, 167, 287, 133, 1], ['Hugo Boss', 158, 333, 243, 299, 1]];
$('#stage').insertAdjacentHTML('beforeend', spots.map(s => `<img class="pl" src="${A(s[5] ? 'point1.svg' : 'point.svg')}" style="left:${s[3]}px;top:${s[4]}px;${s[5] ? 'width:164px;transform:scaleX(-1)' : ''}" alt=""><span class="pt" style="left:${s[1]}px;top:${s[2]}px">${s[0]}</span>`).join(''));

const deal = [['image13.png', '100,-76.9,0,216.14', '01'], ['image14.png', '100,-41.59,0,196.02', '02'], ['image15.png', '148.15,-127.17,0,290.29', '03']];
const track = $('#track'), dots = $('#dots');
track.innerHTML = deal.map(d => `<div class="item"><div class="c">${cropImg(d[0], d[1])}</div><div class="off"><span>${d[2]} — Spring Sale</span><b>30% OFF</b></div></div>`).join('');
dots.innerHTML = deal.map(() => '<i></i>').join('');
let di = 0; const setDot = () => [...dots.children].forEach((d, i) => d.classList.toggle('on', i === di)); setDot();

const T = [
  ['Megen W.', 'UI Designer', 'Just what I was looking for. Thank you for making it painless, pleasant and most of all hassle free! All products are great.', 'image.png', '492.14,-129.27,-53.39,369.1'],
  ['James K.', 'Traveler', 'You won’t regret it. I would like to personally thank you for your outstanding product. Absolutely wonderful!', 'image4.png', '175.47,-61.14,-4.9,219.34'],
  ['Suzan B.', 'UI Designer', 'Items That I ordered were the best investment I ever made. I can’t say enough about your quality service.', 'image1.png', '220.96,-33.7,-19.73,176.85']
];
$('#tstage').innerHTML = T.map(t => `<div class="tc"><i class="bgs"></i><div class="c">${cropImg(t[3], t[4])}</div>
 <div class="td"><p>“${t[2]}”</p><img src="${A('stars2.svg')}" width="95" height="19" alt=""><hr><h4>${t[0]}</h4><span>${t[1]}</span></div></div>`).join('');
document.querySelectorAll('img[data-c]').forEach(crop);

/* ---------- countdown ---------- */
const end = Date.now() + ((2 * 24 + 6) * 3600 + 5 * 60 + 30) * 1000, p2 = n => String(n).padStart(2, '0');
setInterval(() => {
  let s = Math.max(0, (end - Date.now()) / 1000 | 0);
  $('#td').textContent = p2(s / 86400 | 0); $('#th').textContent = p2(s % 86400 / 3600 | 0);
  $('#tm').textContent = p2(s % 3600 / 60 | 0); $('#ts').textContent = p2(s % 60);
}, 1000);

/* ---------- scale the 1920px spotlight stage on small screens ---------- */
const fit = () => { const s = Math.min(1, innerWidth / 1920); $('#stage').style.transform = `scale(${s})`; $('.spot').style.height = 570 * s + 'px'; };
fit(); addEventListener('resize', fit);

/* ---------- deals carousel (GSAP) ---------- */
let busy = false;
const sz = () => { const f = track.firstElementChild, n = track.children[1]; return { bw: f.offsetWidth, bh: f.offsetHeight, sw: n.offsetWidth, sh: n.offsetHeight }; };
$('#dnext').onclick = () => {
  if (busy) return; busy = true;
  const [a, b] = track.children; const S = sz();
  gsap.timeline({ defaults: { duration: .6, ease: 'power3.inOut' }, onComplete: () => { track.append(a); gsap.set([a, b], { clearProps: 'all' }); di = (di + 1) % deal.length; setDot(); busy = false; } })
    .to(a, { width: 0, marginRight: -24, opacity: 0 }).to(b, { width: S.bw, height: S.bh }, 0);
};
$('#dprev').onclick = () => {
  if (busy) return; busy = true;
  const last = track.lastElementChild, first = track.firstElementChild; const S = sz();
  gsap.set(first, { width: S.bw, height: S.bh }); gsap.set(last, { width: 0, marginRight: -24, opacity: 0 }); track.prepend(last);
  gsap.timeline({ defaults: { duration: .6, ease: 'power3.inOut' }, onComplete: () => { gsap.set([last, first], { clearProps: 'all' }); di = (di + deal.length - 1) % deal.length; setDot(); busy = false; } })
    .to(last, { width: S.bw, height: S.bh, marginRight: 0, opacity: 1 }).to(first, { width: S.sw, height: S.sh }, 0);
};

/* ---------- testimonials carousel (GSAP) ---------- */
const cards = [...document.querySelectorAll('.tc')];
const getSlots = () => innerWidth < 900 ? [{ x: -innerWidth, scale: 1, zIndex: 1, opacity: 0 }, { x: 0, scale: 1, zIndex: 3, opacity: 1 }, { x: innerWidth, scale: 1, zIndex: 1, opacity: 0 }] : [{ x: -397, scale: .748, zIndex: 1, opacity: 1 }, { x: 0, scale: 1, zIndex: 3, opacity: 1 }, { x: 396, scale: .748, zIndex: 1, opacity: 1 }];
let off = 0;
const place = (animate = true) => { const sl = getSlots(); cards.forEach((c, i) => gsap[animate ? 'to' : 'set'](c, { ...sl[(i + off) % 3], duration: .7, ease: 'power3.inOut' })); };
place(false); addEventListener('resize', () => place(false));
$('#tnext').onclick = () => { off = (off + 1) % 3; place(); };
$('#tprev').onclick = () => { off = (off + 2) % 3; place(); };

/* ---------- intro + scroll motion (GSAP) ---------- */
gsap.registerPlugin(ScrollTrigger);
if (!reduce) {
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.nav > *', { y: -30, opacity: 0, stagger: .1, duration: .7 })
    .from('.hb', { y: 70, opacity: 0, stagger: .12, duration: .9 }, '-=.4')
    .from('.cut', { y: 140, duration: 1.1 }, '-=.8')
    .from('.line b', { yPercent: 110, stagger: .12, duration: .9 }, '-=.9')
    .from('.htxt p, .htxt .btn', { y: 20, opacity: 0, stagger: .1, duration: .6 }, '-=.4')
    .from('.cart, .scroll', { scale: 0, duration: .5, ease: 'back.out(2)' }, '-=.3');
  gsap.to('.cut', { y: -10, repeat: -1, yoyo: true, duration: 3, ease: 'sine.inOut', delay: 2 });
  gsap.utils.toArray('.gal .c').forEach((el, i) => gsap.fromTo(el.firstElementChild, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, scrub: true } }));
  gsap.from('.card', { y: 60, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#grid', start: 'top 80%', once: true } });
  document.querySelectorAll('.btn').forEach(b => {
    const x = gsap.quickTo(b, 'x', { duration: .4 }), y = gsap.quickTo(b, 'y', { duration: .4 });
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .25); });
    b.addEventListener('mouseleave', () => { x(0); y(0); });
  });
}

/* ---------- particles.js ---------- */
const pcfg = o => ({ particles: { number: { value: 45, density: { enable: true, value_area: 900 } }, color: { value: '#484848' }, shape: { type: 'circle' }, opacity: { value: .18 }, size: { value: 3, random: true }, line_linked: { enable: true, distance: 150, color: '#484848', opacity: .1, width: 1 }, move: { enable: !reduce, speed: 1.2, out_mode: 'out' } }, interactivity: { detect_on: 'window', events: { onhover: { enable: true, mode: 'grab' } }, modes: { grab: { distance: 160, line_linked: { opacity: .25 } } } }, retina_detect: true, ...o });
if (window.particlesJS) { particlesJS('p1', pcfg()); particlesJS('p2', pcfg()); }

/* ---------- Three.js hero shape ---------- */
(function () {
  const host = $('#h3d'); if (!window.THREE || !host || reduce) return;
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); host.appendChild(r.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 50); cam.position.z = 6;
  const mat = o => new THREE.LineBasicMaterial({ color: 0x484848, transparent: true, opacity: o });
  const ico = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2, 1)), mat(.2));
  const knot = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.TorusKnotGeometry(.7, .2, 80, 10)), mat(.28));
  scene.add(ico, knot);
  const size = () => { const w = host.clientWidth, h = host.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  let mx = 0, my = 0; addEventListener('mousemove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  let on = true; new IntersectionObserver(([e]) => on = e.isIntersecting).observe(host);
  (function loop() {
    requestAnimationFrame(loop); if (!on) return;
    ico.rotation.y += .003; ico.rotation.x += (my * .8 - ico.rotation.x) * .04; ico.rotation.z += (mx * .5 - ico.rotation.z) * .04;
    knot.rotation.x -= .006; knot.rotation.y += .008;
    r.render(scene, cam);
  })();
})();

/* ---------- mobile menu ---------- */
$('.burger').onclick = () => $('.links').classList.toggle('open');
document.querySelectorAll('.links a').forEach(a => a.addEventListener('click', () => $('.links').classList.remove('open')));

/* ---------- spotlight hotspots: pop in when the section is visible ---------- */
const spotEl = $('.spot');
document.querySelectorAll('.pt').forEach((p, i) => p.style.transitionDelay = i * .12 + 's');
new IntersectionObserver((e, o) => {
  if (!e[0].isIntersecting) return;
  spotEl.classList.add('in'); o.disconnect();
  setTimeout(() => document.querySelectorAll('.pt').forEach(p => p.style.transitionDelay = ''), 1200);
}, { threshold: .1 }).observe(spotEl);
