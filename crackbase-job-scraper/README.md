# CrackBase Job Scraper (GitHub Actions + Supabase)

A beginner-friendly starter kit to scrape jobs from company career pages and push them into your Supabase database — on a **daily schedule** using **GitHub Actions**.

## What you get
- ✅ GitHub Actions workflow (`.github/workflows/scraper.yml`) that runs **daily** (at 3:00 IST by default).
- ✅ Node.js scraper templates for:
  - Greenhouse boards API
  - Lever postings API
  - Generic HTML (Cheerio) template for custom pages
- ✅ Supabase SQL (`supabase.sql`) to create the `jobs` table with upsert-friendly unique index.
- ✅ Modular configuration (`companies.json`) to add/remove companies without touching code.

---

## 1) Create the `jobs` table in Supabase

Open Supabase → SQL Editor → paste and run the contents of `supabase.sql`.

## 2) Create a new private GitHub repo and push this folder

```bash
git init
git branch -M main
git add .
git commit -m "init CrackBase scraper"
git remote add origin <YOUR_PRIVATE_REPO_URL>
git push -u origin main
```

## 3) Add GitHub Secrets (Repo Settings → Secrets and variables → Actions → New repository secret)

- `SUPABASE_URL` → your Supabase project URL (e.g., https://xxxxx.supabase.co)
- `SUPABASE_SERVICE_ROLE` → **service role key** from Supabase (Settings → API). _Do NOT use the anon key._

> The service role bypasses RLS for inserts/updates from GitHub Actions. Keep it **secret**.

## 4) (Optional) Run locally to test

Create `.env` file (see `.env.example`) then:

```bash
npm i
node src/index.js
```

## 5) Customize companies to scrape

Edit `companies.json` and add companies under the appropriate type:

- For **Greenhouse**, use the company slug from the URL `https://boards.greenhouse.io/<slug>`.
- For **Lever**, use the slug from `https://jobs.lever.co/<slug>`.
- For **HTML**, fill selectors according to that page's structure (see `src/scrapers/htmlTemplate.js`).

## 6) Schedule time (IST)

GitHub Actions cron uses **UTC**. This starter runs daily at **21:30 UTC**, which is **03:00 IST** next day.

To change the time, edit `.github/workflows/scraper.yml`:
- `30 21 * * *` → 03:00 IST
- `0 19 * * *` → 00:30 IST
- `0 0 * * *` → 05:30 IST

## 7) Legal & ethics quick notes

- Prefer scraping **official company career pages** and public APIs (e.g., Greenhouse/Lever).
- Be polite: add small delays, identify a friendly `User-Agent`, and don’t hammer servers.
- Respect robots.txt where applicable.
- Avoid scraping aggregators (LinkedIn, Indeed, Naukri) — they often forbid it in ToS.

Happy shipping! 🚀
