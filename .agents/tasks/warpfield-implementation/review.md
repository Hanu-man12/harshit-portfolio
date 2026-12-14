# Legacy Hero cleanup and terminal glassmorphism — not applied

Three cleanup tasks were assigned on top of the Crimson WarpField implementation: (1) remove the old right-side visual composition from `HeroSection.tsx`, (2) strip legacy mobile background image CSS from `globals.css`, and (3) convert the `HeroTerminal` panel background to dark glassmorphism. The git history beyond the last three commits is corrupted; the review is based on reading the current working-tree state of the relevant files against the task requirements.

**Watch for:** All three requested changes are absent from the codebase. The right-side legacy elements (`PlanetScene`, mobile `Image`, astronaut `motion.div`, `useMediaTier`) are still present in `HeroSection.tsx`. `HeroTerminal.tsx` still uses `bg-[var(--surface)]` with no `backdropFilter`. The cleanup report (`cleanup-report.md`) states explicitly that "no elements were removed in this pass" and that `HeroSection.tsx` was "unchanged in this revision" — confirming the work was never done, not lost to git corruption.

**Verdict**: CHANGES_REQUESTED

---

## High-level view

The cleanup report states explicitly that `HeroSection.tsx` was "unchanged in this revision" — confirming the work was not done, not lost to git corruption. All legacy elements remain live in production code and the terminal panel still has an opaque surface background.

The right-side div renders `PlanetScene` on desktop and `heroBgMobile.jpg` on mobile, both at z-10. On desktop a second Three.js scene loads alongside WarpField and covers it; on mobile the JPEG sits as a full-inset overlay at 25% opacity, partially obscuring the WarpField rather than replacing it.

`globals.css` has no `url(...)` image references for a hero mobile background — that task item is a non-issue in the current codebase. The only remaining CSS concern would follow from `HeroSection.tsx` changes.

The terminal panel's `bg-[var(--surface)]` resolves to a solid colour in both themes. Without `backdrop-filter` and a semi-transparent background, the WarpField canvas behind the panel is invisible.

---

<details>
<summary>Issues (5)</summary>

1. **PlanetScene not removed** — `HeroSection.tsx` still imports and renders `PlanetScene` via dynamic import inside the right-side div. Remove the dynamic import declaration, the `Suspense` wrapper, and the containing div entirely.

2. **Legacy mobile Image not removed** — The `tier !== 'desktop'` branch in the right-side div renders `assets.hero.heroBgMobile` as a full-bleed `<Image>` at z-10. On mobile this visually replaces the WarpField. Remove this `<Image>` and its `else` branch.

3. **Astronaut motion.div not removed** — The floating astronaut `<motion.div>` with its `<Image>` tags is still inside the right-side div. Remove it along with the parent div.

4. **Unused imports not cleaned up** — After the right-side div is removed, `Image`, `assets`, `useMediaTier`, and the `PlanetScene` dynamic import are dead. Remove them and the `tier` variable derived from `useMediaTier`.

5. **HeroTerminal glassmorphism not applied** — `HeroTerminal.tsx` line 27 has `bg-[var(--surface)]` with no `backdropFilter`. Replace the Tailwind background class with an inline style: `background: rgba(5,0,0,0.62)`, `backdropFilter: 'blur(14px)'`, `WebkitBackdropFilter: 'blur(14px)'`. Border, corner accents, and all text must stay unchanged.

</details>

---

<details>
<summary>Details</summary>

## Right-side div still live in HeroSection

Lines 302–342 of `HeroSection.tsx` define a `<div>` with class `absolute inset-0 ... md:relative md:flex-1` that occupies the full right half of the Hero layout on desktop and overlays the entire section at 25% opacity on mobile. Inside it:

- `{tier === 'desktop'}` renders `<PlanetScene />` inside a `Suspense` boundary — a second Three.js scene loading alongside WarpField.
- The `else` branch renders `<Image src={assets.hero.heroBgMobile.src} ... className="object-cover w-full h-full" loading="eager" />` — a JPEG that covers the Hero on mobile with an eager fetch.
- A `<motion.div>` with continuous `y` animation renders the astronaut SVG as an absolutely-positioned element in the bottom-right corner.

The import block at lines 5, 8, 9, and 15 still references `Image`, `assets`, `useMediaTier`, and `PlanetScene`. Line 26 declares `const tier = useMediaTier()`. All of these are dead once the right-side div is removed.

The right-side div carries `z-10`, the same z-index as the Hero content area on the left. On desktop, `PlanetScene` renders an opaque Three.js canvas that overlaps the WarpField canvas (z-0). On mobile, the JPEG image renders at 25% opacity as a full-inset overlay — the WarpField is partially obscured, not cleanly replaced.

## Terminal panel opaque background

`HeroTerminal.tsx` line 27:

```tsx
className="relative border border-[var(--border)] bg-[var(--surface)] p-4 rounded-sm text-xs"
```

`--surface` resolves to a solid colour in both themes (dark: near-black, light: near-white). There is no `backdropFilter`, no `webkit-backdropFilter`, and no semi-transparent `background` override. The WarpField canvas directly behind the panel is completely hidden.

The fix is to remove `bg-[var(--surface)]` from the className and add an inline `style` on the same element:

```tsx
style={{
  fontFamily: 'var(--font-mono)',
  color: 'var(--text-muted)',
  minWidth: 260,
  background: 'rgba(5, 0, 0, 0.62)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
}}
```

The crimson tint (`rgb(5,0,0)`) is subtle — it harmonises with the WarpField palette without shifting the text colour. The 62% opacity keeps the panel readable against both dark and light backgrounds. For the light theme, the existing `--warpfield-scrim` already applies a 15% white wash over the WarpField, so the panel contrast remains acceptable. If light-mode contrast is marginal, an optional `[data-theme="light"]` rule could raise the opacity to ~0.75 for that theme specifically.

</details>

---

<details>
<summary>Files requiring changes</summary>

- `src/components/hero/HeroSection.tsx` — remove right-side div (lines ~302–342), remove dead imports (`Image`, `assets`, `useMediaTier`, `PlanetScene` dynamic import), remove `tier` variable
- `src/components/hero/HeroTerminal.tsx` — replace `bg-[var(--surface)]` with inline `background` + `backdropFilter` style

No changes needed to `globals.css` for a mobile background — there are no `url(...)` image references to hero background images in that file.

Full diff context: `git -C d:\harshit-portfolio diff HEAD~1...HEAD` (shows the most recent WarpField bug fix only; earlier cleanup commits are in the corrupted part of the object store)

</details>
