# About Flip Card — Refinement Report

Task: full image visibility, centred heading, two-column text layout, and a continuous 5-second repeating back-face reveal.

## 1. Files modified

- `src/components/about/AboutFlipCard.tsx` — front-face image fit fix, back-face layout rebuild, GSAP reveal timeline.
- `src/app/globals.css` — appended a fully scoped `about-` prefixed block (heading, divider, diamond, light-theme variants, reduced-motion statics). No shared class was modified.
- `.agents/tasks/about-flipcard/refinement-report.md` — this report.

No changes to Hero, WarpField, navbar, footer, preloader, scroll progress, Projects/Achievements/Hackathon/Open Source/Contact sections, floating panel content, About wording, `src/data/`, or any shared CSS class.

## 2. Image fit fix

- Source portrait is 1448×1086 (≈4:3 landscape) while the card is a wide landscape surface, so the previous `object-cover` + `object-position: center top` scaled the image by card width and cropped the bottom of the portrait on desktop (mobile was height-driven, hence already uncropped vertically).
- Fix: `object-fit: contain` (`object-contain` on the `next/image` element) with `object-position: center center`, and a solid `#000` background on the image bed div so the letterboxed bands read as part of the card instead of showing cropped edges. Aspect ratio is preserved, nothing is stretched.
- Card dimensions are untouched (`min-height: clamp(360px, 50vw, 585px)`); the bottom legibility gradient and the floating profile-status panel (position, size, content, crimson accents, `afc-float` animation) are unchanged and do not overlap the face, since `contain` centres the portrait horizontally inside the panel-side band.

## 3. Heading / divider / diamond reuse

- The back-face heading reuses the exact typography system of `cert-heading` / `proj-heading`: Georgia serif, weight 600, `letter-spacing: 0.055em`, uppercase, silver-white left portion (`ABOUT `) and crimson-gradient right portion (`ME`), with the same drop-shadow/filter treatments.
- Because modifying the shared `cert-*` classes was out of scope, scoped copies were appended to `globals.css` under `about-` names: `.about-back-heading`, `.about-heading-white`, `.about-heading-crimson`, `.about-divider-row`, `.about-divider-line`, `.about-divider-diamond`. The diamond keeps the crimson glow (`box-shadow` with `var(--accent)`), and light-theme overrides mirror the existing `[data-theme="light"]` cert-heading/divider variants since the back face always sits on `var(--surface)`.
- The divider row is `display: flex; justify-content: center; width: 100%` with two fading lines flanking the centre diamond, so heading and diamond stay centred at every width.

## 4. Layout structure

Back face content column (approved wording preserved verbatim):

1. Centred `ABOUT ME` heading (`.about-back-heading`, white + crimson spans) with the divider + diamond row directly beneath.
2. Row 1 — responsive grid (`repeat(auto-fit, minmax(min(100%, 260px), 1fr))`): left column `01 — MY JOURNEY`, right column `02 — WHAT DRIVES ME`; columns stack vertically below ~560px of content width (mobile).
3. Subtle horizontal crimson-tinted divider.
4. Row 2 — `03 — BEYOND TECHNOLOGY` spanning full content width.
5. Bottom details pinned near the card bottom (`margin-top: auto`): `BCA STUDENT · 2023–2027 · KOLKATA, INDIA` with crimson middot separators.

Section labels are small uppercase crimson mono text; body copy is theme-aware `var(--text-muted)` at line-height 1.65. `overflow-y: auto` remains on the content column only as a graceful fallback if a very short viewport ever needs it; font sizes are `clamp()`-scaled so the content fits the existing card.

## 5. Animation implementation

- Front-face interaction is unchanged: desktop hover flips / mouse leave reverses, mobile tap toggles via `(hover: none)` matching, keyboard Enter/Space toggles, scroll entrance via IntersectionObserver.
- The heading reveal is a mask wipe (`clipPath: inset(0% 100% 0% 0%)` → `inset(0% 0% 0% 0%)`, left→right) combined with an opacity fade, `power3.out` easing, 0.8s. Only inner content elements are animated — the card's `rotateY` transform is untouched.
- Repeating cycle: one master GSAP timeline with `repeat: -1` and `delay: 0.7` (so the first cycle starts after the flip transition completes). Sequence per cycle: heading wipe (0s, 0.8s) → divider + diamond (0.9s, 0.4s) → MY JOURNEY (1.4s) and WHAT DRIVES ME (1.6s) staggered fade-up → subtle mid divider scaleX wipe (2.2s) → BEYOND TECHNOLOGY (2.35s) → bottom details (2.9s, 0.4s). `tl.repeatDelay(5 - tl.duration())` pads the hold so one full cycle is exactly 5 seconds; all tweens are `fromTo`, so every repeat restarts from the hidden state rather than resuming.
- Flip state is the single source of truth: the effect is keyed on `[flipped, reduced]`. When `flipped` becomes true the timeline is built and stored in `revealTlRef`; when it becomes false (or on unmount/theme change) the cleanup kills the timeline, calls `gsap.killTweensOf` on every reveal target, and re-applies the hidden state — no orphaned timers and no duplicate timelines. There are no `setInterval` loops or delayedCall chains.
- `prefers-reduced-motion`: no reveal timeline is created; GSAP clears inline props so the back-face content renders statically, and the flip itself already falls back to opacity toggling in that mode.

## 6. Verification

- `npx tsc --noEmit` — passed (0 errors) after fixing one type-predicate error in the reveal effect.
- `npm run build` (`next build`, Turbopack) — passed; compiled successfully, TypeScript finished clean, all 14 routes generated. Only pre-existing `metadataBase` warnings appear, unrelated to this change.

## 7. Remaining limitations

- `object-fit: contain` letterboxes the wide card with black bands on the left/right of the portrait; the dark gradient keeps the transition subtle, but the front face is no longer edge-to-edge photography.
- The back-face content column keeps `overflow-y: auto` as a safety net for very short viewports; content is expected to fit within the card at all supported sizes.
- Mixed keyboard+mouse use can still flip the card back when the pointer leaves the wrapper after an Enter-triggered flip (carry-over observation from the earlier review; unchanged here).
