<p align="center">
  <img src="frontend/public/favicon.svg" width="76" alt="Boutique Storefront Template logo" />
</p>

<h1 align="center">Boutique Storefront Template</h1>

<p align="center">
  A white-label, client-ready full-stack e-commerce storefront (shipping with the <strong>Little Sprouts &amp; Co</strong> botanical demo) where shop owners can customise their name, logo, colour theme, categories, products, orders, and policies directly from the Admin Dashboard — without touching code.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-149eca?style=flat-square&logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5.4-646cff?style=flat-square&logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" />
  <img src="https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white" alt="Express 4" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose_8-47a248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Stripe-Checkout_%2B_Webhooks-635bff?style=flat-square&logo=stripe&logoColor=white" alt="Stripe" />
  <img src="https://img.shields.io/badge/Cloudinary-Media_Uploads-3448c5?style=flat-square&logo=cloudinary&logoColor=white" alt="Cloudinary" />
</p>

<p align="center">
  <a href="#try-it-straight-away"><strong>Try It Straight Away</strong></a> ·
  <a href="#desktop--mobile-preview">Screenshots</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#full-local-setup">Full Local Setup</a> ·
  <a href="#going-live-checklist">Going Live Checklist</a> ·
  <a href="https://ricky-dev.co.uk/">Portfolio</a>
</p>

---

<p align="center">
  <a href="docs/screenshots/desktop-hero.png">
    <img src="docs/screenshots/desktop-hero.png" alt="Boutique Storefront Template desktop homepage showcasing the Little Sprouts & Co theme" width="100%" />
  </a>
</p>

## Try It Straight Away

> [!TIP]
> **Want to preview the storefront design in under a minute without setting up MongoDB, Stripe, or Cloudinary?**
> Run the four commands below — the app automatically loads the built-in **Little Sprouts & Co** botanical defaults and all 7 category photos locally.

```bash
git clone https://github.com/RickyLambert87/boutique-storefront-template.git
```

Downloads a local copy of the repository.

```bash
cd boutique-storefront-template
```

Moves into the project folder.

```bash
npm install --prefix frontend
```

Installs the frontend packages.

```bash
npm run build --prefix frontend
```

Builds the production frontend bundle.

```bash
npm run preview --prefix frontend -- --host 127.0.0.1 --port 4179
```

Starts a local preview server — open `http://127.0.0.1:4179` in your browser and press `Ctrl + C` when finished.

---

## Desktop & Mobile Preview

<table>
  <tr>
    <td width="68%" valign="top">
      <a href="docs/screenshots/desktop-categories.png">
        <img src="docs/screenshots/desktop-categories.png" alt="Desktop category grid and store footer with policy links" width="100%" />
      </a>
      <p align="center"><sub><strong>Desktop (1440px):</strong> Editorial category grid, subtle hover zoom, and policy links in the footer.</sub></p>
    </td>
    <td width="32%" valign="top">
      <a href="docs/screenshots/mobile-home.png">
        <img src="docs/screenshots/mobile-home.png" alt="Mobile storefront view with sticky two-row navigation and stacked hero buttons" width="100%" />
      </a>
      <p align="center"><sub><strong>Mobile (390px):</strong> Sticky two-row navigation, 44px touch targets, and zero horizontal scroll.</sub></p>
    </td>
  </tr>
</table>

---

## Key Features

### White-Label Store Settings (`/secret-dashboard` → Store Settings)
- **Brand Identity:** Edit the shop name, browser tab tagline, contact email, footer line, and upload a custom logo (automatically falls back to the minimalist icon when empty).
- **5 Curated Accessible Colour Themes:** Switch between **Botanical Sage**, **Warm Terracotta**, **Coastal Slate**, **Soft Blossom**, and **Studio Charcoal** with instant live preview — all powered by CSS custom properties and WCAG AA contrast ratios.
- **Editable Homepage & Categories:** Update the hero badge, headline, subtitle, call-to-action buttons, and add, rename, reorder, swap cover photos, or delete shop categories without editing code.
- **Checkout & Policies:** Pick store currency (`GBP £`, `EUR €`, or `USD $`), choose allowed Stripe shipping countries, toggle loyalty reward coupons (spend threshold and discount %), and edit the public **Delivery, Returns & Privacy** page (`/policies`).

### Storefront & Shopping Experience
- **Dynamic Collections & Featured Carousel:** Automatic `All Products` view alongside custom categories, plus a responsive featured-products slider with `In Stock` / `Sold Out` badges.
- **Persistent Basket & Coupons:** MongoDB-backed shopping basket, expiry-checked discount codes, and loyalty reward coupons awarded *only after verified payment*.
- **Clean Performance:** The Admin Dashboard (including Recharts) is code-split via `React.lazy()` so shoppers never download admin-only chart bundles.

### Security & Payment Hardening
- **Server-Verified Stripe Checkout:** Product prices and stock availability are always fetched from MongoDB on the server — never trusted from browser requests.
- **Dynamic Payment Methods & Shipping:** Stripe Checkout dynamically serves Card, Apple Pay, Google Pay, PayPal, and Revolut Pay based on your Stripe Dashboard settings, while collecting customer shipping addresses automatically.
- **Idempotent Fulfilment & Webhook Ready:** Includes `POST /api/payments/webhook` with raw-body Stripe signature verification alongside safe duplicate-order handling on `/purchase-success`.
- **Lean, Hardened Auth (No Redis Required):** `httpOnly` cookie sessions with 15-minute access tokens, SHA-256 hashed 7-day refresh tokens stored in MongoDB (supporting up to 5 devices), Helmet CSP headers, and login/sign-up rate limiting.

### 5-Tab Admin Dashboard (`/secret-dashboard`)
1. **Create Product:** Upload images to Cloudinary with form validation before upload and `In Stock` toggle.
2. **Products:** Edit any product (name, description, price, category, stock, replacement photo), star featured items, or delete safely with confirmation.
3. **Orders:** Inspect incoming orders, ordered items, customer email, and Stripe shipping address, and update status (`Paid` → `Processing` → `Shipped` → `Delivered` → `Refunded`).
4. **Store Settings:** Live visual customiser for branding, theme presets, hero copy, categories, currency, shipping countries, rewards, and policies.
5. **Analytics:** Customer, product, order, and revenue totals plus a DST-safe 7-day orders and revenue chart matched to the active store theme.

---

## Tech Stack

| Layer | Technologies | Purpose |
|---|---|---|
| **Frontend UI** | React 18, Vite 5, Tailwind CSS 3, Framer Motion, Lucide React | Responsive storefront, CSS-variable theming, accessible modals & navigation |
| **Client State & Routing** | Zustand 4, React Router 6, Axios, React Hot Toast | Auth session refresh, basket totals, live store settings & notifications |
| **Admin Visuals** | Recharts (lazy-loaded) | 7-day orders and revenue analytics chart |
| **Backend API** | Node.js (ESM), Express 4, Helmet, `express-rate-limit` | REST API, security headers, raw-body Stripe webhooks, rate limiting |
| **Database & Auth** | MongoDB, Mongoose 8, `bcryptjs`, `jsonwebtoken`, `cookie-parser` | Users, hashed refresh tokens, products, orders, coupons & store settings |
| **Payments & Media** | Stripe API + `@stripe/stripe-js`, Cloudinary | Hosted Checkout, shipping collection, webhooks & image hosting |

---

## Project Structure

```text
backend/
├── controllers/     # Auth, products, cart, coupons, payments/webhooks, orders, settings, analytics
├── lib/             # MongoDB connection, Cloudinary config, lazy Stripe client, default settings
├── middleware/      # JWT cookie protection & admin route guard
├── models/          # User, Product, Order, Coupon, StoreSettings schemas
├── routes/          # Express route modules (with tight JSON body limits)
└── server.js        # App entry point, Helmet CSP, rate limiting, Stripe raw webhook & static dist

frontend/
├── public/
│   ├── categories/  # 7 editorial botanical category images (Little Sprouts defaults)
│   └── favicon.svg  # Botanical sprout icon
└── src/
    ├── components/  # Navbar, CategoryItem, ProductCard, CartItem, OrderSummary, Admin tabs
    ├── lib/         # Axios instance, 5 WCAG theme presets, currency formatters, category helpers
    ├── pages/       # Home, Category, Cart, Login, SignUp, Admin, Policies, Checkout Success/Cancel, 404
    └── stores/      # Zustand stores (useUserStore, useProductStore, useCartStore, useStoreSettingsStore)

docs/
└── screenshots/     # Desktop and mobile storefront previews
```

---

## Full Local Setup

### Prerequisites

- **Node.js** (v18 or newer) and **npm**
- A **MongoDB** connection string (such as a free MongoDB Atlas cluster)
- **Cloudinary** keys *(optional until uploading product or logo images)*
- A **Stripe test secret key** (`sk_test_...`) *(optional until testing Checkout)*

### 1. Create your environment files

```bash
cp .env.example .env
```

Creates your private backend environment file (ignored by Git).

```bash
cp frontend/.env.example frontend/.env
```

Creates the optional frontend environment file.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Generates a strong random secret — run this twice and paste the two different values into `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET` inside `.env`, along with your `MONGO_URI`.

### 2. Install dependencies

```bash
npm install
```

Installs backend packages.

```bash
npm install --prefix frontend
```

Installs frontend packages.

### 3. Run in development (two terminal windows)

```bash
npm run dev
```

Starts the Express backend API on `http://127.0.0.1:5000` (Terminal 1). Wait for `MongoDB connected`.

```bash
npm run dev --prefix frontend
```

Starts the Vite frontend dev server on `http://127.0.0.1:5173` (Terminal 2) with `/api` proxied automatically to the backend.

### 4. Unlock the Admin Dashboard

1. Register an account at `http://127.0.0.1:5173/signup`.
2. In your MongoDB `users` collection, change that user’s `role` field from `"customer"` to `"admin"`.
3. Refresh the browser — the **Admin** button appears in the navigation bar (`/secret-dashboard`).

---

## Production Build & Deployment

```bash
npm run build
```

Installs dependencies and compiles the optimised frontend into `frontend/dist`.

```bash
NODE_ENV=production npm start
```

Starts Express in production mode, serving both the `/api` routes and the built `frontend/dist` storefront from one server.

---

## Going Live Checklist

Before accepting real customer payments for your own shop or a client:

1. **Stripe Live Keys & Payment Methods:** Replace `STRIPE_SECRET_KEY` with your live `sk_live_...` key and enable Card, Apple Pay, Google Pay, PayPal, and Revolut Pay under **Stripe Dashboard → Settings → Payment methods**.
2. **Stripe Webhook:** Register `https://your-domain.co.uk/api/payments/webhook` in Stripe subscribed to `checkout.session.completed`, and paste its signing secret into `STRIPE_WEBHOOK_SECRET`.
3. **Production Environment:** Set `NODE_ENV=production`, `CLIENT_URL=https://your-domain.co.uk`, and fresh 32+ character JWT secrets.
4. **Customer Receipts & Policies:** Turn on Stripe automatic email receipts in your Stripe Dashboard and review your Delivery, Returns, and Privacy copy under **Admin → Store Settings**.
5. **Major Dependency Upgrades:** Review and upgrade `mongoose` (`8.x → 9.x`) and `react-router-dom` (`6.x → 7.x`) before public launch to clear remaining major-version `npm audit` advisories.

---

## Author

**Ricky Lambert** — Full-Stack Developer (United Kingdom)

- Portfolio: [ricky-dev.co.uk](https://ricky-dev.co.uk/)
- GitHub: [@RickyLambert87](https://github.com/RickyLambert87)
- LinkedIn: [linkedin.com/in/ricky-lambert](https://www.linkedin.com/in/ricky-lambert)
