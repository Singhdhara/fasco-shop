// Run with:  npm test   (starts the API on a random port with a throwaway database)
const os = require('os'), fs = require('fs'), path = require('path'), assert = require('assert');
process.env.NODE_ENV = 'test'; process.env.JWT_SECRET = 'test-secret'; process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'fasco-'));
process.env.ADMIN_EMAIL = 'admin@test.dev'; process.env.ADMIN_PASSWORD = 'AdminPass123';
let mail = ''; const log = console.log; console.log = (...a) => { const s = a.join(' '); if (s.includes('[DEV MAIL]')) mail = s; else log(...a); };
const app = require('./server');
const srv = app.listen(0), base = 'http://localhost:' + srv.address().port;
const jar = {}; // one cookie jar per "browser"
const call = async (who, method, url, body) => {
  const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...(jar[who] ? { Cookie: jar[who] } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const sc = r.headers.get('set-cookie'); if (sc) jar[who] = sc.split(';')[0].endsWith('=') ? '' : sc.split(';')[0];
  let d = {}; try { d = await r.json(); } catch (e) { } return { s: r.status, d };
};
let n = 0; const ok = (name, cond) => { assert(cond, 'FAILED: ' + name); n++; log('  ok  ' + name); };
(async () => {
  let r = await call('a', 'GET', '/api/health'); ok('health', r.s === 200);
  r = await call('a', 'GET', '/api/products'); ok('lists products', r.d.products.length === 10);
  r = await call('a', 'GET', '/api/products?min=20&max=30&sort=low'); ok('price filter + sort', r.d.products.every(p => p.price >= 20 && p.price <= 30) && r.d.products[0].price <= r.d.products[1].price);
  r = await call('a', 'POST', '/api/auth/signup', { first: 'A', last: 'B', email: 'bad', password: 'password1' }); ok('rejects bad email', r.s === 400);
  r = await call('a', 'POST', '/api/auth/signup', { first: 'Asha', last: 'Rao', email: 'Asha@Test.dev', password: 'short' }); ok('rejects short password', r.s === 400);
  r = await call('a', 'POST', '/api/auth/signup', { first: 'Asha', last: 'Rao', email: 'Asha@Test.dev', phone: '+91 98765 43210', password: 'password123' }); ok('signs up', r.s === 201 && r.d.user.email === 'asha@test.dev' && r.d.user.role === 'customer' && !('password_hash' in r.d.user));
  r = await call('a', 'GET', '/api/auth/me'); ok('session cookie works', r.s === 200 && r.d.user.first === 'Asha');
  r = await call('b', 'POST', '/api/auth/signup', { first: 'X', last: 'Y', email: 'asha@test.dev', password: 'password123' }); ok('blocks duplicate email', r.s === 409);
  await call('a', 'POST', '/api/auth/logout'); r = await call('a', 'GET', '/api/auth/me'); ok('logout clears session', r.s === 401);
  r = await call('a', 'POST', '/api/auth/login', { email: 'asha@test.dev', password: 'wrongpass1' }); ok('wrong password rejected', r.s === 401 && r.d.error === 'Invalid email or password.');
  r = await call('a', 'POST', '/api/auth/login', { email: 'nobody@test.dev', password: 'wrongpass1' }); ok('unknown email gives same error', r.s === 401 && r.d.error === 'Invalid email or password.');
  r = await call('a', 'POST', '/api/auth/login', { email: 'asha@test.dev', password: 'password123' }); ok('logs in', r.s === 200);
  // password reset
  r = await call('c', 'POST', '/api/auth/forgot', { email: 'nobody@test.dev' }); ok('forgot: unknown email looks identical', r.s === 200 && !mail);
  r = await call('c', 'POST', '/api/auth/forgot', { email: 'asha@test.dev' }); const code = (mail.match(/code is (\d{6})/) || [])[1]; ok('forgot: sends a 6-digit code', r.s === 200 && !!code);
  r = await call('c', 'POST', '/api/auth/confirm', { email: 'asha@test.dev', code: code === '000000' ? '111111' : '000000' }); ok('confirm: wrong code rejected', r.s === 400);
  r = await call('c', 'POST', '/api/auth/confirm', { email: 'asha@test.dev', code }); const token = r.d.token; ok('confirm: right code gives token', r.s === 200 && token && token.length === 64);
  r = await call('c', 'POST', '/api/auth/confirm', { email: 'asha@test.dev', code }); ok('confirm: code cannot be reused', r.s === 400);
  r = await call('c', 'POST', '/api/auth/reset', { token: 'x'.repeat(64), password: 'newpassword1' }); ok('reset: bad token rejected', r.s === 400);
  r = await call('c', 'POST', '/api/auth/reset', { token, password: 'newpassword1' }); ok('reset: sets new password', r.s === 200);
  r = await call('c', 'POST', '/api/auth/reset', { token, password: 'another12345' }); ok('reset: token is single use', r.s === 400);
  r = await call('d', 'POST', '/api/auth/login', { email: 'asha@test.dev', password: 'password123' }); ok('old password stops working', r.s === 401);
  r = await call('d', 'POST', '/api/auth/login', { email: 'asha@test.dev', password: 'newpassword1' }); ok('new password works', r.s === 200);
  // orders
  const ship = { country: 'India', first: 'Asha', last: 'Rao', address: '1 MG Road', city: 'Jhansi', zip: '284001' };
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship, items: [{ id: 'denim-jacket', qty: 2, color: 'Blue', size: 'M', price: 0.01 }] });
  ok('guest order: price comes from the server, not the browser', r.s === 201 && r.d.order.subtotal === 78 && r.d.order.shipping === 40 && r.d.order.total === 118);
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship, code: 'fasco10', wrap: true, items: [{ id: 'denim-jacket', qty: 1 }] });
  ok('discount code + gift wrap', r.s === 201 && r.d.order.discount === 3.9 && r.d.order.wrap === 10 && r.d.order.total === 85.1);
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship, items: [{ id: 'long-sleeve-coat', qty: 2 }] }); ok('free shipping from $150', r.s === 201 && r.d.order.shipping === 0 && r.d.order.total === 212);
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship, items: [{ id: 'denim-jacket', qty: 9 }] }); ok('refuses to oversell stock', r.s === 400 && /left/.test(r.d.error));
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship, items: [{ id: 'nope', qty: 1 }] }); ok('unknown product rejected', r.s === 400);
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship, items: [{ id: 'denim-jacket', qty: -1 }] }); ok('invalid quantity rejected', r.s === 400);
  r = await call('g', 'POST', '/api/orders', { email: 'guest@test.dev', ship: {}, items: [{ id: 'denim-jacket', qty: 1 }] }); ok('address required', r.s === 400);
  r = await call('d', 'POST', '/api/orders', { ship, items: [{ id: 'rounded-red-hat', qty: 1 }] }); ok('signed-in order uses account email', r.s === 201);
  r = await call('d', 'GET', '/api/orders/mine'); ok('my orders', r.s === 200 && r.d.orders.length === 1 && r.d.orders[0].items[0].name === 'Rounded Red Hat');
  // admin
  r = await call('g', 'GET', '/api/admin/stats'); ok('admin: anonymous blocked', r.s === 401);
  r = await call('d', 'GET', '/api/admin/stats'); ok('admin: customer blocked', r.s === 403);
  r = await call('adm', 'POST', '/api/auth/login', { email: 'admin@test.dev', password: 'AdminPass123' }); ok('admin logs in', r.s === 200 && r.d.user.role === 'admin');
  r = await call('adm', 'GET', '/api/admin/stats'); const st = r.d;
  ok('stats: totals and charts', r.s === 200 && st.orders === 4 && st.daily.length === 30 && st.recent.length === 4 && st.top.length > 0 && st.customers === 1);
  ok('stats: revenue adds up', Math.abs(st.revenue - (118 + 85.1 + 212 + 8 + 40)) < 0.01);
  r = await call('adm', 'GET', '/api/admin/orders'); const oid = r.d.orders[r.d.orders.length - 1].id; ok('admin orders list', r.s === 200 && r.d.total === 4 && r.d.orders[0].items.length > 0);
  let stock = (await call('a', 'GET', '/api/products/denim-jacket')).d.product.stock;
  r = await call('adm', 'PATCH', '/api/admin/orders/' + oid, { status: 'cancelled' }); const after = (await call('a', 'GET', '/api/products/denim-jacket')).d.product.stock;
  ok('cancelling an order restocks items', r.s === 200 && after === stock + 2);
  r = await call('adm', 'PATCH', '/api/admin/orders/' + oid, { status: 'bogus' }); ok('invalid status rejected', r.s === 400);
  r = await call('adm', 'POST', '/api/admin/products', { name: 'Test Scarf', price: 12.5, stock: 5, category: 'accessories', image: 'x.png' }); ok('admin creates product', r.s === 201 && r.d.product.id === 'test-scarf');
  r = await call('adm', 'PUT', '/api/admin/products/test-scarf', { price: 15 }); ok('admin edits product', r.s === 200 && r.d.product.price === 15);
  r = await call('adm', 'POST', '/api/admin/products', { name: '', price: -1, stock: 1, category: 'x' }); ok('product validation', r.s === 400);
  r = await call('adm', 'DELETE', '/api/admin/products/test-scarf'); r = await call('a', 'GET', '/api/products/test-scarf'); ok('delete hides product', r.s === 404);
  r = await call('adm', 'GET', '/api/admin/customers'); ok('customers list', r.s === 200 && r.d.customers[0].email === 'asha@test.dev');
  // static safety
  for (const p of ['/backend/src/db.js', '/backend/.env', '/data/fasco.db', '/.github/workflows/pages.yml', '/node_modules/express/package.json']) { const x = await fetch(base + p); ok('never serves ' + p, x.status === 404); }
  const home = await fetch(base + '/index.html'); ok('serves the website', home.status === 200);
  const hd = home.headers.get('content-security-policy'); ok('security headers set', !!hd && home.headers.get('x-content-type-options') === 'nosniff');
  log(`\nAll ${n} checks passed.`); srv.close(); process.exit(0);
})().catch(e => { log('\n' + e.message); srv.close(); process.exit(1); });
