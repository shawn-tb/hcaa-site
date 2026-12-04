# Hwa Chong Alumni Association website

Payload CMS 3 + Next.js 16, deployed on Vercel, with the database on Supabase Postgres (project `hcaa-website`, schema `payload`) and images on Vercel Blob.
Rebuilt from the WordPress site at hcalumni.sg. English is served at the root
(`/about`), Chinese under `/zh` (`/zh/关于我们`).

## What's in here

| Path | What it is |
| --- | --- |
| `content-export/` | Posts, pages, categories, media list and redirects pulled from the WordPress database. Public content only. |
| `scripts/wordpress/` | Python scripts that produced `content-export/` from the SQL dump. Only needed if the WordPress site changes before cutover. |
| `scripts/import-wp.ts` | Loads `content-export/` into Payload. Safe to re-run. |
| `src/i18n/config.ts`, `src/proxy.ts` | English/Chinese URL handling and old WordPress URL redirects. |
| `src/app/(frontend)/[locale]/` | Site routes. Posts keep their WordPress URLs at the root. |

## Run it locally

Needs Node 22+, pnpm and Docker (for Postgres).

```bash
cp .env.example .env          # then set PAYLOAD_SECRET to any long random string
docker compose up -d          # local Postgres
pnpm install
pnpm import:wp --uploads "C:\Users\Tallie\Desktop\hcalumni website\public_html\wp-content\uploads"
pnpm dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin to create the first admin user.

The import takes the photos straight from the `uploads` folder. Use `--skip-media` for a quick run without images,
or `--media-url https://www.hcalumni.sg/wp-content/uploads` to pull them from the live site instead.
Images that could not be found are listed in `content-export/missing-media.txt`.

## Deploy to Vercel

1. Push this folder to a GitHub repo and import it in Vercel.
2. Set `POSTGRES_URL` to the Supabase transaction pooler connection string (role `payload_app`),
   and add a Blob store from the Storage tab, which sets `BLOB_READ_WRITE_TOKEN`.
3. Add `PAYLOAD_SECRET`, `CRON_SECRET`, `PREVIEW_SECRET` and `NEXT_PUBLIC_SERVER_URL` (the production URL).
4. Set the build command to `pnpm run ci`. It runs database migrations, then builds.
5. Load the content into production once, from your machine, with the production env vars:
   run `vercel env pull .env`, then `pnpm import:wp:prod --uploads "<uploads folder>"`.
   Images go straight to Blob and content to Supabase.
6. Redeploy so the static pages are built with the content.

After changing collections or fields, create a migration with `pnpm payload migrate:create <name>` and commit it.
Run it with `BLOB_READ_WRITE_TOKEN` set (any placeholder value works), because the Blob plugin adds a column to `media`.

## How the migration maps WordPress

- 310 post groups (150 with both languages, 88 English only, 72 Chinese only) become one Payload post each,
  with English and Chinese versions. `languages` records which versions exist; listings only show posts in the
  visitor's language.
- 18 content pages are imported. Shop, cart, checkout, account, login and thank-you pages are left out.
- Enfold page-builder layouts are flattened to headings, text, tables and images. The 28 posts and 18 pages that
  used the builder should be checked by eye; most pages will be redesigned anyway.
- Dropped shortcodes (forms, blog lists, maps, sidebars, countdowns) are counted in `content-export/dropped.json`.
- Redirects: the Yoast Premium redirect list, old post slugs, child pages (`/about/advisors` to `/advisors`),
  `?lang=zh-hans` to `/zh/...`, and trailing slashes.

## Known gaps

- No admin user exists yet. The first person to open `/admin` creates one, so do that before sharing the preview link.
- Site search is the template's English-only search.
- Pages and posts that used the Enfold page builder were flattened to text and images. Check them by eye.
- Two old Yoast redirects point at pages that were already gone on WordPress
  (`/about/council` → `council-2021-2024`, `/hcaa-sponsorship-awards` → a draft page).
- Membership registration, the shop, events calendar and Gravity Forms were not carried over.
