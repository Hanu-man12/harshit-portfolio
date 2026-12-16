# About flip card — full image, centred heading, continuous 5-second reveal

This change refines `AboutFlipCard.tsx` and appends scoped `about-` CSS to `globals.css`. The front face switches from `object-cover` to `object-contain` with a black image bed so the 1448×1086 portrait is never cropped. The back face gets a centred heading/divider copied from the `cert-` visual system, a two-column/full-width layout matching the reference recording, and a GSAP repeating timeline that runs every 5 seconds while the card is open and is killed cleanly on close or unmount.

**Watch for:**
- **Heading clip-path animation on `inline-flex`** (confirmed): `.about-back-heading` is `display: inline-flex` and the GSAP reveal applies `clipPath: inset(0% 100% 0% 0%)` to it. `clip-path` on an `inline-flex` element has inconsistent browser behaviour — Chromium clips inline boxes correctly but Firefox may ignore `clip-path` on non-block-level elements, causing the heading to snap visible immediately instead of wiping.
- **`repeatDelay` computed before all tweens exist** (confirmed): `tl.repeatDelay(Math.max(0, REVEAL_CYCLE_SECONDS - tl.duration()))` runs immediately after the last `tl.fromTo` call, while GSAP is still building the internal timeline. The final tween ends at 2.9 + 0.4 = 3.3s, so `tl.duration()` should be 3.3 and `repeatDelay` should be 1.7. But if any `fromTo` target ref is null at mount time (race between React render and the effect running), those branches are skipped, `tl.duration()` is shorter, and `repeatDelay` overshoots — the cycle silently stretches beyond 5s.
- **`about-heading-white` does not inherit the shimmer animation** (confirmed): The shared `cert-heading-white` class carries a `achievements-silver-sweep` keyframe animation in the base stylesheet. The scoped `.about-heading-white` sets `color` and `text-shadow` but no animation, so the heading renders as a static silver block rather than the living sweep seen on other sections. Whether this was intentional is unclear from the task spec, which says "same typography system" — no animation on the heading is a visual deviation.
- **`colRefs` stale-ref risk on re-render** (possible): `colRefs` is a plain `useRef<(HTMLDivElement | null)[]>([])`. The reveal effect captures `colRefs.current[0]` and `colRefs.current[1]` once at effect run time and holds those DOM references in closure. If React re-renders and replaces the column `div` elements (e.g. during a theme change that causes the back face to remount), the GSAP timeline holds stale refs and animates detached nodes silently. This is only a problem if `flipped` or `reduced` haven't changed between renders, so the effect does not re-run to re-capture.

**Verdict**: NEEDS_CHANGES

---

## High-level view

The portrait fix is correct: 1448×1086 is wider than it is tall relative to the landscape card, so `object-cover` cropped the bottom; `object-contain` with a black bed shows the full image with black letterboxing on the sides. The card dimensions and floating panel are untouched.

The back-face heading uses scoped `about-` copies of the `cert-heading` geometry (Georgia serif, weight 600, 0.055em tracking, uppercase, same silver/crimson gradient stops, same light-theme overrides). The difference is that `about-heading-white` is a static colour rule while `cert-heading-white` carries a `achievements-silver-sweep` keyframe animation — the heading will look like the right font and colour but without the shimmer motion.

The GSAP reveal timeline is architecturally sound: one `repeat: -1` timeline keyed on `[flipped, reduced]`, `fromTo` tweens so every repeat starts from hidden, `delay: 0.7` for the flip, cleanup in the effect return. The `repeatDelay` calculation is the structural concern — it reads `tl.duration()` synchronously, which is correct in GSAP 3 (the internal duration is updated as tweens are added), but any skipped branch due to a null ref shrinks the computed duration and silently extends the cycle.

The `clipPath` animation targets the `h2` element, which carries `display: inline-flex`. Chromium handles this fine; Firefox's behaviour with `clip-path` on inline-level boxes is implementation-defined and has historically been unreliable.

The two-column/full-width layout uses `repeat(auto-fit, minmax(min(100%, 260px), 1fr))`, which stacks at the content column width, not the viewport width — responsive stacking on mobile works as intended without a media query.

The wording, bottom details string, section labels, and all protected files are unchanged.

---

<details>
<summary>Issues (4)</summary>

1. **`clip-path` on `inline-flex` heading** — `.about-back-heading` is `display: inline-flex`; `clip-path: inset(...)` has inconsistent cross-browser behaviour on non-block elements. Change the display to `block` (the heading is `text-align: center` on its parent so centering is preserved) or wrap the `h2` in a block container and animate the wrapper.

2. **`repeatDelay` read before refs are confirmed** — if any reveal target ref is null when the effect runs, the skipped `fromTo` calls shorten `tl.duration()` and `repeatDelay` over-pads, stretching the cycle silently beyond 5s. Add a guard: if any critical ref is null, defer the timeline build (e.g. with a `requestAnimationFrame`) or log a warning so the miss is visible in development.

3. **`about-heading-white` missing shimmer animation** — The task specifies the same typography system as other headings; `cert-heading-white` carries `animation: achievements-silver-sweep 5s ease-in-out infinite`. The scoped copy omits it. If the shimmer was deliberately omitted (because GSAP is already animating the heading), that decision should be explicit in a comment; otherwise add `animation: achievements-silver-sweep 5s ease-in-out infinite` to `.about-heading-white` to match the other sections — and pause it during the GSAP wipe cycle.

4. **Stale `colRefs` on conditional re-render** — if the back face re-renders without `flipped` changing (e.g. theme toggle while the card is open), the effect does not re-run, the GSAP timeline holds refs to detached nodes, and the column animations silently fail. Convert column refs to a callback pattern or include a dependency that changes on re-render, or use `useLayoutEffect` to re-capture refs when the back face is visible.

</details>

---

<details>
<summary>Details</summary>

### `clip-path` on `inline-flex` heading (confirmed)

The GSAP tween targets `headingRef.current`, which is the `h2.about-back-heading` element. That element has `display: inline-flex` in `.about-back-heading`. The CSS specification treats `clip-path` on replaced and inline-level elements inconsistently across engines. In Chromium the wipe works as expected. Firefox (Gecko) has historically required the clipped element to establish a block formatting context for `clip-path: inset()` to apply; without it, the element renders as fully visible on the first frame, defeating the left-to-right reveal. Making the `h2` `display: block` and relying on the parent `text-align: center` to centre it is the minimal fix.

### `repeatDelay` computation and null-ref races (confirmed)

```
tl.repeatDelay(Math.max(0, REVEAL_CYCLE_SECONDS - tl.duration()));
```

`tl.duration()` in GSAP 3 is correct at this point — it reflects tweens added so far. The issue is that every `if (heading)`, `if (divider)`, `if (colA)`, etc. guard means a null ref silently drops a tween and reduces the computed duration. Example: if `details` ref is null, the last tween ends at 2.35 + 0.6 = 2.95s instead of 3.3s, `repeatDelay` becomes 2.05s, and the gap between cycles is 2.05s instead of 1.7s — the cycle runs at 5.0s per spec, but the hold phase is longer than intended. More critically, if two or three refs are null (possible if the back face hasn't painted yet when the effect fires on fast machines), the padding compounds. The refs should be confirmed non-null before building the timeline, or the build should be deferred one animation frame.

### `about-heading-white` shimmer omission (confirmed)

Comparing `.cert-heading-white` (line 672 of globals.css) with `.about-heading-white` (appended block): the shared class carries `background-image`, `background-size`, `background-position`, `-webkit-background-clip`, `background-clip`, `-webkit-text-fill-color`, and `animation: achievements-silver-sweep 5s ease-in-out infinite`. The scoped copy has only `color` and `text-shadow`, which means it renders a flat silver-white colour without the sweep. The gradient and animation are what makes the heading "feel" like the other section headings. The omission may be intentional — GSAP is already driving an opacity/clip-path animation on the heading element, and running a CSS background-position animation simultaneously would create two competing effects. If that's the reason, a comment should say so. If not, the shimmer should be added.

### Stale colRefs (possible)

`colRefs` is populated via callback refs on the two column `div` elements inside `BLOCKS.slice(0,2).map(...)`. The refs are captured into local `colA`/`colB` variables at effect run time and held in the GSAP tween closures. The effect re-runs only when `flipped` or `reduced` changes. If a concurrent render replaces the `div` DOM nodes (e.g. React strict mode double-invoke in development, or a theme-triggered re-render while `flipped` is true), the GSAP timeline continues animating the old, now-detached nodes. The fix is either to include a render-count ref as a dependency, or to use `useLayoutEffect` with a broader dependency set so refs are re-captured whenever the back face tree changes.

### Animation sequence timing (confirmed)

Tween positions: heading 0–0.8s, divider 0.9–1.3s, colA 1.4–1.95s, colB 1.6–2.15s, midDivider 2.2–2.6s, third 2.35–2.95s, details 2.9–3.3s. `tl.duration()` = 3.3s, `repeatDelay` = 1.7s, total cycle = 5.0s. The 0.7s `delay` applies only to the first play, not to repeats — repeats start immediately after the `repeatDelay` gap, which is correct. This timing arithmetic only holds when every ref is non-null; see the `repeatDelay` concern above for what breaks when any branch is skipped.

</details>

---

<details>
<summary>File map</summary>

- `src/components/about/AboutFlipCard.tsx` — full rewrite of back-face layout, GSAP reveal timeline replacing the old CSS transition stagger, `object-contain` image fix, removed `backVisible` state.
- `src/app/globals.css` — 103-line `about-` scoped block appended: heading, divider-row, divider-line, diamond, light-theme overrides, reduced-motion statics. No existing rule modified.
- `.agents/tasks/about-flipcard/refinement-report.md` — coder's self-report (not reviewed).

Full diff: `git -C d:\harshit-portfolio diff a639195`

</details>
