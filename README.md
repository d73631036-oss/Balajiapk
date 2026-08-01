# Balaji Diagnostic Centre — HRMS

React + Vite app, data stored in Supabase (Postgres), map tiles from
OpenStreetMap via Leaflet (loaded from CDN at runtime).

## 1. Create the Supabase project

1. Go to https://supabase.com → New Project (free tier is enough).
2. Once it's ready: **SQL Editor → New query** → paste the entire contents
   of `supabase_schema.sql` from this folder → **Run**.
   This creates the `staff`, `reports`, and `route_pings` tables, enables
   Row Level Security, and seeds the 3 demo accounts (owner/123, anjali/123,
   priya/123).
3. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon public** key

## 2. Configure the app locally

```bash
npm install
cp .env.example .env
# paste your Project URL + anon key into .env
npm run dev
```

Open the printed localhost URL — login with `owner` / `123`.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. On https://vercel.com → **Add New Project** → import that repo.
   Vercel auto-detects Vite (build command `vite build`, output `dist`) —
   no changes needed there.
3. Before deploying, add environment variables:
   **Project Settings → Environment Variables**
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   (Add them for Production, Preview, and Development.)
4. Deploy. Your HRMS is now live at the Vercel URL, on HTTPS by default.

## Will Route History work properly after this?

Yes — and better than before:
- Every GPS ping a marketing employee logs is now written straight to the
  `route_pings` table in Supabase, tied to their `staff_id` and the date.
- The System Owner's **Route History** tab reads from that same table, so
  it works from a completely different device/browser than the one the
  employee used — this was not possible with the old Claude-preview-only
  storage.
- The Leaflet/OpenStreetMap route map will render normally once this is a
  real HTTPS site (it doesn't work fully inside Claude's own preview
  sandbox, see note below).
- GPS tracking itself (the browser's location permission prompt) only
  works on a real HTTPS domain opened directly in a browser tab — this is
  a browser rule, not something the code can bypass. A Vercel deployment
  satisfies that automatically.

## ⚠️ Important security note before real-world use

This app authenticates by matching a plain-text `password` column in the
`staff` table, and the current Row Level Security policies allow the
browser's public "anon" key full read/write access to all three tables.
That is fine for a private demo, but **anyone who opens your browser's
DevTools → Network tab could read every staff password and every row**,
because the anon key is necessarily exposed in client-side code.

Before handing this to real staff with real data, do at least one of:
- Migrate login to **Supabase Auth** (email + password, hashed and
  verified server-side) and store role/salary/etc. in a `profiles` table
  linked to `auth.users`, with RLS policies scoped to `auth.uid()`.
- Or, at minimum, move all writes/reads behind a small serverless
  function (Vercel Serverless Function / Supabase Edge Function) that
  holds a service-role key server-side, so the browser never talks to
  Postgres directly.

Happy to build either of these properly if you want to take this to
production — just ask.
