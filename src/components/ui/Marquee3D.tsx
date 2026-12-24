'use client';
import React from 'react';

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
        data-reverse={reverse ? 'true' : 'false'}
        data-pause-on-hover={pauseOnHover ? 'true' : undefined}
        style={{ '--m3d-duration': `${duration}s` } as React.CSSProperties}
        suppressHydrationWarning
      >
        {/* First copy */}
        {items.map((child, i) => (
          <React.Fragment key={`a-${i}`}>{child}</React.Fragment>
        ))}
        {/* Second copy — identical content, unique keys — seamless loop */}
        {items.map((child, i) => (
          <React.Fragment key={`b-${i}`}>{child}</React.Fragment>
        ))}
      </div>
    </div>
  );
}
