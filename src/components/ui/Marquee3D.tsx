'use client';
import React, { useEffect, useState } from 'react';

interface Marquee3DProps {
  children: React.ReactNode;
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  duration?: number;
}

export function Marquee3D({
  children,
  className,
  reverse = false,
  pauseOnHover = false,
  duration = 20,
}: Marquee3DProps) {
  // The animation must not start before the first paint/layout pass, otherwise
  // the track animates from stale dimensions and visibly jumps (entry glitch).
  // data-ready flips to "true" one animation frame after mount — after the
  // browser has laid the track and its SVG icons out — and only then the CSS
  // marquee animation is applied. No remount or reset happens afterwards.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Convert children to an array so we can render two copies with unique keys.
  // Duplicate keys are the primary cause of hydration mismatches in marquee loops.
  const items = React.Children.toArray(children);

  return (
    <div
      className={className}
      style={{ overflow: 'visible', display: 'flex', flexDirection: 'column', flex: '0 0 auto' }}
      suppressHydrationWarning
    >
      <div
        className="m3d-track"
        data-ready={ready ? 'true' : 'false'}
        data-reverse={reverse ? 'true' : 'false'}
        data-pause-on-hover={pauseOnHover ? 'true' : undefined}
        style={{ '--m3d-duration': `${duration}s` } as React.CSSProperties}
        suppressHydrationWarning
      >
        {/* Two identical sets — each wrapped in a stable .m3d-set block so the
            track height is exactly 2× the single-set height and the -50%
            translate loops seamlessly with no gap, jump or visible reset. */}
        {['a', 'b'].map((setKey) => (
          <div key={setKey} className="m3d-set" aria-hidden={setKey === 'b' ? true : undefined}>
            {items.map((child, i) => (
              <React.Fragment key={`${setKey}-${i}`}>{child}</React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
