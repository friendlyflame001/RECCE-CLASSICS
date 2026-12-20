# RECCE CLASSICS

Storefront and admin dashboard for Drop 001. Vite, React, Tailwind v4, plus serverless API routes (`/api`) that run on Vercel.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

- Storefront: `http://localhost:5173`
- Admin: `http://localhost:5173/admin` (local password: `admin`)
- Local data is saved to `.data/db.json` (git-ignored). Delete that file to reset orders and stock to the seed.

## Deploy on Vercel

1. Import the repo. Vercel detects Vite. Root directory is the repo root.
2. **Settings > Environment Variables**: set `ADMIN_PASSWORD` (required, the admin will not sign in without it). Optionally set `ADMIN_SECRET`.
3. **Storage tab > Create > Upstash for Redis** (Marketplace) and connect it to the project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`, which is what makes orders, stock and settings persist. Without it the admin shows a warning and data resets on cold starts.
4. Redeploy, open `/admin`, and enter the bank details under **Settings**.

## How it works

- Prices, the 15% off "was" price and product copy live in `src/data/products.js` (admin edits override them).
- Opening stock lives only in `server/seed.js`. The public API never returns stock counts, only whether a size is available.
- Checkout reserves stock and creates an order (`awaiting`). Customers pay by bank transfer and send the receipt on WhatsApp. In the admin, mark the order paid or delivered. Cancelling or deleting an order returns its stock.
- Prices on orders are always recalculated on the server.

## Structure

```
api/index.js          Vercel function entry (all /api routes)
server/               handler, storage adapter (Upstash Redis or local file), seed
src/pages/            Home, Shop, Product, Lookbook, Contact, Checkout, Order
src/admin/            Admin dashboard (lazy loaded)
public/assets/        product cutouts, lookbook sheets, brand, packaging
```

## Adding product images

Drop files in `public/assets/products/` and add them to the product's `views` in `src/data/products.js`, for example `['Back', P + 'cropped-longsleeve-black-back.webp']`.
