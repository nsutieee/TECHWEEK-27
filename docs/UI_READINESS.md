# Frontend readiness extension — 12 November 2026

This continues the implemented redesign in `REDESIGN_REVIEW.md`; it does not replace that review or expand its verdict.

## Work completed

- Original-brand recovery page for unknown URLs, with a real 404 response and plain browser links home/to missions.
- Open Graph/Twitter metadata and a statically generated 1200×630 PNG using the original logo, existing Neptune texture, local Barlow font and shared colour tokens.
- `.env.example` documents the public deployment origin needed before publishing.
- `nosniff` and `strict-origin-when-cross-origin` response headers. No broad CSP or framing rule was added without a deployment/provider contract.
- Archive gallery fixtures alongside flight-plan fixtures, including long/unbroken captions, missing images, empty and single-photo states. Original photographic pixels and credits remain unchanged.
- Explicit gallery empty state and wrapping that keeps a long unbroken caption readable at 320px.
- Verified visit-only saving when localStorage throws, and recovery from malformed JSON. No registration or external submission is implied.
- Keyboard section navigation now arrives immediately with focus. Existing pointer scrolling, focus indicators and reduced-motion behaviour remain.

## Failure-driven checks

The first readiness run failed on the missing recovery page, image/metadata, headers and gallery fixture controls. After implementation, the narrow-screen gallery test caught an actual caption overflow. A separate keyboard regression reproduced a focused destination still 1481.75px below the viewport during smooth scrolling. The fixes preserve the original assertions.

All 17 affected checks then passed. The first full six-worker run passed 21/22 but timed out waiting for recovery navigation; three isolated repeats passed. Recovery links were simplified to native anchors so they also work independently of the client router. A later six-worker run hit the development-server load timeout in the Axe test. The suite now limits local workers to two; timeouts and assertions were not relaxed. Build and browser verification run separately.

Final verification after the fixes:

| Check | Observed result |
| --- | --- |
| `npm run typecheck` | Pass; route types generated and strict TypeScript clean |
| `npm test -- --reporter=line` | 22 passed, two workers, 44.0 seconds |
| `npm run build` | Pass; optimized build, TypeScript and static generation complete |
| Temporary production server on port 3100 | Home 200; unknown route 404; development lab 404; sharing PNG 200; original favicon and logo 200 |
| Production recovery with JavaScript disabled | Native Return to TechWeek link reaches the home event heading |
| Production response header/image check | `nosniff` present; sharing endpoint serves `image/png` |

The build's unset-origin metadata warning is retained and explained under launch limits. It is not silently presented as public-domain readiness. Browser assertions and timeouts were not loosened to produce this result.

## Design and skill evidence

Sources applied in this continuation: Impeccable hardening/craft/finish documentation, the four scoped motion skills in `MOTION_REVIEW.md`, ECC TypeScript patterns and a limited frontend security review, plus the existing break-ui fixtures. `SKILL_APPLICATION_MATRIX.md` remains the coverage ledger; it is not a claim that all 515 workflows executed.

The installed ECC `delivery-gate` is a Claude Code Stop hook for transcript/learning-log/disk checks. Its source was inspected; installing that hook into global Claude settings is outside this website implementation and is not claimed. Actual website readiness uses the project commands and observed browser results.

Independent finish verdict: **ship for the 404 and sharing extension**, in `READINESS_FINISH_REVIEW.md`. Captures: `.impeccable/review/not-found-desktop.png`, `not-found-mobile.png` and `social-card.png`. Documentation comparison: `READINESS_DOCUMENTATION_REVIEW.md`; the incumbent design/token files were preserved. No approved-comp fidelity or whole-site certification is inferred.

## Launch limits

Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS origin before the deployment build. The unset local build warns and uses localhost for absolute sharing URLs; a public domain has not been invented. No deployment has been published.

Registration model, final fields/crew rules, real event dates, eligibility and provider configuration remain unresolved. The registration-model question is pending. Neon/Drizzle, S3, Brevo, Sheets, Turnstile/rate limiting and PostHog remain unconnected; no provider or backend-security pass is claimed. Frontend localStorage is untrusted presentation data, never an authoritative registration record.

Physical-device profiling, Safari, OS text scaling and manual screen-reader review remain unperformed. Automated Axe and emulated browser checks are scoped evidence rather than a full accessibility certification.

Subsequent implementation: the provider/API and delivery slice described as unconnected above is now locally implemented behind closed configuration gates. Those statements describe this earlier readiness batch. Current results and live activation limits are in `REGISTRATION_VERIFICATION.md`, `REGISTRATION_API.md` and `PLAN_STATUS.md`.
