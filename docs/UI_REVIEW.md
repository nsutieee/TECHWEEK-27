# TechWeek UI improvements

Applied skills: `emil-design-eng`, `animate`, `animation-performance`, `mobile-native`, `accessibility`, `break-ui`, and `karpathy-guidelines`.

## Review and changes

| Before | After | Why |
| --- | --- | --- |
| Dialog navigation closed the dialog without moving focus to the destination. | Close first, then focus and scroll to the mission section. | Keyboard users can continue from the destination rather than the old trigger. |
| Opening the mobile menu left focus after its links in DOM order. | Opening focuses the first link; Escape restores the toggle; selecting a link focuses its destination. | Makes the disclosure work with a keyboard. |
| Continuous radar animation ran even outside the viewport. | Pause control, IntersectionObserver and page-visibility checks; paused behind dialogs. | Lets visitors stop motion and avoids offscreen animation work. |
| No safe-area viewport or padding. | Typed Next.js viewport export, safe-area insets, dynamic dialog height. | Keeps controls clear of phone cutouts and changing browser chrome. |
| Many small text controls lacked explicit touch feedback. | 44px button targets, manipulation touch action, active colours, selectable body text. | Improves touch usability without disabling zoom or scrolling. |
| Hero scene had no spacecraft or entrance sequence. | Native SVG expedition craft and a 300ms CSS entrance, staggered by 50ms. | Adds a brief expedition introduction; transform and opacity only, disabled for reduced motion. |
| Stored mission names accepted duplicate or outdated values. | Validate unknown stored JSON against known missions and deduplicate. | Keeps the displayed shortlist and count meaningful. |

## Stress-test surface

The development-only page at `/dev/ui-lab` uses the same `FlightPlanList.tsx` component as the live dialog. Its data toggle persists in the URL: `?data=demo`, `worst`, `empty`, or `one`. It does not change the saved flight plan. Production returns 404 for this page.

| Field | Source | Limit | Optional? |
| --- | --- | --- | --- |
| Mission title | Static itinerary; device storage validated against the itinerary | Six known names in production. No general future title limit, so the lab tests plausible longer titles. | No |
| Mission count | Validated shortlist length | 0–6 | No |
| Remove label | Static UI label plus title in accessible name | Label is fixed; accessible title follows the mission title. | No |
| Collection | Validated device shortlist | 0–6 distinct missions | Empty is supported |

### What broke

| Severity | Field | Worst case | Observed failure | Fix |
| --- | --- | --- | --- | --- |
| Broken | Title and trailing action | `InterstellarCommunicationProtocolDesignChallenge` at 320px, RTL | Remove control started outside the container at x = −169.95px. | `app/globals.css`: `minmax(0,1fr) auto` grid, wrapping title, and a separate action column. |
| Fragile | Duplicate/outdated saved names | Two `HackNSUT` entries, `null`, a number, and a cancelled mission | Unvalidated storage could inflate counts and display phantom missions. | `components/Expedition.tsx`: validate against current names, deduplicate, and handle malformed JSON. |

Titles wrap in full instead of truncating, so the identifying information stays available. The lab checks Latin, Hindi, CJK, Arabic, emoji, short titles, empty and single-item states, RTL, and doubled text size. There is no 1,000-row fixture: the live shortlist is bounded by the six concept missions.

### What held up

- Empty flight plans already had a clear recovery action.
- Native dialogs kept background controls inert and restored their trigger on Escape.
- Native FAQ disclosures and keyboard destination tabs worked.
- Reduced motion disabled movement.
- Local fonts and planetary textures worked without third-party runtime requests.

## Verification limits

Playwright covers keyboard flow, responsive geometry from 320–1440px, countdown controls, device storage, motion pause/resume, and the development fixtures. Axe checks the landing page and launch dialog for automated WCAG A/AA violations; passing automated checks is not a full accessibility conformance claim.

The motion audit verified transform/opacity animation properties and offscreen pause behaviour from code and browser tests. No real-phone performance recording was available. Safe areas, Safari touch behaviour, font scaling and animation feel still need an iOS/Android hardware check. The large-text test doubles fixture text; it is not a real browser-zoom or screen-reader test.
