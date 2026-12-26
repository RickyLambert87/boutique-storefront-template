# Little Sprouts & Co

A full-stack natural health and botanical wellbeing online shop built with React, Vite, Tailwind CSS, Express, MongoDB, Cloudinary, and Stripe.

## What Is Included

- **Storefront**: Curated botanical category pages (`All Products`, `Skincare`, `Immunity & Detox`, `Children's Wellbeing`, `Sleep Remedies`, `Our Best Sellers`, `Gift Bundles`) and a featured remedies carousel.
- **Accounts & Security**: `httpOnly` cookie authentication with 15-minute access tokens, 7-day hashed refresh tokens stored in MongoDB (no Redis required), Helmet CSP headers, and auth rate limiting.
- **Basket & Coupons**: Persistent MongoDB shopping basket, automatic £200+ reward coupons issued *only after verified payment*, and expiry-checked discount codes.
- **Stripe Checkout (GBP)**: Server-verified product pricing from MongoDB, dynamic Stripe payment methods (Card, Apple Pay, Google Pay, PayPal, Revolut Pay managed in Stripe Dashboard), idempotent order recording, and a ready-to-wire Stripe webhook endpoint (`POST /api/payments/webhook`).
- **Admin Dashboard (`/secret-dashboard`)**: Create/delete products with Cloudinary image uploads, feature products on the homepage, and view 7-day order & revenue analytics.

## Local Setup

### 1. Create your environment files

Copy the example files and fill in your own keys (never commit real `.env` files):

```bash
cp .env.example .env
```

```bash
cp frontend/.env.example frontend/.env
```

### 2. Install dependencies

```bash
npm install
```

```bash
npm install --prefix frontend
```

### 3. Run in development

Start the backend API in one terminal:

```bash
npm run dev
```

Start the Vite frontend in a second terminal:

```bash
npm run dev --prefix frontend
```

Open `http://127.0.0.1:5173` in your browser.

### 4. Create an Admin account

Sign up normally on `/signup`, then update your user document in MongoDB (`users` collection) from `role: "customer"` to `role: "admin"`. Refresh the page and the **Admin** button will appear in the navigation bar.

## Production Build

Build the frontend and run the Express server (which serves `frontend/dist` when `NODE_ENV=production`):

```bash
npm run build
```

```bash
NODE_ENV=production npm start
```

## Going Live Checklist

When you decide to take Little Sprouts & Co live with real payments:

1. **Stripe Live Mode**: Swap `STRIPE_SECRET_KEY` to your live `sk_live_...` key and enable Card, Apple Pay, Google Pay, PayPal, and Revolut Pay under **Stripe Dashboard -> Settings -> Payment methods**.
2. **Stripe Webhook**: Add a webhook endpoint in Stripe pointing to `https://your-domain.co.uk/api/payments/webhook` subscribed to `checkout.session.completed`, and paste its signing secret into `STRIPE_WEBHOOK_SECRET`.
3. **Production URL & Secrets**: Set `NODE_ENV=production`, `CLIENT_URL=https://your-domain.co.uk`, and fresh 32+ character `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET` values.
4. **Before taking public orders**: Add your privacy policy, delivery/returns terms, customer order emails (e.g. Resend/Postmark triggered inside `fulfillCheckoutSession`), and stock tracking if needed.
