# TechWeek '27 - Galactic Expedition

Space Odyssey website for IEEE NSUT's flagship event. Next.js 16 App Router, React 19, TypeScript (strict mode), Tailwind CSS 4.

## Development

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use `npm.cmd` on Windows if PowerShell restricts npm scripts.

```sh
npm run build
npm start
```

`npm start` serves the production build; `npm run dev` starts live development.

## Current experience

- Responsive planetary hero with locally hosted textures.
- Three concept destinations, keyboard-accessible tabs, and mission dialogs.
- Flight plan stored on the device, with an in-memory fallback.
- HackNSUT feature introducing the separate Mission Control website.
- Clearly labelled 24-hour launch simulator with start, pause, resume, and reset.
- Native dialogs, FAQ disclosures, mobile navigation, and reduced-motion support.

The three-day itinerary and mission names are creative proposals, not a confirmed programme. Dates, eligibility, and registration are marked as pending. A saved flight plan is not registration. Connect the HackNSUT destination when its separate website exists.

## Structure

- `app/`: Next.js routes, metadata, styles, and icon.
- `components/Expedition.tsx`: typed interface, mission data, and local interactions.
- `public/textures/`: planetary assets.
- `tests/`: browser interaction and responsive-layout checks.
- `scripts/`: TypeScript maintenance scripts, run with `tsx`.
- `legacy/`: untouched 2023 reference source in `2023-source/`, a ZIP backup verified against all 176 originals by SHA-256, verification manifest, and original dependency manifests. Not part of the maintained TypeScript project.
- `docs/AVAILABLE_SKILLS.md`: inventory of locally installed skill instructions.
- `docs/UI_REVIEW.md`: applied UI skills, reproduced issues, fixes, and verification limits.
- `docs/SKILLS_EXECUTION_PLAN.md`: phased design and engineering plan, including Hallmark, Impeccable, Taste frontend, UI/UX Pro Max, ECC and Karpathy.
- `docs/SKILL_APPLICATION_MATRIX.md`: scope/status coverage of 515 distinct skill names across Codex, Agents and Claude locations.
- `docs/PUBLIC_ASSETS.md`: original public-asset inventory and intended use.
- `docs/REDESIGN_REVIEW.md`: implemented cinematic redesign, actual test results, independent review disposition and limits.
- `docs/ARTWORK.md`: generated hero provenance and exact prompt location.
- `docs/PLAN_STATUS.md`: current completion ledger and remaining external activation inputs.
- `docs/REGISTRATION_VERIFICATION.md`: final 20 server/26 browser checks, reviews and standalone production smoke results.

## Browser checks

```sh
npm run typecheck
npm test
```

Tests use installed Google Chrome and a local development server. Without Chrome, install Playwright Chromium and adjust `channel` in `playwright.config.ts`.

All maintained application code, configs that support TypeScript, browser tests, and scripts use `.ts` or `.tsx`. `allowJs` is disabled. PostCSS uses `postcss.config.json` because Next.js does not load a TypeScript PostCSS config. Re-download the local fonts with `npm run fonts:download`.

The development-only UI lab at `/dev/ui-lab` stress-tests the shared flight plan and archive gallery with Demo data / Worst case / Empty / One controls. It is unavailable in production. Gallery fixtures include long captions and failed image loading with reserved dimensions. The public site includes mobile safe-area support, immediate keyboard focus navigation, and a pause control for ambient radar motion. The browser suite uses two workers to limit local development-server contention.

The redesigned homepage uses the original TechWeek logo, a locally generated space-scene hero, and three original archive photographs with a native viewer. Brand and planetary styles share `app/tokens.css`. Phosphor supplies the icon family. `PRODUCT.md`, `DESIGN.md` and `docs/design/homepage.md` capture the implemented direction. See `docs/REDESIGN_REVIEW.md` for verified results and unresolved limits.

## Sharing and launch configuration

The branded 404 page uses ordinary browser links for recovery, including when JavaScript is unavailable. `app/opengraph-image.tsx` generates the 1200×630 sharing image from the original logo, existing planetary texture, local font and shared colour tokens. Responses include MIME-sniffing and referrer-policy headers.

Before the deployment build, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to the real public HTTPS origin. The variable is public. Its example domain is a placeholder; no production hostname has been chosen. When unset, Next.js emits a metadata warning and resolves sharing URLs to localhost, which is suitable only for local preview. Restart/rebuild after changing it.

See `docs/UI_READINESS.md` for the current checks and launch limits, `docs/MOTION_REVIEW.md` for the scoped motion audit, and `docs/READINESS_FINISH_REVIEW.md` for the independent recovery/share verdict. Publishing and live registration remain separate steps.

## Integrations still to connect

The adapters and guarded API routes are implemented: Drizzle/Postgres transactions, presigned private S3 uploads, Brevo HTTP confirmations, deterministic Google Sheets sync, Turnstile verification, bounded in-memory rate limiting and optional consent-gated PostHog. The public `/register` route stays closed until the proposed individual-event contract, programme/privacy requirements and provider configuration are confirmed. No live provider calls or external submissions were made by this implementation session.

`lib/site-config.ts` holds event admission, published event rules, policy review, privacy/retention wording, the future HackNSUT URL and an optional real launch timestamp. Defaults invent no event facts. `/dev/registration` is an isolated development fixture, unavailable in production; synthetic CAPTCHA is never a server bypass.

Run `npm run test:server` for migration/repository/provider failure tests on local PostgreSQL via PGlite; `npm run test:browser` for the UI suite, or `npm test` for both. `npm run lint` checks the maintained TypeScript/TSX. TypeScript 7's binary runs beside the TypeScript 6 compatibility API used by ESLint. Dependency overrides address the installed development-tool advisories and are validated by lint, migration generation and the dependency audit.

Configuration, migration, authenticated delivery scheduling, S3 CORS/IAM, Sheets capacity, retention and rollback instructions are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). The shared API contract is documented in [docs/REGISTRATION_API.md](docs/REGISTRATION_API.md). A standalone Node Dockerfile and CI verification workflow are included; the old static Firebase deployment files are archived under `legacy/2023-deployment`.

Fonts (DM Sans, Barlow Condensed, Space Mono) are locally hosted with their Open Font License files in `public/fonts/`. Planet textures: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), colour-treated in CSS. Inspiration reference: [Techfest](https://techfest.org); no Techfest assets reused.
