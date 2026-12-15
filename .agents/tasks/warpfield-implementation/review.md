# Hero Section Refinement — Typography, Terminal, Switcher, and Button Interactions

All nine task requirements are addressed in this commit. Typography is locked to `#ffffff` via inline styles, overriding theme variables. The terminal panel is fully transparent with a crimson glass border. The variant switcher is lifted out of `WarpField` into a shared `WarpVariantSwitcher` component, rendered in document flow on mobile and absolutely positioned on desktop. Badge text, subtitle roles, and description are updated. The Download Resume button and page indicator dots are removed. The View My Work button uses a CSS split-reveal animation. TypeScript and production build both pass clean.

**Watch for:** `scrollToSection('projects')` silently does nothing on the homepage — `ProjectsSection` is not mounted in `page.tsx` (confirmed). The reduced-motion fallback for the split-reveal button hides pseudo-elements with `display: none` rather than respecting the CSS cascade correctly, though the behaviour is functionally equivalent.

**Verdict**: NEEDS_CHANGES

---

## High-level view

The `scrollToSection('projects')` call in View My Work resolves to `document.getElementById('projects')`, which returns `null` on the homepage because `ProjectsSection` is not in `page.tsx`. The button renders and animates correctly but clicking it does nothing. The refinement report acknowledges this but describes it as pre-existing; the diff shows the original `HeroSection.tsx` used a `<Button onClick={() => scrollToSection('projects')}>` with the same target, confirming the scroll was already broken before this change. The task explicitly requires "clicking View My Work must smoothly navigate or scroll to the existing Projects section" — and it currently cannot, regardless of whether the breakage predates this commit.

Switcher state is now owned by `HeroSection` and shared via props to two `WarpVariantSwitcher` instances: `hidden md:flex` absolutely positioned on the right for desktop, `mt-6 md:hidden` in document flow for mobile. Both share the same `warpVariant` state. The original `WarpField` built-in switcher is suppressed with `hideSwitcher={true}`.

The split-reveal CSS pseudo-elements start off-screen (`translateX(±101%)`) and transition to `translateX(0)` on hover, meeting at centre. The reduced-motion fallback hides them with `display: none` and applies a plain `background: #dc143c` — functionally correct but `display: none` on already off-screen pseudo-elements can trigger a layout recalculation on some browsers; `transition: none` on the panels would be cleaner.

---

<details>
<summary>Issues (2)</summary>

1. **View My Work scroll is dead on homepage** — `scrollToSection('projects')` calls `document.getElementById('projects')`, which returns `null` because `ProjectsSection` is not imported or rendered in `src/app/page.tsx`. The button's click handler silently does nothing. Add `ProjectsSection` to `page.tsx`, or change the button to navigate to `/projects` via Next.js router, to satisfy the task requirement.

2. **Split-reveal reduced-motion uses `display: none` on pseudo-elements** — Setting `display: none` on `::before`/`::after` that are already off-screen via `translateX(±101%)` can trigger a layout recalculation on some browsers on hover. Use `transition: none` instead, leaving the panels in place but instant. Non-blocking.

</details>

<details>
<summary>Details</summary>

## `scrollToSection('projects')` broken on homepage

`HeroSection.scrollToSection` calls `document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })`. With `id = 'projects'`, this requires a `<section id="projects">` in the DOM. `ProjectsSection.tsx` has that element at line 13, but `src/app/page.tsx` renders only `HeroSection`, `AboutSection`, `InternshipSection`, and `SkillsSection` — `ProjectsSection` is absent. The optional chaining means no error is thrown; the click just does nothing.

The refinement report notes this and frames it as pre-existing behavior. The original code did have `<Button onClick={() => scrollToSection('projects')}>` — so the target was always `'projects'` — but the task states "Clicking View My Work must smoothly navigate or scroll to the existing Projects section." That requirement is unmet. Fixing it requires either adding `ProjectsSection` to `page.tsx` (if the section belongs on the homepage) or switching the click handler to `router.push('/projects')` (if projects lives on a dedicated route).

## Split-reveal reduced-motion

The reduced-motion block uses `display: none` on `::before` / `::after` for both `:hover` and `:focus-visible`, then sets `background: #dc143c` on the button directly. This works in practice, but `display: none` on a pseudo-element that is already off-screen via `translateX(±101%)` is a no-op at rest and potentially causes a re-render jank on browsers that recompute layout when `display` changes. A cleaner fallback would leave `display` alone and simply skip the transition (`transition: none`) while still applying the fill on hover. Non-blocking.

</details>

---

<details>
<summary>Files changed</summary>

- `src/data/profile.ts` — subtitle array updated; tagline replaced
- `src/components/hero/HeroTerminal.tsx` — transparent background, crimson border, white text, minWidth 260
- `src/components/hero/HeroSection.tsx` — badge, heading, description, button, page indicators, switcher state lifted, mobile/desktop switcher slots
- `src/components/hero/WarpField.tsx` — `WARP_VARIANTS` / `WARP_VARIANT_CAPTIONS` exported; `hideSwitcher` / `activeVariant` / `onVariantChange` props; `WarpVariantSwitcher` named export; label colour fixed to `#ffffff`
- `src/app/globals.css` — `.hero-view-work-btn` split-reveal styles added; comment encoding normalised (cosmetic diff)
- `.agents/tasks/warpfield-implementation/refinement-report.md` — task artifact (new file)
- `.agents/tasks/warpfield-implementation/review.json` — prior review pass (updated)
- `.agents/tasks/warpfield-implementation/review.md` — prior review pass (updated)

Full diff: `git -C d:\harshit-portfolio diff HEAD~1...HEAD`

</details>
