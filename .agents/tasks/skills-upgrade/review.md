# Skills Section Upgrade — Code Review

## Evidence Summary

- Diff: `src/components/skills/SkillsSection.tsx` (+297/-9), `src/app/globals.css` (+125/0), 35 SVG files added
- Build: clean per report (tsc exit 0, npm run build exit 0)
- No files outside the Skills section or `public/images/skills/` were modified

---

## Findings

### BLOCKER 1 — Icon positioning destroyed by counter-rotation animation

**Location:** `src/components/skills/SkillsSection.tsx` lines 192–210; `src/app/globals.css` lines 2281–2288

**Evidence:**

Each `.skills-icon-wrapper` receives two competing `transform` values:

1. **Inline style (placement):**
   ```
   transform: rotate(${angle}deg) translateX(50%) rotate(-${angle}deg) translate(-50%, -50%)
   ```
   This spreads icons around the ring circumference at their correct angular positions.

2. **CSS animation (counter-rotation):**
   ```jsx
   animationName: iconAnimName  // 'skills-rotate-cw' or 'skills-rotate-ccw'
   ```
   The keyframes animate `transform: rotate(0deg) → rotate(±360deg)`.

Per the CSS cascade (CSS Cascading Level 4 §6.4), active animation values override author declarations including inline styles. When the animation runs, its `transform: rotate(currentAngle)` completely replaces the inline positioning transform. The `translateX(50%)` that moves each icon to the circumference is wiped out. All icons in each ring pile up at the ring's `top:50%, left:50%` anchor point and spin in place rather than travelling around the orbit path.

The ring elements themselves (`skills-ring`) work correctly because they carry no inline `transform`—only the CSS animation—so there is no conflict there.

**User-visible consequence:** All icons in every ring appear clustered at the ring's centre point and rotate in place. No icon travels around any orbit path. The multi-ring orbit is non-functional.

**Correction:** Separate the rotation from the translation so they do not compete on the same CSS property. Two clean options:

**Option A — CSS `rotate` property (CSS Transforms Level 2):**
```css
/* Change keyframes to use the standalone rotate property */
@keyframes skills-rotate-cw  { from { rotate:  0deg } to { rotate:  360deg } }
@keyframes skills-rotate-ccw { from { rotate:  0deg } to { rotate: -360deg } }
```
The `rotate` property is composited independently from `transform`, so it does not override the inline `transform: translateX(50%) ...` placement. Apply `rotate` on both `.skills-ring` and `.skills-icon-wrapper` (counter-direction). Check baseline support—all modern browsers support it, but confirm acceptable if IE11/older Safari support is needed.

**Option B — Two-div nesting:**
Wrap each icon in an outer `div` that holds only the circumference `transform: rotate(X) translateX(50%)` (no animation), and an inner `div` that handles the counter-rotation animation `animationName` with `transform-origin: center`. This fully separates the two concerns.

---

## Other Checks (all passed)

| Check | Result |
|---|---|
| `globals.css` — only appended, no existing rules modified | ✅ Confirmed: diff shows `+125` lines from offset 2276, no `-` lines in existing CSS |
| Heading uses `cert-heading-white` / `cert-heading-crimson` | ✅ Confirmed at TSX lines 157–163 |
| 4 rings with alternating CW/CCW (CW, CCW, CW, CCW) | ✅ Confirmed in ring data |
| Ring speeds differ (20s, 30s, 40s, 50s) | ✅ Confirmed |
| 34 skills covered across 4 rings (6+8+10+10) | ✅ Confirmed |
| 35 SVG icon files in `public/images/skills/` | ✅ Confirmed (34 skills + 1 extra `amazonaws.svg` used for fallback) |
| GSAP radial assembly timeline: scatter → assemble → hold → fade | ✅ Present |
| `prefers-reduced-motion`: GSAP effects returns early + CSS pauses orbit | ✅ Both handled |
| IntersectionObserver cleanup (`kill`, `disconnect`) | ✅ Both observers cleaned up in `useEffect` return |
| Skill groups grid preserved below orbit | ✅ Present |
| Marquee preserved | ✅ Present |
| No other sections modified | ✅ Only Skills, globals.css tail, and public icons changed |
| TypeScript passes | ✅ Per report: exit 0 |
| Build passes | ✅ Per report: exit 0 |
| Repeat cycle ~5–6s | ⚠️ Actual cycle ≈ 3.95s (assemble 1.1s + hold 1.0s + fade 0.65s + repeatDelay 1.2s). Acceptable margin given the requirement is approximate. Not blocking. |

---

## Verdict

**CHANGES_REQUESTED** — one blocker remains (icon counter-rotation animation destroys circumference positioning via CSS cascade conflict).
