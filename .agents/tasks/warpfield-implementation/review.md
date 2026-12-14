# Crimson WarpField animated background with four-variant switcher

This change adds `WarpField.tsx`, a self-contained Three.js canvas component with four animated scenes — HYPERSPACE, STREAKS, LETTERS, KEYCAPS — all restricted to a crimson/black/white palette. It is loaded via Next.js `dynamic` with `ssr: false` and inserted as the first child of `HeroSection`, sitting at z-index 0 behind all existing content. A 2×2 variant switcher panel floats at z-index 50 on the right edge. The rest of `HeroSection` and all other pages are unmodified except `globals.css`, which gains the `--warpfield-scrim` variable used by a legibility overlay.

**Watch for:** The variant switcher sets `outline: none` with no focus-visible replacement (confirmed); `capSpeed` is declared but never used in the KEYCAPS animate path (confirmed); the `speed` prop is captured in the RAF closure but excluded from the `useEffect` dependency array, so a prop change after mount silently takes no effect (confirmed); and the light-mode scrim is a white overlay that substantially dims the crimson animation in light theme (confirmed).

**Verdict**: NEEDS_CHANGES

---

## High-level view

WarpField is architecturally clean: each scene variant is a pure builder function that returns `{ animate, dispose, objects }`, the RAF loop swaps scenes by calling `dispose()` and rebuilding on variant change, and cleanup on unmount is complete. The component composes well with HeroSection — added as first child, pointer-events off on the canvas, the switcher panel carrying its own `pointerEvents: auto`.

Keyboard accessibility is incomplete. The switcher buttons activate on Enter and Space correctly and carry `aria-pressed`, but `outline: none` is set with no `:focus-visible` replacement. A keyboard user tabbing through the switcher gets zero focus indication.

The `speed` prop is closed over inside the `useEffect` that's gated only on `[fov]`. Because the effect doesn't re-run when `speed` changes, any external prop update after mount is ignored. `capSpeed` inside `buildKeycaps` is a dead constant — it's computed but never referenced in the `animate` function, which uses the `speed` argument directly.

The reduced-motion check is a one-shot `.matches` at mount. A user who enables the preference after the component mounts continues to see the animation. The light-mode scrim (`rgba(255,255,255,0.35)`) makes sense for text legibility but washes the dark crimson particles noticeably; this is a design call, but worth flagging given the palette intent.

---

<details>
<summary>Issues (5)</summary>

1. **Focus ring stripped** — `outline: 'none'` on switcher buttons has no `:focus-visible` fallback. Keyboard users receive no visual indication of which button is focused. Add a `focusVisible` style or use a CSS class with `:focus-visible { outline: ... }`.

2. **`speed` prop stale in RAF** — The main `useEffect` closes over `speed` but declares only `[fov]` as a dependency (suppressed with `// eslint-disable-next-line`). A prop change after mount never reaches the loop. Either add `speed` to the dependency array and reinitialize the renderer, or move the speed read into the RAF via a ref (`speedRef.current = speed` in a separate effect).

3. **`capSpeed` dead constant** — `const capSpeed = BASE_SPEED * VARIANT_MULTIPLIER.KEYCAPS` in `buildKeycaps` is computed and never used; the animate function receives `speed` directly and ignores `capSpeed`. Delete the constant; it implies a multiplier override that isn't wired.

4. **Reduced-motion not reactive** — `prefersReduced` is read once at mount via `.matches`. A user toggling the OS preference after mount sees no effect until page reload. Add a `change` listener on the `matchMedia` result and cancel/restart the RAF accordingly.

5. **Light-mode scrim opacity** — `--warpfield-scrim: rgba(255,255,255,0.35)` in the light theme applies a 35% white wash over the canvas, which substantially dims the crimson palette. If the animation is intended to be visible in light mode, reduce this to ≤0.15 or use a dark gradient overlay instead.

</details>

---

<details>
<summary>Details</summary>

## Focus ring gap on switcher buttons

Each switcher button explicitly sets `outline: 'none'` with no compensating style. This is a confirmed WCAG 2.4.7 failure. The buttons are correctly marked with `aria-pressed` and respond to Enter/Space, so the semantic layer is fine — the visual layer is the gap. A one-line CSS rule using `:focus-visible` would close this:

```css
button:focus-visible { outline: 2px solid #dc143c; outline-offset: 2px; }
```

or inline via a `onFocus`/`onBlur` state approach if inline styles are required.

## `speed` prop stale in RAF loop

The `useEffect` initializes the renderer, camera, scene, and RAF loop once, gated on `[fov]`. The `speed` prop is read inside the loop:

```ts
const mult = speed ?? VARIANT_MULTIPLIER[currentVariant];
```

Because `speed` is captured in the closure at effect creation time and the effect doesn't re-run on prop change, this value never updates. The `// eslint-disable-next-line react-hooks/exhaustive-deps` comment at the end of the effect suppresses the warning that would otherwise surface this. The fix with least disruption: add a `speedRef` and keep it current with a separate `useEffect(() => { speedRef.current = speed; }, [speed])`, then read `speedRef.current` in the loop.

## `capSpeed` dead constant in KEYCAPS

`buildKeycaps` computes `const capSpeed = BASE_SPEED * VARIANT_MULTIPLIER.KEYCAPS` (line 465) and declares `const sparkSpeedMult = 1.35`, but the `animate` function uses the `speed` argument passed in from the RAF loop — not `capSpeed`. The spark speed line reads `speed * sparkSpeedMult`, which is correct, and cap movement reads `speed` directly. `capSpeed` is never referenced after its declaration. This is dead code that implies a velocity cap or override is in effect when it isn't.

## Reduced-motion snapshot vs. live preference

`prefersReduced` is set once:
```ts
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

If this is `false` at mount, the RAF loop starts. A user who subsequently enables reduced motion in their OS preferences keeps seeing animation until reload. The standard pattern is to subscribe to the media query:

```ts
const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
mql.addEventListener('change', handler);
// remove in cleanup
```

and pause or stop the RAF on a `change` event.

</details>

---

<details>
<summary>Files changed</summary>

- `src/components/hero/WarpField.tsx` — new file; self-contained Three.js component with four scene variants and variant switcher
- `src/components/hero/HeroSection.tsx` — added `WarpField` dynamic import, `<WarpField />` as first child, and scrim div
- `src/app/globals.css` — added `--warpfield-scrim` CSS variable for `:root`, dark, and light themes

Full diff: `git -C d:\harshit-portfolio diff main~1...HEAD` (or `git show HEAD` if the tree reference is unavailable)

</details>
