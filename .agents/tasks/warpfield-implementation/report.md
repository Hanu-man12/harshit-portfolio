# WarpField Implementation Report — Rev 2 (review fixes)

## Review Findings Fixed (from review.json, verdict: CHANGES_REQUESTED)

### 1. Focus ring stripped → FIXED
Added `className="warpfield-switcher-btn"` to each switcher button and added this rule to `globals.css`:
```css
.warpfield-switcher-btn:focus-visible {
  outline: 2px solid #dc143c;
  outline-offset: 2px;
}
```
Removed `outline: 'none'` from the button inline style. Keyboard users now see a crimson focus ring on tab navigation.

### 2. speed prop stale in RAF → FIXED
Added `const speedRef = useRef<number | undefined>(speed)` and a separate `useEffect(() => { speedRef.current = speed; }, [speed])` to keep it current. The RAF loop now reads `speedRef.current ?? VARIANT_MULTIPLIER[currentVariant]` instead of the closed-over `speed`. Prop changes after mount now reach the loop.

### 3. capSpeed dead constant → FIXED
Removed `const capSpeed = BASE_SPEED * VARIANT_MULTIPLIER.KEYCAPS` from `buildKeycaps`. The animate function used the `speed` argument directly and never referenced `capSpeed`.

### 4. Reduced-motion not reactive → FIXED
Replaced the one-shot `window.matchMedia(...).matches` read at mount with a live `MediaQueryList` subscription:
- `reducedRef.current` tracks the current preference
- An `onReducedMotionChange` listener on the `'change'` event cancels the RAF and renders a still frame when motion is disabled, or restarts the loop when it is re-enabled
- Listener is cleaned up in the effect's cleanup function

### 5. Light-mode scrim opacity → FIXED
Reduced `--warpfield-scrim` in `[data-theme="light"]` from `rgba(255,255,255,0.35)` to `rgba(255,255,255,0.15)` so the crimson palette remains visible in light mode.

---

## Files Created
- `src/components/hero/WarpField.tsx` — self-contained Three.js animated canvas background component

## Files Modified
- `src/app/globals.css` — `--warpfield-scrim` light-mode value reduced to 0.15; added `.warpfield-switcher-btn:focus-visible` rule
- `src/components/hero/HeroSection.tsx` — unchanged in this revision (no modifications needed)

## Dependencies Added
None. `three` (^0.187.0) and `@types/three` (^0.187.0) were already installed.

## Variants Implemented

### HYPERSPACE (default, 2.4× speed)
- 1 200 additive line-segment streaks (600 on mobile), random radius 6–766, length 170–590
- Crimson + white palette, additive blending
- Back-face cylindrical tunnel, canvas streak texture, scrolling + slow rotation
- Pulsing radial-gradient glow sprite

### STREAKS (1× speed)
- 400 luminous crimson rail streaks (200 on mobile) + 40 billboard tile sprites (20 on mobile)
- Additive glow, deep-red energy trails, sparse white highlights

### LETTERS (0.5× speed)
- 260 floating monospace glyphs (130 on mobile), 6×6 canvas atlas
- Crimson + white, per-glyph drift, spin ±0.02 rad/frame, two sine-wave phases

### KEYCAPS (0.7× speed)
- 95 BoxGeometry keycap meshes (48 on mobile), Lambert materials, crimson + white
- Directional + rim lighting, 3 point-light flashes, key legends on canvas textures
- 750 additive spark particles (375 on mobile), recycling 1.35× faster than keycaps

## Performance Measures Applied
- `devicePixelRatio` capped at 1.5
- `BufferGeometry` with pre-allocated `Float32Array` buffers
- `IntersectionObserver` pauses RAF when Hero leaves viewport
- `visibilitychange` event pauses RAF when tab is hidden
- `ResizeObserver` on canvas handles resize
- `prefers-reduced-motion`: live listener; still frame only when active, loop restarts if preference later disabled
- WebGL unavailable: crimson-black radial-gradient CSS fallback
- Full cleanup on unmount: geometries, materials, textures disposed; RAF cancelled; all listeners removed

## Layering
```
z-index 0:  WarpField canvas (position: absolute, inset 0, pointer-events: none)
z-index 1:  scrim div (dark: rgba(0,0,0,0.45) / light: rgba(255,255,255,0.15))
z-index 10: Hero content (unchanged)
z-index 20: Section navigation dots (unchanged)
z-index 50: Variant switcher panel
```

## Verification Results
```
npx tsc --noEmit   → 0 errors
npm run build      → ✓ Compiled successfully (Turbopack)
                     ✓ All 14 static pages generated
git push           → e283f1f..c1d679e  main -> main
```
