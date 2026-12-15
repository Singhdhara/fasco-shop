require('dotenv').config();
const express = require('express'), helmet = require('helmet'), cors = require('cors'), cookieParser = require('cookie-parser'), rateLimit = require('express-rate-limit'), path = require('path');
const { router: auth, attachUser, requireAdmin } = require('./src/auth'), store = require('./src/store'), admin = require('./src/admin');
const app = express(), prod = process.env.NODE_ENV === 'production';
app.set('trust proxy', 1); app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"], scriptSrc: ["'self'", 'https://cdnjs.cloudflare.com'], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'], imgSrc: ["'self'", 'data:'], connectSrc: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'self'"], upgradeInsecureRequests: prod ? [] : null } } }));
const origins = (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use('/api', cors({ origin: (o, cb) => cb(null, !o || origins.includes(o)), credentials: true }));
app.use(express.json({ limit: '50kb' })); app.use(cookieParser());
const lim = (max, msg) => rateLimit({ windowMs: 15 * 60e3, max, standardHeaders: true, legacyHeaders: false, message: { error: msg } });
app.use('/api', lim(400, 'Too many requests. Please slow down.'));
app.use('/api/auth/login', lim(15, 'Too many login attempts. Try again in a few minutes.'));
app.use('/api/auth/signup', lim(10, 'Too many sign-up attempts. Try again later.'));
app.use(['/api/auth/forgot', '/api/auth/confirm', '/api/auth/reset'], lim(10, 'Too many attempts. Try again later.'));
app.use('/api', attachUser);
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth); app.use('/api/admin', requireAdmin, admin); app.use('/api', store);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Serve the website too (same origin = simplest and safest). Server code, data and dotfiles are never served.
const site = path.resolve(process.env.FRONTEND_DIR || path.join(__dirname, '..'));
app.use((req, res, next) => /^\/(backend|data|node_modules|\.github|_site)(\/|$)/i.test(req.path) ? res.status(404).end() : next());
app.use(express.static(site, { dotfiles: 'ignore', index: 'index.html', extensions: ['html'] }));
app.use((err, req, res, next) => { if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' }); console.error(err); res.status(500).json({ error: 'Something went wrong.' }); });
const port = +process.env.PORT || 3000;
if (require.main === module) app.listen(port, () => console.log(`FASCO running at http://localhost:${port}`));
module.exports = app;
