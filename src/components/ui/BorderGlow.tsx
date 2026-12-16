'use client';

import { useRef, useCallback, useEffect } from 'react';

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;        // HSL-like "h s% l%" e.g. "350 85% 60%"
  glowRadius?: number;       // px, default 36
  glowIntensity?: number;    // 0–1, default 1
  coneSpread?: number;       // degrees, default 25
  edgeSensitivity?: number;  // px from edge to activate, default 30
  borderRadius?: string;     // CSS value, default "16px"
  backgroundColor?: string;  // CSS value, default "transparent"
  fillOpacity?: number;      // 0–1, default 0.3
  colors?: string[];         // hex array for the glow gradient
  animated?: boolean;        // auto-animate without mouse, default false
}

const DEFAULT_COLORS = ['#DC143C', '#8B0000', '#FF304F', '#C1121F', '#E63946'];

/**
 * BorderGlow — renders a cone-shaped crimson glow that follows the pointer
 * along any of the card's four edges. No external dependencies.
 *
 * The outer wrapper has position:relative; overflow:hidden so the gradient
 * clips to the card shape. The inner content wrapper has overflow:visible
 * so tall children (images, etc.) are not hidden.
 */
export default function BorderGlow({
  children,
  className = '',
  glowColor = '350 85% 60%',
  glowRadius = 36,
  glowIntensity = 1,
  coneSpread = 25,
  edgeSensitivity = 30,
  borderRadius = '16px',
  backgroundColor = 'transparent',
  fillOpacity = 0.3,
  colors = DEFAULT_COLORS,
  animated = false,
}: BorderGlowProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const glowRef    = useRef<HTMLDivElement>(null);
  const rafRef     = useRef<number | null>(null);
  const animRef    = useRef<number | null>(null);
  const angleRef   = useRef<number>(0);

  // Build a conic gradient string centred at (cx, cy) with the given angle
  const buildGradient = useCallback(
    (cx: number, cy: number, pct: number): string => {
      const half  = coneSpread;
      const c0    = colors[0] ?? DEFAULT_COLORS[0];
      const c1    = colors[Math.floor(colors.length / 2)] ?? DEFAULT_COLORS[2];
      const c2    = colors[colors.length - 1] ?? DEFAULT_COLORS[4];
      const alpha = (fillOpacity * pct * glowIntensity).toFixed(3);

      // Radial glow at the nearest edge point
      const radial = `radial-gradient(${glowRadius * 2}px ${glowRadius}px at ${cx}px ${cy}px, ${c1}${Math.round(parseFloat(alpha) * 255).toString(16).padStart(2, '0')} 0%, transparent 100%)`;

      // Conic glow centred on the same point, spread ±half degrees
      const deg   = angleRef.current;
      const start = deg - half;
      const end   = deg + half;
      const conic = `conic-gradient(from ${start}deg at ${cx}px ${cy}px, transparent 0deg, ${c0}${Math.round(parseFloat(alpha) * 0.6 * 255).toString(16).padStart(2, '0')} ${half}deg, ${c2}${Math.round(parseFloat(alpha) * 255).toString(16).padStart(2, '0')} ${half}deg, ${c0}${Math.round(parseFloat(alpha) * 0.6 * 255).toString(16).padStart(2, '0')} ${half * 2}deg, transparent ${half * 2}deg)`;

      return `${radial}, ${conic}`;
    },
    [colors, coneSpread, fillOpacity, glowIntensity, glowRadius],
  );

  // Auto-animation (animated=true)
  useEffect(() => {
    if (!animated) return;
    const glow   = glowRef.current;
    const wrap   = wrapperRef.current;
    if (!glow || !wrap) return;

    let t = 0;
    function tick() {
      t += 0.012;
      const w   = wrap!.offsetWidth;
      const h   = wrap!.offsetHeight;
      const cx  = w / 2 + Math.cos(t) * (w / 2 - edgeSensitivity);
      const cy  = h / 2 + Math.sin(t) * (h / 2 - edgeSensitivity);
      angleRef.current = (t * (180 / Math.PI)) % 360;
      glow!.style.background = buildGradient(cx, cy, 1);
      glow!.style.opacity    = '1';
      animRef.current = requestAnimationFrame(tick);
    }

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, [animated, buildGradient, edgeSensitivity]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (animated) return;
      const wrap = wrapperRef.current;
      const glow = glowRef.current;
      if (!wrap || !glow) return;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

      rafRef.current = requestAnimationFrame(() => {
        const rect = wrap.getBoundingClientRect();
        const mx   = e.clientX - rect.left;
        const my   = e.clientY - rect.top;
        const w    = rect.width;
        const h    = rect.height;

        // Distance from each edge
        const dLeft   = mx;
        const dRight  = w - mx;
        const dTop    = my;
        const dBottom = h - my;
        const minDist = Math.min(dLeft, dRight, dTop, dBottom);

        // Proximity factor — fades in as cursor approaches an edge
        const pct = Math.max(0, 1 - minDist / (edgeSensitivity * 2));
        if (pct === 0) {
          glow.style.opacity = '0';
          return;
        }

        // Snap glow centre to the nearest edge midpoint
        let cx = mx;
        let cy = my;
        let angle = 0;

        if (minDist === dLeft) {
          cx    = 0;
          cy    = my;
          angle = 180;
        } else if (minDist === dRight) {
          cx    = w;
          cy    = my;
          angle = 0;
        } else if (minDist === dTop) {
          cx    = mx;
          cy    = 0;
          angle = 90;
        } else {
          cx    = mx;
          cy    = h;
          angle = 270;
        }

        angleRef.current       = angle;
        glow.style.opacity     = String(pct);
        glow.style.background  = buildGradient(cx, cy, pct);
      });
    },
    [animated, buildGradient, edgeSensitivity],
  );

  const handleMouseLeave = useCallback(() => {
    const glow = glowRef.current;
    if (!glow) return;
    glow.style.opacity = '0';
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position:       'relative',
        overflow:       'hidden',
        borderRadius,
        backgroundColor,
      }}
    >
      {/* Glow overlay — sits above the border, below the content */}
      <div
        ref={glowRef}
        aria-hidden="true"
        style={{
          position:         'absolute',
          inset:            0,
          borderRadius,
          pointerEvents:    'none',
          opacity:          0,
          transition:       'opacity 0.25s ease',
          zIndex:           1,
          mixBlendMode:     'screen',
          willChange:       'background, opacity',
        }}
      />

      {/* Content wrapper — overflow:visible so images are not clipped */}
      <div style={{ position: 'relative', zIndex: 2, overflow: 'visible' }}>
        {children}
      </div>
    </div>
  );
}
