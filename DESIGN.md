---
name: TechWeek 27
description: Space Odyssey, Galactic Expedition. Five days as five worlds, BEYOND THE KNOWN. Hybrid cinematic realism with a truthful, stylized instrument UI.
colors:
  bg: "#080b17"
  bg-deep: "#04060f"
  surface: "#101321"
  surface-raised: "#171a2b"
  surface-hover: "#23283f"
  text: "#f2efe9"
  text-muted: "#b2aebe"
  text-subtle: "#958fa6"
  action: "#e8c68b"
  action-hover: "#f4d9ac"
  action-text: "#080b17"
  focus: "#e8c68b"
  accent: "#b49bdf"
  line: "#c4bad129"
  line-strong: "#c4bad15c"
  line-control: "#7d7690"
  state-success: "#9fd8b5"
  state-danger: "#f2a7a0"
  state-pending: "#b2aebe"
  planet-origin: "#9277c9"
  planet-nexus: "#7b8fd6"
  planet-forge: "#d9a85f"
  planet-aurora: "#c9b5ea"
  planet-zenith: "#f4d9ac"
typography:
  display-xl:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(4rem, 2rem + 7vw, 8.5rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.02em"
  display-lg:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.5rem, 1.5rem + 3.5vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 0.95
  heading-1:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 1.6rem + 3vw, 4.25rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  heading-2:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "clamp(2rem, 1.4rem + 2vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.1
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.75
  label:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "0.8125rem"
    lineHeight: 1.5
  data:
    fontFamily: "Space Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
spacing:
  container: "1280px"
  gutter: "clamp(1rem, 5vw, 5rem)"
  section: "clamp(5rem, 10vw, 9rem)"
  target-min: "44px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-text}"
    rounded: "0px"
    padding: "16px 24px"
    minHeight: "48px"
  button-primary-hover:
    backgroundColor: "{colors.action-hover}"
  button-secondary:
    textColor: "{colors.text}"
    borderColor: "{colors.line-control}"
    rounded: "0px"
  input:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.line-control}"
    textColor: "{colors.text}"
    rounded: "0px"
    minHeight: "48px"
  pending-fact:
    textColor: "{colors.state-pending}"
---

# Design System: TechWeek '27

This file is the portable summary that design tools (Impeccable, Hallmark) read. The full, normative system is
[docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md); the creative intent is [docs/CREATIVE_DIRECTION.md](docs/CREATIVE_DIRECTION.md);
motion is [docs/MOTION_SPECIFICATION.md](docs/MOTION_SPECIFICATION.md). Token values live in `app/tokens.css`
(Tailwind 4 `@theme static`) and are contrast-checked by `tests/unit/tokens.test.ts`.

This system **replaces** the previous three-destination "Galactic Expedition" design (Impeccable redesign rule).
Implementation status: tokens, fonts and route skeletons are in place (Phase 1). Components are built in Phase 2, the
Planet Arrival hero in Phase 4 and the galaxy journey in Phase 5. Until then, the home page still renders the previous
build's components on the shared tokens.

## North star: "Arrival"

The visitor is the newest crew member, arriving above a planet bigger than anything they have seen. Scale is the
emotion (a tiny ship against a world that fills the sky), solar gold light is the guide, and the instruments tell the
truth. The one memorable moment is the camera pulling back from Origin to reveal the other four worlds.

## Colour rules

- **Gold is the only action colour.** Purple is planetary material. Navy is the interface.
- Each planet's accent appears only on that planet's own elements.
- Dark only (`color-scheme: dark`). Tailwind's default palette is removed, so only these tokens exist.
- `line-control` (about 4.6:1) bounds form controls; the translucent `line` and `line-strong` hairlines are decoration only.

## Typography rules

- Barlow Condensed (display), DM Sans (body), Space Mono (numerals only), locally hosted OFL files through `next/font/local`.
- Uppercase only for the TECHWEEK wordmark and the tagline BEYOND THE KNOWN. No tracked-caps labels, no eyebrows,
  no italic or coloured accent words.
- Known gap: the DM Sans file is a static 400 weight; real 500/600 weights arrive in Phase 2.

## Shape and depth

Square corners on every interface surface. Circles only for planets, planet glyphs, the 24-hour dial and day nodes.
Depth comes from tonal navy steps and hairlines; light-and-shadow modelling belongs to planets alone.

## The instrument language (truthful telemetry)

Hairline frames, corner brackets on interactive panels, mono numerals and status readouts are allowed only where they
frame real data: the day index, confirmed dates, a confirmed countdown, registration state. No fake coordinates,
sector codes or decorative status text.

## Facts

Every date, venue, fee, rule or link renders through `PendingFact`: confirmed values show, pending ones read
"To be announced". HackNSUT registers on its own website; its link appears only once the real URL is confirmed.

## Do and don't

Do: keep the original logo and photographs unaltered; keep gold for the next action; verify contrast over imagery;
support keyboard, reduced motion and the "Pause motion" control.

Don't: add gradient headlines, glows, glassmorphism, cards inside cards, overlaid image tags, middle-dot meta strings,
section numbers, em or en dashes in visitor copy, `transition: all`, or any colour outside the token file.
