# About Flip Card — Final Refinement Report

## Image Dimensions
- File: `public/images/about/harshit-shaw-about.png`
- Dimensions: **1448 × 1086 px**
- Aspect ratio (W:H): **1448 / 1086** ≈ 1.333 (landscape portrait)

## Card Height Solution
Replaced `minHeight: 'clamp(360px, 50vw, 585px)'` with `aspectRatio: '1448 / 1086'` on the card container.

This makes the card's height always proportional to its rendered width, so at any viewport the card is exactly tall enough to show the full image with no cropping. At 1920 px wide (constrained by parent), the card is naturally taller; on mobile it scales down proportionally. The front face uses `object-fit: contain` on a black background bed, so the portrait is never cropped or distorted.

Removed `minHeight: 'inherit'` from the card inner and image bed divs — these now rely on `h-full` with the aspect-ratio-sized parent.

## Diamond Fix
In `.about-divider-diamond` (globals.css about- block):
- Added `border-radius: 0` — overrides any Tailwind reset that could make it circular.
- Added `animation: achievements-diamond-pulse 5s ease-in-out infinite` — reuses the existing keyframe from the Achievements/Certifications section.

The existing `transform: rotate(45deg)` already makes it diamond-shaped; `border-radius: 0` guarantees it stays a true rotated square.

## BEYOND TECHNOLOGY Text
Replaced the short placeholder text with the full expanded paragraph as specified:
> "Beyond programming, I enjoy football, exploring emerging technologies, participating in hackathons and contributing to open-source projects. I believe learning goes beyond textbooks, which is why I enjoy experimenting with new tools, working on practical challenges and collaborating on innovative ideas. I'm always curious about how things work and how technology can be used to create meaningful solutions. My goal is to keep learning, building and pushing my technical boundaries with every new experience."

MY JOURNEY and WHAT DRIVES ME were left exactly as-is.

## Body Text +2px
Changed body paragraph `fontSize` in `renderBlock`:
- Before: `clamp(0.75rem, 1.2vw, 0.88rem)`
- After: `clamp(0.875rem, 1.2vw, 1rem)`

(0.75rem + 0.125rem = 0.875rem; 0.88rem + 0.125rem ≈ 1rem — approximately +2px at 16px base)

Section labels were not changed.

## TypeScript + Build Result
- `npx tsc --noEmit` — **0 errors**
- `npm run build` — **clean build**, 14 static pages generated, 0 errors (2 pre-existing metadataBase warnings unrelated to this change)
