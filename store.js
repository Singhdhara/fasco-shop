const router = require('express').Router(), crypto = require('crypto'), db = require('./db');
const FREE_SHIP = 150, SHIP = 40, WRAP = 10, CODES = { FASCO10: 0.1 };
const money = n => Math.round(n * 100) / 100;

router.get('/products', (req, res) => {
  const { sort, min, max, q, category } = req.query, w = ['active=1'], a = [];
  if (min !== undefined && !isNaN(+min)) { w.push('price>=?'); a.push(+min); }
  if (max !== undefined && !isNaN(+max)) { w.push('price<=?'); a.push(+max); }
  if (category) { w.push('category=?'); a.push(String(category)); }
  if (q) { w.push('name LIKE ?'); a.push('%' + String(q).slice(0, 60) + '%'); }
  const order = { low: 'price ASC', high: 'price DESC', az: 'name ASC' }[sort] || 'created_at ASC, rowid ASC';
  res.json({ products: db.prepare(`SELECT id,name,price,old_price,image,category,stock FROM products WHERE ${w.join(' AND ')} ORDER BY ${order}`).all(...a) });
});
router.get('/products/:id', (req, res) => {
  const p = db.prepare('SELECT id,name,price,old_price,image,category,stock FROM products WHERE id=? AND active=1').get(req.params.id);
  p ? res.json({ product: p }) : res.status(404).json({ error: 'Product not found.' });
});

// Prices, stock, shipping and discounts are always recalculated here. The browser only says what and how many.
router.post('/orders', (req, res) => {
  const b = req.body || {}, items = Array.isArray(b.items) ? b.items : [];
  if (!items.length || items.length > 20) return res.status(400).json({ error: 'Your cart is empty.' });
  const email = (req.user ? req.user.email : String(b.email || '')).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  const s = b.ship || {}; for (const k of ['country', 'first', 'last', 'address', 'city', 'zip']) if (typeof s[k] !== 'string' || !s[k].trim() || s[k].length > 120) return res.status(400).json({ error: 'Please complete the delivery address.' });
  const ship = Object.fromEntries(['country', 'first', 'last', 'address', 'city', 'zip'].map(k => [k, s[k].trim()]));
  try {
    const out = db.transaction(() => {
      const lines = [], merged = new Map();
      for (const it of items) {
        const qty = +it.qty; if (typeof it.id !== 'string' || !Number.isInteger(qty) || qty < 1 || qty > 9) throw new Error('Invalid item in cart.');
        const key = [it.id, it.color || '', it.size || ''].join('|'); const m = merged.get(key);
        m ? m.qty += qty : merged.set(key, { id: it.id, qty, color: String(it.color || '').slice(0, 30), size: String(it.size || '').slice(0, 10) });
      }
      for (const it of merged.values()) {
        const p = db.prepare('SELECT * FROM products WHERE id=? AND active=1').get(it.id);
        if (!p) throw new Error('A product in your cart is no longer available.');
        if (p.stock < it.qty) throw new Error(`Only ${p.stock} left of ${p.name}.`);
        lines.push({ p, ...it });
      }
      const perProduct = {}; lines.forEach(l => perProduct[l.p.id] = (perProduct[l.p.id] || 0) + l.qty);
      for (const l of lines) if (l.p.stock < perProduct[l.p.id]) throw new Error(`Only ${l.p.stock} left of ${l.p.name}.`);
      const subtotal = money(lines.reduce((t, l) => t + l.p.price * l.qty, 0)), wrap = b.wrap ? WRAP : 0;
      const rate = CODES[String(b.code || '').trim().toUpperCase()] || 0, discount = money(subtotal * rate);
      const shipping = subtotal >= FREE_SHIP ? 0 : SHIP, total = money(subtotal + wrap - discount + shipping);
      let code; do code = 'FA' + crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6); while (db.prepare('SELECT 1 FROM orders WHERE code=?').get(code));
      const id = db.prepare('INSERT INTO orders(code,user_id,email,ship_json,subtotal,wrap,discount,shipping,total) VALUES(?,?,?,?,?,?,?,?,?)').run(code, req.user ? req.user.id : null, email, JSON.stringify(ship), subtotal, wrap, discount, shipping, total).lastInsertRowid;
      for (const l of lines) {
        db.prepare('INSERT INTO order_items(order_id,product_id,name,price,qty,color,size) VALUES(?,?,?,?,?,?,?)').run(id, l.p.id, l.p.name, l.p.price, l.qty, l.color, l.size);
        db.prepare('UPDATE products SET stock=stock-? WHERE id=?').run(l.qty, l.p.id);
      }
      return { code, subtotal, wrap, discount, shipping, total, status: 'pending' };
    })();
    res.status(201).json({ order: out });
  } catch (e) { res.status(400).json({ error: e.message }); }
});
router.get('/orders/mine', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Please sign in.' });
  const orders = db.prepare('SELECT id,code,subtotal,wrap,discount,shipping,total,status,created_at FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 50').all(req.user.id);
  const it = db.prepare('SELECT name,price,qty,color,size FROM order_items WHERE order_id=?');
  res.json({ orders: orders.map(o => ({ ...o, items: it.all(o.id) })) });
});
module.exports = router;
