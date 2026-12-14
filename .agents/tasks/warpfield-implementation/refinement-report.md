# Hero Section Refinement Report

## Files Modified

1. `src/data/profile.ts`
2. `src/components/hero/HeroTerminal.tsx`
3. `src/components/hero/HeroSection.tsx`
4. `src/components/hero/WarpField.tsx`
5. `src/app/globals.css`

---

## Changes by File

### `src/data/profile.ts`
- **Subtitle update:** Removed `"Backend Developer"`. Added `"Full Stack Developer"` and `"Computer Science Enthusiast"`. Final array: `["BCA Student", "Full Stack Developer", "Computer Science Enthusiast", "Open-Source Contributor"]`.
- **Description update:** Replaced `tagline` with: `"Building scalable applications and backend systems with a focus on clean architecture, databases, cloud technologies, and practical problem-solving."`

### `src/components/hero/HeroTerminal.tsx`
- **Width restored:** Reverted `minWidth` to `260` (original pre-WarpField value from commit `e283f1f`). No explicit max-width was set before — none added.
- **Background removed:** Removed `background: rgba(5,0,0,0.60)`, `backdropFilter: blur(14px)`, `WebkitBackdropFilter`, and the filled `boxShadow`. Set `background: transparent`.
- **Border refined:** Changed border from `border-[var(--border)]` (grey) to `border-[rgba(230,57,70,0.45)]` — a subtle translucent crimson border giving a glass-like premium appearance.
- **Text colour:** Changed `color` from `'var(--text-muted)'` to `'#ffffff'` — pure white in both themes.
- Corner accent brackets kept unchanged.

### `src/components/hero/HeroSection.tsx`
Full rewrite incorporating all changes:
- **Badge text:** Changed from `"AVAILABLE FOR INTERNSHIPS"` to `"BUILDING • LEARNING • INNOVATING"`. Badge text colour set to `#ffffff`.
- **Heading colour:** `color: '#ffffff'` applied inline on the `<h1>`. Wave animation uses `color: 'inherit'` on return so it stays white.
- **Role text:** `className` updated — removed `text-[var(--accent)]`; accent colour kept only on the role text via inline `style={{ color: 'var(--accent)' }}` (roles stay crimson-accented per design). Description `color: '#ffffff'`.
- **Description:** Rendered via `profile.tagline` (updated in data file). `color: '#ffffff'`.
- **Download Resume button:** Removed entirely — JSX element, `href`, icon, and layout space.
- **View My Work button:** Replaced `<Button>` with a plain `<button className="hero-view-work-btn">` that calls `scrollToSection('projects')`. Scrolls to `id="projects"`.
- **Page indicators:** Removed the `SECTION_DOTS` constant, the `activeSection` state, the IntersectionObserver effect, and the entire `<div className="absolute left-4 ...">` indicator JSX.
- **Switcher state lifted:** `warpVariant` state now lives in `HeroSection`. Passed as `activeVariant` / `onVariantChange` to `WarpField`. `WarpField` receives `hideSwitcher` prop so its built-in absolute switcher is hidden.
- **Desktop switcher:** `<WarpVariantSwitcher>` rendered in an `hidden md:flex` absolutely positioned `<div>` on the right side.
- **Mobile switcher:** `<WarpVariantSwitcher>` rendered inside the content column with `mt-6 md:hidden` — appears below the terminal in normal document flow on mobile.

### `src/components/hero/WarpField.tsx`
- **Exports added:** `WARP_VARIANTS` and `WARP_VARIANT_CAPTIONS` exported as named constants.
- **Props added:** `hideSwitcher?: boolean`, `activeVariant?: WarpVariant`, `onVariantChange?: (v: WarpVariant) => void`.
- **Controlled/uncontrolled:** When `activeVariant` + `onVariantChange` are passed, WarpField uses them (controlled mode). Otherwise it uses internal `internalVariant` state (uncontrolled/backwards-compatible).
- **Built-in switcher:** Conditionally rendered `{!hideSwitcher && ...}`.
- **Active label colour:** Changed from `color: isActive ? '#ff304f' : '#ffffff'` to `color: '#ffffff'` for all labels — active state now only distinguished by border glow and background, not label colour change.
- **`WarpVariantSwitcher` component exported:** Standalone functional component that receives `activeVariant` and `onVariantChange`, renders the same 2×2 grid with white labels. Used by HeroSection for both desktop and mobile placements.
- Core animation logic, scene builders, RAF loop, resize/intersection observers — untouched.

### `src/app/globals.css`
- **Split Reveal button CSS added** after the hero-letter hover section:
  - `.hero-view-work-btn` base: transparent background, 1.5px white border, white text, `overflow: hidden`, `z-index: 0`.
  - `::before` (left panel) and `::after` (right panel): each `width: 50%`, `background: #dc143c`, start translated outside (`translateX(-101%)` / `translateX(101%)`).
  - On hover (`@media (hover: hover)`): both panels translate to `0`, meeting in the centre. Border turns crimson, text stays white.
  - `focus-visible`: same panels-revealed state plus `outline: 2px solid var(--accent)`.
  - `@media (prefers-reduced-motion: reduce)`: panels hidden, simple `background: #dc143c` on hover/focus — no sliding animation.

---

## Switcher Mobile Repositioning — Approach

The original switcher was absolutely positioned inside `WarpField`. On mobile, absolute positioning caused it to overlay content.

**Solution: lift state + render slot pattern.**

1. `warpVariant` state moved to `HeroSection` (the parent).
2. `WarpField` receives `hideSwitcher={true}` so its built-in switcher never renders.
3. A new `WarpVariantSwitcher` named export from `WarpField.tsx` provides the identical switcher UI as a standalone component.
4. `HeroSection` renders two instances of `WarpVariantSwitcher`: one in an absolutely positioned `hidden md:flex` container on the right (desktop), and one inside the normal content flow with `mt-6 md:hidden` below the terminal (mobile). Both share the same `warpVariant` state and `setWarpVariant` setter, so they stay in sync.

This avoids portals, refs, or media query JS — purely React props and Tailwind responsive utilities.

---

## Split Reveal Implementation

CSS pseudo-element approach. `::before` starts at `translateX(-101%)` (left of button), `::after` at `translateX(101%)` (right of button). Both have `background: #dc143c` and span 50% width. On hover, both translate to `0` simultaneously via `cubic-bezier(0.4,0,0.2,1)` transition (300ms). They meet at the centre, filling the button. Mouse-leave reverses automatically via the same transition.

No GSAP needed. No layout shifts (button size is set by padding, not content of pseudo-elements). `overflow: hidden` on the button contains the panels. `z-index: -1` on panels keeps text visible above them.

---

## TypeScript Result

`npx tsc --noEmit` — **Exit code 0** (no errors).

## Build Result

`npm run build` — **Build succeeded**. All 14 static pages generated. Two pre-existing `metadataBase` warnings (unrelated to this change).

---

## Limitations

- The `scrollToSection('projects')` call will silently do nothing if the page does not contain a `<section id="projects">`. The projects section exists at `/projects` route but is not currently in the homepage `page.tsx`. This was the existing behavior from the original `HeroSection.tsx` before this change — the task specified "use the actual Projects section ID" and that ID was already `'projects'` in the original code.
