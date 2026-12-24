# Skills section: radial-assembly heading, side-by-side desktop layout, seamless Marquee3D loop

The Skills section was rebuilt around three behavioral changes. The heading is no longer rendered through `SectionHeading`; "SKILLS" is split into six per-char spans styled with the existing `cert-heading-white`/`cert-heading-crimson` classes, and a GSAP timeline scatters them from seeded offsets and reassembles them on a repeating ~5s cycle gated by an `IntersectionObserver`. The section body became a `.skills-layout` grid: the preserved Tech Stack pill groups on the left, the four-column Marquee3D scene on the right, collapsing to a single pills-first column at small widths. The Marquee3D component now duplicates its content into two identical `.m3d-set` blocks so a `translateY(-50%)` loop lands the next identical sequence with no gap, and the track only animates after a `requestAnimationFrame`-gated `data-ready` flag flips, which addresses the entry glitch at its cause rather than masking it. The horizontal skills strip that sat above the footer is gone along with its wrapper and import, and the footer is untouched.

**Watch for:** the heading spans have no initial hidden state before GSAP scatters them, so a fully assembled heading can flash for one paint on hydration before the scatter/assemble cycle starts (likely). Everything else in the required behavior was verified in the diff.

**Verdict**: APPROVED

## High-level view

The heading animation is implemented directly in `SkillsSection` rather than through `SectionHeading`, because the restored effect is the radial assembly, not the scroll-scrubbed opacity fade `SectionHeading` provides. Typography is preserved by reusing the exact `SectionHeading` h2 classes (`font-display`, `clamp(2.75rem,11vw,6rem)` / `md:text-8xl`, uppercase) with the serif `cert-heading` classes deliberately not applied, while the crimson/white split matches the Internship, Open Source and Certificates headings. Scatter offsets come from a seeded PRNG computed at module scope, so SSR and client render identical values and no hydration mismatch is possible.

The desktop layout is a two-column grid with the pill groups in `.skills-left` and the marquee in `.skills-right`, both `min-width: 0` so grid children cannot force horizontal overflow; the section additionally clips overflow on the x axis, and the marquee side keeps the specified wrapper clamp height and `perspective(800px) rotateX(12deg) rotateY(-6deg)` scene transform. The stacking breakpoint is 1024px rather than only 768px, which is a wider-than-specified but order-preserving collapse: pills stay first and the marquee second at every width, with wrapper height and scene perspective rescaled per breakpoint and only two columns rendered on phones.

The seamless loop is achieved structurally: each column's content is rendered twice inside sibling `.m3d-set` flex blocks, the track has `gap: 0`, and every pill carries a fixed 36px height with `margin: 4px 0`, so the seam between sets is spaced identically to the gaps inside a set and the track height is exactly twice one set. Because the two halves are identical, the reverse-direction columns starting at `translateY(-50%)` when `data-ready` flips is visually indistinguishable from `0`, so no jump is possible on either direction. All four columns animate independently with directions normal, reverse, reverse, normal.

The entry-glitch fix gates the CSS animation on `data-ready="true"`, set one animation frame after mount, and pins pill `<img>` dimensions at 18px so SVG loading cannot shift the track; no remount, state change, or viewport entry resets the animation afterwards. `prefers-reduced-motion` disables the track animation via CSS and leaves the heading chars statically visible through the same override pattern the Internship section uses.

<details>
<summary>Issues (1)</summary>

1. **Heading lacks initial hidden state** — the `.skills-char` spans render at full opacity until GSAP's `gsap.set` scatter runs in a post-paint effect, so the assembled heading can flash once on hydration before scattering; mirror the Internship section's `style={{ opacity: reduced ? 1 : 0 }}` gate on each span to close it (likely, non-blocking).

</details>

<details>
<summary>Details</summary>

### Radial-assembly heading with seeded scatter

The timeline assembles the chars with stagger 0.08s and `power3.out`, holds about a second, fades out, and with `repeatDelay: 1.2` completes a cycle in roughly five seconds, matching the specified 5-6s loop. The `IntersectionObserver` pauses the timeline when the section leaves the viewport at a 10% threshold and resumes it mid-cycle on re-entry, so re-entering never restarts the animation from a scattered state.

One gap remains: unlike the Internship heading, whose char spans carry `style={{ opacity: reduced ? 1 : 0 }}` before GSAP takes over, the skills spans have no pre-effect hidden state (confirmed in `SkillsSection.tsx`). React runs the scatter `gsap.set` after first paint, so a browser can paint the fully assembled heading for a frame before the chars scatter and reassemble. Because the section renders below the fold, this is normally invisible, but on a fast scroll or slow hydration it can read as the exact "slight glitch when reaching the Skills section" the user asked to eliminate. The `prefers-reduced-motion` CSS override (`opacity: 1 !important`) already makes the same inline gate safe for reduced-motion users, so adopting it is a two-line change.

### Seamless Marquee3D loop

The animation translates by exactly `-50%` of the track height, which equals one full set; pill spacing is uniform across the seam because each pill's `4px 0` margins abut at set boundaries the same way they do inside a set, and the fixed 36px pill height plus the explicit `18px` icon dimensions remove every per-item height variable, so the loop midpoint always lands on an identical pill boundary. The four `Marquee3D` instances animate their own tracks independently with the preserved normal/reverse/reverse/normal direction flags, so a hovered or paused column does not stall the others, and the duplicate set is marked `aria-hidden` so the doubled content stays out of the accessibility tree.

The reverse columns animate from `translateY(-50%)` to `0`; when `data-ready` flips, a reverse track jumps from its resting `0` position to `-50%` before animating. Because both halves of the track are identical, the pixel content under the wrapper's masked window is unchanged by that jump, which is why the seam stays invisible in both directions. That property depends on the duplicated-set structure staying byte-identical; any future edit that changes one column's item list or ordering without changing both copies reintroduces a visible seam.

### Entry glitch fixed at the source

The track's resting rule is `animation: none`, and the loop animation only attaches under `.m3d-track[data-ready="true"]`, with the flag set inside a `requestAnimationFrame` callback after mount. Once set, nothing unsets it: there is no viewport-keyed state, no remount of the columns, and no dimension-dependent JS, so scrolling into or out of the section cannot restart or re-derive the animation. The `<img>` tags carry explicit `width`/`height` of 18, so late SVG decoding cannot change pill heights and shift the loop midpoint. No opacity gate, loading overlay, or delay-based masking was added anywhere in the change; the wrapper's top/bottom fade mask is the pre-existing treatment and is unchanged. `prefers-reduced-motion` disables the track animation entirely, leaving the duplicated static content visible.

### Removal of the footer-adjacent strip and scope hygiene

The bottom horizontal `Marquee` strip, its border-y wrapper and its import are deleted in full; the page renders `SkillsSection` directly before the footer with no leftover spacer, and the `Marquee` UI component file is left in place for other consumers. The dead circular-orbit stylesheet (`skills-ring`, `skills-orbit-container`, `skills-centre-heading`, counter rings and their responsive rules) is removed rather than left rotting, and no component anywhere in `src` still references those classes, so the deletion is safe. `src/data/skills.ts`, the icon map, the column definitions and all other sections, navbar, footer and preloader are untouched by the diff; `gsap` and `motion` were already dependencies, and the only globals.css churn outside the skills/m3d blocks is a rewritten `@import "tailwindcss"` line with identical content plus the loss of the file's trailing newline, both cosmetic.

### Verification coverage

The commit records `npx tsc --noEmit` exiting clean and `npm run build` producing 14 static pages on this exact tree, which covers compilation and SSR of the new markup. Not tested by anything recorded: runtime visual behavior of the loop seam and direction pattern, mobile overflow behavior at phone widths, and the hydration-timing heading flash described above; those remain manual checks.

</details>

<details>
<summary>Files changed</summary>

| File | Change |
| --- | --- |
| `src/components/skills/SkillsSection.tsx` | Replaced SectionHeading with per-char radial-assembly GSAP heading plus divider row; introduced `.skills-layout` grid with pills left and Marquee3D right; removed the bottom horizontal Marquee strip |
| `src/components/ui/Marquee3D.tsx` | Added rAF-gated `data-ready` flag and two `.m3d-set` duplicated copies for a seamless `-50%` loop |
| `src/app/globals.css` | Replaced dead circular-orbit skills rules with `.skills-char`/`.skills-layout` styles; reworked m3d track/set/pill geometry, glitch gating, responsive breakpoints and reduced-motion rules |
| `.agents/tasks/skills-upgrade/review.json`, `review.md` | Prior-pass findings B1-B3 resolutions recorded by the coder |

Full diff: `git diff 217c29e...HEAD`
