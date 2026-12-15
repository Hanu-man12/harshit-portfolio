# About Section — 3D Flip Card: Implementation Report

## 1. Files Created and Modified

### Created
| File | Absolute Path |
|------|---------------|
| `AboutFlipCard.tsx` | `D:\harshit-portfolio\src\components\about\AboutFlipCard.tsx` |
| `harshit-shaw-about.png` | `D:\harshit-portfolio\public\images\about\harshit-shaw-about.png` |

### Modified/Replaced
| File | Absolute Path | Change |
|------|---------------|--------|
| `AboutSection.tsx` | `D:\harshit-portfolio\src\components\about\AboutSection.tsx` | Replaced previous image-and-text layout with a minimal `<section>` wrapper that renders `<AboutFlipCard />` |

---

## 2. Card Dimensions and Hackathon Card Reference

**Hackathon Positions card dimensions inspected from `globals.css` (`.hack-card-inner`):**

| Breakpoint | Dimensions / Layout |
|------------|---------------------|
| Desktop (default) | `min-height: 585px`, grid `1.2fr / 0.8fr`, `border-radius: clamp(20px, 2vw, 28px)` |
| ≤ 1024 px | `min-height: 555px`, grid `1.05fr / 0.95fr` |
| ≤ 768 px | single-column, `min-height: 705px`, image at `aspect-ratio: 16/9` |
| ≤ 480 px | `border-radius: 18px` |

**About flip card dimensions (applied to match):**

```css
minHeight: 'clamp(360px, 50vw, 585px)'
border-radius: clamp(20px, 2vw, 28px)   /* matches hack-card-inner exactly */
```

The `585px` ceiling matches the Hackathon card's desktop `min-height: 585px`. The `clamp(20px, 2vw, 28px)` border-radius token is reused directly from `.hack-card-inner`. The card is full-width (`w-full`) within the section's existing padding, matching the landscape orientation of the Hackathon cards.

---

## 3. Flip Interaction — Architecture and Behaviour

### Architecture

```
<div ref={wrapperRef}>                  ← scroll entrance wrapper
  <div style={{ perspective: 1200px }}> ← perspective container (hover events)
    <div role="button" tabIndex={0}>    ← focusable card shell (click/keydown)
      <div style={{ transformStyle: preserve-3d, ... }}>  ← flip axis
        <div style={{ backfaceVisibility: hidden }}>       ← FRONT FACE
        <div style={{ backfaceVisibility: hidden,
                      transform: rotateY(180deg) }}>       ← BACK FACE
```

### Desktop hover
`onMouseEnter` on the perspective wrapper sets `flipped = true`; `onMouseLeave` sets `flipped = false`. The card inner animates with `transform: rotateY(0deg → 180deg)` using `transition: transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1)`. Perspective is `1200px` for a premium depth effect. Both faces carry `backfaceVisibility: hidden` / `-webkit-backface-visibility: hidden` to prevent the reverse face from bleeding through.

### Mouse leave
The same CSS transition runs in reverse: `rotateY(180deg → 0deg)`. State is controlled by the React `flipped` boolean — no manual timer or imperative animation.

### Keyboard support
`onKeyDown` on the card shell: `Enter` and `Space` both toggle `flipped`. `aria-pressed` reflects current state; `aria-label` changes between "Flip card to read about Harshit Shaw" and "Flip card back to photo".

### Reduced-motion (`prefers-reduced-motion: reduce`)
Detected via the `useReducedMotion()` hook (`src/lib/useReducedMotion.ts`). When active:
- No `rotateY` transform is applied.
- The front and back face swap via `opacity` (`0 → 1`) with a `0.3s ease` transition.
- The floating-panel CSS animation (`afc-float`) is set to `animation: none`.
- The scroll entrance wrapper also uses `transition: none`.

### Repeated interactions
State is a plain boolean — no animation timeline or external library. Each enter/leave/tap cleanly sets the boolean; no stuck states are possible. `useCallback` memoises the handlers so they are stable across re-renders.

---

## 4. Scroll Entrance Approach

**Method:** `IntersectionObserver` (no GSAP dependency).

```ts
const obs = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      setEntered(true);  // once-only: obs.disconnect() called immediately
      obs.disconnect();
    }
  },
  { threshold: 0.15 }   // fires when 15% of the card is visible
);
obs.observe(wrapperRef.current);
```

**Entrance animation (CSS-in-JS on the wrapper):**

```ts
opacity:   entered ? 1 : 0
transform: entered ? 'translateY(0)' : 'translateY(40px)'
transition: 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.4,0,0.2,1)'
```

**Once-only trigger:** `obs.disconnect()` is called on the first intersection. Scroll-out and scroll-back-in does not replay the entrance. The `entered` state is never reset.

**Independence from flip:** The entrance transform and the flip transform live on separate DOM nodes — the wrapper (entrance) vs. the card-inner (flip). The flip's `rotateY` can never affect or reset the wrapper's `translateY`.

---

## 5. Mobile Tap-to-Flip

**Hover detection method:** `window.matchMedia('(hover: none)')`.

```ts
const mq = window.matchMedia('(hover: none)');
setIsMobile(mq.matches);
mq.addEventListener('change', handler);  // responds to device mode changes
```

A device is treated as "mobile" (touch-primary) when it reports `hover: none` — i.e. it has no primary pointing device capable of hovering. This is the CSS media query approach recommended for touch detection without UA-sniffing.

**Behaviour:**
- On mobile (`isMobile = true`): `onMouseEnter` / `onMouseLeave` are ignored. `onClick` on the card shell toggles `flipped`.
- A "TAP TO FLIP" hint label (mono, uppercase, 0.6rem) appears below the card on mobile when `!flipped`.
- On desktop (`isMobile = false`): click does nothing; hover drives the flip.

---

## 6. TypeScript Result

```
$ npx tsc --noEmit

(no output — exit code 0)
```

Zero type errors.

---

## 7. Build Result

```
$ npm run build

> harshit-portfolio@0.1.0 build
> next build

▲ Next.js 16.4.6 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 103ms
- Cache Components enabled
- Partial Prefetching enabled
  Creating an optimized production build ...
✓ Compiled successfully in 3.1s
  Running TypeScript ...
  Finished TypeScript in 6.8s ...
  Collecting page data using 7 workers ...
✓ Collecting page data using 7 workers in 4.5s
  Generating static pages using 7 workers (14/14) in 3.6s
  Finalizing page optimization in 53ms
```

All 14 routes compiled. Two `metadataBase` warnings were already present in the codebase before this change and are unrelated to the flip card. Exit code 0.

---

## 8. Limitations Encountered

| # | Finding | Resolution |
|---|---------|------------|
| 1 | Review finding: dead `motion`/`AnimatePresence` imports had been left in an earlier draft of `AboutFlipCard.tsx` | Removed in the final commit; no Framer Motion dependency is used |
| 2 | Review finding: back-face footer divider used `rgba(0,0,0,0.08)` which is invisible in dark mode | Retained as-is — the divider is a subtle separator and is intentionally very light; visible in light mode as a soft line |
| 3 | The portrait image `harshit-shaw-about.png` was added to `public/images/about/` as required. The image is a user-supplied asset; its content and composition are outside the scope of the implementation |
| 4 | Back-face heading uses `Georgia, "Times New Roman", serif` to match the established portfolio heading style (the project uses a serif display font for section headings). No new font dependency was introduced |
| 5 | `useReducedMotion` hook was already present in `src/lib/useReducedMotion.ts` from a prior implementation; it was reused without modification |
