'use client';

/**
 * CertificatesSection — Cinematic 3D Certificate Orbit
 *
 * Matches the approved reference image:
 *   - Large serif ACHIEVEMENTS heading with silver→crimson gradient right accent
 *   - Thin crimson divider + glowing diamond below the heading
 *   - Cinematic deep-black/maroon stage background
 *   - Large HS monogram watermark behind the orbit
 *   - 9 cards arranged on a flat horizontal circular orbit (pure rotateY + translateZ)
 *   - Genuine two-sided cards: certificate image front, HS logo back
 *   - Crimson elliptical orbit glow beneath the cards
 *   - Red rim lighting on card borders
 *
 * Transform chain:
 *   cert-perspective (perspective: Npx)
 *     └── cert-ring (rotateY — GSAP animates this)
 *          └── cert-card-slot (rotateY(i×40°) translateZ(r))
 *               └── cert-card-inner (transform-style: preserve-3d)
 *                    ├── cert-face-front  (certificate image)
 *                    └── cert-face-back   (HS logo, rotateY 180°)
 *
 * No X-axis tilt — the reference is a flat horizontal orbit seen from eye level
 * with standard perspective foreshortening giving natural depth to side cards.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import gsap from 'gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';

function subscribeToViewport(onChange: () => void) {
  window.addEventListener('resize', onChange, { passive: true });
  return () => window.removeEventListener('resize', onChange);
}

function getViewportWidth() {
  return window.innerWidth;
}

function getServerViewportWidth() {
  return 1280;
}

// ─── Certificate data ────────────────────────────────────────────────────────

interface Certificate {
  id: string;
  title: string;
  issuer: string;
  description: string;
  image: string;
}

const CERTIFICATES: Certificate[] = [
  {
    id: 'computer-networks',
    title: 'Computer Networks',
    issuer: 'NPTEL – IIT Indore',
    description:
      'Successfully completed the Computer Networks course, covering network fundamentals, communication protocols, network architecture and connectivity concepts. Achieved a consolidated score of 73%.',
    image: '/assets/certificates/nptel-computer-networks.png',
  },
  {
    id: 'cloud-computing',
    title: 'Cloud Computing',
    issuer: 'NPTEL – IIT Kharagpur',
    description:
      'Successfully completed an 8-week Cloud Computing course, developing an understanding of cloud concepts, computing models, infrastructure and cloud-based technologies. Achieved a consolidated score of 76%.',
    image: '/assets/certificates/nptel-cloud-computing.png',
  },
  {
    id: 'ai-fundamentals',
    title: 'Artificial Intelligence Fundamentals',
    issuer: 'IBM SkillsBuild',
    description:
      "Earned recognition for completing IBM SkillsBuild's Artificial Intelligence Fundamentals learning programme, building foundational knowledge of AI concepts and applications.",
    image: '/assets/certificates/ibm-ai-fundamentals.png',
  },
  {
    id: 'dbms',
    title: 'Database Management System',
    issuer: 'NPTEL – IIT Kharagpur',
    description:
      'Successfully completed the Database Management System course, covering database fundamentals, data organization and core DBMS concepts. Achieved a consolidated score of 73%.',
    image: '/assets/certificates/nptel-database-management-system.png',
  },
  {
    id: 'sql-basic',
    title: 'SQL (Basic)',
    issuer: 'HackerRank',
    description:
      'Successfully passed the SQL (Basic) skill certification test, demonstrating foundational SQL knowledge and the ability to work with database queries.',
    image: '/assets/certificates/hackerrank-sql-basic.png',
  },
  {
    id: 'networking-basics',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    description:
      'Completed the Networking Basics course, covering network communication, protocols, Ethernet, IP addressing, routers and basic network troubleshooting.',
    image: '/assets/certificates/cisco-networking-basics.png',
  },
  {
    id: 'aws-cloud-foundations',
    title: 'AWS Academy Graduate – Cloud Foundations',
    issuer: 'AWS Academy',
    description:
      'Completed 20 hours of Cloud Foundations training, gaining foundational knowledge of cloud computing and AWS cloud services.',
    image: '/assets/certificates/aws-cloud-foundations.png',
  },
  {
    id: 'aws-data-engineering',
    title: 'AWS Academy Graduate – Data Engineering',
    issuer: 'AWS Academy',
    description:
      'Completed 40 hours of Data Engineering training, exploring data engineering concepts and the use of AWS services in data-related workflows.',
    image: '/assets/certificates/aws-data-engineering.png',
  },
  {
    id: 'java',
    title: 'Programming in Java',
    issuer: 'NPTEL – IIT Kharagpur',
    description:
      'Successfully completed the 12-week Programming in Java course, demonstrating knowledge of Java programming concepts. Achieved a consolidated score of 91%.',
    image: '/assets/certificates/nptel-programming-in-java.png',
  },
];

const COUNT      = CERTIFICATES.length; // 9
const ANGLE_STEP = 360 / COUNT;         // 40°

// ─── Preview modal ────────────────────────────────────────────────────────────

function CertPreview({ cert, onClose }: { cert: Certificate; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div
      role="dialog" aria-modal="true"
      aria-label={`Certificate preview: ${cert.title}`}
      className="cert-preview-overlay"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="cert-preview-panel">
        <button className="cert-preview-close" onClick={onClose} aria-label="Close certificate preview">
          <X size={20} aria-hidden="true" />
        </button>
        <div className="cert-preview-img-wrap">
          <Image src={cert.image} alt={cert.title} fill className="cert-preview-img"
            sizes="(max-width: 768px) 95vw, 70vw" priority />
        </div>
        <div className="cert-preview-info">
          <p className="cert-preview-issuer">{cert.issuer}</p>
          <h3 className="cert-preview-title">{cert.title}</h3>
          <p className="cert-preview-desc">{cert.description}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CertificatesSection() {
  const reduced = useReducedMotion();
  const viewportWidth = useSyncExternalStore(subscribeToViewport, getViewportWidth, getServerViewportWidth);
  const cardW = Math.round(Math.min(280, Math.max(105, viewportWidth * 0.16)));
  const cardH = Math.round(cardW * 0.7);
  const stageGutter = viewportWidth < 768 ? 16 : 24;
  const radius = Math.round(Math.min(500, Math.max(cardW * 0.82, (viewportWidth - cardW - stageGutter * 2) / 2)));
  const perspective = Math.round(Math.max(500, radius * 4));
  const stageH = Math.round(Math.max(280, cardH + 150, Math.min(560, viewportWidth * 0.3)));

  const rotationRef      = useRef(0);
  const ringRef          = useRef<HTMLDivElement>(null);
  const autoTweenRef     = useRef<gsap.core.Tween | null>(null);
  const momentumTweenRef = useRef<gsap.core.Tween | null>(null);
  const [preview, setPreview] = useState<Certificate | null>(null);

  const dragRef = useRef({ active: false, startX: 0, startAngle: 0, lastX: 0, lastTime: 0, velocity: 0 });
  const draggedRef = useRef(false);

  // ── ACHIEVEMENTS heading: split-direction reveal (~5-6 s cycle) ──────────
  // "ACHIEVE" slides in from left → right; "MENTS" slides in from right → left.
  const achLeftRef  = useRef<HTMLSpanElement>(null);
  const achRightRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const left  = achLeftRef.current;
    const right = achRightRef.current;
    if (!left || !right || reduced) {
      if (left)  gsap.set(left,  { opacity: 1, x: 0 });
      if (right) gsap.set(right, { opacity: 1, x: 0 });
      return;
    }

    let nextCall: gsap.core.Tween | null = null;

    function runCycle() {
      // Reset both spans to their starting positions
      gsap.set(left!,  { opacity: 0, x: -80 });
      gsap.set(right!, { opacity: 0, x:  80 });

      const tl = gsap.timeline({
        onComplete: () => {
          // in(0.7) + hold(3.5) + out(0.5) + gap(1.0) ≈ 5.7 s
          nextCall = gsap.delayedCall(1.0, runCycle) as unknown as gsap.core.Tween;
        },
      });

      // Both slide simultaneously to their natural positions
      tl.to([left!, right!], {
        x: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0,
      })
      // Hold
      .to([left!, right!], { opacity: 1, duration: 3.5, ease: 'none' })
      // Slide back out
      .to(left!,  { x: -60, opacity: 0, duration: 0.5, ease: 'power2.in' }, '<')
      .to(right!, { x:  60, opacity: 0, duration: 0.5, ease: 'power2.in' }, '<');
    }

    const init = gsap.delayedCall(0.3, runCycle) as unknown as gsap.core.Tween;

    return () => {
      init.kill();
      nextCall?.kill();
      gsap.killTweensOf([left, right]);
    };
  }, [reduced]);

  // Direct DOM write — zero React re-renders
  const applyRotation = useCallback((deg: number) => {
    rotationRef.current = deg;
    if (ringRef.current) ringRef.current.style.transform = `rotateY(${deg}deg)`;
  }, []);

  const startAutoRotate = useCallback(() => {
    if (reduced) return;
    autoTweenRef.current?.kill();
    const p = { v: rotationRef.current };
    autoTweenRef.current = gsap.to(p, {
      v: rotationRef.current - 36000,
      duration: 36000 / 8, // 8 deg/s
      ease: 'none',
      onUpdate: () => applyRotation(p.v),
    });
  }, [reduced, applyRotation]);

  const stopAutoRotate = useCallback(() => {
    autoTweenRef.current?.kill();
    autoTweenRef.current = null;
  }, []);

  useEffect(() => {
    startAutoRotate();
    return () => { stopAutoRotate(); momentumTweenRef.current?.kill(); };
  }, [startAutoRotate, stopAutoRotate]);

  // ── Drag ─────────────────────────────────────────────────────────────────
  const onDragStart = useCallback((x: number) => {
    stopAutoRotate();
    momentumTweenRef.current?.kill();
    draggedRef.current = false;
    dragRef.current = { active: true, startX: x, startAngle: rotationRef.current, lastX: x, lastTime: performance.now(), velocity: 0 };
  }, [stopAutoRotate]);

  const onDragMove = useCallback((x: number) => {
    if (!dragRef.current.active) return;
    if (Math.abs(x - dragRef.current.startX) > 5) draggedRef.current = true;
    applyRotation(dragRef.current.startAngle + (x - dragRef.current.startX) * 0.3);
    const now = performance.now(), dt = now - dragRef.current.lastTime;
    if (dt > 0) dragRef.current.velocity = ((x - dragRef.current.lastX) / dt) * 16;
    dragRef.current.lastX = x; dragRef.current.lastTime = now;
  }, [applyRotation]);

  const onDragEnd = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const vel = dragRef.current.velocity * 0.3;
    if (Math.abs(vel) > 0.5) {
      const p = { v: rotationRef.current };
      momentumTweenRef.current = gsap.to(p, {
        v: rotationRef.current + vel * 20, duration: 1.8, ease: 'power3.out',
        onUpdate: () => applyRotation(p.v), onComplete: startAutoRotate,
      });
    } else { startAutoRotate(); }
  }, [applyRotation, startAutoRotate]);

  useEffect(() => {
    const mm = (e: MouseEvent) => onDragMove(e.clientX);
    const mu = () => onDragEnd();
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
    return () => { window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu); };
  }, [onDragMove, onDragEnd]);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    stopAutoRotate(); momentumTweenRef.current?.kill();
    applyRotation(rotationRef.current - e.deltaY * 0.18);
    momentumTweenRef.current = gsap.delayedCall(0.9, startAutoRotate) as unknown as gsap.core.Tween;
  }, [stopAutoRotate, applyRotation, startAutoRotate]);

  const touchRef = useRef({ startX: 0, startY: 0, dragging: false });
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchRef.current = { startX: e.touches[0].clientX, startY: e.touches[0].clientY, dragging: false };
  }, []);
  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - touchRef.current.startX;
    const dy = e.touches[0].clientY - touchRef.current.startY;
    if (!touchRef.current.dragging) {
      if (Math.abs(dx) > Math.abs(dy) + 5) { touchRef.current.dragging = true; onDragStart(e.touches[0].clientX); }
      else if (Math.abs(dy) > Math.abs(dx) + 5) return;
    }
    if (touchRef.current.dragging) { e.preventDefault(); onDragMove(e.touches[0].clientX); }
  }, [onDragStart, onDragMove]);
  const onTouchEnd = useCallback(() => {
    if (touchRef.current.dragging) onDragEnd();
    touchRef.current.dragging = false;
  }, [onDragEnd]);

  const openPreview = useCallback((cert: Certificate) => {
    stopAutoRotate(); momentumTweenRef.current?.kill(); setPreview(cert);
  }, [stopAutoRotate]);
  const handleCardClick = useCallback((cert: Certificate) => {
    if (draggedRef.current) {
      window.setTimeout(() => { draggedRef.current = false; }, 0);
      return;
    }
    openPreview(cert);
  }, [openPreview]);
  const closePreview = useCallback(() => { setPreview(null); startAutoRotate(); }, [startAutoRotate]);

  return (
    <>
      <section id="certificates" className="cert-section" aria-label="Certificates showcase">

        {/* ── Cinematic heading ── */}
        <div className="cert-heading-block">
          <h2 className="cert-heading" aria-label="Achievements">
            {/* Left part: silver/white */}
            <span ref={achLeftRef} className="cert-heading-white">ACHIEVE</span>
            {/* Right part: crimson gradient */}
            <span ref={achRightRef} className="cert-heading-crimson">MENTS</span>
          </h2>
          {/* Divider + diamond */}
          <div className="cert-divider-row" aria-hidden="true">
            <div className="cert-divider-line" />
            <div className="cert-divider-diamond" />
            <div className="cert-divider-line" />
          </div>
        </div>

        {/* ── Carousel stage ── */}
        <div
          className="cert-stage"
          style={{ height: stageH }}
          onMouseDown={(e) => { e.preventDefault(); onDragStart(e.clientX); }}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          role="region"
          aria-label="Certificate carousel — drag or touch to rotate, click to preview"
        >
          {/* Deep-maroon cinematic background */}
          <div className="cert-stage-bg" aria-hidden="true" />

          {/* HS monogram large background artwork */}
          <div className="cert-bg-logo" aria-hidden="true">
            <Image src="/assets/logo/hs-monogram.png" alt="" fill
              className="cert-bg-logo-img" sizes="70vw" priority={false} />
          </div>

          {/* Orbit glow — crimson ellipse beneath the cards */}
          <div className="cert-orbit-glow" aria-hidden="true" />

          {/* 3D scene */}
          <div className="cert-perspective" style={{ perspective: `${perspective}px` }}>
            {/* Ring — only this rotates on Y axis */}
            <div ref={ringRef} className="cert-ring" style={{ transformStyle: 'preserve-3d' }}>
              {CERTIFICATES.map((cert, i) => {
                const theta = i * ANGLE_STEP;
                return (
                  <div
                    key={cert.id}
                    className="cert-card-slot"
                    style={{
                      width:      cardW,
                      height:     cardH,
                      marginLeft: -cardW / 2,
                      marginTop:  -cardH / 2,
                      transform:  `rotateY(${theta}deg) translateZ(${radius}px)`,
                    }}
                    onClick={() => handleCardClick(cert)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openPreview(cert);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`View certificate: ${cert.title} from ${cert.issuer}`}
                  >
                    {/*
                      Inner card — has preserve-3d so front/back faces work.
                      No transition on transform here; backface-visibility handles
                      which face is shown as the ring rotates.
                    */}
                    <div className="cert-card-inner">

                      {/* FRONT: certificate image */}
                      <div className="cert-face cert-face-front">
                        <div className="cert-face-img-wrap">
                          <Image
                            src={cert.image}
                            alt={cert.title}
                            fill
                            className="cert-face-img"
                            sizes={`${cardW * 2}px`}
                            loading="lazy"
                          />
                        </div>
                        <div className="cert-face-footer">
                          <p className="cert-face-issuer">{cert.issuer}</p>
                          <p className="cert-face-title">{cert.title}</p>
                        </div>
                        {/* Red rim glow on front */}
                        <div className="cert-rim" aria-hidden="true" />
                      </div>

                      {/* BACK: HS monogram logo */}
                      <div className="cert-face cert-face-back">
                        <div className="cert-back-logo-wrap">
                          <Image
                            src="/assets/logo/hs-monogram.png"
                            alt=""
                            fill
                            className="cert-back-logo-img"
                            sizes={`${cardW}px`}
                            loading="lazy"
                          />
                        </div>
                        <div className="cert-rim" aria-hidden="true" />
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {preview && <CertPreview cert={preview} onClose={closePreview} />}
    </>
  );
}
