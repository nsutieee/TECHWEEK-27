---
name: TechWeek 27
description: A Galactic Expedition grounded in the original TechWeek identity and community.
colors:
  gold: "#e8c68b"
  gold-hover: "#f4d9ac"
  purple: "#b49bdf"
  space: "#080b17"
  deep: "#050712"
  surface: "#101321"
  paper: "#f2efe9"
  muted: "#b2aebe"
  line: "#c4bad129"
  line-strong: "#c4bad15c"
  gold-wash: "#e8c68b14"
  purple-wash: "#b49bdf0d"
  backdrop: "#040610d9"
  scene-shade: "#080b178c"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(5rem, 9.1vw, 8rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 4.7vw, 4.25rem)"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  title:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.85
  label:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "0.8125rem"
    lineHeight: 1.7
  data:
    fontFamily: "Space Mono, monospace"
    fontSize: "16px"
    fontWeight: 400
spacing:
  "1": "0.5rem"
  "2": "1rem"
  "3": "1.5rem"
  "4": "2rem"
  "5": "3rem"
  "6": "4.5rem"
  section: "clamp(4.5rem, 8vw, 7rem)"
  gutter: "clamp(1.25rem, 5vw, 5rem)"
components:
  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.space}"
    rounded: "0px"
    padding: "16px 24px"
  button-gold-hover:
    backgroundColor: "{colors.gold-hover}"
    textColor: "{colors.space}"
  text-button:
    textColor: "{colors.gold}"
    padding: "8px 0"
  nav-boarding:
    textColor: "{colors.paper}"
    rounded: "0px"
    padding: "12px 16px"
  mission-dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.paper}"
    rounded: "0px"
    width: "min(560px, calc(100% - 32px))"
  route-node:
    textColor: "{colors.muted}"
    rounded: "50%"
    size: "34px"
---

# Design System: TechWeek 27

## Overview

**Creative North Star: "Galactic Expedition"**

The user's navy, purple and gold Space Odyssey brief establishes an expansive space setting around the actual TechWeek identity. The original white/cyan logo remains intact; condensed event lettering, restrained interface surfaces and generous space keep the event readable inside the illustration.

Authentic supplied photographs connect the planetary setting to the student community. The generated hero is an illustration, while the archive remains recognisably photographic. This document records the implemented code-led system, reconciled with PRODUCT.md and the homepage direction contract. No concept-seed, QUALITY BAR card, approved raster composition or comp-fidelity validation exists.

**Key Characteristics:**
- Original TechWeek branding in an atmospheric navy setting.
- Gold actions and purple planetary material.
- Condensed event display paired with clear sans-serif reading text.
- Flat interface surfaces alongside circular planets, orbits and radar.
- Native scrolling and accessible, restrained interactions.

## Colors

Warm gold sits against deep navy; purple provides the planetary atmosphere. The normative values above are extracted from `app/tokens.css`; that stylesheet remains the implementation source of truth.

### Primary
- **Expedition Gold** (`gold`): filled primary actions, inline actions, selected route nodes and keyboard focus.
- **Lit Gold** (`gold-hover`): fine-pointer hover feedback for actions.
- **Gold Wash** (`gold-wash`): subtle boarding-button hover fill.

### Secondary
- **Planetary Purple** (`purple`, `purple-wash`): planetary and atmospheric material. Purple is not a gradient headline treatment.

### Neutral
- **Space Navy** (`space`): document canvas, image-dialog surface and dark text on gold.
- **Deep Space** (`deep`): unlit planetary material.
- **Mission Surface** (`surface`): programme band, navigation menu and mission dialogs.
- **Warm Paper** (`paper`): primary text.
- **Dusty Neutral** (`muted`): supporting prose, metadata and quiet controls.
- **Orbit Lines** (`line`, `line-strong`): subtle programme boundaries, planetary geometry and dialog outlines.
- **Scene Shade** (`scene-shade`): image scrims and photo-open affordances.
- **Dialog Backdrop** (`backdrop`): modal separation.

**The Identity Rule.** Keep the supplied white/cyan logo artwork intact; the interface palette does not recolour it.

## Typography

**Display Font:** Barlow Condensed, with Arial Narrow and sans-serif fallbacks.
**Body Font:** DM Sans, with Arial and sans-serif fallbacks.
**Label/Mono Font:** Space Mono, with monospace fallback, for numeric data such as route nodes and the simulator.

All three families are locally hosted with font-display swap. The compressed, bold event face establishes identity; ordinary section headings and reading text use DM Sans. The frontmatter records roles, not a mathematically uniform scale.

### Hierarchy
- **Display:** the TechWeek hero uses the display role, with its year at 65% of the title size. On small screens the title scale changes to `clamp(3.85rem, 16vw, 6.2rem)`, then `3.65rem` at the narrowest breakpoint.
- **Headline:** ordinary section titles use the headline role. HackNSUT is an intentional display-face exception, with Mission Control as its subordinate line; the substantive name stays prominent.
- **Title:** destination headings use the title role; responsive sizes range from 26px to 30px.
- **Body:** paragraphs have a 68ch maximum; component copy commonly uses 14-16px, with an introductory lead at 21px.
- **Label:** supporting interface copy varies by context. Do not promote incidental scenic captions or the development fixture's label selector into a general eyebrow convention.
- **Data:** route numbers and time values use Space Mono. Simulator digits use tabular numerals.

**The Event Name Rule.** Preserve the actual event name as the substantive heading, including HackNSUT, instead of substituting scenic copy for identity.

## Layout

Content is capped at 1280px with fluid gutters and safe-area insets. The scenic hero bleeds to the viewport while title and actions follow the content grid. Its desktop height is `min(100svh, 980px)` with a 760px minimum. Section spacing follows the extracted scale rather than a repeated card grid.

The introduction, destination panel, HackNSUT feature and FAQs use two-column compositions. The gallery gives its first photograph a larger left column and stacks two landscape images on the right. Tracks use `minmax(0, ...)`, and mission names and saved-plan text can wrap within their available width.

Breakpoints occur at 1100px, 960px, 700px and 370px. Navigation becomes a menu at 960px. At 700px, main reading compositions and the gallery become one column, gutters become 24px, the header becomes 80px high and hero actions stack. At 370px, gutters become 20px and compact route labels shrink. The hero image shifts toward its right-hand material on mobile; title and action retain their own clear field. Retain layout checks at 320px and 390px when changing long names or dialogs.

Native scrolling remains available. The header is absolute rather than fixed; dialogs cap their size against the dynamic viewport and allow internal scrolling. Safe-area padding protects content at device edges.

## Elevation & Depth

Interface depth comes from tonal bands, scrims and thin outlines rather than card shadows. The hero's layered gradients preserve text legibility. Modal backdrops blur by 6px. Planets alone use inset illumination: `inset 4px 2px 8px var(--color-planet-rim), inset -25px -20px 45px var(--color-planet-deep)`. This shading models a sphere; it is not a reusable container shadow.

**The Tonal Surface Rule.** Separate interface surfaces through navy tones, spacing and restrained lines; reserve illuminated shading for planetary material.

## Shapes

Primary actions, photographs and dialogs have square corners. Circles belong to destination numbers, planets and radar; elongated ellipses express orbital paths and horizons. One-pixel lines describe geometry and modal edges. The page carries many zero-width decorative border declarations; they do not establish a rule to draw separators between every item. Development-only rounded fixture controls are not the public component language.

## Components

### Buttons

Direct, square actions with a consistent Phosphor arrow. The gold button uses a 13px semibold face, 16px by 24px padding and a 54px minimum height. Quiet text actions use gold with compact vertical padding. Boarding uses a thin neutral outline.

Fine-pointer hover lightens gold and raises the primary button by 2px; activation scales it to 98%. Background changes take 200ms, transforms 150ms with the extracted ease-out. Keyboard focus is a 2px gold outline offset by 6px. Disabled buttons use full opacity, the existing surface fill and muted text roles, and a not-allowed cursor. Shared buttons have a 44px minimum target height.

### Navigation

The original logo sits beside a text lockup, with plain destination links and a boarding action. Mobile navigation is an explicit button-controlled menu. Opening moves focus into the links; Escape closes it and returns focus to the menu button. Preserve the skip link and focusable section destinations.

### Destination tabs and saved flight plan

Three equal destination tabs pair circular numbers with day labels and names. Selection changes text and node treatment to gold/paper. Arrow keys, Home and End move selection using a roving tab stop and associated tab panel. Missions open native dialogs; saving maintains a local shortlist with a visible storage-unavailable fallback. Long saved names wrap alongside their removal action.

### Dialogs and FAQs

Mission dialogs use a square navy surface, a visible close action and internally scrolling content. The shared modal body uses 40px padding, reduced on mobile. Photograph dialogs use an image-first presentation with captions and available credit. Native modal behavior supports Escape and focus containment; closing returns control through the browser's dialog behavior. FAQs use native details/summary elements with a Phosphor plus that rotates when open.

### Imagery and icons

The generated `public/artwork/galactic-expedition.png` is decorative hero illustration. Original brand assets are referenced directly, including the unchanged white/cyan logo. Supplied archive photographs come from `public/img/galleryimgs`, `public/img/innovation` and `public/img/networking`; they have descriptive alternative text, captions and image-dialog access. Preserve Junoon credit on the two attributed photographs and in their enlarged views. Planet textures retain the Solar System Scope CC BY 4.0 footer attribution.

Use the existing `@phosphor-icons/react` SVG vocabulary for interface actions; decorative icons are hidden from assistive technology. Preserve strict TypeScript/TSX component contracts rather than adding unchecked component state.

### Motion and truthful states

The radar makes one rotation in 24 seconds. Users can pause it; it also pauses offscreen, in a hidden document and behind an open dialog. Reduced-motion preferences remove animations and transitions, disable smooth scrolling and hide the now-unnecessary motion control. Content is visible without an entrance-animation dependency.

The countdown is an explicitly labelled 24-hour simulator with start/pause/reset controls. It does not establish a confirmed hackathon duration or live launch time. Registration, exact dates, programme details and the HackNSUT destination remain pending; related actions open explanatory states rather than fabricated registration success.

## Do's and Don'ts

### Do:
- **Do** preserve the original TechWeek artwork and white/cyan logo.
- **Do** use gold for clear actions, purple for planetary material and navy for interface surfaces.
- **Do** keep actual event names prominent and preserve readable wrapping at narrow widths.
- **Do** retain keyboard navigation, visible focus, native dialog behavior and reduced-motion support.
- **Do** distinguish generated illustration, supplied archive photographs and simulator states, preserving available credits.

### Don't:
- **Don't** replace the original logo with recoloured or generated branding.
- **Don't** introduce gradient headlines, mixed serif emphasis or repeated faux cockpit labels as a system convention.
- **Don't** turn planetary shading into a general card-shadow treatment.
- **Don't** present an unconfirmed schedule, hackathon duration, registration or live countdown as established fact.
- **Don't** claim approved-raster fidelity or a completed comp-led workflow for this code-led implementation.
