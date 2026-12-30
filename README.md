# Internships4all — Internship & Career Platform

Full-stack internship platform with three roles — **students**, **employers** and **admins** — built with Next.js 15 (App Router), MongoDB/Mongoose, Auth.js v5 (Google + email/password), Resend and Cloudinary.

## Brand kit

Everything lives in `public/brand/`. Lettering is converted to vector outlines, so the SVGs look identical everywhere — no font needed.

| File | Use |
|---|---|
| `logo.svg` / `logo.png` | Main logo on light backgrounds |
| `logo-dark.svg` / `logo-dark.png` | On navy or dark backgrounds |
| `logo-stacked.svg` / `.png` | Square spaces (social profiles, posters) |
| `mark.svg`, `icon-512.png` | App icon, social avatar |
| `og-image.png` | Link previews (also wired up as `src/app/opengraph-image.png`) |

The mark is a **4 drawn as a route that ends at a marigold stop** — the same journey students see in their application tracker. Colours: navy `#16213E`, marigold `#F2B705`, paper `#F5F6FA`. Typeface: Bricolage Grotesque ExtraBold (logo), Instrument Sans (body).

Keep clear space around the logo equal to the height of the mark's dot, and don't recolour the 4 in the wordmark — the marigold 4 is the brand.

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in every value (see below)
npm run seed                     # admin account, categories, legal pages, FAQs
npm run seed -- --demo           # optional: demo company, 4 listings, demo student
npm run dev                      # http://localhost:3000
```

Demo logins (after `--demo`): `employer@demo.internships4all.test` / `student@demo.internships4all.test`, password `DemoPass123`.
**Delete the demo accounts before going live.**

## Moving an existing database to the US

Cities, fields and the About, Contact and legal pages live in MongoDB, so deploying new code doesn't change them.

```bash
npm run migrate:us                  # shows what would change, changes nothing
npm run migrate:us -- --apply       # makes the changes, after saving a backup file
npm run migrate:us -- --apply --legal   # also publishes scripts/legal/*.md
```

- Set `SUPPORT_EMAIL` (and optionally `SUPPORT_PHONE`) first; the Contact page is skipped without an email.
- Indian cities are switched off, not deleted. Pages someone has already rewritten are left alone.
- Live listings with rupee pay go back to draft until the employer sets US hourly pay.
- `--legal` refuses to run until every `[BRACKETED]` item in `scripts/legal/` is filled in. Have a New Jersey lawyer review both files first.

Pay rules are in `src/lib/constants.ts` (`MIN_HOURLY_PAY`): review the minimum every January. All dates and times are shown in New Jersey time (`src/lib/dates.ts`).

## Design

- **Photos:** add them to `public/photos` using the names in the README there, then restart or redeploy. Until then a matching drawing from `public/illustrations` shows instead.
- **Words on public pages:** `src/lib/site-content.ts`. The About page and FAQs are edited in Admin → Content.
- **Shared pieces** (blue page header, cards, sections): `src/components/site/`. Colors: `tailwind.config.ts`.
- **Contact form:** sends to the support email in Admin → Settings, and is hidden until that is set. It needs `RESEND_API_KEY`.

## Tracking and Spanish pages

- **Page visits:** Vercel Web Analytics. Turn it on in the Vercel project under Analytics.
- **Sign-up sources:** add `?utm_source=instagram&utm_campaign=launch` to links you share. Results show on the admin overview.
- **Google Search Console:** set `GOOGLE_SITE_VERIFICATION`, redeploy, verify, then submit `/sitemap.xml`.
- **Spanish:** `/es`, `/es/empleadores` and `/es/registro`. Form text is in `src/lib/register-text.ts`.
- **Internship grant:** the rules link is `GRANT_RULES_URL` in `src/lib/constants.ts`. Check it each year.

## Smart features

| Feature | Who | How it works |
|---|---|---|
| **Resume auto-fill** | Students | Upload a PDF → text is extracted (`unpdf`) → Claude turns it into structured profile data in the background (`after()`), the page polls `/api/resume/import`, and the student reviews and imports section by section. Nothing is overwritten unless they tick “Replace details I've already filled in”. |
| **Resume score & tips** | Students | Same pass returns a 0–100 score with strengths and specific fixes. |
| **Match score** | Both | `src/lib/match.ts` — skills 60, mode/location 15, field preference 10, profile readiness 15. Shown on every listing for students (with skills you have / are missing), and used to rank applicants for employers (default sort: Best match). Deterministic and free — no AI call per page. |
| **Search inside resumes** | Employers | Resume text is stored with each application, so employer search matches words inside resumes. |
| **Write with AI** | Employers | Drafts description, responsibilities, requirements, perks and skills from a title + notes. |
| **Draft cover letter** | Students | Writes a 120–180 word letter for that specific role, using only facts from the profile. |
| **Quick apply** | Students | One click when the listing has no required questions and a resume is on file. |
| **Search autocomplete** | Everyone | Roles, skills, fields and companies as you type (`/api/search/suggest`). |
| **Job alerts** | Students | “Alert me” on any search; the daily cron emails new matches (`/student/alerts`). |

**Without an `ANTHROPIC_API_KEY`** everything still works: resumes are read by a built-in rule-based parser (`src/lib/resume/basic.ts`) with a basic score, and the AI writing buttons are hidden. Students can press **Scan again** on their profile after you add a key.

### Anthropic API (AI features)
1. Create a key at [console.anthropic.com](https://console.anthropic.com) and add billing.
2. Set `ANTHROPIC_API_KEY`. `AI_MODEL` defaults to `claude-haiku-5-5` (fast and inexpensive, good for parsing); set `claude-sonnet-5-5` for higher-quality writing. Check current model names at https://docs.claude.com/en/docs/about-claude/models.
3. AI use is rate-limited to 20 writing requests per user per hour and 5 resume re-scans per hour. Resume text is sent to the API for parsing — mention this in your privacy policy.

## Services to set up

### MongoDB Atlas
1. Create a free cluster → Database Access → add a user.
2. Network Access → allow your IP (and `0.0.0.0/0` for Vercel).
3. Copy the connection string into `MONGODB_URI` (include the database name, e.g. `/internships4all`).
4. Run `npm run seed` once — it also creates every index (text search, uniqueness, TTL cleanup).

### Google sign-in
1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → OAuth consent screen (External) → add your app name and support email.
2. Credentials → Create OAuth client ID → *Web application*.
3. Authorised redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://YOUR-DOMAIN/api/auth/callback/google`
4. Put the ID and secret in `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`.
5. Generate `AUTH_SECRET` with `npx auth secret`.
6. Before launch, replace the generic icon in `src/components/google-button.tsx` with Google's official sign-in button asset to follow their branding guidelines.

### Resend (email)
1. Add and verify your domain at [resend.com/domains](https://resend.com/domains) (adds SPF/DKIM DNS records).
2. Create an API key → `RESEND_API_KEY`.
3. Set `EMAIL_FROM="Internships4all <hello@yourdomain.com>"` using the verified domain.
   Until a domain is verified, Resend only delivers to your own address.
4. Without a key, emails are logged to the server console instead — handy in development (verification links appear there).

### Cloudinary (files)
1. Copy Cloud name, API key and API secret from the Cloudinary dashboard into `CLOUDINARY_*`.
2. Nothing else to configure. Photos, logos and blog images are public. **Resumes are uploaded as private (`authenticated`) files** and are only ever served through `/api/files/resume`, which checks that the viewer is the student, an employer they applied to, or an admin.

### Daily jobs (cron)
`vercel.json` calls `/api/cron/daily` at 13:00 UTC (8:00 am Eastern in winter, 9:00 am in summer). Set `CRON_SECRET` to a long random string — Vercel sends it automatically. It:
- closes listings past their deadline and tells the employer,
- reminds students about saved listings closing within 48 hours,
- emails a digest of new listings matching each student's skills.

Not on Vercel? Call it from any scheduler:
`curl -H "Authorization: Bearer $CRON_SECRET" https://YOUR-DOMAIN/api/cron/daily`

## Deploying to Vercel
1. Push to GitHub, import into Vercel.
2. Add every variable from `.env.example` (set `NEXT_PUBLIC_APP_URL` to the production URL).
3. Add the production Google redirect URI.
4. Run `npm run seed` locally against the production `MONGODB_URI` once.

## Feature map

| Area | Where |
|---|---|
| Sign up / sign in / Google / verify email / reset password | `src/app/(auth)`, `src/lib/actions/auth.ts`, `src/auth.ts` |
| Role protection | `src/middleware.ts` (routing) + `requireRole()` in every page and action (enforcement) |
| Student profile, completion %, resume | `/student/profile`, `src/lib/profile.ts` |
| Search & filters | `/internships`, `src/lib/queries/internships.ts` |
| Recommendations & alerts | `recommendedFor()`, `alertMatchingStudents()`, daily cron |
| Apply / track / withdraw / message | `/internships/[slug]/apply`, `/student/applications/[id]` |
| Company profile & verification | `/employer/company`, `/admin/companies/[id]` |
| Listings, screening questions, drafts | `/employer/internships` |
| Candidate pipeline, bulk actions, CSV export | `/employer/internships/[id]/applications` |
| Candidate view, notes, rating, interviews | `/employer/applications/[id]` |
| Admin analytics & moderation | `/admin/*` |
| CMS (banners, testimonials, FAQs, pages, blog) | `/admin/content` |
| Platform switches (review queue, sign-ups, notice bar) | `/admin/settings` |
| In-app notification centre | header bell, `/notifications` |

## Security notes
- Passwords hashed with bcrypt (cost 12); verification/reset tokens stored only as SHA-256 hashes, single-use, short-lived.
- Verification needs a click on the page, so email link-scanners can't consume tokens.
- Rate limits (MongoDB-backed, works on serverless) on sign-up, sign-in, resend, reset, uploads, messages and reports.
- Blocked users lose their session within 5 minutes; every server action re-reads the user from the database.
- Uploads are checked by file signature (not the browser's MIME type) and size; files are stored in per-user folders and ownership is verified before use.
- Admin-written Markdown is sanitised; user-written text is never rendered as HTML.
- CSV export neutralises spreadsheet formula injection.
- Security headers set in `next.config.ts`.
- Before launch: replace the placeholder Privacy and Terms pages (Admin → Website content → Pages) with versions reviewed by a lawyer.

## Scripts
- `npm run dev` / `build` / `start`
- `npm run typecheck`
- `npm run seed` (`-- --demo` for sample data)
