# TechWeek 27: implemented redesign and verification

## Result

The homepage now opens with a cinematic, locally stored Space Odyssey illustration and the actual TechWeek identity. Original white/cyan logos and browser icons remain intact. The navy/purple/gold system continues through the planetary programme, HackNSUT feature, authentic photographic archive, FAQs and boarding preview.

Static content, programme exploration, device-local saved plans, dialogs, photo viewing, FAQs and the labelled 24-hour launch simulator are implemented. Actual registration, provider integrations, confirmed programme, dates and the separate HackNSUT portal remain pending. The simulator is not a live event countdown. Hackathon duration is not asserted as a confirmed fact.

## Changes

| Before | After | Reason |
| --- | --- | --- |
| Generic “beyond ordinary” headline and CSS-only planetary hero. | TechWeek 27 identity on authored planetary/astronaut key art. | Connect the first viewport directly to the event and its requested expedition world. |
| Mixed italic/gradient headings, tiny tracked labels and many literal colours. | Consistent display/body typography, sentence-case labels and shared role tokens. | Make the page coherent and easier to read. |
| No authentic photography in the public experience. | Three inspected original archive photos, captions, credits and native image-viewing dialog. | Show the real community behind the event without inventing 2027 claims. |
| Hand-drawn decorative icons and a small preceding HackNSUT label. | A consistent Phosphor icon family and a substantive HackNSUT heading. | Preserve identity and reduce decorative noise. |
| No regression test for a narrow HackNSUT title. | Text-range test at 320px and 390px; name remains intact. | Pin the actual wrapping defect caught by independent review. |

## Checks actually run

- `npm run typecheck`: passes with strict TypeScript, no `allowJs` escape hatch.
- `npm test`: all 15 Playwright/Axe/browser tests pass.
- `npm run build`: optimized Next.js production build passes.
- Temporary production server: `/` 200; `/dev/ui-lab` 404; original favicon/logo and generated hero asset 200.
- Original logo loads and hero title/description/action fit the tested 1280×800 opening screen.
- No-JavaScript test confirms static identity, exploration link and archive content remain visible.
- Original photo viewing closes on Escape and restores its trigger.
- Mission tabs, saved-plan persistence, stale/duplicate storage filtering, countdown controls, mobile menu focus, dialog inertness, ambient pause and reduced motion pass.
- Stress fixture covers long/unbroken and non-Latin text, RTL, doubled fixture text, empty and single-item states.
- Impeccable detector returned `[]` on the completed structural/style batch. The subsequent review fixes only changed heading hierarchy/copy and responsive size; the detector was not repeatedly rerun.
- Final Hallmark static snapshot: zero Floor FAIL and zero Reflex findings; two warnings remain. Rendered Hallmark sweep ran and produced five viewport screenshots; its snapshot has zero Floor FAIL, five Reflex observations and three warnings. The CLI's nonzero rendered result is not presented as an all-gates pass.

## Independent review

The Impeccable finish reviewer read the supplied brief, product/design contract, source and desktop/mobile captures. Its initial review requested a substantive HackNSUT heading and removal of unconfirmed duration claims. The verdict pass also caught narrow-screen wrapping of the final letter in HackNSUT.

All three were fixed and scored **resolved** by that reviewer. Final disposition: **ship for the scored fixes only**. This is not a blanket claim that every design workflow or every possible accessibility condition has passed.

The shipped Impeccable documenter owns the token-bearing `DESIGN.md` and `.impeccable/design.json` handoff.

## Tool observations and scope

Hallmark's remaining rendered observations concern oversized multi-line mission-row controls, the open scenic portion of the hero, 10px secondary metadata and two gradients whose actual child content includes a textured planet/radar. Those detections are retained in `.hallmark/final.json`; no unsupported waiver or zero-findings result is fabricated. The hero's actual primary action fits the tested first screen, and the planet/radar are visible in the inspected captures.

Other warnings concern the native dialog's dimmed backdrop, differing grid gaps across different compositions and four semantic font weights. These are documented observations, not unreported failed interaction tests. No additional polishing loop was started after the independent fix verdict.

No concept-seed, QUALITY BAR card or user-approved raster composition exists. The user's explicit brief and approved plan authorised this code-led redesign. No workshop outcome, comp-fidelity certificate or full protocol certification is invented.

## Limits

Automated Axe checks are not a full accessibility audit. Browser viewport/large-fixture checks are not a substitute for real Safari/Android hardware, OS text scaling or screen-reader testing. Real-device motion profiling was unavailable. Backend security/provider tests are not claimed for services that are not connected.

New hero provenance and exact prompt: `docs/ARTWORK.md` and `docs/artwork-prompt.txt`. Public originals remain unchanged. Generated-image prompt metadata was embedded without altering the supplied logo/photo assets.

The subsequent readiness extension is recorded separately in `UI_READINESS.md`: 22 browser checks, strict typecheck and production build pass; production recovery, sharing and development-lab isolation were verified. The 15-test result above remains the historical redesign-batch result.
