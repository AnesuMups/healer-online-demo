# Healer Online

Online health platform: free consultation form, membership (Individual $10 / Family $30), card payment with optional Mastercard scan, transaction reports, and admin records (pictures, treatment, testimony).

## Stack

- **Next.js 14** (App Router), TypeScript, Tailwind CSS
- **Vercel Postgres** (optional; in-memory fallback when `POSTGRES_URL` is not set)
- **Stripe** (Payment Intents for card payment)
- **Auth**: session (JWT in cookie), demo admin account (Steward)

## Local setup

1. **Clone and install**

   ```bash
   cd herbal
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env.local` and set:

   - `POSTGRES_URL` — from Vercel Dashboard → Storage → Postgres (optional for local; without it, data is in-memory only).
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and `STRIPE_SECRET_KEY` — from [Stripe Dashboard](https://dashboard.stripe.com/apikeys).
   - `STRIPE_WEBHOOK_SECRET` — from Stripe → Developers → Webhooks (add endpoint `https://your-domain/api/webhooks/stripe` for production).
   - `ADMIN_EMAIL` — contact email (e.g. `admin@healeronline.com`).
   - `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD` — demo admin login (default: `steward@healeronline.com` / `steward_demo_2024`).
   - `JWT_SECRET` — random string for session signing.
   - `NEXT_PUBLIC_APP_URL` — e.g. `http://localhost:3000` (or your production URL).

3. **Database (optional)**

   If using Vercel Postgres, tables are created on first use. To init manually you can call `initDb()` from `src/lib/db.ts` (e.g. in an API route or script).

4. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push the repo to GitHub and import the project in Vercel.
2. In the project, go to **Storage** and create a **Postgres** database; link it to the app (this sets `POSTGRES_URL`).
3. In **Settings → Environment Variables**, add all variables from `.env.example` (and `JWT_SECRET`, `NEXT_PUBLIC_APP_URL` = your Vercel URL).
4. In Stripe Dashboard, add a webhook endpoint: `https://<your-vercel-domain>/api/webhooks/stripe`, event `payment_intent.succeeded` (and optionally `payment_intent.payment_failed`). Set `STRIPE_WEBHOOK_SECRET` in Vercel to the signing secret.
5. Deploy. Tables are created automatically when the app uses the DB.

## Features

- **Landing page**: SEO, benefits, categories (Renal, Prostate Cancer), pricing, Join CTA.
- **Healer Online form**: Age 18–80, medical history (5y), chronic, current condition, other treatments; stored in DB.
- **Join / Membership**: Individual $10, Family $30; name/email then payment with Stripe (card). Optional **Scan Mastercard**: camera capture + OCR to suggest card number (user enters it in Stripe’s form).
- **Transaction records**: Every payment stored (user, amount, type, status, timestamp). Admin can filter and **Export CSV** or **Export report (TXT)**.
- **Admin (Steward demo)**: Login with `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD`. Dashboard, form submissions, transaction reports, and **Records** (pictures URLs, options, treatment notes, testimony).

## Security

- HTTPS in production; secrets in env only.
- Session cookie is httpOnly, secure in production.
- No card data stored; Stripe handles payment.
"# healer-online-demo" 
