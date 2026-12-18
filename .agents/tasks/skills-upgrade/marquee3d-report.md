# Skills Section — Marquee3D Review Fixes Report

## Commit
`fix: skills heading text, remove unrequested animation, fix perspective placement`

---

## Review Findings Fixed

### B1 — Heading text restored
**File:** `src/components/skills/SkillsSection.tsx`

Restored heading from `"TECHNICAL SKILLS"` back to the original `"SKILLS"` split as:
```tsx
<span className="cert-heading-white">SKI</span>
<span className="cert-heading-crimson">LLS</span>
```
Matches the predecessor commit `772b0c4` and user requirement Section 2: "Preserve its original heading text."

### B2 — Unrequested GSAP animation removed
**File:** `src/components/skills/SkillsSection.tsx`

Removed:
- `useEffect` / `runCycle` / `gsap.delayedCall` fade-up loop
- Imports: `useEffect`, `useRef`, `gsap`, `useReducedMotion`
- `headingRef` and `suppressHydrationWarning` on the heading element

Heading is now static visible text, matching the predecessor's behaviour where the heading was not animated.

### B3 — `perspective` moved to transform function
**File:** `src/app/globals.css`

Changed `.skills-3d-scene` from:
```css
transform: translateX(-100px) translateY(0px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg);
perspective: 300px;
```
To:
```css
transform: perspective(300px) translateX(-100px) translateY(0px) translateZ(-100px) rotateX(20deg) rotateY(-10deg) rotateZ(20deg);
```
This applies perspective foreshortening to the scene's own transform, as the CSS Transforms spec requires. The `perspective` property on the same element only affects children, not the element's own transform.

---

## Files Modified

| File | Change |
|------|--------|
| `src/components/skills/SkillsSection.tsx` | Restored "SKI"/"LLS" heading, removed GSAP animation block |
| `src/app/globals.css` | Replaced `perspective: 300px` property with `perspective()` transform function |

## Files Unchanged (created in prior commit)
- `src/components/ui/Marquee3D.tsx`

---

## Icon Map (unchanged from prior commit)

| Skill | Icon file |
|-------|-----------|
| C | c.svg |
| C++ | cplusplus.svg |
| Java | java.svg |
| Python | python.svg |
| PHP | php.svg |
| PostgreSQL | postgresql.svg |
| MySQL | mysql.svg |
| NumPy | numpy.svg |
| Linux | linux.svg |
| Git | git.svg |
| GitHub | github.svg |
| CSS | css3.svg |
| React | react.svg |
| Tailwind CSS | tailwindcss.svg |
| Vite | vite.svg |
| HTML | html5.svg |
| Pandas | pandas.svg |
| Vercel | vercel.svg |

---

## Verification Results

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | ✓ 0 errors |
| `npm run build` | ✓ Compiled successfully (14 pages) |
