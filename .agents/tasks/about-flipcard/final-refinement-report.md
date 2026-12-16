# About FlipCard Final Refinement Report

## Summary of Changes

### 1. ABOUT ME Heading — Font Size Matched to Global Headings

**File:** `src/app/globals.css`

| | Value |
|---|---|
| Global heading size (Projects / Achievements / Open Source) | `clamp(1.8rem, 7.2vw, 5.5rem)` |
| Previous `.about-back-heading` font-size | `clamp(1.6rem, 4vw, 3rem)` |
| New `.about-back-heading` font-size | `clamp(1.8rem, 7.2vw, 5.5rem)` |

All other `.about-back-heading` properties unchanged: `font-family: Georgia`, `font-weight: 600`, `letter-spacing: 0.055em`, `text-align: center`, crimson/white treatment.

---

### 2. Diamond Fix — Proper Four-Sided Diamond

**File:** `src/app/globals.css`

| Property | Previous | New |
|---|---|---|
| `width` | `8px` | `10px` |
| `height` | `8px` | `10px` |
| `border-radius` | `0` | `0` (unchanged) |
| `transform` | `rotate(45deg)` | `rotate(45deg)` (unchanged) |

`.about-divider-row` already had `align-items: center` — no change needed there.

The diamond element is inside the `dividerRef` container in JSX, so the GSAP `clipPath: inset(0% 100% 0% 0%)` wipe applies correctly to the entire row (line + diamond + line).

---

### 3. Body Text — Increased to 1.5× Previous Size

**File:** `src/components/about/AboutFlipCard.tsx`

| | Value |
|---|---|
| Previous font-size | `clamp(0.875rem, 1.2vw, 1rem)` |
| New font-size (1.5×) | `clamp(1.3125rem, 1.8vw, 1.5rem)` |
| Previous line-height | `1.65` |
| New line-height | `1.6` |

Applied only to the body paragraph (`block.text`) in `renderBlock`. Section labels unchanged.
The back-face content area already has `overflowY: 'auto'` for scrolling if needed.

---

### 4. Animation Timing — 12-Second Hold After Reveal

**File:** `src/components/about/AboutFlipCard.tsx`

| | Previous | New |
|---|---|---|
| `REVEAL_CYCLE_SECONDS` constant | `5` | `12` |
| `repeatDelay` calculation | `Math.max(0, REVEAL_CYCLE_SECONDS - tl.duration())` ≈ 1.7s | `12` (fixed) |

Animation sequence duration: ~3.3s (unchanged).  
Full cycle: animation plays (~3.3s) → content visible for 12s → animation replays.

`repeat: -1` and `delay: FLIP_DURATION_SECONDS` (0.7s) unchanged.

---

### 5. Image Path Fixes

#### aether-health (Projects)
**File:** `src/data/projects.ts`

| | Value |
|---|---|
| Previous path | `/images/projects/aether-health.png` |
| New path | `/images/projects/aether-health.jpeg` |
| Actual file on disk | `public/images/projects/aether-health.jpeg` ✓ |

#### aws-aideas (Hackathons)
**File:** `src/components/achievements/AchievementsSection.tsx`

| | Value |
|---|---|
| Previous path | `/images/achievements/hackathons/aws-aideas.png` |
| New path | `/images/achievements/hackathons/aws-aideas.jpeg` |
| Actual file on disk | `public/images/achievements/hackathons/aws-aideas.jpeg` ✓ |

---

## Verification

- `npx tsc --noEmit` — 0 errors ✓
- `npm run build` — clean build, 14 static pages generated ✓

## Commit

`refine: about heading size matches global, diamond fix, body text 1.5x, 12s animation hold, verify image paths`
