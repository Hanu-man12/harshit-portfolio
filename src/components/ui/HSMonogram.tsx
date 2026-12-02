'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * HSMonogram — cinematic SVG lettermark animation for the navbar.
 *
 * Inlines the actual hs-monogram.svg paths so GSAP can target individual
 * groups by ref. The animation runs exactly once on mount (animatedRef guard).
 *
 * SVG viewBox: 250 80 1060 900  (taken directly from the source asset)
 *
 * Groups animated:
 *   H_MONOGRAM  — silver H letterform (H_LEFT_STEM, H_RIGHT_STEM, H_CROSSBAR + bevels)
 *   S_MONOGRAM  — crimson S letterform (S_UPPER, S_LOWER, S_FOLD + bevel)
 *   CRIMSON_SWEEP — diagonal ribbon (SWEEP_LEFT, SWEEP_RIGHT)
 *   sweepDiv    — DOM div for the final light-sweep overlay
 *
 * Animation sequence (GSAP timeline):
 *   t=0.0  H group fades in with y-drift
 *   t=0.4  S group fades in with y-drift
 *   t=0.7  CRIMSON_SWEEP slides in then out (x sweep)
 *   t=1.4  Light sweep div passes across the logo
 */
export default function HSMonogram() {
  const animatedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const hGroupRef = useRef<SVGGElement>(null);
  const sGroupRef = useRef<SVGGElement>(null);
  const sweepGroupRef = useRef<SVGGElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animatedRef.current) return;
    animatedRef.current = true;

    const hGroup = hGroupRef.current;
    const sGroup = sGroupRef.current;
    const sweepGroup = sweepGroupRef.current;
    const lightSweep = lightSweepRef.current;
    const svg = svgRef.current;

    if (!hGroup || !sGroup || !sweepGroup || !lightSweep || !svg) return;

    // Respect prefers-reduced-motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set([hGroup, sGroup, sweepGroup], { opacity: 1, x: 0, y: 0 });
      gsap.set(svg, { opacity: 1 });
      gsap.set(lightSweep, { opacity: 0 });
      return;
    }

    // Initial hidden state
    gsap.set(svg, { opacity: 1 });
    gsap.set(hGroup, { opacity: 0, y: 8 });
    gsap.set(sGroup, { opacity: 0, y: 8 });
    gsap.set(sweepGroup, { opacity: 0, x: -120 });
    gsap.set(lightSweep, { opacity: 0, left: '-100%' });

    const tl = gsap.timeline();

    // 1. H_MONOGRAM reveal — stagger sub-elements
    tl.to(hGroup, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0);

    // 2. S_MONOGRAM reveal — starts at ~0.4s
    tl.to(sGroup, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.4);

    // 3. CRIMSON_SWEEP — slides in from left at ~0.7s
    tl.to(sweepGroup, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.inOut' }, 0.7);
    // 150ms hold then sweeps out to the right
    tl.to(sweepGroup, { x: 120, opacity: 0, duration: 0.35, ease: 'power2.in' }, 1.25);

    // 4. Final light sweep at ~1.4s
    tl.to(lightSweep, { opacity: 0.4, duration: 0.15, ease: 'none' }, 1.4);
    tl.to(lightSweep, { left: '100%', duration: 0.5, ease: 'power1.inOut' }, 1.4);
    tl.to(lightSweep, { opacity: 0, duration: 0.15, ease: 'none' }, 1.75);

    // 5. Settle — ensure clean final state
    tl.set(lightSweep, { opacity: 0 });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="hs-logo-container"
      aria-hidden="true"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        overflow: 'hidden',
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
          opacity: 0,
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
        <g id="S_MONOGRAM" ref={sGroupRef}>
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
        <g id="H_MONOGRAM" ref={hGroupRef}>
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
        <g id="CRIMSON_SWEEP" ref={sweepGroupRef}>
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

      {/* Final light sweep overlay — crimson-to-transparent div */}
      <div
        ref={lightSweepRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '-100%',
          width: '60%',
          background: 'linear-gradient(90deg, transparent 0%, rgba(220,20,60,0.5) 50%, transparent 100%)',
          pointerEvents: 'none',
          opacity: 0,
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
