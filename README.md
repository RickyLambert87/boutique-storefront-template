# Boutique Storefront Template (Little Sprouts & Co Demo)

A reusable, white-label full-stack e-commerce storefront built with React, Vite, Tailwind CSS, Express, MongoDB, Cloudinary, and Stripe. Ships with Little Sprouts & Co defaults out of the box, and lets an Admin customise branding, logo, colour themes, categories, products, shipping, and store policies directly from `/secret-dashboard`.

## What Is Included

- **White-Label Store Settings (`/secret-dashboard` → Store Settings)**: Change the shop name, browser tagline, logo upload, homepage hero banner, 5 curated colour themes (with live preview), custom categories & cover photos, store currency (`GBP £`, `EUR €`, `USD $`), shipping countries, loyalty coupon rules, and Delivery/Returns/Privacy policies — no code edits needed.
- **Storefront & Policies (`/policies`)**: Dynamic category grid, featured products carousel, `In Stock` / `Sold Out` badges, responsive mobile navigation, and public Delivery, Returns, and Privacy policy sections.
- **Accounts & Security**: `httpOnly` cookie authentication with 15-minute access tokens, 7-day hashed refresh tokens stored in MongoDB (no Redis required), Helmet security headers, and login/sign-up rate limiting.
- **Basket & Coupons**: Persistent MongoDB shopping basket, expiry-checked discount codes, and configurable reward coupons issued *only after verified payment*.
- **Stripe Checkout & Shipping**: Server-verified product pricing from MongoDB, stock validation before payment, Stripe Checkout shipping address collection, dynamic payment methods (Card, Apple Pay, Google Pay, PayPal, and Revolut Pay managed in your Stripe Dashboard), idempotent order recording, and a ready-to-wire Stripe webhook endpoint (`POST /api/payments/webhook`).
- **Admin Dashboard (`/secret-dashboard`)**: 5 tabs — **Create Product**, **Products** (edit details/photos, toggle In Stock / Sold Out, toggle Featured, delete), **Orders** (view customer details, shipping address, ordered items, and update order status from Paid to Shipped/Delivered), **Store Settings**, and **Analytics**.

---

## Option 1: Quick Frontend Preview (No Accounts or API Keys Needed)

Use this if you only want to view the design, pages, and category images locally without setting up MongoDB or Stripe.

1. Open **Terminal** and move into the project folder:

```bash
cd "/Users/home/Developer/Code Project/Active/Boutique-Storefront-Template"
```

2. Install the frontend packages (only needed the first time):

```bash
npm install --prefix frontend
```

3. Build the frontend:

```bash
npm run build --prefix frontend
```

4. Start the local preview server:

```bash
npm run preview --prefix frontend -- --host 127.0.0.1 --port 4179
```

Open `http://127.0.0.1:4179` in your browser. Press `Ctrl + C` in Terminal when you want to stop the preview server.

*Note: Without the backend running, product lists will show empty states and login/basket actions will not save.*

---

## Option 2: Run the Full App Locally (Frontend + Backend + Database)

### Before you start

- **Node.js** (v18 or newer) installed on your Mac.
- **MongoDB** connection string (for example, a free MongoDB Atlas cluster).
- **Cloudinary** account keys *(only needed when uploading product images in Admin)*.
- **Stripe test key** (`sk_test_...`) *(only needed when testing Checkout)*.

### Step 1: Open Terminal in the project folder

```bash
cd "/Users/home/Developer/Code Project/Active/Boutique-Storefront-Template"
```

### Step 2: Create your local `.env` files

Create the backend environment file:

```bash
cp .env.example .env
```

Create the frontend environment file:

```bash
cp frontend/.env.example frontend/.env
```

Open `.env` in your code editor and fill in `MONGO_URI`, `ACCESS_TOKEN_SECRET`, and `REFRESH_TOKEN_SECRET` (plus Cloudinary and Stripe keys whenever you are ready to test images and checkout).

If you need two strong random strings for `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`, run this command twice and paste each result into `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 3: Install dependencies

Install backend packages:

```bash
npm install
```

Install frontend packages:

```bash
npm install --prefix frontend
```

### Step 4: Start the backend API (Terminal window 1)

```bash
npm run dev
```

Wait until you see `MongoDB connected` and `Server is running on http://127.0.0.1:5000`. Leave this terminal open.

### Step 5: Start the frontend (Terminal window 2)

Open a **second** Terminal window in the same project folder and run:

```bash
npm run dev --prefix frontend
```

Open `http://127.0.0.1:5173` in your browser. Press `Ctrl + C` in each terminal window when finished.

### Step 6: Unlock the Admin Dashboard (Optional)

1. Sign up for an account on `http://127.0.0.1:5173/signup`.
2. Open your MongoDB database (`users` collection) and change your user document from `role: "customer"` to `role: "admin"`.
3. Refresh the browser — the **Admin** button will appear in the top navigation bar (`/secret-dashboard`).

---

## Original Version Reference

The untouched original project snapshot lives separately at `/Users/home/Developer/Code Project/FInished /Finished Projects/Little-Sprouts-Co-main`.

---

## Production Build

Build the frontend and run the Express server (which serves `frontend/dist` automatically in production mode):

```bash
npm run build
```

```bash
NODE_ENV=production npm start
```

---

## Going Live Checklist

When you decide to take Little Sprouts & Co live with real payments:

1. **Stripe Live Mode**: Swap `STRIPE_SECRET_KEY` to your live `sk_live_...` key and enable Card, Apple Pay, Google Pay, PayPal, and Revolut Pay under **Stripe Dashboard -> Settings -> Payment methods**.
2. **Stripe Webhook**: Add a webhook endpoint in Stripe pointing to `https://your-domain.co.uk/api/payments/webhook` subscribed to `checkout.session.completed`, and paste its signing secret into `STRIPE_WEBHOOK_SECRET`.
3. **Production URL & Secrets**: Set `NODE_ENV=production`, `CLIENT_URL=https://your-domain.co.uk`, and fresh 32+ character `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET` values.
4. **Dependency Upgrades**: Upgrade `mongoose` (`8.x` -> `9.x`) and `react-router-dom` (`6.x` -> `7.x`) before public launch to clear the remaining major-version `npm audit` notices.
5. **Store Policies & Emails**: Review and customise the editable Delivery, Returns, and Privacy text in **Admin → Store Settings**, and enable Stripe email receipts (or wire transactional emails inside `fulfillCheckoutSession`) before taking public orders.
