# Deploying TechWeek ’27

The Node application, database migration and provider adapters are implemented. No remote account was changed. The default build is an honest preview: no published registration events and no live submissions. The old Firebase static-SPA configuration is preserved under `legacy/2023-deployment`; it cannot serve these API routes.

## Two separate websites

TechWeek '27 (this application) and the HackNSUT website are **independent projects** (decision D1). The HackNSUT source currently sits in `HackNSUT-Website-main/` inside this repository root, but it is not part of the TechWeek application:

| Boundary | How TechWeek excludes HackNSUT |
| --- | --- |
| TypeScript | `tsconfig.json` `exclude` |
| Lint | `eslint.config.ts` `globalIgnores` (see Phase 1 boundary patch) |
| CSS build | `app/globals.css` `@source not "../HackNSUT-Website-main"` (Tailwind 4 otherwise scans it) |
| Next.js build | Not imported by any route; not compiled |
| Tests | Playwright runs `tests/` only; `node:test` runs named files only |
| Docker | `.dockerignore` |
| Vercel | `.vercelignore` |
| Dependencies | HackNSUT has its own `package.json` and lockfile; no npm workspaces join them |

Rules:

- **Deploy each website separately**, from its own project root, with its own Vercel (or Firebase) project, environment variables, secrets and domain. Never deploy HackNSUT as part of TechWeek, and never share secrets between them.
- **Verify each website independently.** TechWeek's gates are `npm run lint`, `typecheck`, `test:unit`, `test:server`, `test:browser` and `build` in this root. HackNSUT is verified from inside `HackNSUT-Website-main/` with its own scripts (`npm ci`, `npm run build`, `npm test`). A passing TechWeek check says nothing about HackNSUT, and the reverse.
- **TechWeek links to HackNSUT only by URL.** The link appears on `/hacknsut` once the real URL is confirmed in `content/hacknsut.ts`. There is no shared code, authentication, database or synchronisation.
- Changes to HackNSUT files are made in that project, never as a side effect of TechWeek work. The recommended long-term home for HackNSUT is its own repository.

## Configure the release

Use Node 22. Copy `.env.example` into a local ignored environment file or your host's secret settings. Public settings are the site origin, Turnstile site key and optional PostHog project key/host. All database, AWS, Brevo, Google, capability and scheduler credentials are server-only. Never place real values in the example file, CI logs or source.

Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS origin before the build. Rebuild when public settings change. The default local build warns about localhost social URLs; that is not a valid public launch configuration.

The home and registration routes evaluate admission at request time. Server secrets supplied only at container runtime therefore do not freeze the homepage's registration state during the image build. Public analytics/Turnstile settings still belong in the build environment.

Edit `lib/site-config.ts` with the confirmed event IDs/names/rules, organiser privacy email and retention statement. Review `app/privacy/page.tsx` and the participation consent language, then set `policiesReviewed`. Keep `registrationRequested` false during setup. Individual event entries are the proposed model; HackNSUT crew rules, fees, eligibility and real dates have not been invented. Add a valid HTTPS HackNSUT destination or timezone-qualified `launchAt` only when confirmed.

## Database and migration

Provision Neon Postgres and use its pooled PostgreSQL connection string with trusted TLS. The runtime uses Drizzle over node-postgres, a five-connection pool and bounded connection/query timeouts. Use separate migration-owner and limited application credentials where available. The application needs SELECT/INSERT/UPDATE on its three tables and usage on the row sequence; browser clients receive no database credentials.

```sh
npm ci
npm run db:generate
npm run db:migrate
```

Generation is local. Migration changes the database selected by `DATABASE_URL`: verify its hostname/database first. It has not been run against a remote database by this session. The committed migration creates empty tables and indexes; local PGlite tests execute it through Drizzle's migrator and exercise actual repository transactions. There is no production-sized database available for load/migration rehearsal.

Migrations are forward-only after release. Back up the database and retain the migration journal. To roll the app back, close new registration, deploy the previous compatible image, and preserve accepted records/jobs. Do not drop these tables or rewrite an applied migration as a rollback. Generate a new migration for future schema corrections.

## Registration providers

1. **Turnstile:** provision a widget for the exact public hostname. Client action is `registration`; server checks success, hostname and action. There is no shipped CAPTCHA bypass. The dev fixture's token is synthetic and never accepted by the real provider.
2. **Brevo:** configure an API key and verified sender. The worker sends plain-text confirmation with the reference after database acceptance. The provider receives an idempotency key, but retries after ambiguous delivery can still duplicate mail; do not claim exactly-once delivery.
3. **Sheets:** enable the API, create a service account and share a dedicated tab with that account and authorised organisers. Row 1 headings: Reference, Created at, Event, Event ID, Name, Email, Institution, Consent version. Rows are owned by this application; never sort/delete/insert rows in the sync tab. Use a separate filter/view tab for reporting. Preallocate row capacity for expected registrations **plus sequence gaps** and monitor `SELECT max(sheet_row) FROM registrations`; increase the tab's row count before that allocation is reached. The adapter writes deterministic rows with RAW values; it does not grow the tab or append on replay. Reusing the tab after a database reset requires a deliberate reconciliation, never an automatic overwrite.
4. **Scheduler:** POST `/api/internal/deliveries` with `Authorization: Bearer <CRON_SECRET>` from an authenticated scheduler. Each invocation processes at most two jobs, claiming each immediately before it runs. For higher volume, invoke more frequently or from bounded concurrent workers. GET is not a mutation endpoint. Do not put the bearer secret in a URL. Outbox delivery is not performed during builds or local tests.

Google OAuth acquisition and its transport are bounded to eight seconds, provider HTTP calls to twelve seconds, and a delivery lease lasts five minutes. A provider outage leaves the registration intact. Failed jobs back off and stop after five claimed attempts, including abandoned final leases. Inspect outstanding counts with:

```sql
SELECT kind, count(*) FROM delivery_jobs
WHERE completed_at IS NULL AND failed_at IS NULL GROUP BY kind;
SELECT kind, count(*) FROM delivery_jobs WHERE failed_at IS NOT NULL GROUP BY kind;
```

After fixing a provider, inspect the affected record and remote receipt before replaying failed mail. A narrowly selected job can be requeued by clearing its failed/lease fields, resetting attempts and setting next_attempt_at to now. Preserve successfully completed jobs; do not resend an entire registration table. Provider failure details are not exposed to visitors or logged with submitted personal information.

## Optional S3 uploads

Keep event `optionalPdf` false unless an attachment has a defined purpose. Provision a private bucket with public access blocked; grant the workload role PutObject and GetObject only under `registrations/*`. HEAD verification uses GetObject permission. Keep region/bucket configuration server-side. Configure bucket CORS with the real origin:

```json
[{"AllowedOrigins":["https://YOUR_REAL_ORIGIN"],"AllowedMethods":["POST"],"AllowedHeaders":["*"],"MaxAgeSeconds":600}]
```

The signed POST fixes a generated key, PDF content type, exact declared size (at most 5 MB) and two-minute expiry. Upload capability expires after twenty minutes and remains usable if new registrations close. The completion handler checks object size/type with HEAD. PDF metadata is **not** proof of safe content; keep files untrusted/private and do not automatically render them. If future workflows consume documents, add appropriate inspection before that use. Do not request identity/payment documents through this generic optional attachment.

Apply the organiser's approved retention policy to database records, corresponding sheet rows and S3 objects together. Review unconfirmed upload rows/orphans before cleanup. Deletion requests require child jobs/uploads to be reconciled before removing the registration; foreign keys intentionally prevent accidental orphaning. No destructive retention job is enabled with an invented period.

## Analytics and ingress

PostHog is optional and gated by policy review plus explicit visitor consent. The client is loaded after consent, uses memory persistence and disables autocapture/session recording. Registration fields/references are not analytics event properties. Public URL/referrer properties are denied; the explicit page event contains only pathname. A local consent preference may be stored. Revoking it opts out during the visit.

In-memory limits apply per Node instance and reset on restart. By default requests share a conservative untrusted-origin bucket; spoofed forwarded headers are ignored. Set `TRUSTED_CLIENT_IP_HEADER` only when your ingress overwrites it and prevents direct origin access. Configure host/edge limits before opening at scale; this implementation does not pretend an in-memory map is a global distributed quota.

## Build, run and release

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

The checked-in CI runs lint, types, server/browser tests, build and a production dependency audit. It does not deploy or contact your providers. The Dockerfile is an alternative Node standalone package; provide NEXT_PUBLIC_* build arguments and runtime secrets through your platform, never a copied environment file. The Docker CLI is installed here, but its Linux daemon is unavailable (`docker info` fails on the missing engine pipe); no container build/run is certified.

Health endpoint: GET `/api/health` (liveness only; it does not disclose configuration or query the database). Production smoke: home/register/privacy 200, both development routes 404, unknown route 404, sharing image/icons 200, unconfigured submission 503 and unauthenticated delivery worker 401. Verify these against the actual domain before opening.

After configuration, test an explicitly authorised real submission with the organiser's own email, verify the authoritative row, provider message receipt, deterministic sheet row and optional private attachment, then open new registrations. No live mail, spreadsheet write, upload or public deployment has been performed by this implementation session.

`npm run check:launch` reports local configuration/admission prerequisites without printing secret values. Its expected default result is not ready. Passing that local check cannot verify provider permissions or replace the authorised end-to-end release check above.

## Implementation references

The adapters follow [Drizzle PostgreSQL migrations](https://orm.drizzle.team/docs/migrations), [Cloudflare server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [AWS signed POST policies](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOSTConstructPolicy.html), [Brevo transactional email](https://developers.brevo.com/reference/send-transac-email), [Sheets RAW value writes](https://developers.google.com/workspace/sheets/api/guides/values), and [PostHog JavaScript configuration](https://posthog.com/docs/libraries/js/reference). Tooling keeps the TypeScript 7 binary alongside the TypeScript 6 API for ESLint following [Microsoft's compatibility guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6.0).
