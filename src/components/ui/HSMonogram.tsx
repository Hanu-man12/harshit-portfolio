'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function HSMonogram() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const hGroupRef = useRef<SVGGElement>(null);
  const sGroupRef = useRef<SVGGElement>(null);
  const sweepGroupRef = useRef<SVGGElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    // Abort if already running
    if (tlRef.current) return;

    const hGroup = hGroupRef.current;
    const sGroup = sGroupRef.current;
    const sweepGroup = sweepGroupRef.current;
    const lightSweep = lightSweepRef.current;
    const svg = svgRef.current;

    if (!hGroup || !sGroup || !sweepGroup || !lightSweep || !svg) {
      if (svg) gsap.set(svg, { opacity: 1 });
      return;
    }

    gsap.set(svg, { opacity: 1 });

    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set([hGroup, sGroup, sweepGroup], { opacity: 1, x: 0, y: 0 });
      gsap.set(lightSweep, { opacity: 0 });
      return;
    }

    function runAnimation() {
      if (!hGroup || !sGroup || !sweepGroup || !lightSweep) return;

      // Reset to initial hidden state
      gsap.set(hGroup,     { opacity: 0, y: 6 });
      gsap.set(sGroup,     { opacity: 0, y: 6 });
      gsap.set(sweepGroup, { opacity: 0, clipPath: 'inset(0 100% 0 0)' });
      gsap.set(lightSweep, { opacity: 0, xPercent: -120 });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set([hGroup, sGroup, sweepGroup], { clearProps: 'all' });
          gsap.set(lightSweep, { opacity: 0 });
          tlRef.current = null;
          intervalRef.current = window.setTimeout(runAnimation, 5000);
        },
      });
      tlRef.current = tl;

      // ── Phase 1 (t=0): crimson light sparks on left edge as H starts forming
      tl.to(lightSweep, { opacity: 0.25, duration: 0.12, ease: 'none' }, 0);

      // ── Phase 2 (t=0 → 0.55s): H_MONOGRAM reveals; light tracks across H geometry
      // H occupies roughly left-half of the logo (SVG x: 350–765)
      // Light moves from far-left to center while H forms
      tl.to(hGroup,     { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0);
      tl.to(lightSweep, { xPercent: -20, duration: 0.55, ease: 'power1.inOut' }, 0);

      // ── Phase 3 (t=0.4 → 0.9s): S_MONOGRAM forms; light continues rightward tracking S
      // S occupies right-half of logo (SVG x: 815–1274)
      tl.to(sGroup,     { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.4);
      tl.to(lightSweep, { xPercent: 30, opacity: 0.35, duration: 0.5, ease: 'power1.inOut' }, 0.4);

      // ── Phase 4 (t=0.75 → 1.2s): CRIMSON_SWEEP wipes in left-to-right (clipPath reveal)
      // Light brightens and leads the sweep wipe edge
      tl.to(sweepGroup, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'power2.inOut' }, 0.75);
      tl.to(lightSweep, { xPercent: 90, opacity: 0.5, duration: 0.45, ease: 'power2.inOut' }, 0.75);

      // ── Phase 5 (t=1.2 → 1.45s): light exits right edge as reveal completes
      tl.to(lightSweep, { xPercent: 160, opacity: 0, duration: 0.25, ease: 'power1.in' }, 1.2);
    }

    // Run immediately on mount
    runAnimation();

    return () => {
      if (tlRef.current) { tlRef.current.kill(); tlRef.current = null; }
      if (intervalRef.current) { clearTimeout(intervalRef.current); intervalRef.current = null; }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="hs-logo-container"
      aria-label="HS monogram"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        overflow: 'visible',
      }}
    >
      {/* Inlined SVG from public/assets/logo/hs-monogram.svg */}
      <svg
        ref={svgRef}
        viewBox="250 80 1060 900"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="HS monogram"
        style={{
          display: 'block',
          height: 'clamp(32px, 4vw, 44px)',
          width: 'auto',
        }}
        className="hs-monogram-svg"
      >
        <defs>
          {/* Silver / chrome gradients */}
          <linearGradient id="hs-gSilverMain" gradientUnits="userSpaceOnUse" x1="420" y1="250" x2="640" y2="860">
            <stop offset="0" stopColor="#f4f4f4"/>
            <stop offset="0.35" stopColor="#bdbdbd"/>
            <stop offset="0.6" stopColor="#e9e9e9"/>
            <stop offset="1" stopColor="#8d8d8d"/>
          </linearGradient>
          <linearGradient id="hs-gSilverBlade" gradientUnits="userSpaceOnUse" x1="1130" y1="110" x2="560" y2="930">
            <stop offset="0" stopColor="#b8b8b8"/>
            <stop offset="0.25" stopColor="#d9d9d9"/>
            <stop offset="0.55" stopColor="#f1f1f1"/>
            <stop offset="0.8" stopColor="#a9a9a9"/>
            <stop offset="1" stopColor="#e2e2e2"/>
          </linearGradient>
          <linearGradient id="hs-gSilverBevel" gradientUnits="userSpaceOnUse" x1="700" y1="220" x2="520" y2="720">
            <stop offset="0" stopColor="#ffffff"/>
            <stop offset="0.5" stopColor="#9c9c9c"/>
            <stop offset="1" stopColor="#6f6f6f"/>
          </linearGradient>
          <linearGradient id="hs-gSilverBar" gradientUnits="userSpaceOnUse" x1="560" y1="600" x2="760" y2="440">
            <stop offset="0" stopColor="#6e6e6e"/>
            <stop offset="0.45" stopColor="#cfcfcf"/>
            <stop offset="1" stopColor="#fafafa"/>
          </linearGradient>
          {/* Crimson gradients */}
          <linearGradient id="hs-gRedMain" gradientUnits="userSpaceOnUse" x1="860" y1="330" x2="1200" y2="700">
            <stop offset="0" stopColor="#ff2b2b"/>
            <stop offset="0.5" stopColor="#d40f14"/>
            <stop offset="1" stopColor="#9a0509"/>
          </linearGradient>
          <linearGradient id="hs-gRedLower" gradientUnits="userSpaceOnUse" x1="640" y1="860" x2="1140" y2="640">
            <stop offset="0" stopColor="#ff2a2a"/>
            <stop offset="0.35" stopColor="#8f0508"/>
            <stop offset="0.7" stopColor="#c70d12"/>
            <stop offset="1" stopColor="#ff3030"/>
          </linearGradient>
          <linearGradient id="hs-gRedFold" gradientUnits="userSpaceOnUse" x1="1040" y1="560" x2="1100" y2="830">
            <stop offset="0" stopColor="#e51a1e"/>
            <stop offset="1" stopColor="#7d0306"/>
          </linearGradient>
          <linearGradient id="hs-gRedSweep" gradientUnits="userSpaceOnUse" x1="520" y1="745" x2="1262" y2="375">
            <stop offset="0" stopColor="#8a0408"/>
            <stop offset="0.45" stopColor="#e3151a"/>
            <stop offset="1" stopColor="#b5080d"/>
          </linearGradient>
          <linearGradient id="hs-gRedSweepL" gradientUnits="userSpaceOnUse" x1="280" y1="730" x2="720" y2="450">
            <stop offset="0" stopColor="#e3151a"/>
            <stop offset="0.5" stopColor="#b5080d"/>
            <stop offset="1" stopColor="#7a0306"/>
          </linearGradient>
        </defs>

        {/* S_MONOGRAM group */}
        <g id="S_MONOGRAM" ref={sGroupRef} style={{ opacity: 1 }}>
          <path id="S_UPPER" fill="url(#hs-gRedMain)" d="
            M 815,410 C 820,365 858,336 905,330
            C 960,322 1020,320 1080,320 C 1160,318 1230,325 1274,345
            C 1200,342 1140,365 1090,405 C 1078,415 1068,425 1062,434
            L 925,408 C 903,420 903,447 928,462
            C 970,492 1030,522 1096,562
            L 1090,588 L 840,610 L 815,540 C 810,490 810,450 815,410 Z"/>
          <path id="S_UPPER_BEVEL" fill="#7d0508" d="
            M 820,420 C 826,372 858,340 905,332 C 870,350 848,385 846,430
            C 845,470 850,500 862,530 L 830,540 C 818,500 816,460 820,420 Z"/>
          <path id="S_LOWER" fill="url(#hs-gRedLower)" d="
            M 1075,548 C 1130,575 1152,630 1146,690 C 1140,750 1110,800 1050,835
            L 1015,836 C 900,838 740,850 625,872 C 690,810 710,770 745,745
            L 985,722 C 1010,705 1030,692 1022,670 C 1010,635 980,610 955,598
            C 1000,570 1040,555 1075,548 Z"/>
          <path id="S_FOLD" fill="url(#hs-gRedFold)" d="
            M 1100,580 C 1140,610 1152,660 1146,700 C 1138,760 1100,805 1050,835
            L 1015,836 C 1060,800 1085,750 1080,700 C 1076,650 1062,610 1030,585 Z"/>
        </g>

        {/* H_MONOGRAM group */}
        <g id="H_MONOGRAM" ref={hGroupRef} style={{ opacity: 1 }}>
          <path id="H_RIGHT_STEM" fill="url(#hs-gSilverBlade)" d="
            M 1132,108 C 1050,160 985,205 935,235 C 880,270 815,300 765,335
            L 757,365 C 748,410 742,450 735,500 C 725,560 712,620 690,690
            C 665,760 600,860 505,955
            C 585,900 650,835 700,780 C 735,740 745,690 752,640
            C 765,570 778,510 790,450 C 800,390 840,310 900,250
            C 960,190 1050,140 1132,108 Z"/>
          <path id="H_RIGHT_STEM_BEVEL" fill="url(#hs-gSilverBevel)" d="
            M 765,330 L 757,365 C 748,410 742,450 735,500 C 725,560 712,620 690,690
            C 665,760 600,860 505,955 C 600,830 660,730 690,630
            C 710,560 725,480 742,420 C 750,385 755,350 765,330 Z"/>
          <path id="H_CROSSBAR" fill="url(#hs-gSilverBar)" d="
            M 560,485 C 600,465 690,448 750,455 L 745,520
            C 740,560 738,600 735,625 C 680,600 600,595 540,640 Z"/>
          <path id="H_LEFT_STEM" fill="url(#hs-gSilverMain)" d="
            M 350,868 C 410,740 460,580 490,430 L 505,372 L 465,368 L 515,362
            C 580,300 650,250 692,225
            C 668,290 625,400 590,480 C 560,560 540,640 525,710 Z"/>
          <path id="H_LEFT_STEM_BEVEL" fill="url(#hs-gSilverBevel)" d="
            M 692,225 C 668,290 625,400 590,480 C 560,560 540,640 525,710
            L 350,868 C 440,790 490,730 515,660 C 545,570 575,470 610,380
            C 635,320 660,265 692,225 Z"/>
        </g>

        {/* CRIMSON_SWEEP group */}
        <g id="CRIMSON_SWEEP" ref={sweepGroupRef} style={{ opacity: 1 }}>
          <path id="SWEEP_LEFT" fill="url(#hs-gRedSweepL)" d="
            M 365,766 C 318,764 276,748 276,722 C 278,668 345,590 445,535
            C 535,488 640,456 722,450
            C 640,470 545,505 465,560 C 395,612 372,690 365,766 Z"/>
          <path id="SWEEP_RIGHT" fill="url(#hs-gRedSweep)" d="
            M 520,745 C 600,680 740,630 880,585 C 1000,545 1100,495 1170,440
            C 1215,405 1250,384 1264,375 C 1270,415 1240,460 1190,495
            C 1120,540 1040,575 940,610 C 820,650 680,685 520,745 Z"/>
        </g>
      </svg>

      {/* Light that tracks the logo formation — synchronized with GSAP timeline */}
      <div
        ref={lightSweepRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: '45%',
          background: 'linear-gradient(90deg, transparent 0%, rgba(220,20,60,0.45) 50%, transparent 100%)',
          pointerEvents: 'none',
          opacity: 0,
          willChange: 'transform, opacity',
        }}
      />

      <style>{`
        .hs-logo-container {
          transition: filter 0.25s ease, transform 0.25s ease;
        }
      `}</style>
    </div>
  );
}
