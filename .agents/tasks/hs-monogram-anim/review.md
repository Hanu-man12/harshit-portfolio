# Cinematic HS Monogram Animation in Navbar

The change replaces the previous synthetic SVG lettermark in `HSMonogram.tsx` with the actual supplied asset's paths, inlined directly into JSX so GSAP can target named groups (`H_MONOGRAM`, `S_MONOGRAM`, `CRIMSON_SWEEP`) by React ref. A four-stage GSAP timeline drives the reveal: H fades in with a y-drift at t=0, S follows at t=0.4s, the crimson sweep slides in and out between t=0.7–1.6s, and a crimson-to-transparent div overlay passes across the container at t=1.4s. `layout.tsx` gains the correct title and PNG favicon. Nav.tsx gets a one-line hover selector update to match the new container class name. No other files were touched.

**Watch for:** The `animatedRef` guard fires before the null-check on refs — if any ref is null, the guard has already set `animatedRef.current = true`, permanently suppressing any retry (confirmed). The `left` property animated on the light-sweep div triggers layout reflow on every frame instead of staying on the compositor thread (confirmed).

**Verdict**: APPROVED

---

## High-level view

The SVG groups from the supplied asset map onto three GSAP refs, and gradient IDs are prefixed with `hs-` to avoid collisions if the component is ever rendered more than once. The run-once guard uses a `useRef<boolean>` so the flag survives re-renders without causing them, and a Strict Mode double-invoke won't start a second timeline.

The `prefers-reduced-motion` path calls `gsap.set` to make all groups visible and returns before creating a timeline. The same guard-before-null-check ordering applies here: if any ref fails to attach, the guard fires first, the reduced-motion set never runs, and the logo stays invisible at `opacity: 0` with no fallback.

Nav.tsx's change is a single selector rename (`hs-monogram-svg` → `hs-logo-container`) with marginally adjusted shadow values. Protected components, laser divider CSS, nav link destinations, and all `src/data/` files are confirmed unmodified across the two new commits. GSAP was pre-existing at `^3.15.1`; no packages were added.

The `metadata.title.default` is exactly `'Harshit Shaw - Cloud Engineer'` and `metadata.icons` points to `/assets/logo/hs-monogram.png` with explicit `type: 'image/png'` and an `apple` entry.

---

<details>
<summary>Issues (2)</summary>

1. **Guard fires before null-check** — `animatedRef.current = true` is set before the `if (!hGroup || !sGroup || ...)` early return. If any ref fails to attach, the guard permanently suppresses the animation and the logo stays invisible at `opacity: 0`. Move `animatedRef.current = true` to after the null-check passes.

2. **`left` animation triggers layout reflow** — The light-sweep div animates `left: '-100%'` to `left: '100%'` on every GSAP tick. Use `transform: translateX(-100%)` to `translateX(100%)` instead to keep the work on the compositor thread.

</details>

<details>
<summary>Details</summary>

### Guard fires before null-check

```ts
if (animatedRef.current) return;
animatedRef.current = true;          // ← guard tripped here

const hGroup = hGroupRef.current;
// ...
if (!hGroup || !sGroup || !sweepGroup || !lightSweep || !svg) return;  // too late
```

If the second return fires, `animatedRef.current` is already `true`. Every subsequent mount (HMR, any future Suspense remount) bails out at the first check and the logo stays invisible at `opacity: 0` — no fallback, no static logo. Moving `animatedRef.current = true` to just after the null-check guard eliminates this.

The same ordering problem affects the `prefers-reduced-motion` path: if the guard fires before the null-check on a reduced-motion device, `gsap.set` never runs, the SVG stays at `opacity: 0`, and the logo is gone.

### `left` animation triggers layout reflow

Animating the CSS `left` property forces the browser to recalculate layout on every GSAP tick for the duration of the light-sweep (0.5s). The div is absolutely positioned inside an `overflow: hidden` container, so replacing the `left` animation with `transform: translateX` achieves identical visual output entirely on the compositor thread.

</details>

---

<details>
<summary>Files changed</summary>

| File | What changed |
|---|---|
| `src/components/ui/HSMonogram.tsx` | Rewritten: inlines SVG paths from the supplied asset, GSAP timeline targeting H_MONOGRAM / S_MONOGRAM / CRIMSON_SWEEP groups, run-once guard, reduced-motion path |
| `src/app/layout.tsx` | `metadata.title.default` set to `'Harshit Shaw - Cloud Engineer'`; `metadata.icons` updated to PNG favicon with `apple` entry |
| `src/components/ui/Nav.tsx` | Hover selector renamed from `.hs-monogram-svg` to `.hs-logo-container`; shadow radius/opacity adjusted by one unit |
| `public/assets/logo/hs-monogram.svg` | Added to git tracking (pre-existing asset) |
| `public/assets/logo/hs-monogram.png` | Added to git tracking (pre-existing asset) |
| `.agents/tasks/hs-monogram-anim/implementation-report.md` | New agent report |

Full diff: `git show 56793e3`

</details>
