# Registration implementation verification

## Implemented scope

The locally buildable registration/services and delivery slice in `REGISTRATION_IMPLEMENTATION_PLAN.md`, extending the already implemented original-brand TechWeek experience. The active public site remains a closed preview; event facts and remote credentials are not invented.

## Observed checks

- ESLint: clean after the TypeScript API compatibility setup and actual source fixes. ImageResponse has a file-scoped browser-image-rule exception; native recovery anchors and intentional effect synchronisation are documented in `eslint.config.ts`.
- Strict typecheck: passes. All maintained application/config/test/script code remains TypeScript/TSX; no allowJs escape hatch.
- Server suite: **20 passed**, using local PostgreSQL via PGlite and the real Drizzle migration/repository. Includes rollback, concurrent duplicate/idempotent submissions, CAPTCHA rejection, provider outage recovery, lease races/exhaustion, invalid-token quota protection and accepted uploads after admission closes.
- Browser suite: **26 passed** in the final integrated run. Includes all prior homepage checks plus closed registration, retained input/safe retry/duplicate-submit guard, receipt display, Axe and accessible event/consent errors.
- `db:generate`: executed successfully after the dependency override; committed schema/migration remain in sync. Remote `db:migrate` was not run.
- Full npm audit, including development dependencies: **0 vulnerabilities** after the targeted esbuild/minimatch overrides. No force downgrade was applied.
- A native Node coverage pass ran successfully. Its transformed-module report includes the test harness and is not represented as whole-application or live-integration coverage.
- `check:launch`: expected **not ready** result for disabled admission, unpublished programme, pending policy/contact/retention and missing environment configuration. This is an external activation gate, not a falsely passing readiness claim.
- Docker CLI discovery succeeded; `docker info` failed because the Docker Desktop Linux engine pipe is absent. Container build/run is unverified; Node standalone verification is recorded separately below.

## Review evidence

Independent backend review scored its three original defects resolved; `REGISTRATION_SECURITY_REVIEW.md` records fixes/tests and the Sheets capacity prerequisite. Independent Impeccable finish review scored its one error-association fix resolved, with `ship` limited to that fix. Documentation handoff compares the finished extension against the incumbent system.

One batched desktop/mobile inspection found a real inline-consent spacing problem, fixed in the same CSS batch. Review-driven error recaptures show the actual synthetic 422 state and focus ring. Captures are local fixtures, not live registration/provider receipts.

Impeccable's scoped detector snapshot `.impeccable/registration-detect.json` contains **83 advisory findings**, primarily incumbent design-system ramp/palette documentation mismatches, and no non-advisory findings. This is not an empty detector result.

Hallmark's `.hallmark/registration-static.json` is the pre-correction scoped static snapshot: one Floor failure, zero Reflex findings and three warnings. The failure was opacity-only disabled styling; current CSS uses explicit surface fill, muted ink and not-allowed cursor. The snapshot is retained as observed, without inventing a zero-findings rerun. Warnings concern a 38ch one-sentence intro (a lede), existing native dialog backdrop, and a wrapping analytics-settings label. The earlier rendered homepage snapshot remains separate; no new full rendered Hallmark gate is claimed.

## Limits

No Neon account, actual CAPTCHA widget, AWS bucket/CORS/IAM, Brevo sender/delivery, Google OAuth/Sheets permissions or PostHog project was exercised live. The tests never sent mail or edited external accounts. Optional PDF HEAD checks validate metadata/size, not document safety. In-memory quotas are per process; trusted edge configuration remains required for live scale. Manual screen-reader, Safari and physical-device performance checks remain unperformed.

## Final production artifact

The final optimized build passes after the accessible-error, disabled-state and request-time admission fixes. Home and `/register` are dynamic; privacy and sharing remain prerendered. The unset public-origin metadata warning remains an explicit launch configuration item.

The actual `.next/standalone/server.js` package was staged with public/static assets and served locally on port 3100. Observed results:

| Check | Result |
| --- | --- |
| Home, registration, privacy, health | 200 |
| Both development routes, unknown destination | 404 |
| Sharing PNG, original logo/favicon, generated hero | 200 |
| Unconfigured registration POST | 503, code closed |
| Unauthenticated delivery POST / delivery GET | 401 / 405 |
| Home admission caching | no-store at request time |
| JavaScript hydration and NOVA tab selection | Pass; no page errors |
| Closed registration and unknown-route recovery with JavaScript disabled | Pass |
| Server secret-setting-name scan of `.next/static` | No matches; limited static check, not proof against every possible leak |

`npm ci --dry-run --ignore-scripts --no-audit --no-fund` validates the lockfile/install plan; it is not represented as a separate clean installation or Linux container run. The temporary standalone process was used only for local smoke checks. No external provider state changed.

The final integrated suite has 20 server and 26 browser tests passing. The subsequent home-route rendering strategy change preserves markup and passed the final build, targeted lint and production hydration/no-store/recovery smoke checks; no unnecessary whole-suite rerun is claimed after that nonvisual change.
