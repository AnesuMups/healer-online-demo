# Deploy Healer Online on Vercel — Step by Step

Follow these steps in order. You’ll need:

- A **GitHub** account  
- A **Vercel** account (free at [vercel.com](https://vercel.com))  
- A **Stripe** account (test mode is enough for the demo)

---

## Step 1: Prepare the project on your PC

### 1.1 Open the project folder

- Open **File Explorer** and go to: `C:\Users\HP\Desktop\herbal`

### 1.2 Install dependencies (if you haven’t already)

- Open **Command Prompt** or **PowerShell**
- Run:

```powershell
cd C:\Users\HP\Desktop\herbal
npm install
```

- Wait until it finishes (can take 1–2 minutes).

### 1.3 Initialize Git and make the first commit

In the same terminal, run these commands **one by one**:

```powershell
cd C:\Users\HP\Desktop\herbal
git init
git add .
git commit -m "Healer Online demo - initial commit"
```

- If Git says “please tell me who you are”, run once (use your name and email):

```powershell
git config user.name "Your Name"
git config user.email "your@email.com"
```

Then run again:

```powershell
git add .
git commit -m "Healer Online demo - initial commit"
```

---

## Step 2: Push the code to GitHub

### 2.1 Create a new repository on GitHub

1. Go to [github.com](https://github.com) and sign in.
2. Click the **+** (top right) → **New repository**.
3. **Repository name:** e.g. `healer-online-demo`
4. Leave it **Public**.
5. **Do not** check “Add a README” or “Add .gitignore” (you already have code).
6. Click **Create repository**.

### 2.2 Connect your folder to GitHub and push

GitHub will show “push an existing repository from the command line”. In your terminal (still in `C:\Users\HP\Desktop\herbal`), run (replace `YOUR_USERNAME` and `healer-online-demo` with your GitHub username and repo name):

```powershell
git remote add origin https://github.com/YOUR_USERNAME/healer-online-demo.git
git branch -M main
git push -u origin main
```

- If it asks for login, use your GitHub username and a **Personal Access Token** as password (GitHub → Settings → Developer settings → Personal access tokens → Generate new token, with `repo` scope).

---

## Step 3: Deploy on Vercel

### 3.1 Import the project

1. Go to [vercel.com](https://vercel.com) and sign in (you can use “Continue with GitHub”).
2. Click **Add New…** → **Project**.
3. You should see your GitHub repo (e.g. `healer-online-demo`). Click **Import** next to it.
4. **Project Name:** leave as is or set e.g. `healer-online-demo`.
5. **Framework Preset:** should be **Next.js** (auto-detected).
6. Do **not** add environment variables yet.
7. Click **Deploy**.
8. Wait 1–2 minutes. When it’s done, you’ll get a URL like:  
   `https://healer-online-demo-xxxx.vercel.app`

---

## Step 4: Add environment variables on Vercel

### 4.1 Open project settings

1. In Vercel, open your project (click the project name).
2. Go to **Settings** (top menu).
3. In the left sidebar, click **Environment Variables**.

### 4.2 Add each variable

Add these **one by one**. For each:

- **Key** = name below  
- **Value** = your value  
- **Environment:** leave all three checked (Production, Preview, Development).

| # | Key | Where to get the value |
|---|-----|------------------------|
| 1 | `JWT_SECRET` | Any long random string, e.g. `my-demo-secret-2024-change-later` (or use [randomkeygen.com](https://randomkeygen.com) “Code Key”) |
| 2 | `ADMIN_EMAIL` | Your or client’s contact email, e.g. `admin@healeronline.com` |
| 3 | `DEMO_ADMIN_EMAIL` | `steward@healeronline.com` (demo admin login) |
| 4 | `DEMO_ADMIN_PASSWORD` | e.g. `steward_demo_2024` (demo admin password) |
| 5 | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard → Developers → API keys → “Publishable key” (starts with `pk_test_`) |
| 6 | `STRIPE_SECRET_KEY` | Same page → “Secret key” (starts with `sk_test_`) |

### 4.3 Set your live URL (after first deploy)

- **Key:** `NEXT_PUBLIC_APP_URL`  
- **Value:** Your Vercel URL, e.g. `https://healer-online-demo-xxxx.vercel.app` (copy from the Vercel deployment page).

### 4.4 Redeploy

1. Go to **Deployments** (top menu).
2. Click the **…** on the latest deployment.
3. Click **Redeploy**.
4. Wait for the new deployment to finish.

---

## Step 5: Stripe webhook (so payments are recorded)

### 5.1 Create the webhook in Stripe

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com) → **Developers** → **Webhooks**.
2. Click **Add endpoint**.
3. **Endpoint URL:**  
   `https://YOUR-VERCEL-URL.vercel.app/api/webhooks/stripe`  
   (Replace with your real Vercel URL from Step 3.)
4. **Events to send:** click **Select events** and choose:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Click **Add endpoint**.

### 5.2 Get the webhook secret

1. On the new webhook, click **Reveal** under “Signing secret”.
2. Copy the value (starts with `whsec_`).

### 5.3 Add it in Vercel

1. Vercel → your project → **Settings** → **Environment Variables**.
2. Add:
   - **Key:** `STRIPE_WEBHOOK_SECRET`
   - **Value:** the `whsec_...` you copied.
3. **Redeploy** again (Deployments → … → Redeploy).

---

## Step 6: Optional — Keep data (Vercel Postgres)

Without a database, form submissions and transactions are lost when the app restarts. For a demo that keeps data:

1. In Vercel, open your project.
2. Go to **Storage** (top menu).
3. Click **Create Database** → **Postgres** → **Continue**.
4. Name it (e.g. `healer-db`) and click **Create**.
5. When asked to connect to the project, select your Healer Online project and **Connect**.
6. Vercel will add `POSTGRES_URL` (and related vars) automatically.
7. **Redeploy** once more.

---

## Step 7: Test your demo

1. Open your Vercel URL in the browser.
2. **Home:** You should see the Healer Online landing page.
3. **Form:** Go to “Free Consultation”, fill and submit the form.
4. **Join:** Go to “Join”, choose a plan, enter name/email, then use Stripe test card `4242 4242 4242 4242` (any future expiry, any CVC).
5. **Admin:** Go to **Login**, sign in with:
   - Email: `steward@healeronline.com`  
   - Password: `steward_demo_2024`  
   (or whatever you set for `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD`.)
6. In Admin, check **Form submissions** and **Transactions**.

---

## Quick checklist

- [ ] Step 1: `npm install`, `git init`, `git add .`, `git commit`
- [ ] Step 2: GitHub repo created, `git remote add origin`, `git push`
- [ ] Step 3: Vercel → Import project → Deploy
- [ ] Step 4: Add all env vars in Vercel, set `NEXT_PUBLIC_APP_URL`, Redeploy
- [ ] Step 5: Stripe webhook + `STRIPE_WEBHOOK_SECRET`, Redeploy
- [ ] Step 6 (optional): Vercel Postgres, Redeploy
- [ ] Step 7: Test home, form, join, admin login

If something fails at a step, say which step and the exact error message and we can fix it.
