# Internship Section — Code Review

## Evidence Sources

- Full diff: `git -C d:\harshit-portfolio diff HEAD~1...HEAD`
- Coder report: `.agents/tasks/internship-section/report.md`
- Coder build claim: `tsc --noEmit` → 0 errors; `npm run build` → clean
- Source files read: `BorderGlow.tsx`, `InternshipSection.tsx`, `globals.css` (appended block), `page.tsx`, `useReducedMotion.ts`, `tsconfig.json`, `package.json`

## Files Changed in This Commit

| File | Change |
|------|--------|
| `src/components/ui/BorderGlow.tsx` | New |
| `src/components/experience/InternshipSection.tsx` | Replaced stub |
| `src/app/globals.css` | Appended `intern-` block only |
| `public/images/internships/techno-billion-ai-aws-certificate.png` | New binary |
| `.agents/tasks/internship-section/report.md` | New (coder report) |
| `src/app/page.tsx` | **Not changed** — already had the import and placement |

No other sections (`package.json`, hero, navbar, projects, achievements, hackathon, open source, about, contact, preloader, WarpField) were modified.

---

## Check 1 — BorderGlow performance and overflow

- **No setState on mousemove**: confirmed. `handleMouseMove` reads `e.clientX/Y`, cancels any pending RAF, schedules a new RAF, and mutates `glowRef.current.style.*` directly. Zero React state updates on pointer events. ✓
- **Outer div**: `position: relative; overflow: hidden; borderRadius; backgroundColor` via inline style. ✓
- **Inner content wrapper**: `position: relative; zIndex: 2; overflow: visible`. Content is not clipped. ✓
- **RAF cleanup on animated=true**: the `useEffect` for animated mode returns a cleanup that calls `cancelAnimationFrame(animRef.current)`. ✓
- **RAF on mousemove**: pending RAF is cancelled before each new one (`rafRef`), preventing accumulation. ✓

## Check 2 — InternshipSection client/GSAP/motion/cleanup

- **`'use client'`** directive at top of file. ✓
- **GSAP import**: `import gsap from 'gsap'` — `gsap ^3.15.1` is a pre-existing dependency in `package.json`; no new package installed. ✓
- **prefers-reduced-motion**: `useReducedMotion()` hook returns the media query value. When `reduced === true`, the `useEffect` immediately `gsap.set(allChars, { opacity: 1 })` and `gsap.set(laser, { opacity: 0 })`; the observer branch gates `runLaserCycle` with `if (!reduced)`. CSS `@media (prefers-reduced-motion: reduce)` additionally forces `opacity: 1 !important` on `.intern-char` and `display: none` on `.intern-laser-line`. Both JS and CSS layers honour the preference. ✓
- **IntersectionObserver cleanup**: `return () => { obs.disconnect(); tlRef.current?.kill(); clearTimeout(cycleRef.current); }` in the `useEffect`. ✓
- **GSAP timeline cleanup**: `tl.kill()` called on observer exit and in the unmount return. `cycleRef.current` (setTimeout) cleared in both paths. ✓
- **Initial opacity 0 for chars**: set via `style={{ opacity: reduced ? 1 : 0 }}` on each span with `suppressHydrationWarning`; `useReducedMotion` initialises to `false` on SSR so SSR and initial hydration agree at `0`, then the effect fires client-side. ✓

## Check 3 — Certificate image and modal

- **Next.js Image component**: used in both the card thumbnail and the modal. ✓
- **Path**: `/images/internships/techno-billion-ai-aws-certificate.png` — file confirmed present at `public/images/internships/techno-billion-ai-aws-certificate.png`. ✓
- **object-fit contain**: `style={{ objectFit: 'contain', objectPosition: 'center' }}` on both Image instances. ✓
- **Modal close — Escape**: `useEffect` in `CertModal` registers `keydown` → `if (e.key === 'Escape') onClose()` and cleans up on unmount. ✓
- **Modal close — click outside**: overlay `onClick={onClose}`, panel `onClick={e => e.stopPropagation()}`. ✓
- **Scroll lock**: `document.body.style.overflow = 'hidden'` on mount; restored in cleanup. ✓
- **ARIA**: `role="dialog" aria-modal="true" aria-label="Certificate full view"` on overlay; `aria-label` on close button. ✓
- **Keyboard accessibility on trigger**: `<button type="button" ... aria-label="View full certificate …">` with `intern-cert-btn:focus-visible` outline rule in CSS. ✓
- **Certificate not clipped**: `.intern-cert-img-wrap` has `position: relative; aspect-ratio: 4/3; overflow: hidden` — the Next/Image `fill` is clipped to this sized container. The cert wrapper is inside `.intern-card` (also `overflow:hidden` for border-radius clip). Content wrapper in BorderGlow has `overflow:visible`, so the card's own overflow handles the rounding, not BorderGlow's outer div inappropriately. No unexpected clipping. ✓

## Check 4 — Heading classes and divider

- **`cert-heading-block`** wrapper div: present. ✓
- **`cert-heading`** on h2: present. ✓
- **`cert-heading-white`** on INTERN spans: present. ✓
- **`cert-heading-crimson`** on SHIP spans: present. ✓
- **`cert-divider-row` / `cert-divider-line` / `cert-divider-diamond`**: all three present in the divider block. ✓
- **`section id="internship"`**: present. ✓
- All six shared CSS classes verified as already defined in globals.css at lines 596–712. No new definitions of those classes added. ✓

## Check 5 — page.tsx placement

- `page.tsx` was not changed in this commit (confirmed by `git diff HEAD~1...HEAD -- src/app/page.tsx` → empty).
- File on disk shows: `HeroSection → AboutSection → InternshipSection → SkillsSection`. Placement after `AboutSection` is correct per requirement. ✓
- No other sections touched. ✓

## Check 6 — globals.css scope

- Diff shows only lines appended after line 1958 (the last line before this commit).
- Zero pre-existing lines removed or modified. ✓
- All new class names begin with `intern-` or `@keyframes intern-`. ✓
- Shared classes (`cert-*`) used but not redefined within the new block. ✓

## Check 7 — TypeScript

- `tsconfig.json` has `"strict": true` but does **not** set `noUnusedLocals` or `noUnusedParameters`. Unused variables do not cause compile errors under this config.
- `const end = deg + half` at BorderGlow.tsx line 65 is declared but never referenced in the conic gradient string. This is a dead variable. It does not affect gradient output (the fan direction is controlled by `start` = `deg - half` as the `from` angle, with stops at relative `half` and `half*2` degrees). The visual effect is correct. TypeScript does not error on it under this tsconfig. The coder reports 0 TS errors; this is consistent.
- No other type issues identified.

## Check 8 — Build evidence

- Coder-recorded: `tsc --noEmit` → 0 errors; `npm run build` → clean (only pre-existing `metadataBase` advisory). Accepted as recorded evidence.

---

## Conclusion

No blockers found. All eight required checks pass. The implementation meets every stated requirement: the new section is scoped, the animation cleans up correctly, the modal handles all close paths, the certificate image is at the specified path with correct rendering, heading and divider classes match the portfolio convention, globals.css is append-only, and the build is clean.
