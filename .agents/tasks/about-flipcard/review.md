# Premium 3D Flip Card for the About Section

The existing About section's image-and-text layout is replaced by a new self-contained `AboutFlipCard` component. The front face shows a full-bleed portrait image with a floating dashboard panel; the back face reveals the three-part personal biography. The card flips on hover (desktop) or tap (mobile), with an independent IntersectionObserver scroll entrance that fires once and never resets. TypeScript and build both passed per the commit message.

**Watch for:** `motion` and `AnimatePresence` are imported but never used (confirmed dead imports). The back-face footer divider is `rgba(255,255,255,0.08)` — invisible in light mode (confirmed). Two unrelated image format conversions (aws-aideas, aether-health) are bundled in this commit.

**Verdict**: NEEDS_CHANGES

---

## High-level view

The 3D flip architecture is correct: `perspective: 1200px` on the wrapper, `transformStyle: preserve-3d` on the inner div, `backfaceVisibility: hidden` on both faces, and the back pre-rotated `rotateY(180deg)`. The one structural concern is the height chain: the `role="button"` div uses `minHeight` with no explicit `height`, so `h-full` on the card-inner div may compute to zero in some browsers. The faces are `absolute inset-0` and will still render, but it's worth a cross-browser spot-check.

Mobile detection via `window.matchMedia('(hover: none)')` is the right approach. Mouse handlers live on the perspective wrapper; click and keydown live on the card div; both are gated by `isMobile`. Keyboard access toggles flip regardless of device mode, which is correct for accessibility, though a keyboard user who flips via Enter and then moves the mouse will find `handleMouseLeave` resets the card since `!isMobile` is true on desktop.

The scroll entrance and flip state are fully independent. `entered` is a separate boolean that transitions `false → true` once after the observer disconnects and never resets; the flip state cannot affect it.

Light mode is mostly handled through CSS variables, but two hardcoded values cause visible degradation. The footer row divider (`rgba(255,255,255,0.08)`) becomes white-on-white against `--surface: #ffffff`. The details footer spans use a hardcoded `color: '#888'` rather than `var(--text-muted)` — #888 on white is roughly 4.5:1 contrast (marginal) and diverges from the design token. The front-face floating panel's hardcoded dark background and `#f0f0f0` text are intentional per spec and correct.

The `ABOUT ME` heading uses `Georgia, 'Times New Roman', serif`, matching how the Hackathon Positions and Open Source sections style their card-level headings in `globals.css`. Two `motion/react` imports (`motion`, `AnimatePresence`) are dead — the scroll entrance and stagger use plain CSS transitions.

---

<details>
<summary>Issues (3)</summary>

1. **Dead imports** — `motion` and `AnimatePresence` are imported from `'motion/react'` but not used anywhere in the JSX. Remove both.

2. **Invisible back-face divider in light mode** — `borderTop: '1px solid rgba(255,255,255,0.08)'` on the footer row is white-on-white when `--surface` resolves to `#ffffff`. Replace with `rgba(0,0,0,0.08)` or `var(--border)`.

3. **Unrelated image format conversions bundled in commit** — `aws-aideas.png → .jpeg` and `aether-health.png → .jpeg` touch the Achievements and Projects sections, which the task spec explicitly prohibits. Split into a separate commit.

</details>

---

<details>
<summary>Details</summary>

## Dead imports from `motion/react`

`motion` and `AnimatePresence` are imported at the top of `AboutFlipCard.tsx` but neither appears in the JSX. The scroll entrance uses a CSS transition on a plain `<div>` driven by the `entered` state; the stagger reveal uses inline style transitions with per-block delay offsets. These two symbols should be removed.

## Light mode: invisible footer divider and hardcoded muted color

The details footer at the bottom of the back face uses `borderTop: '1px solid rgba(255,255,255,0.08)'`. In dark mode this is a faint separator against `#0f0f0f`; in light mode it disappears entirely against `#ffffff`. Fix: `rgba(0,0,0,0.08)` or `var(--border)`.

The same footer's `<span>` elements use `color: '#888'` rather than `color: 'var(--text-muted)'`. In light mode `--text-muted` is `#666666`; `#888` on white is marginal contrast and inconsistent with the token system.

## Unrelated image conversions in scope

`aws-aideas.png → aws-aideas.jpeg` and `aether-health.png → aether-health.jpeg` are in the Achievements and Projects image directories. The task spec prohibits touching those sections. The changes are low-risk but belong in their own commit.

## Height chain

The `role="button"` div has `minHeight: clamp(360px, 50vw, 585px)` and no explicit `height`. The card-inner div has `minHeight: inherit` and Tailwind's `h-full`. Both faces are `absolute inset-0` relative to the nearest positioned ancestor (`role="button"`), so they will render at the correct minimum height. The possible failure mode is that on browsers where `h-full` resolves to zero when the parent height is set only via `minHeight`, any content relying on flexbox inside the card-inner div could collapse. The faces themselves would not collapse (absolute positioning bypasses this), but it's worth a cross-browser visual check.

## Keyboard-hover conflict on desktop

A keyboard user who presses Enter to flip the card and then inadvertently moves the mouse will trigger `handleMouseLeave`, which calls `setFlipped(false)` because `!isMobile` is true. The card flips back unexpectedly. Keyboard-only users won't encounter this, but it's a gap for users who mix keyboard and mouse.

</details>

---

<details>
<summary>File map</summary>

- `src/components/about/AboutFlipCard.tsx` — new component; full 3D flip card implementation (500 lines)
- `src/components/about/AboutSection.tsx` — stripped to a minimal section wrapper rendering `AboutFlipCard`
- `public/images/about/harshit-shaw-about.png` — new portrait asset (2 MB)
- `public/images/achievements/hackathons/aws-aideas.png` → `.jpeg` — format conversion, unrelated to this task
- `public/images/projects/aether-health.png` → `.jpeg` — format conversion, unrelated to this task
- `.agents/tasks/warpfield-implementation/review.md / review.json` — previous task review updates, unrelated

Full diff: `git -C d:\harshit-portfolio diff main~1...HEAD`

</details>
