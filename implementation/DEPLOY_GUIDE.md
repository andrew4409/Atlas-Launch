# Atlas AI — Deployment Guide (Beginner-Friendly)

This guide walks you through putting Atlas online so anyone can use it at a real web address.
**Estimated time: 45–60 minutes.** No prior experience needed — every step is explained.

---

## What you'll need before starting

- The Atlas code folder on your computer (`c:\dev\atlas-ai\Atlas`)
- A GitHub account — if you don't have one, go to **github.com** and sign up for free
- About 45 minutes and a stable internet connection

You'll create free accounts on three other services during this guide:
- **Supabase** (your database)
- **OpenRouter** (the AI that generates itineraries)
- **Vercel** (the service that puts your app online)

---

## How to open a terminal (command prompt)

A terminal is a text window where you type commands to control your computer. You'll use it a few times during this guide.

**On Windows:**
1. Press the **Windows key** on your keyboard
2. Type `cmd` and press **Enter**
3. A black window opens — this is your terminal

**On Mac:**
1. Press **Cmd + Space** to open Spotlight
2. Type `Terminal` and press **Enter**

**How to navigate to the Atlas folder in the terminal:**

Type this exactly (replace the path if yours is different) and press Enter:
```
cd c:\dev\atlas-ai\Atlas\atlas-app
```

If it worked, you'll see the path shown before your cursor. You won't get a success message — silence means it worked.

---

## Part 1 — Set up your database (Supabase)

### What is a database and why do we need one?

A database is where all your app's information is stored — user accounts, trips, reviews, cities, everything. Without it, nothing would be saved between sessions. **Supabase** is the service that runs and manages this database for you, for free.

### Step 1.1 — Create a Supabase account

1. Go to **supabase.com**
2. Click the green **Start your project** button
3. Click **Sign up** and create an account with your email (or use GitHub to sign in)
4. Confirm your email if asked

### Step 1.2 — Create a new project

Once logged in, you'll see a dashboard.

1. Click the green **New project** button
2. Fill in the form:
   - **Name**: `atlas-ai` (or anything you like)
   - **Database Password**: Create a strong password and **save it somewhere safe** — you'll need it in the next step. Use a password manager or a notes app.
   - **Region**: Pick the one closest to where you live (e.g. "US East" if you're in the USA)
3. Click **Create new project**
4. Wait about 2 minutes while the spinning wheel finishes. Supabase is setting up your database in the cloud.

### Step 1.3 — Get your two database connection strings

A **connection string** (also called a database URL) is a long piece of text that tells Atlas how to find and log into your database. It looks like a web address but with a password inside it.

You need **two** of them — one for day-to-day use, one specifically for setup tasks.

1. In Supabase, click **Project Settings** in the left sidebar (the gear icon at the bottom)
2. Click **Database** in the settings menu
3. Scroll down to the section called **Connection string**
4. You'll see a dropdown that says **URI** — make sure it's selected
5. Find the section labelled **Transaction pooler** — copy the URL shown there. It will look like:
   ```
   postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@aws-1-us-east-2.pooler.supabase.com:6543/postgres
   ```
   **Replace `[YOUR-PASSWORD]`** with the password you created in Step 1.2.
   - Save this as: **DATABASE_URL** (paste it in a notes app for now)

6. Now find the section labelled **Session pooler** or look for the URL on **port 5432** (you may need to change the dropdown to "Session mode"). Copy that URL too.
   **Replace `[YOUR-PASSWORD]`** again.
   - Save this as: **DIRECT_URL**

> **How to tell them apart:** DATABASE_URL has `:6543` in it. DIRECT_URL has `:5432` in it.

---

## Part 2 — Get your AI key (OpenRouter)

### What is OpenRouter and why do we need it?

When a user asks Atlas to generate an itinerary, the app sends a request to an AI model. **OpenRouter** is the service that provides access to that AI. You need an API key — think of it as a password that proves you're allowed to use the AI service.

### Step 2.1 — Create an OpenRouter account

1. Go to **openrouter.ai**
2. Click **Sign in** and create a free account
3. Confirm your email

### Step 2.2 — Get an API key

1. Once logged in, click your profile icon (top right corner)
2. Click **Keys** in the menu
3. Click **Create key**
4. Give it a name like `atlas-production` and click **Create**
5. A long string starting with `sk-or-...` will appear — **copy it immediately** and save it somewhere safe. It won't be shown again.
   - Save this as: **OPENROUTER_API_KEY**

> The free tier gives you access to models like Llama 3.3 70B. For production use, you may want to add a small credit balance for more reliable access.

---

## Part 3 — Put your code on GitHub

### What is GitHub and why do we need it?

GitHub is like Google Drive, but for code. Vercel (which will host your website) needs to pull your code from GitHub to build and deploy it. Think of GitHub as the middleman between your computer and the live website.

### Step 3.1 — Create a GitHub repository

1. Go to **github.com** and log in
2. Click the **+** icon in the top right corner → **New repository**
3. Fill in:
   - **Repository name**: `atlas-ai`
   - Leave everything else as default
   - Make sure it's set to **Public** (required for the free Vercel plan) or **Private** if you have Vercel Pro
4. Click **Create repository**
5. GitHub will show you a page with setup instructions — **leave this page open**, you'll need the URL shown there (it looks like `https://github.com/your-username/atlas-ai.git`)

### Step 3.2 — Push your code to GitHub

Open your terminal, navigate to the Atlas root folder (not atlas-app, the parent folder):

```
cd c:\dev\atlas-ai\Atlas
```

Then run these commands one at a time, pressing Enter after each:

```
git init
git add .
git commit -m "Initial Atlas AI commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/atlas-ai.git
git push -u origin main
```

> **Replace `YOUR-USERNAME`** with your actual GitHub username in the last two lines.

**What "success" looks like:** After the last command, you'll see a message like `Branch 'main' set up to track remote branch 'main' from 'origin'`. If you refresh your GitHub page, you'll see all the Atlas files appear there.

**If you see an error about credentials:** GitHub may ask you to log in. Follow the prompts — it may open a browser window to authenticate.

---

## Part 4 — Deploy to Vercel

### What is Vercel and why do we need it?

Vercel is a hosting service — it takes your code from GitHub, builds it into a website, and gives you a public web address (like `atlas-ai-yourname.vercel.app`) that anyone can visit.

### Step 4.1 — Create a Vercel account

1. Go to **vercel.com**
2. Click **Sign Up**
3. Choose **Continue with GitHub** — this links your GitHub account automatically

### Step 4.2 — Import your project

1. After signing in, you'll see a dashboard. Click **Add New...** → **Project**
2. You'll see your GitHub repositories listed. Click **Import** next to `atlas-ai`
3. You'll see a configuration screen. Change one setting:
   - Find **Root Directory** and click **Edit**
   - Type `atlas-app` and confirm
   - This tells Vercel that your app lives inside the `atlas-app` subfolder
4. Leave everything else as default
5. Click **Deploy**

> **The first deploy will fail.** You'll see a red X and an error message. **This is completely normal and expected.** The app needs secret passwords (environment variables) to work, and we haven't added them yet. Continue to Part 5.

---

## Part 5 — Add your secret settings (Environment Variables)

### What are environment variables?

Imagine your app is a safe. Environment variables are the combination to that safe — passwords and keys that the app needs to function, but that should never be written directly into the code (because the code is on GitHub where anyone could see it). Instead, you store them separately in Vercel, where only your app can see them.

### Step 5.1 — Open the environment variables settings

1. In Vercel, click on your project (`atlas-ai`)
2. Click the **Settings** tab at the top
3. Click **Environment Variables** in the left sidebar

### Step 5.2 — Add each variable

For each variable below, click **Add New**, type the **Name**, paste the **Value**, make sure all three environments are checked (Production, Preview, Development), then click **Save**.

---

**Variable 1 — DATABASE_URL**
- **Name:** `DATABASE_URL`
- **Value:** The long URL with `:6543` that you saved in Part 1
- **What it does:** Connects Atlas to your database for normal operation

---

**Variable 2 — DIRECT_URL**
- **Name:** `DIRECT_URL`
- **Value:** The long URL with `:5432` that you saved in Part 1
- **What it does:** Used specifically for database setup commands

---

**Variable 3 — NEXTAUTH_SECRET**
- **Name:** `NEXTAUTH_SECRET`
- **Value:** Go to **generate-secret.vercel.app/32** in your browser — it will generate a random 32-character string for you. Copy it and paste it here.
- **What it does:** A secret key that secures user login sessions. Never share this.

---

**Variable 4 — NEXTAUTH_URL**
- **Name:** `NEXTAUTH_URL`
- **Value:** Your Vercel app URL. Go back to your Vercel project dashboard — at the top it shows your URL, something like `https://atlas-ai-yourname.vercel.app`. Copy that exactly.
- **What it does:** Tells the login system where your app lives

---

**Variable 5 — OPENROUTER_API_KEY**
- **Name:** `OPENROUTER_API_KEY`
- **Value:** The key starting with `sk-or-...` that you saved in Part 2
- **What it does:** Lets Atlas call the AI to generate itineraries

---

That's all the required variables. The rest (Sentry, PostHog, R2) are optional — skip them for now and add them later when you're ready.

---

## Part 6 — Set up the database

Now you need to tell your database what structure to create (tables, columns, etc.) and fill it with starter data (cities, points of interest).

This is done by running two commands in your terminal.

### Step 6.1 — Open your terminal and go to the atlas-app folder

```
cd c:\dev\atlas-ai\Atlas\atlas-app
```

### Step 6.2 — Run the database migration

A **migration** creates all the tables and columns your app needs. Think of it as building the shelves inside the database before you put anything on them.

Copy the command below, **replace `YOUR-DIRECT-URL-HERE`** with your DIRECT_URL from Part 1, and run it:

**On Windows (Command Prompt):**
```
set DATABASE_URL=YOUR-DIRECT-URL-HERE && npx prisma migrate deploy
```

**On Mac/Linux (Terminal):**
```
DATABASE_URL="YOUR-DIRECT-URL-HERE" npx prisma migrate deploy
```

**What success looks like:**
```
Applying migration `20260529032116_init`
Applying migration `20260529202428_add_root_itinerary_id`
...
All migrations have been applied.
```

If you see errors, the most common cause is a typo in the URL or forgetting to replace `[YOUR-PASSWORD]` in the URL.

### Step 6.3 — Seed the database

**Seeding** fills your database with the starting data — 5 cities (Barcelona, Tokyo, Clearwater, Chiang Mai, Santorini) with 87 points of interest. Without this, the app would work but have no destinations to plan trips to.

**On Windows:**
```
set DATABASE_URL=YOUR-DIRECT-URL-HERE && npm run db:seed
```

**On Mac/Linux:**
```
DATABASE_URL="YOUR-DIRECT-URL-HERE" npm run db:seed
```

**What success looks like:**
```
✓ Barcelona seeded (20 POIs)
✓ Tokyo seeded (21 POIs)
✓ Clearwater seeded (15 POIs)
✓ Chiang Mai seeded (16 POIs)
✓ Santorini seeded (15 POIs)
✅ Seed complete! Cities: 5 | POIs: 87
```

---

## Part 7 — Redeploy and test your live site

### Step 7.1 — Trigger a new deploy

Now that environment variables and the database are set up, you need to deploy the app again.

1. Go to your Vercel project dashboard
2. Click the **Deployments** tab
3. Find the most recent deployment (it will show a red X from before)
4. Click the three dots (`...`) to the right of it
5. Click **Redeploy**
6. Wait about 2–3 minutes

**What success looks like:** The deployment shows a green checkmark and says "Ready".

### Step 7.2 — Open your live site

Click the URL shown at the top of your Vercel project (like `https://atlas-ai-yourname.vercel.app`). Your app should load!

### Step 7.3 — Smoke test (verify everything works)

Go through this checklist on your live site:

- [ ] **Registration**: Go to `/register`, create a test account — you should land on the onboarding questionnaire
- [ ] **Onboarding**: Answer the 7 questions — you should see your persona (e.g. "Adventure Backpacker") and then land on the dashboard
- [ ] **Plan a trip**: Go to `/plan`, search for "Barcelona", pick dates a few months away, click "Generate itinerary" — after about 10 seconds an itinerary should appear
- [ ] **Discover**: Go to `/discover` — you should see 5 city cards
- [ ] **Health check**: Go to `/api/health` in your browser — you should see `{"status":"ok","db":"connected"}`

If all of these work, **your app is live and fully functional**.

---

## Part 8 — Set up automatic checks (CI/CD)

### What is CI/CD?

CI/CD means the code automatically checks itself every time you make a change, before it goes live. If something is broken, it stops the deployment automatically. This prevents broken code from reaching your users.

The checks are already written (in `.github/workflows/`). You just need to give GitHub the same passwords you gave Vercel.

### Step 8.1 — Add secrets to GitHub

1. Go to your GitHub repository (`github.com/YOUR-USERNAME/atlas-ai`)
2. Click **Settings** (the gear icon in the tab bar)
3. In the left sidebar, find **Secrets and variables** → click **Actions**
4. Click **New repository secret** for each of these:

| Secret Name | Value |
|-------------|-------|
| `DATABASE_URL` | Same value you added to Vercel |
| `DIRECT_URL` | Same value you added to Vercel |
| `NEXTAUTH_SECRET` | Same value you added to Vercel |
| `NEXTAUTH_URL` | Same value you added to Vercel |
| `OPENROUTER_API_KEY` | Same value you added to Vercel |

**How to add each one:** Click "New repository secret" → type the name exactly as shown → paste the value → click "Add secret". Repeat for each row.

From now on, every time you push changes to GitHub, the checks run automatically. Every time you push to the `main` branch specifically, Vercel will redeploy automatically.

---

## Part 9 — Set up monitoring (optional but recommended)

These are optional add-ons that tell you if something breaks or how people use your app.

### UptimeRobot — Alerts if your site goes down (free)

1. Go to **uptimerobot.com** and create a free account
2. Click **Add New Monitor**
3. Choose **HTTP(s)** as the monitor type
4. Set the URL to: `https://your-vercel-domain.vercel.app/api/health`
5. Set the check interval to **5 minutes**
6. Add your email as the alert contact
7. Click **Create Monitor**

You'll now get an email if your site goes down.

### Sentry — Tells you when errors happen in production (free tier available)

1. Go to **sentry.io** and create a free account
2. Click **Create Project** → choose **Next.js**
3. Give it a name like `atlas-ai`
4. After creation, Sentry shows you a **DSN** — a URL that looks like `https://abc123@o123456.ingest.sentry.io/789`
5. Copy that DSN
6. Go to Vercel → Settings → Environment Variables and add:
   - `NEXT_PUBLIC_SENTRY_DSN` = the DSN you copied
   - `SENTRY_DSN` = the same DSN again
7. Redeploy your Vercel project (Deployments → Redeploy)

From now on, any errors in your live app will appear in your Sentry dashboard.

### PostHog — Shows you how people use the app (free tier available)

1. Go to **posthog.com** and create a free account
2. Create a new project called `atlas-ai`
3. PostHog will show you a **Project API Key** (looks like `phc_abc123...`)
4. Copy it
5. Go to Vercel → Settings → Environment Variables and add:
   - `NEXT_PUBLIC_POSTHOG_KEY` = your project API key
   - `NEXT_PUBLIC_POSTHOG_HOST` = `https://app.posthog.com`
6. Redeploy your Vercel project

PostHog will now track key events like itinerary generation, trip publishing, reviews, and upvotes.

---

## Troubleshooting

### "The deploy failed" — red X in Vercel
1. Click on the deployment to open it
2. Click **View Function Logs** or **Build Logs**
3. Scroll to the bottom — the actual error is usually at the end
4. The most common cause is a missing or misspelled environment variable

### "The database migration failed"
- Make sure you replaced `YOUR-DIRECT-URL-HERE` with your actual DIRECT_URL
- Make sure there are no quotes around the URL itself (the command already has quotes)
- Make sure your Supabase database password has no special characters like `@` or `#` — if it does, you may need to URL-encode them

### "The AI isn't generating itineraries"
- Go to Vercel → Settings → Environment Variables and double-check that `OPENROUTER_API_KEY` is set correctly
- Make sure the key hasn't expired or been deleted in your OpenRouter dashboard
- Check your OpenRouter account — you may have hit the free rate limit (wait a few minutes and try again)

### "I see 'Internal Server Error' on the live site"
1. Go to Vercel → your project → **Logs** tab (or **Functions** tab)
2. Look for red error messages — they'll show the exact line of code that failed
3. The most common causes are: missing environment variable, database not set up, or network issue

### "I can't log in or the session keeps expiring"
- Check that `NEXTAUTH_SECRET` is set in Vercel and is at least 32 characters long
- Check that `NEXTAUTH_URL` exactly matches your Vercel domain (including `https://`)

---

## How to update your live site going forward

Every time you change the code and want those changes to go live:

1. Save your changes
2. Open terminal → go to the Atlas root folder
3. Run:
   ```
   git add .
   git commit -m "Brief description of what you changed"
   git push origin main
   ```
4. Vercel will detect the push and automatically redeploy — takes about 2 minutes
5. Check the Vercel dashboard to confirm the new deployment shows a green checkmark

**If you changed the database schema** (added or modified a table), also run the migration command from Part 6.2 before or immediately after pushing.

---

## Summary of all accounts and keys created

Keep these somewhere safe (a password manager is ideal):

| What | Where | What to save |
|------|-------|--------------|
| Supabase | supabase.com | Email, password, DATABASE_URL, DIRECT_URL, DB password |
| OpenRouter | openrouter.ai | Email, password, OPENROUTER_API_KEY |
| GitHub | github.com | Email, password, username |
| Vercel | vercel.com | Linked via GitHub |
| NEXTAUTH_SECRET | generate-secret.vercel.app | The 32-char secret |
| Sentry (optional) | sentry.io | SENTRY_DSN |
| PostHog (optional) | posthog.com | NEXT_PUBLIC_POSTHOG_KEY |
