# Skills Section — Marquee3D Review

## Evidence Summary

**Commit:** `da21267` — `feat: skills section - 3D marquee vertical columns with falling-tags soft pills`  
**Predecessor:** `772b0c4` (orbit animation with six rotating pill rings)  
**Files changed:** `src/components/ui/Marquee3D.tsx` (new), `src/components/skills/SkillsSection.tsx` (rewritten), `src/app/globals.css` (appended), `.agents/` docs.  
**Build evidence:** commit message records `npx tsc --noEmit → 0 errors` and `npm run build → ✓ Compiled successfully (14 pages)`.

---

## Check-by-check Results

### 1. Marquee3D.tsx — interface
`src/components/ui/Marquee3D.tsx` exists and exports a named `Marquee3D` function with props `children`, `className`, `reverse` (default `false`), `pauseOnHover` (default `false`), `duration` (seconds, default `20`). The inner `.m3d-track` renders `{children}{children}` for seamless looping. **PASS.**

### 2. Preserved existing elements

**Heading text** — The direct predecessor (`HEAD~1`) displayed `"SKILLS"` via `<span class="cert-heading-white">SKI</span><span class="cert-heading-crimson">LLS</span>` inside `.skills-centre-heading`. The new implementation renders `"TECHNICAL SKILLS"` via `cert-heading-white` + `cert-heading-crimson`. The entire git history (commits `54a770b~2` through `772b0c4`) shows the heading as `"SKILLS"`. The user requirement in Section 2 states: **"Preserve its original heading text."** This requirement is not met. **FAIL.**

**Heading animation** — `HEAD~1` had no heading animation; the `<h2>` was static text inside a CSS orbit container. The new implementation introduces a new GSAP fade-up cycle (`runCycle` / `gsap.delayedCall`) that did not exist in the predecessor. Section 2 of the user requirement states: **"Preserve its existing heading animation and timing."** Adding a new animation where none existed is not preservation. **FAIL.**

**cert-divider-row** — Present in new version; was absent in `HEAD~1`. Appears in the original `54a770b` version and matches the established cert-section pattern. No regression introduced. **PASS.**

**skill groups grid / bottom Marquee** — Both were absent in `HEAD~1` and remain absent. This is not a regression introduced by this commit. **OUT OF SCOPE.**

### 3. Four columns, correct reverse pattern
`columns` array: index 0 `reverse:false`, index 1 `reverse:true`, index 2 `reverse:true`, index 3 `reverse:false`. Matches the required pattern (false/true/true/false). **PASS.**

### 4. All 34 skills distributed, no omissions or duplicates
Column counts: 9 / 8 / 9 / 8 = 34. Cross-checked against the predecessor's `LOOPS` array (also 34 skills). No skill added or removed. No duplicates within or across columns. **PASS.**

### 5. ICON_MAP — real SVG assets
All 18 mapped icons verified present at `public/images/skills/` and confirmed as real SVGs (each file starts with `<svg`; smallest is `vercel.svg` at 147 bytes, still a valid inline SVG). Skills without icons (`SQL`, `Oracle Database`, `Microsoft SQL Server`, `DSA`, `OOP`, `DBMS`, `Operating Systems`, `Computer Networks`, `EDA`, `Statistics`, `ML Fundamentals`, `NLP Fundamentals`, `AWS Amplify`, `AWS Lambda`, `Unix`, `Shell Scripting`) render as text-only pills. **PASS.**

### 6. Pills — static relative to column, icon + name, no physics animation
Each `<div class="skills-pill">` contains an `<img class="skills-pill-icon">` (when available) and `<span class="skills-pill-name">`. No drag, physics, gravity, or Falling Tags animation code is present. Pills move only because they are children of the scrolling `.m3d-track`. **PASS.**

### 7. CSS keyframes and class names

**Keyframe correctness:** `m3d-marquee-up` animates `translateY(0)` → `translateY(-50%)`; `m3d-marquee-down` animates `translateY(-50%)` → `translateY(0)`. With doubled content the `-50%` displacement is exactly one copy's height, producing seamless looping. Correct.

**`perspective` property placement — FAIL.** The CSS rule at `globals.css:2442` places `perspective: 300px` on `.skills-3d-scene`, the same element that carries the `transform: translateX(-100px) translateY(0px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg)`. Per the CSS Transforms spec, the `perspective` *property* establishes a perspective frustum for **child** elements, not for the element's own `transform`. `.skills-3d-scene`'s own rotations therefore render in orthographic projection (no perspective distortion). To satisfy the user requirement "Use `perspective: 300px`" and "Preserve the original 3D perspective and transformation", the property must be moved to `.skills-3d-wrapper` (the parent), or the transform must use the `perspective()` function: `transform: perspective(300px) translateX(-100px)...`.

**Class name conflicts:** A second `.skills-pill` definition is appended at line 2452, shadowing the orbit-era definition at line 2352. The orbit elements no longer exist in the DOM so the old definition is dead CSS; the cascade correctly applies the new definition. No live conflict.

### 8. TypeScript / build
Commit message records `tsc --noEmit → 0 errors` and `npm run build → Compiled successfully`. **PASS.**

### 9. Unrelated files
Only `src/components/ui/Marquee3D.tsx`, `src/components/skills/SkillsSection.tsx`, `src/app/globals.css`, and `.agents/` documentation files were changed. No other portfolio sections, navbar, hero, projects, achievements, or footer were touched. **PASS.**

---

## Blockers

### B1 — Heading text changed (`SkillsSection.tsx:95–100`)
**Evidence:** `HEAD~1` renders `"SKILLS"` (cert-heading-white `"SKI"` + cert-heading-crimson `"LLS"`); every earlier commit also renders `"SKILLS"`. New version renders `"TECHNICAL SKILLS"`. User requirement Section 2: *"Preserve its original heading text."*  
**User-visible consequence:** The section heading reads differently than the user specified.  
**Correction:** Restore the heading to `<span class="cert-heading-white">SKI</span><span class="cert-heading-crimson">LLS</span>` or whichever text the user confirms as correct. The cert-heading-block / cert-heading class structure can remain.

### B2 — Unrequested new heading animation (`SkillsSection.tsx:57–85`)
**Evidence:** `HEAD~1` had no heading animation (static text). The new `runCycle` GSAP fade-up loop was not in the predecessor. User requirement Section 2: *"Preserve its existing heading animation and timing."*  
**User-visible consequence:** The heading now pulsates in/out repeatedly, which is behaviour the user did not request and may conflict with the section's intended visual weight.  
**Correction:** Remove the `useEffect` / `runCycle` / `gsap.delayedCall` heading animation and set the heading visible statically (or restore whatever animation existed at the time the user submitted the request, if that is confirmed to be the radial assembly from `54a770b`).

### B3 — `perspective` property on wrong element (`globals.css:2442`)
**Evidence:** `.skills-3d-scene` has both `transform: translateX(-100px)…rotateX(20deg)…` and `perspective: 300px` on the same rule. CSS spec §4.1 (CSS Transforms Level 2): the `perspective` property "applies a perspective transform to the children of the element," not to the element's own transform. The scene's 3D rotation therefore has no perspective foreshortening.  
**User-visible consequence:** The required visual depth — *"Preserve the original visual depth and tilted 3D composition"* / *"Use `perspective: 300px`"* — is not achieved; the 3D tilt renders flat (orthographic).  
**Correction:** Move `perspective: 300px` from `.skills-3d-scene` to `.skills-3d-wrapper`, **or** prepend the `perspective()` function into the scene's own transform list: `transform: perspective(300px) translateX(-100px) translateY(0px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg);`.
