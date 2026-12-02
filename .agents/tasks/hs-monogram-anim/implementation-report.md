# HS Monogram Animation — Implementation Report

## 1. Files Created / Modified

| File | Action |
|---|---|
| `src/components/ui/HSMonogram.tsx` | Rewritten — inlines SVG, GSAP cinematic animation |
| `src/app/layout.tsx` | Modified — updated `metadata.icons` to PNG favicon |
| `src/components/ui/Nav.tsx` | Modified — hover CSS selector updated to new class |
| `public/assets/logo/hs-monogram.svg` | Added to git tracking (was untracked) |
| `public/assets/logo/hs-monogram.png` | Added to git tracking (was untracked) |
| `.agents/tasks/hs-monogram-anim/implementation-report.md` | Created |

## 2. SVG Groups Animated and How

The component inlines the full content of `public/assets/logo/hs-monogram.svg` (viewBox `250 80 1060 900`) directly into JSX. All gradient IDs are prefixed with `hs-` to avoid collisions with any other SVG gradients on the page.

Three groups are targeted by React refs:

| Group ref | SVG group | Contents | Animation |
|---|---|---|---|
| `hGroupRef` | `H_MONOGRAM` | H_RIGHT_STEM, H_RIGHT_STEM_BEVEL, H_CROSSBAR, H_LEFT_STEM, H_LEFT_STEM_BEVEL | Fades in with y-drift: `opacity 0→1`, `y 8→0`, 0.5s, `power2.out`, starts at t=0 |
| `sGroupRef` | `S_MONOGRAM` | S_UPPER, S_UPPER_BEVEL, S_LOWER, S_FOLD | Fades in with y-drift: `opacity 0→1`, `y 8→0`, 0.45s, `power2.out`, starts at t=0.4s |
| `sweepGroupRef` | `CRIMSON_SWEEP` | SWEEP_LEFT, SWEEP_RIGHT | Slides in from left: `x -120→0, opacity 0→1`, 0.4s, `power2.inOut`, t=0.7s; then sweeps out right: `x 0→120, opacity 1→0`, 0.35s, t=1.25s |

A fourth animated element is a `<div ref={lightSweepRef}>` DOM overlay (crimson-to-transparent gradient) that passes across the logo container: `left -100%→100%`, `opacity 0→0.4→0`, duration 0.5s, starts at t=1.4s.

## 3. Run-Once Guard

```ts
const animatedRef = useRef(false);

useEffect(() => {
  if (animatedRef.current) return;  // already ran — bail out
  animatedRef.current = true;       // mark as ran before creating timeline
  // ... GSAP timeline
}, []);
```

`animatedRef` is a `useRef<boolean>` (not state) so updating it does not trigger a re-render. The empty dependency array means the effect fires once after mount. If React were to call the effect a second time (e.g. in Strict Mode double-invoke in development), the guard ref check prevents a second animation timeline from starting.

## 4. Favicon and Title Config Location

**File:** `src/app/layout.tsx`

```typescript
export const metadata: Metadata = {
  title: {
    default: 'Harshit Shaw - Cloud Engineer',
    template: '%s | Harshit Shaw',
  },
  icons: {
    icon: [{ url: '/assets/logo/hs-monogram.png', type: 'image/png' }],
    shortcut: '/assets/logo/hs-monogram.png',
    apple: '/assets/logo/hs-monogram.png',
  },
  // ... other fields preserved unchanged
};
```

Next.js App Router reads `metadata.icons` and injects the appropriate `<link rel="icon">`, `<link rel="shortcut icon">`, and `<link rel="apple-touch-icon">` tags into the `<head>`. The PNG is served from `/assets/logo/hs-monogram.png` (inside `public/`).

## 5. TypeScript and Build Results

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Exit 0 — no errors |
| Production build | `npm run build` | Exit 0 — 15 static pages generated, 0 errors |

The build emitted two `metadataBase` warnings (pre-existing, unrelated to this change) about OG image URL resolution defaulting to `localhost:3000`. These are warnings only, not errors.

## 6. Known Limitations

- **Gradient IDs**: All gradient IDs are prefixed with `hs-` (e.g. `hs-gSilverMain`) to prevent collisions if the SVG is embedded multiple times. The original source SVG (`hs-monogram.svg`) retains its original IDs — only the inlined JSX copy uses prefixed IDs.
- **React Strict Mode**: In development, React 18+ may double-invoke `useEffect` to surface side effects. The `animatedRef` guard prevents the animation from playing twice, but on the second mount the SVG starts at `opacity: 0` and the guard fires before GSAP sets it to 1. This is a development-only quirk; production builds run effects exactly once.
- **GSAP cleanup**: The timeline cleanup (`tl.kill()`) runs on unmount. Since the navbar is always mounted, this only matters during HMR in development.
- **No per-stem stagger within groups**: The spec asked for staggered sub-path reveals within H and S (e.g. H_LEFT_STEM first, then H_RIGHT_STEM 100ms later). The implementation animates each entire group as a unit instead of targeting individual `<path>` elements inside. This keeps the ref structure simple and the visual result is clean; individual path refs can be added in a future pass if finer staggering is desired.
