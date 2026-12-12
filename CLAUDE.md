# Project: Multi tenant E-Commerce Website

## About:

## About

A multi-tenant e-commerce platform. Anyone can sign up (Supabase Auth with
email OTP), create their own store (name, logo, basic info), and sell products.
Each store gets its own subdomain: `store-slug.localhost:3000` during
development (later `store-slug.ourdomain.com` when we buy a domain).
The main site (`localhost:3000`) is for signup, login, and creating a store.
Owners get an admin panel; customers get a storefront on the store subdomain.
Shared database, shared schema, every row separated by `storeId`.
This is a learning project: I am a beginner, so clarity matters more than speed.

## Database Rules(Important)

- Database: Supabase (PostgreSQL), accessed ONLY through Prisma ORM.
- Never write raw SQL. Never create or change tables from the Supabase dashboard.
- All schema changes go through `prisma/schema.prisma` only.
- NEVER run any command yourself (no `prisma migrate`, `prisma generate`,
  `prisma db push`, `npm install`, `npm run dev`, git commands, etc.).
  Tell me the exact command, explain what it does and why, and I will run it.
- Never touch the `.env` file. Tell me which variable to add and I will add it.
- Before any schema change, explain every model, field and relation in simple
  terms and wait for my OK.

  ## Tenancy Rules (IMPORTANT)

- Subdomain based multi-tenancy. Development: `*.localhost:3000`.
  Production later: `*.ourdomain.com` (domain not bought yet, do NOT
  plan for Vercel's free `.vercel.app` domain).
- Use Next.js `middleware.js` to read the hostname, extract the subdomain,
  and rewrite the request internally to `/store/[slug]` (the user's URL
  does not change).
- No subdomain = main site (signup, login, create store, owner dashboard).
- Keep the root domain in ONE env variable (`NEXT_PUBLIC_ROOT_DOMAIN`),
  never hardcode `localhost:3000` in code.
- Keep store lookup in ONE helper function (get store by slug).
- Store slug must be unique, lowercase, letters/numbers/hyphens only.
  Reserve names like `www`, `admin`, `api`, `app` (not allowed as slugs).
- Every tenant-owned table (Product, Order, etc.) must have a `storeId`.
- EVERY database query must filter by `storeId`. Never return data
  from one store to another.
- Check on the server that the logged-in user owns the store before
  allowing admin actions.

## Tech Stack

-Next Js 14(App Router, JavaScript)
-Tailwind CSS
-SupaBase
-n8n(for automation, we decide later)
-Prisma ORM

## Folder Structure

For all frontend component make separate folder "Component" and also make a separate folder for CSS files "Component-CSS" and make sure every feature have a separate component and also separate CSS file. For Backend make a separate folder "backend" for all backend files.

## Working Rules:

1. Before writing any code, tell me which files you will create or edit.
2. Do one task at a time. Do not build extra features I did not ask for.
3. Never edit a file I did not mention. If it is really needed, ask first.
4. Do not install new packages without asking me.
5. Keep code simple and readable. Add short comment for non-obvious parts.

## How to Report (Important)

**Files changed:**

- `path/to/file.js` → (new / edited) → what it does in one line
  - What I added or changed (1-2 bullets)

**Rule for EVERY response (not only this report):**

- Every time you create or edit a file, add a short explanation of that file.
- Use bullet points. One bullet for what the file is and one or two bullets
  for what is inside it (main functions, models, styles).
- Keep it short. Do not explain files you did not touch.

**How to test:** 1-2 steps to check it works

**Concepts used:** any new concept I should learn, explained in 1-2 lines

Keep it short and on point. Explain in Roman Urdu, but keep technical
terms (component, route, state, props) in English.

## Last Session Notes

- (Claude updates this at the end of each session: what was done,
  what is pending, any known bugs)
