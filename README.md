# FASCO backend (Node.js + Express + SQLite)

Login / sign up / password reset, products, orders and the data a dashboard needs.

## Run it on your computer
```
cd backend
npm install
copy .env.example .env        (Mac/Linux: cp .env.example .env)
```
Open `.env` and set `JWT_SECRET` (a long random string) and the admin email/password. Then:
```
npm start
```
Open http://localhost:3000 – the server also serves the website, so everything works from one address.
Download the images once from the project folder: `node download-assets.js`.
Password reset codes print in the terminal while developing. `npm test` runs 51 automatic checks.

## API
| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/signup` `login` `logout` | anyone |
| GET | `/api/auth/me` | signed in |
| POST | `/api/auth/forgot` → `confirm` → `reset` | anyone |
| GET | `/api/products`, `/api/products/:id` | anyone |
| POST | `/api/orders` | anyone (guest or signed in) |
| GET | `/api/orders/mine` | signed in |
| GET | `/api/admin/stats` `orders` `customers` `products` | admin |
| PATCH | `/api/admin/orders/:id` (status) | admin |
| POST/PUT/DELETE | `/api/admin/products` | admin |

Prices, stock, shipping, gift wrap and discount are always calculated on the server.

## Put it online
1. Push this project to GitHub. Create a **Web Service** on Render (or Railway/Fly): root directory `backend`, build `npm install`, start `npm start`.
2. Environment variables: everything in `.env.example`, with `NODE_ENV=production`, a strong `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
3. **Database file:** SQLite is a file. Add a persistent disk and set `DATA_DIR` to its path, or the data is lost on every deploy. (For bigger stores, move to Postgres later.)
4. **Email:** password reset needs SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`). Without it, no codes are sent in production.
5. Easiest: let this server serve the website too (nothing else to configure).
   If the website stays on GitHub Pages: set `CORS_ORIGINS=https://<you>.github.io`, `COOKIE_SAMESITE=none`, and put the API address in `config.js` (`window.FASCO_API`).

## Not done yet
- **Payments:** orders are saved as `pending`. No card is charged, and card details are never sent to the server. Connect Razorpay/Stripe before taking real money.
- The shop and product pages still read their product list from the page code; the products API is ready for them (and for the dashboard).
