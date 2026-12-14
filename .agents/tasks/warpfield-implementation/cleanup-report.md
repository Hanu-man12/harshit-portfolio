# Warpfield Cleanup Report

## 1. Files Modified

- `src/components/hero/HeroSection.tsx`
- `src/components/hero/HeroTerminal.tsx`

No CSS files required changes — no legacy mobile background-image rules were found in `globals.css`.

---

## 2. What Was Removed and From Which File

### `src/components/hero/HeroSection.tsx`

**Imports removed:**
- `Suspense` from `react` (was only used to wrap PlanetScene)
- `Image` from `next/image` (was only used for heroBgMobile and astronaut)
- `assets` from `@/data/assets` (was only used for the removed images)
- `useMediaTier` from `@/lib/useMediaTier` (was only used to gate PlanetScene vs mobile image)
- `dynamic(() => import('@/components/three/PlanetScene'), { ssr: false })` declaration

**Variable removed:**
- `const tier = useMediaTier()` — derived from the removed hook

**JSX removed — entire "Right side" div:**
```jsx
<div className="absolute inset-0 flex items-center justify-center opacity-25 pointer-events-none md:relative md:inset-auto md:flex-1 md:opacity-100 md:pointer-events-auto z-10">
  {/* PlanetScene Suspense block (desktop) */}
  {/* heroBgMobile Image (mobile/tablet) */}
  {/* Astronaut motion.div with Image */}
</div>
```
This removed:
- PlanetScene three.js planet with Suspense wrapper
- Mobile full-bleed `<Image src={assets.hero.heroBgMobile.src} …>` (was at z-10, visually replacing WarpField on mobile)
- Floating astronaut `<motion.div>` with its `<Image src={assets.hero.astronaut.src} …>`

---

## 3. Glassmorphism Styles Applied

### `src/components/hero/HeroTerminal.tsx`

The outer `<div>` was changed from:
```jsx
className="relative border border-[var(--border)] bg-[var(--surface)] p-4 rounded-sm text-xs"
style={{fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', minWidth: 260}}
```

To:
```jsx
className="relative border border-[var(--border)] p-4 rounded-sm text-xs"
style={{
  fontFamily: 'var(--font-mono)',
  color: 'var(--text-muted)',
  minWidth: 260,
  background: 'rgba(5, 0, 0, 0.60)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  boxShadow: 'inset 0 0 0 1px rgba(230, 57, 70, 0.08), 0 8px 32px rgba(0,0,0,0.4)'
}}
```

Changes:
- Removed `bg-[var(--surface)]` Tailwind class (was solid opaque background)
- Added `background: rgba(5, 0, 0, 0.60)` — semi-transparent dark with crimson tint
- Added `backdropFilter: blur(14px)` — blurs the WarpField behind the panel only
- Added `WebkitBackdropFilter: blur(14px)` — Safari/WebKit support
- Added `boxShadow` with subtle inset crimson highlight and outer depth shadow
- All text, border, corner accents, and content left completely unchanged

---

## 4. Mobile-Specific Changes

The `tier !== 'desktop'` branch previously rendered `assets.hero.heroBgMobile` as a full-bleed `<Image>` at `z-10`, which visually covered the WarpField on mobile. This entire branch and its parent div were removed. The WarpField now serves as the sole background on all screen sizes.

No `globals.css` changes were needed — no legacy mobile background-image CSS rules existed.

---

## 5. Dark/Light Mode

Both themes remain functional:
- **Dark mode**: WarpField crimson animation is visible through the semi-transparent `rgba(5,0,0,0.60)` terminal panel. Terminal text (`var(--text-muted)` = `#888888`) remains readable.
- **Light mode**: The same `rgba(5,0,0,0.60)` dark glass provides sufficient contrast for all terminal text. The crimson border and corner accents use `var(--border)` and `var(--accent)` which are theme-aware. The panel remains readable as a dark panel on a light-themed page.

---

## 6. TypeScript and Build Result

```
npx tsc --noEmit   → Exit code 0 (no errors)
npm run build      → Exit code 0 (compiled successfully in 5.7s, 14 static pages generated)
```

Only warnings present are pre-existing `metadataBase` notices unrelated to this change.
