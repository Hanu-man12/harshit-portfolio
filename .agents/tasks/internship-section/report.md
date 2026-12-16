# Internship Section — Implementation Report

## Files Created

| File | Action |
|------|--------|
| `src/components/ui/BorderGlow.tsx` | Created |
| `src/components/experience/InternshipSection.tsx` | Replaced (was a stub) |
| `src/app/globals.css` | Appended `intern-` scoped CSS block |
| `.agents/tasks/internship-section/report.md` | Created (this file) |

## Files Not Modified

`src/app/page.tsx` already had `import InternshipSection` and `<InternshipSection />` after `<AboutSection />` — no change needed.

The certificate image was already present at `public/images/internships/techno-billion-ai-aws-certificate.png`.

---

## BorderGlow Implementation

**Approach:** Pure React with `useRef` + `requestAnimationFrame`. No external packages.

- `onMouseMove` captures pointer position inside the card's bounding rect.
- Calculates distance from each of the four edges; selects the nearest.
- `angle` is set to face outward from that edge (left=180°, right=0°, top=90°, bottom=270°).
- Proximity factor (`pct`) scales 0→1 as the cursor moves within `edgeSensitivity * 2` px of an edge.
- Builds a `radial-gradient` + `conic-gradient` combination at the nearest edge point, blended with `mix-blend-mode: screen` over the card.
- On `mouseLeave`, glow opacity transitions to 0 via CSS `transition: opacity 0.25s ease`.
- All style mutations go through `requestAnimationFrame` — no React state on every move.
- `animated` prop enables an auto-rotating glow using a `requestAnimationFrame` loop (not used here).

**Crimson palette:** `['#DC143C', '#8B0000', '#FF304F', '#C1121F', '#E63946']`

**Inner content wrapper:** `overflow: visible` — certificate image is never clipped.

---

## Laser Etching Animation

**Approach:** GSAP timeline with character stagger + absolutely-positioned laser bar.

1. Heading text split into individual `<span>` chars: `INTERN` (white spans) + `SHIP` (crimson spans).
2. On each cycle:
   - All chars reset to `opacity: 0, textShadow: none`.
   - Laser bar reset to `left: 0, opacity: 1`.
   - GSAP timeline runs:
     - Laser bar sweeps `left: 0% → 100%` over `totalChars × 0.07s` with `ease: none`.
     - Chars stagger `opacity: 0→1, textShadow: 0 0 12px #DC143C` at 0.07s per char in sync.
     - After full reveal: `textShadow` fades out over 0.6s (glow settles).
     - Laser bar fades out quickly.
     - `setTimeout` schedules next cycle so total period ≈ 6s.
3. `IntersectionObserver` (threshold 10%) starts the first cycle on section entry and kills the timeline + pending timeout when section leaves.
4. `prefers-reduced-motion`: chars are shown fully opaque, laser is hidden, no GSAP runs.
5. Cleanup on unmount via observer disconnect + `tl.kill()` + `clearTimeout`.

---

## Certificate Modal

- Full-screen overlay at `z-index: 10000` with `backdrop-filter: blur(6px)`.
- Next.js `<Image>` with `fill` + `objectFit: contain` so the full certificate is always visible.
- Three close paths: click backdrop, click ✕ button, `Escape` key.
- Body scroll locked (`overflow: hidden`) while modal is open.
- `role="dialog"`, `aria-modal="true"`, `aria-label` on the trigger button.

---

## Section Structure

```
<section id="internship" class="intern-section">
  <div class="intern-inner">          ← max-width 1200px centred
    <div class="cert-heading-block">  ← reuses existing heading CSS
      <div class="intern-heading-relative">
        <div class="intern-laser-line" />    ← laser bar
        <h2 class="cert-heading">
          <span class="cert-heading-white intern-char">I</span>…N (×6)
          <span class="cert-heading-crimson intern-char">S</span>…P (×4)
        </h2>
      </div>
      <div class="cert-divider-row">…</div>  ← exact shared divider
    </div>
    <div class="intern-card-wrapper">         ← scroll entrance target
      <BorderGlow>
        <div class="intern-card">            ← 2-col grid (1-col on mobile)
          <div class="intern-info-col">…</div>
          <div class="intern-cert-col">
            <button class="intern-cert-btn">
              <div class="intern-cert-img-wrap"> ← Next/Image fill
              <span class="intern-cert-hint">
            </button>
          </div>
        </div>
      </BorderGlow>
    </div>
  </div>
  {modalOpen && <CertModal />}
</section>
```

---

## Heading Split Convention

Matches existing Open Source pattern (`OPEN` white + `SOURCE` crimson):
- `INTERN` → `cert-heading-white` spans
- `SHIP` → `cert-heading-crimson` spans

---

## TypeScript Result

`npx tsc --noEmit` → **0 errors**

## Build Result

`npm run build` → **clean build**, 0 errors, 0 new warnings  
(Only pre-existing `metadataBase` advisory warning present before this change.)

## Push Result

Committed and pushed to `origin/main`:
`feat: internship section with laser etching heading, BorderGlow card, certificate image`

---

## Limitations

- The certificate image (`techno-billion-ai-aws-certificate.png`) must remain at `public/images/internships/`. If removed, the card and modal will show a broken image.
- `mix-blend-mode: screen` on the BorderGlow overlay means the glow is most visible over dark card backgrounds. It is intentionally subtle on light-mode surfaces, which keeps the card readable.
- The laser bar width is 3px; on very narrow screens (<360px) it may be slightly clipped — the content and heading remain fully visible and readable.
