# DueDesk

A lightweight order-management workspace for small custom-product businesses.

**Promise:** Know what you've promised, what's pending, and what needs your attention today.

## Build status
This is the first frontend foundation. Dashboard records are currently sample data; authentication, database access, storage, and real business records will be implemented in later stages.

## Stack
- React + TypeScript + Vite
- Supabase (planned: Postgres, Auth, Storage)
- Cloudflare Pages (planned hosting)

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

The frontend shell runs without Supabase credentials for now.

## Cloudflare Pages
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

## Security
Business data will be protected by Supabase Row Level Security. Every customer, order, payment, reminder, and attachment must be scoped to the authenticated business. UI filtering alone is not security.

Never commit real environment values. Never expose a Supabase service-role key to browser code.

<!-- Harmless deployment-trigger commit; no application code changed. -->
