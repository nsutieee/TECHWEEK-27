# TechWeek '27: Creative Direction

Theme: Space Odyssey / Galactic Expedition
Tagline: BEYOND THE KNOWN.
Direction: hybrid cinematic realism (the worlds) plus stylized futuristic UI (the instruments).
Palette: deep navy, purple, solar gold.

Related: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for values, [MOTION_SPECIFICATION.md](MOTION_SPECIFICATION.md) for timing.

---

## 1. Design read

Using the Taste skill format: **an event landing and programme site for university students and technologists, with a cinematic space-expedition language, built on native CSS and Tailwind 4 tokens plus a single R3F scene and GSAP ScrollTrigger.**

Dials (Taste): `DESIGN_VARIANCE 7 / MOTION_INTENSITY 8 desktop, 4 mobile / VISUAL_DENSITY 3`.
Impeccable mode: **Persuade** for the home route, **Read** for day, event and FAQ pages, **Operate** for registration.

## 2. North star: "Arrival"

The visitor is the newest member of an expedition crew. They have just dropped out of hyperspace above a world bigger than anything they have seen. Everything on the site follows from that moment:

- **Scale is the emotion.** A tiny ship against a planet that fills the sky. Every key frame contrasts the human-sized (ship, crew, a single event) with the planetary.
- **Light is the guide.** One sun, warm solar gold, raking across each world's terminator. Gold in the interface means the same thing as gold in the scene: *this is where to go next.*
- **Instruments tell the truth.** The futuristic UI is the crew's instrument panel. It only displays real readings: which day, which world, whether registration is open, how long until a confirmed launch. It never shows decorative telemetry.

What the visitor should remember: **the moment the camera pulls back from the purple planet and reveals the other four worlds waiting in the dark.** Everything else stays quiet so that moment lands (frontend-design: spend boldness in one place).

## 3. Visual pillars

| Pillar | Means | Does not mean |
| --- | --- | --- |
| Cinematic realism (worlds) | Physically motivated lighting, a single key light, atmospheric scattering at the limb, real terminator falloff, slow believable rotation, deep blacks with lifted navy, filmic tone mapping | Cartoon planets, glossy plastic spheres, rainbow nebulae, lens-flare spam, bloom on everything |
| Stylized futuristic UI (instruments) | Hairline frames, corner brackets on interactive panels only, mono numerals for real data, square geometry, precise alignment, gold as the single action colour | Faux HUD noise, scanlines, glitch text, fake coordinates, "SECTOR 7G" labels, tracked mono caps eyebrows, neon glows |
| Restraint | One idea per screen, about 80 words per screen, generous dark space, one memorable moment | Feature grids, stat counters, logo walls, testimonial carousels |

## 4. Voice and copy

- Plain, confident and specific. Second person ("Choose your day"), active verbs.
- Space vocabulary is a seasoning, not the meal: one expedition metaphor per section at most. Event names, dates and rules are written plainly.
- Sentence case everywhere. The two uppercase exceptions are the TECHWEEK wordmark and the approved tagline BEYOND THE KNOWN.
- No em dashes or en dashes in visitor-facing copy (Taste 9.G). Use a period, comma, colon or hyphen.
- No filler verbs (elevate, unleash, seamless, revolutionize, next-gen).
- One label per intent across the whole site (Taste 4.5):
  - Exploration: **"Explore the days"**
  - Registration: **"Register"** (in context: "Register for {event}")
  - HackNSUT: **"Enter Mission Control"**
- Pending facts always read **"To be announced"**, never "Coming soon", "TBD" or a guess.
- Errors state what happened and what to do, in the interface's voice, without apology (frontend-design).
- All hero and section copy in this document is **draft** and needs organiser sign-off.

## 5. The Planet Arrival hero

### 5.1 Composition (desktop, 1440 x 900 reference frame)

```
+--------------------------------------------------------------------------+
| [logo] TechWeek '27         Days  HackNSUT  Schedule  FAQ    [Register]  |
|                                                         .  *    sun-rim  |
|                                                     ____---"""""--__    |
|  TechWeek '27                                 __--"                 "-.  |
|  BEYOND THE KNOWN.                        _-"     ORIGIN (purple)       \ |
|                                          /   banded storms, slow spin    |
|  Five days. Five worlds.               /                                 |
|  IEEE NSUT's festival of technology.  |        >  (spacecraft, ~2.5%    |
|                                       |           of frame width,       |
|  [Explore the days]  Enter Mission    |           crossing the limb)    |
|                      Control          \                                  |
|                                         "-._                       _.-" |
|                                              """----......----"""        |
+--------------------------------------------------------------------------+
```

- The planet is enormous: its centre sits off-frame right and below. About 55 to 65% of the frame is planet; the limb arc sweeps from the top-right to the lower edge.
- The sun is behind and to the upper right. A thin gold crescent of atmosphere lights the limb (the "sun-rim"), and the terminator crosses the planet diagonally, so most of the visible disc is in soft night-side violet. This keeps text contrast high on the left.
- The spacecraft is small (about 2 to 3% of frame width), backlit and silhouetted against the lit limb, heading toward the planet. Scale contrast is the signature.
- The text column sits on the left on clean space (Hallmark rule: headline, one sentence and the primary action all visible at 1280 x 800).
- Stars are sparse and dim, in three depth layers. No nebula wallpaper.

### 5.2 Hero content (draft)

| Element | Content | Rule |
| --- | --- | --- |
| H1 | TechWeek '27 | Event Name Rule: the real name is the heading |
| Display tagline | BEYOND THE KNOWN. | Approved; display face, uppercase allowed |
| Sentence | Five days. Five worlds. IEEE NSUT's festival of technology. | 12 words or fewer, facts only |
| Primary action | Explore the days | Gold button. Becomes "Register" when registration opens. |
| Secondary action | Enter Mission Control | Text action to `/hacknsut` |

No eyebrow, no scroll cue, no version stamp, no locale strip (Taste 9.F).

### 5.3 Mobile hero (390 x 844 reference)

A portrait crop of the same scene: the planet's limb arcs across the lower 55% of the screen, the sun-rim sits upper right, and the ship sits just above the limb. Text sits in the upper 45% on clean space. It is a pre-rendered still (AVIF), not WebGL.

## 6. The five worlds

The planets express the **character of each day of the expedition**. They are creative identity only. They do not define the programme. Event content comes from organisers.

All five share one physical lighting model and one sun, so they read as one star system. Each has a distinct silhouette, so they are identifiable at thumbnail size and in grayscale.

| | **Origin** (Day 1) | **Nexus** (Day 2) | **Forge** (Day 3) | **Aurora** (Day 4) | **Zenith** (Day 5) |
| --- | --- | --- | --- | --- | --- |
| Idea | Arrival, first light, where it begins | Connection, networks, meeting minds | Making, building, pressure into form | Insight, wonder, the sky lighting up | The summit, the highest point, finale |
| Type of world | Massive gas giant (the hero planet) | Ocean world with a glowing night-side lattice | Volcanic rocky world | Ice world with polar auroras | Ringed giant |
| Surface | Latitude bands with domain-warped storms and one large vortex | Deep navy oceans, thin cloud, archipelagos; night side shows a fine gold network of lights | Basalt-black crust cracked by molten fissures | Pale lavender ice, fractured plates, soft cloud | Smooth cream-violet bands under a wide ring system |
| Palette | Violet 700 to 300 with gold rim | Navy 900 to 600, ocean specular, gold lights | Charcoal navy with solar gold to ember emissive | Purple 100 to 300 ice, aurora violet to pale gold | Purple 300 and gold 200 bands, gold rings |
| Signature feature | Scale: fills the sky | Night-side light network (emissive mask) | Emissive fissures pulsing slowly | Animated polar aurora curtains | Rings with planet shadow cast across them |
| Silhouette | Huge sphere, no rings | Sphere with soft atmosphere | Sphere, thin atmosphere, hard limb | Sphere, bright polar caps | Sphere plus tilted ring ellipse |
| Atmosphere colour | Violet with gold forward-scatter | Blue-violet | Thin, warm haze | Pale violet | Gold-cream |
| Camera framing (galaxy station) | Pull-back from hero framing | Three-quarter, terminator centred | Night side, so fissures read | Polar tilt of about 25 degrees | Low ring-plane angle, rings crossing frame |
| Motion signature | Bands drift, vortex turns | Clouds drift, lights twinkle subtly | Fissure glow breathes on an 8s cycle | Aurora curtains sway | Ring particles shimmer at the edge |
| Day accent (UI) | `planet-origin` violet | `planet-nexus` blue-violet | `planet-forge` ember | `planet-aurora` lavender | `planet-zenith` cream-gold |

The day accent colours only appear on that planet's own elements (its chapter, its day page header tint, its rail marker). Gold remains the only action colour across the site.

## 7. HackNSUT: Mission Control

HackNSUT is not a sixth planet. It is **Mission Control**, the orbital station from which the expedition is run. This keeps the five-day mapping clean and gives the hackathon its own world:

- **Setting:** the interior of a control room, rendered as UI rather than 3D. A dark instrument surface, hairline grids, and a single large **24-hour dial**. The duration is the one confirmed fact and becomes the motif.
- **The 24-hour dial:** a circular instrument divided into 24 segments.
  - Before a confirmed start time, it is a static diagram labelled "24 hours".
  - With a confirmed `launchAt`, it becomes a real countdown to launch, then a live elapsed-hours dial during the event.
  - It never runs a simulation that could be mistaken for a real countdown.
- **Typography:** the most instrument-heavy surface on the site. Mono numerals are allowed for the dial and times; labels stay sentence case.
- **Imagery:** archive photographs of students building at laptops (real, credited). No stock hackers in hoodies.
- **Where it appears:** the homepage feature section after the galaxy, the `/hacknsut` page, and the nav. It also appears on its day's chapter once organisers confirm which day hosts it.
- **Registration (D1):** HackNSUT registers on its own separate website. `/hacknsut` is informational. Its call to action, "Register on the HackNSUT website", appears only once the real URL is confirmed. Until then the page reads "The registration link will be published here once it is confirmed." as plain text, never a placeholder link or invented domain. Navigation into the page keeps the label "Enter Mission Control".

## 8. Photography and archive

- Real TechWeek photographs from `public/img/` are the proof of community. They are shown large, never as tiny grid tiles.
- Treatment: a gentle navy shadow-lift so they sit in the palette. No duotone, no hue shift, and faces remain natural.
- Credits (for example Junoon) are preserved in the caption and in enlarged views.
- Captions are factual ("Teams at TechWeek '23"), never pretentious ("Plate 03").
- No stock photography. Missing imagery is a named slot in the content model, not a placeholder photo.

## 9. Iconography and marks

- Phosphor icons (already installed), regular weight, 20 or 24 px, `aria-hidden` when decorative.
- The original TechWeek logo is never recoloured, redrawn, animated or placed on a busy area of the planet.
- Planet glyphs: each world gets a simple monoline glyph (circle plus its signature: bands, lattice dot, crack, aurora arc, ring) for the day rail and small contexts. These are drawn from geometry primitives in the design system, not hand-illustrated art.

## 10. Art production pipeline

1. Author each planet in R3F (`/dev/planet-lab`) with the shared material system (ARCHITECTURE §6).
2. Lock the camera frames for hero desktop, hero mobile, each galaxy station, each day-page header and each OG image.
3. Render stills from the same scenes at 2x via the dev-only render route, then export AVIF and WebP at defined widths.
4. Commit the stills with a provenance entry (scene version, texture sources and licences).
5. Any third-party texture must be CC0 or CC BY with attribution recorded (the Solar System Scope textures already in `public/textures` are CC BY 4.0).

## 11. Anti-references (we will not ship)

- Purple-to-blue gradient blobs, glassmorphism cards, glowing buttons.
- "Hacker" green terminals, matrix rain, glitch effects, scanlines.
- Fake dashboards built from divs, fake telemetry, fake coordinates.
- Countdown timers to unconfirmed dates.
- Section-number eyebrows, middle-dot meta strips, decorative status dots.
- Gradient headline text, mixed serif emphasis words, italic accent words.
- Custom cursors, scroll-jacking, mandatory intro loaders that block content.
- Sponsor logo walls or statistics without confirmed data.
- Anything recreating a specific film's or game's look, characters or spacecraft designs. The spacecraft is an original design.

## 12. Creative acceptance

The direction is working when:

- A first-time visitor can name the event, the theme and the next action within 5 seconds of the hero.
- The five worlds are distinguishable in a grayscale thumbnail strip.
- The desktop WebGL hero and the mobile still are recognisably the same shot.
- Removing any decoration makes the page worse, not just simpler (Chanel test).
- No visible copy states a fact that is not in the confirmed facts register.
