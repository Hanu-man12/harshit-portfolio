'use client';
import React from 'react';

interface Marquee3DProps {
  children: React.ReactNode;
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  duration?: number; // seconds
}

export function Marquee3D({
  children,
  className,
  reverse = false,
  pauseOnHover = false,
  duration = 20,
}: Marquee3DProps) {
  return (
    <div
      className={className}
      style={{overflow: 'hidden', display: 'flex', flexDirection: 'column'}}
    >
      <div
        className="m3d-track"
        data-reverse={reverse ? 'true' : 'false'}
        style={{
          ['--m3d-duration' as string]: `${duration}s`,
        } as React.CSSProperties}
        {...(pauseOnHover ? { 'data-pause-on-hover': 'true' } : {})}
      >
        {children}
        {children}
      </div>
    </div>
  );
}
