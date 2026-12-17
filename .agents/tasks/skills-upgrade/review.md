# Skills Section Circular Pill Loops — Code Review (Pass 2)

## Evidence Summary

- Diff: `src/components/skills/SkillsSection.tsx` (complete rewrite, ~230 lines replaced), `src/app/globals.css` (skills block replaced)
- Commit message records: TypeScript 0 errors, build clean, BLOCKER-1 from prior review resolved via two-div arm+counter structure.
- Prior review BLOCKER-1: counter-rotation animation overrode the icon-wrapper's inline placement transform.

---

## Prior Blocker Status

The prior BLOCKER-1 described two concerns fighting over the same `transform` property on a single element. The coder's fix correctly separates ring rotation and arm placement into distinct divs:

- **Ring div** (`skills-ring skills-ring-N`): animated rotation only, no inline transform.
- **Arm div** (anonymous): static inline `transform: rotate(angleDeg) translateX(radius)`, no animation. As the ring rotates, the arm moves with it, keeping the arm tip on the circumference at the evolving angle. ✓
- **Counter div** (`skills-pill-counter skills-counter-ring-N`): counter-rotation animation + inline `transform: translate(-50%, -50%)`.

The arm/counter separation correctly resolves the placement-vs-counter conflict from the prior review. However the counter div introduces the identical conflict in a new location.

---

## Findings

### BLOCKER-1 — Counter div has animated `transform` and inline centering `transform` on the same element

**File:** `src/components/skills/SkillsSection.tsx`, counter div JSX (lines ~93–99 in new file)  
**CSS:** `src/app/globals.css`, e.g. `.skills-counter-ring-1 { animation: skills-ccw 20s linear infinite; }` and `@keyframes skills-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }`

**Evidence:**

The counter div is rendered as:
```jsx
<div
  className={`skills-pill-counter skills-counter-ring-${loop.id}`}
  style={{ position: 'absolute', transform: 'translate(-50%, -50%)' }}
>
```

The `skills-counter-ring-N` class applies an animation whose keyframes animate the `transform` property:
```css
@keyframes skills-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
```

Per CSS Cascading Level 4 §6.4, animation declarations sit above normal author declarations in the cascade, including inline styles. During the animation, `transform: rotate(θ)` replaces the inline `transform: translate(-50%, -50%)`. The centering translate is never applied while the animation runs.

The arm div places its `(0,0)` point at the circumference (arm has `width: 0; height: 0` at `top: 50%; left: 50%` inside the ring, with its own static `rotate+translateX` transform). The counter div is `position: absolute` inside this zero-size arm, so it defaults to the arm's `(0,0)`. Without the translate, the pill's **top-left corner** lands at the circumference point instead of the pill's center.

**Consequence:**

For a pill like "Tailwind CSS" (approximately 124 px wide with icon, padding, and text), the pill extends ~124 px outward from the circumference. At Ring 1 radius 180 px, the pill occupies radii 180–304 px, well past Ring 2 at radius 260 px. This causes visible inter-ring overlap, violating the task's critical no-overlap requirement. All rings are affected; shorter pills are mispositioned by half their own width (~44–62 px for the shortest pills).

The counter-rotation math itself is correct (animation direction and duration match the ring), so pills do stay upright — only their radial position is wrong.

**Correction:**

Add one more nesting level so the centering translate lives on a child that has no animation:

```jsx
<div
  className={`skills-counter-ring-${loop.id}`}
  /* counter-rotation animation only — no other transform here */
>
  <div style={{ position: 'absolute', transform: 'translate(-50%, -50%)' }}>
    <div className="skills-pill">…</div>
  </div>
</div>
```

Alternatively, move `transform: translate(-50%, -50%)` to the `skills-pill` div directly (which has no animation), keeping the counter div animation-only.

---

## Other Checks (all passed)

| Criterion | Result |
|---|---|
| 6 ring classes in globals.css (`skills-ring-1` … `skills-ring-6`) | ✅ Lines 2329, 2332, 2335, 2338, 2341, 2344 |
| 6 counter classes (`skills-counter-ring-1` … `skills-counter-ring-6`) | ✅ Lines 2330, 2333, 2336, 2339, 2342, 2345 |
| `skills-cw` and `skills-ccw` keyframes present | ✅ Lines 2281–2282 |
| Rotation order CW/CCW/CW/CCW/CW/CCW for rings 1–6 | ✅ Confirmed from class assignments |
| Counter animation direction and duration match ring | ✅ All 6 pairs match |
| Ring div centering math | ✅ `margin: -Rpx` with `width: 2R; height: 2R` centers ring div over container midpoint |
| `transform-origin: center center` on `.skills-ring` | ✅ Rotation pivots around ring center = container center |
| ICON_MAP excludes stub SVGs (<400 bytes): `html5` (342 B), `pandas` (354 B), `vercel` (147 B), `microsoftsqlserver` (273 B) | ✅ All four correctly absent; skills render as text-only pills |
| ICON_MAP contains no invalid file paths (all mapped files verified > 400 bytes) | ✅ All 15 entries confirmed real SVGs |
| Skills without icons render text-only (no `<img>` tag) | ✅ `iconSrc && <img …>` guard present |
| Arc spacing ≥ 200 px per pill slot on all rings | ✅ Min is Ring 1: 1131 px / 5 ≈ 226 px/slot |
| Central heading circle (60 px radius) + 30 px gap = 90 px < Ring 1 radius 180 px | ✅ |
| Container max 1240 px accommodates Ring 6 diameter 1200 px | ✅ `clamp(400px, 85vw, 1240px)` |
| Tablet breakpoint (`max-width: 1023px`) scales container | ✅ |
| Mobile breakpoint (`max-width: 767px`) hides rings 4–6, shrinks container | ✅ |
| `prefers-reduced-motion` pauses all 12 ring/counter animations | ✅ All 12 classes listed |
| TypeScript errors | ✅ 0 per commit message |
| Build | ✅ Clean per commit message |

---

## Verdict

**CHANGES_REQUESTED** — BLOCKER-1 persists in a new location: the counter div combines an animated `transform` (counter-rotation) with an inline `transform: translate(-50%, -50%)` (centering), causing the animation to override the translate. Pills are positioned by their top-left corner on the circumference rather than centered, producing inter-ring overlap of wider pills.
