# TechWeek 27

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

University students and technologists who want to explore TechWeek '27, find events across its five days, and register for TechWeek events. Precise eligibility is not yet confirmed.

## Product Purpose

Present TechWeek '27, IEEE NSUT's technology festival, as a Space Odyssey: Galactic Expedition under the tagline BEYOND THE KNOWN. Five festival days are five worlds (Origin, Nexus, Forge, Aurora, Zenith). Visitors arrive at a massive purple planet, travel the system by scroll or jump directly to any day, choose an event, and register for it (event-first). HackNSUT: Mission Control, a 24-hour hackathon, is featured on an informational page; its registration happens on a separate HackNSUT website.

## Capabilities and Constraints

Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 4, Drizzle + Neon Postgres, S3 presigned uploads, Brevo, Google Sheets, Cloudflare Turnstile, distributed rate limiting and consent-gated PostHog; Three.js, React Three Fiber and GSAP for the cinematic layer. Hosting is Vercel, with the Dockerfile as a fallback.

Desktop is cinematic (WebGL, scroll-driven); mobile uses optimised still images, not WebGL. There are no participant accounts. There is no payment gateway: event fees are unconfirmed, events are not assumed free, and every registration activation gate stays closed until organisers approve rules, fees and dates. HackNSUT has no internal registration, teams or team routes.

Decision record: docs/MASTER_PLAN.md §7. Architecture: docs/ARCHITECTURE.md.

## Brand Commitments

Keep the original TechWeek logo (white/cyan mark) and supplied photographs unaltered. Palette: deep navy, purple, solar gold. Typefaces: Barlow Condensed, DM Sans, Space Mono (locally hosted, OFL). Direction: hybrid cinematic realism plus a stylized but truthful instrument UI. Techfest.org is a quality reference only; no borrowed branding or event claims.

## Evidence on Hand

Original logos and icons in `public`; TechWeek event photography in `public/img` (some credited to Junoon, the NSUT photography club); Solar System Scope planet textures (CC BY 4.0) in `public/textures`. No confirmed 2027 dates, venues, events, speakers, sponsors, fees, team sizes, eligibility or HackNSUT URL. The only confirmed programme facts are five festival days and a 24-hour HackNSUT. These live in `content/` as typed facts.

## Product Principles

- The event's identity and next action are clear within the first screen.
- Never present an unconfirmed fact as established; pending facts read "To be announced".
- Spend boldness in one place: the reveal of the five worlds. Keep everything else quiet and precise.
- Every cinematic moment has a fast, accessible equivalent (stills, schedule, direct day links).
- Keyboard, screen reader, reduced motion and a pause control are first-class, not add-ons.
