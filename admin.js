const router = require('express').Router(), db = require('./db');
const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], CATS = ['women', 'men', 'accessories'];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

router.get('/stats', (req, res) => {
  const live = "status!='cancelled'", one = q => db.prepare(q).get();
  const t = one(`SELECT COALESCE(SUM(total),0) revenue, COUNT(*) orders FROM orders WHERE ${live}`);
  const week = one(`SELECT COALESCE(SUM(total),0) revenue, COUNT(*) orders FROM orders WHERE ${live} AND created_at>=datetime('now','-7 day')`);
  const prev = one(`SELECT COALESCE(SUM(total),0) revenue, COUNT(*) orders FROM orders WHERE ${live} AND created_at>=datetime('now','-14 day') AND created_at<datetime('now','-7 day')`);
  const rows = db.prepare(`SELECT date(created_at) d, SUM(total) revenue, COUNT(*) orders FROM orders WHERE ${live} AND created_at>=date('now','-29 day') GROUP BY d`).all();
  const by = Object.fromEntries(rows.map(r => [r.d, r])), daily = [];
  for (let i = 29; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); daily.push({ date: d, revenue: by[d] ? by[d].revenue : 0, orders: by[d] ? by[d].orders : 0 }); }
  res.json({
    revenue: t.revenue, orders: t.orders, customers: one("SELECT COUNT(*) n FROM users WHERE role='customer'").n,
    products: one('SELECT COUNT(*) n FROM products WHERE active=1').n, lowStock: db.prepare('SELECT id,name,stock FROM products WHERE active=1 AND stock<=10 ORDER BY stock').all(),
    week: { revenue: week.revenue, orders: week.orders, prevRevenue: prev.revenue, prevOrders: prev.orders }, daily,
    recent: db.prepare('SELECT id,code,email,total,status,created_at FROM orders ORDER BY id DESC LIMIT 8').all(),
    top: db.prepare(`SELECT oi.product_id id, oi.name, SUM(oi.qty) sold, SUM(oi.qty*oi.price) revenue FROM order_items oi JOIN orders o ON o.id=oi.order_id WHERE o.${live} GROUP BY oi.product_id ORDER BY sold DESC LIMIT 5`).all()
  });
});
router.get('/orders', (req, res) => {
  const { status } = req.query, page = Math.max(1, +req.query.page || 1), per = 20, w = [], a = [];
  if (status) { if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' }); w.push('status=?'); a.push(status); }
  const where = w.length ? 'WHERE ' + w.join(' AND ') : '';
  const total = db.prepare(`SELECT COUNT(*) n FROM orders ${where}`).get(...a).n;
  const orders = db.prepare(`SELECT id,code,email,total,status,created_at,ship_json FROM orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...a, per, (page - 1) * per);
  const it = db.prepare('SELECT name,price,qty,color,size FROM order_items WHERE order_id=?');
  res.json({ total, page, per, orders: orders.map(o => ({ ...o, ship: JSON.parse(o.ship_json || '{}'), ship_json: undefined, items: it.all(o.id) })) });
});
router.patch('/orders/:id', (req, res) => {
  const { status } = req.body || {}; if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' });
  const o = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id); if (!o) return res.status(404).json({ error: 'Order not found.' });
  db.transaction(() => {
    if (status === 'cancelled' && o.status !== 'cancelled') db.prepare('SELECT product_id,qty FROM order_items WHERE order_id=?').all(o.id).forEach(i => db.prepare('UPDATE products SET stock=stock+? WHERE id=?').run(i.qty, i.product_id));
    db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, o.id);
  })();
  res.json({ ok: true, status });
});
router.get('/customers', (req, res) => res.json({ customers: db.prepare(`SELECT u.id,u.first,u.last,u.email,u.phone,u.created_at, COUNT(o.id) orders, COALESCE(SUM(CASE WHEN o.status!='cancelled' THEN o.total END),0) spent FROM users u LEFT JOIN orders o ON o.user_id=u.id WHERE u.role='customer' GROUP BY u.id ORDER BY u.id DESC LIMIT 200`).all() }));
router.get('/products', (req, res) => res.json({ products: db.prepare('SELECT * FROM products ORDER BY created_at, rowid').all() }));
const checkProduct = b => {
  const name = typeof b.name === 'string' ? b.name.trim() : '', price = +b.price, stock = +b.stock;
  if (!name || name.length > 80) return 'Enter a product name.'; if (!(price >= 0) || price > 1e6) return 'Enter a valid price.';
  if (b.old_price != null && b.old_price !== '' && !(+b.old_price >= 0)) return 'Enter a valid old price.';
  if (!Number.isInteger(stock) || stock < 0) return 'Stock must be a whole number.'; if (!CATS.includes(b.category)) return 'Category must be one of: ' + CATS.join(', ');
  return null;
};
router.post('/products', (req, res) => {
  const b = req.body || {}, err = checkProduct(b); if (err) return res.status(400).json({ error: err });
  let id = slug(b.name) || 'product', n = 1; while (db.prepare('SELECT 1 FROM products WHERE id=?').get(id)) id = slug(b.name) + '-' + ++n;
  db.prepare('INSERT INTO products(id,name,price,old_price,image,category,stock) VALUES(?,?,?,?,?,?,?)').run(id, b.name.trim(), +b.price, b.old_price === '' || b.old_price == null ? null : +b.old_price, String(b.image || '').slice(0, 200), b.category, +b.stock);
  res.status(201).json({ product: db.prepare('SELECT * FROM products WHERE id=?').get(id) });
});
router.put('/products/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id); if (!p) return res.status(404).json({ error: 'Product not found.' });
  const b = { ...p, ...req.body }, err = checkProduct(b); if (err) return res.status(400).json({ error: err });
  db.prepare('UPDATE products SET name=?,price=?,old_price=?,image=?,category=?,stock=?,active=? WHERE id=?').run(b.name.trim(), +b.price, b.old_price === '' || b.old_price == null ? null : +b.old_price, String(b.image || '').slice(0, 200), b.category, +b.stock, b.active ? 1 : 0, p.id);
  res.json({ product: db.prepare('SELECT * FROM products WHERE id=?').get(p.id) });
});
router.delete('/products/:id', (req, res) => { const r = db.prepare('UPDATE products SET active=0 WHERE id=?').run(req.params.id); r.changes ? res.json({ ok: true }) : res.status(404).json({ error: 'Product not found.' }); });
module.exports = router;
