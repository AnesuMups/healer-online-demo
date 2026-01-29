# Healer Online — MVP Specification & Build Prompt

## 1. Project Summary

Build a **Healer Online** web app: an online health platform with automated intake forms (WhatsApp-integration ready), membership tiers, medical consultation features, and full payment + transaction reporting. The app must be **Vercel-deployable** (e.g. Next.js 14+ App Router, serverless-friendly, no long-running processes).

---

## 2. Core MVP Features

### 2.1 Automated Intake Forms (WhatsApp-Ready)

- **Healer Online Form** (web form that can later be triggered or linked via WhatsApp):
  - **Age**: 18–80 (dropdown or number input with validation).
  - **Brief medical history (last 5 years)**:
    - What was the infection/condition?
    - Was it chronic? (Yes/No)
    - Current condition or other (text).
  - **Other treatments**: “Disclose any other treatment” (text area).
  - Form submission stored in a database and (optionally) sent to admin email or webhook for WhatsApp integration.

### 2.2 Live Public Page

- A **live landing/marketing page** describing:
  - Free medical advice (consultation).
  - Medical emergencies online.
  - Categories of focus (e.g. Renal, Prostate Cancer).
  - Clear **Join** / **Membership** call-to-action.

### 2.3 Membership & Payments

- **Join / Membership**:
  - **Pricing**:
    - **Family kit**: $30
    - **Individual**: $10
  - **Registration fee** (configurable; can be part of first payment or separate).
  - **Payment methods**:
    - Card payment (Stripe or similar) with **option to scan Mastercard** (camera-based card scan for number/expiry, then process via payment provider).
  - **Transaction records and reports**:
    - Every payment (registration, membership, family/individual kit) must be stored with: user id, amount, currency, payment method, status, timestamp, and (if applicable) order/membership type.
    - **Reports**: Admin view to filter and export transactions (by date, user, type, status). Option to download as CSV/PDF.

### 2.4 Administrative & Technical

- **Admin / Demo**:
  - **Demo account**: e.g. “Steward” (and “loans” or tracking-related role if needed) for testing and tracking.
  - **Records and reports**:
    - **With pictures, options, treatment, and testimony**: Admin can attach images, select options, record treatment notes, and store testimonial text (“help acquired”).
  - **Transaction reports**: As above; ensure admin can see all transactions and export.

- **SEO**:
  - Meta tags (title, description), Open Graph, semantic HTML, sitemap, and clean URLs so the site is indexable and shareable.

- **Email**:
  - Use a single **contact/administrative email** (e.g. from env) for notifications and support.

- **Security & Training**:
  - **Cyber security**: HTTPS only, no sensitive data in client-side storage, secure API routes, env-based secrets. Plan for “training of users” (e.g. short in-app tips or link to security guidelines).

---

## 3. Technical Constraints for Vercel

- **Framework**: Next.js 14+ (App Router) recommended.
- **Database**: Use a Vercel-compatible DB (e.g. Vercel Postgres, Supabase, or PlanetScale) for users, forms, memberships, and transactions.
- **Payments**: Stripe (or provider that supports card tokenization from scanned card data) so that “scan Mastercard” feeds into the same flow as manual entry.
- **File storage**: If storing pictures/testimonials, use Vercel Blob or external storage (e.g. S3, Cloudinary) with server-side upload only.
- **No persistent long-running processes**: Use serverless API routes and server actions; cron via Vercel Cron if needed.
- **Environment**: All secrets in Vercel Environment Variables (e.g. `STRIPE_SECRET_KEY`, `DATABASE_URL`, `ADMIN_EMAIL`).

---

## 4. User Flows (MVP)

1. **Visitor** → Lands on live page → Reads benefits and categories → Clicks “Join” or “Free consultation”.
2. **Join** → Select Individual ($10) or Family ($30) → Enter details → Pay (manual card or **scan Mastercard**) → Transaction recorded → Membership confirmed (email + in-app).
3. **Patient** → Submits Healer Online form (age 18–80, medical history, other treatments) → Submission stored and (optional) forwarded to admin/WhatsApp.
4. **Admin** → Logs in (e.g. Steward/demo account) → Views form submissions, transaction reports (with export), and can add pictures, options, treatment notes, and testimonial text.

---

## 5. Deliverables Checklist

- [ ] Next.js app deployable on Vercel.
- [ ] Live landing page with SEO and Join CTA.
- [ ] Healer Online form (age 18–80, medical history, chronic, current condition, other treatments).
- [ ] Membership: Individual ($10), Family ($30); registration fee supported.
- [ ] Payment with card entry + **Mastercard scan** (camera) and secure processing.
- [ ] **Transaction records**: every payment stored with user, amount, type, status, timestamp.
- [ ] **Transaction reports**: admin view with filters and CSV/PDF export.
- [ ] Admin/demo account (e.g. Steward) and records with pictures, options, treatment, testimony.
- [ ] Contact/administrative email from env; basic security (HTTPS, env secrets).
- [ ] README with setup and Vercel deployment steps.

---

## 6. One-Paragraph MVP Build Prompt (Copy-Paste Ready)

**“Build a Vercel-deployable Healer Online MVP: a Next.js 14+ app with (1) a live SEO-optimized landing page describing free medical advice, online medical emergencies, and categories (e.g. Renal, Prostate Cancer); (2) an automated Healer Online intake form (age 18–80, 5-year medical history, chronic yes/no, current condition, other treatments) with submissions stored in a Vercel-compatible database; (3) a Join flow with Individual ($10) and Family ($30) membership plus optional registration fee, payment by card with an option to scan Mastercard (camera) and process via Stripe; (4) full transaction records for every payment (user, amount, type, status, timestamp) and an admin transaction reports page with filters and CSV/PDF export; (5) an admin/demo account (e.g. Steward) to view form submissions and manage records with pictures, options, treatment notes, and testimonial text; (6) contact email from env, HTTPS-only, and all secrets in environment variables. Ensure no long-running processes so it runs on Vercel serverless.”**

---

Use this spec as the single source of truth for the MVP. The one-paragraph prompt in **Section 6** can be pasted into a new chat to generate the full implementation.
