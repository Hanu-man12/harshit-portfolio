'use client';

/**
 * CertificatesSection — Cinematic 3D Circular Certificate Carousel
 *
 * Visual design:
 *   The entire ring is tilted ~22° on the X axis so cards appear to lean back
 *   like a physical disc seen from slightly above — this produces the angled,
 *   floating, exhibition-style look. The Y-axis rotation (driven by drag /
 *   auto-rotate) spins all cards together as one unit around the vertical
 *   axis, while the tilt stays fixed.
 *
 *   Per-card transform:  rotateY(i * 40°)  translateZ(radius)
 *   Ring wrapper:        rotateX(-22°)  — static tilt, applied once
 *   Ring inner:          rotateY(currentAngle) — animated
 *
 * Images use object-fit: contain so the full certificate is always visible.
 *
 * HS monogram PNG is placed behind the stage as a subtle watermark.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import gsap from 'gsap';
import SectionHeading from '@/components/ui/SectionHeading';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useMediaTier } from '@/lib/useMediaTier';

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
const ANGLE_STEP = 360 / COUNT;         // 40° between cards

// X-axis tilt of the whole disc — creates the angled, floating appearance.
// 22° reads naturally as the "45-degree" lean described in the brief once
// perspective foreshortening is applied to the side cards.
const RING_TILT_X = -22;

/**
 * Geometry per breakpoint.
 *
 * radius   — translateZ for each card.
 *            Minimum to prevent front-card overlap with neighbours:
 *            cardW / (2 × tan(π/9)) ≈ cardW × 1.555
 *            + small extra so side cards clear the stage edges.
 *
 * stageH   — the stage must accommodate the tilted disc's projected height:
 *            at 22° tilt, the top/bottom extremes of the ring are at
 *            ±radius × sin(22°) ≈ ±radius × 0.374 from centre, plus cardH/2.
 *            Add generous padding so nothing clips.
 */
const TIERS = {
  desktop: { radius: 480, cardW: 320, cardH: 224, perspective: 1100, stageH: 520 },
  tablet:  { radius: 350, cardW: 230, cardH: 161, perspective:  850, stageH: 400 },
  mobile:  { radius: 240, cardW: 160, cardH: 112, perspective:  620, stageH: 300 },
} as const;

// ─── Preview modal ────────────────────────────────────────────────────────────

interface PreviewProps {
  cert: Certificate;
  onClose: () => void;
}

function CertPreview({ cert, onClose }: PreviewProps) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate preview: ${cert.title}`}
      className="cert-preview-overlay"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="cert-preview-panel">
        <button
          className="cert-preview-close"
          onClick={onClose}
          aria-label="Close certificate preview"
        >
          <X size={20} aria-hidden="true" />
        </button>
        <div className="cert-preview-img-wrap">
          <Image
            src={cert.image}
            alt={cert.title}
            fill
            className="cert-preview-img"
            sizes="(max-width: 768px) 95vw, 70vw"
            priority
          />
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

// ─── Carousel ────────────────────────────────────────────────────────────────

export default function CertificatesSection() {
  const reduced = useReducedMotion();
  const tier    = useMediaTier();
  const { radius, cardW, cardH, perspective, stageH } = TIERS[tier];

  const rotationRef      = useRef(0);
  const ringRef          = useRef<HTMLDivElement>(null);  // the spinning inner ring
  const autoTweenRef     = useRef<gsap.core.Tween | null>(null);
  const momentumTweenRef = useRef<gsap.core.Tween | null>(null);
  const [preview, setPreview] = useState<Certificate | null>(null);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startAngle: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });

  // ── Direct DOM rotation (no React re-render) ──────────────────────────────
  const applyRotation = useCallback((deg: number) => {
    rotationRef.current = deg;
    if (ringRef.current) {
      ringRef.current.style.transform = `rotateY(${deg}deg)`;
    }
  }, []);

  // ── Auto-rotate ───────────────────────────────────────────────────────────
  const startAutoRotate = useCallback(() => {
    if (reduced) return;
    autoTweenRef.current?.kill();
    const proxy = { v: rotationRef.current };
    autoTweenRef.current = gsap.to(proxy, {
      v: rotationRef.current - 36000,
      duration: 36000 / 8, // 8 deg/s
      ease: 'none',
      onUpdate: () => applyRotation(proxy.v),
    });
  }, [reduced, applyRotation]);

  const stopAutoRotate = useCallback(() => {
    autoTweenRef.current?.kill();
    autoTweenRef.current = null;
  }, []);

  useEffect(() => {
    startAutoRotate();
    return () => {
      stopAutoRotate();
      momentumTweenRef.current?.kill();
    };
  }, [startAutoRotate, stopAutoRotate]);

  // ── Drag ─────────────────────────────────────────────────────────────────
  const onDragStart = useCallback((clientX: number) => {
    stopAutoRotate();
    momentumTweenRef.current?.kill();
    dragRef.current = {
      active: true,
      startX: clientX,
      startAngle: rotationRef.current,
      lastX: clientX,
      lastTime: performance.now(),
      velocity: 0,
    };
  }, [stopAutoRotate]);

  const onDragMove = useCallback((clientX: number) => {
    if (!dragRef.current.active) return;
    const dx = clientX - dragRef.current.startX;
    applyRotation(dragRef.current.startAngle + dx * 0.3);

    const now = performance.now();
    const dt  = now - dragRef.current.lastTime;
    if (dt > 0) {
      dragRef.current.velocity = ((clientX - dragRef.current.lastX) / dt) * 16;
    }
    dragRef.current.lastX    = clientX;
    dragRef.current.lastTime = now;
  }, [applyRotation]);

  const onDragEnd = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const vel = dragRef.current.velocity * 0.3;

    if (Math.abs(vel) > 0.5) {
      const proxy = { v: rotationRef.current };
      momentumTweenRef.current = gsap.to(proxy, {
        v: rotationRef.current + vel * 20,
        duration: 1.8,
        ease: 'power3.out',
        onUpdate: () => applyRotation(proxy.v),
        onComplete: startAutoRotate,
      });
    } else {
      startAutoRotate();
    }
  }, [applyRotation, startAutoRotate]);

  // ── Mouse ─────────────────────────────────────────────────────────────────
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    onDragStart(e.clientX);
  }, [onDragStart]);

  useEffect(() => {
    const mm = (e: MouseEvent) => onDragMove(e.clientX);
    const mu = () => onDragEnd();
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', mu);
    return () => {
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', mu);
    };
  }, [onDragMove, onDragEnd]);

  // ── Wheel ─────────────────────────────────────────────────────────────────
  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    stopAutoRotate();
    momentumTweenRef.current?.kill();
    applyRotation(rotationRef.current - e.deltaY * 0.18);
    momentumTweenRef.current = gsap.delayedCall(0.9, startAutoRotate) as unknown as gsap.core.Tween;
  }, [stopAutoRotate, applyRotation, startAutoRotate]);

  // ── Touch ─────────────────────────────────────────────────────────────────
  const touchRef = useRef({ startX: 0, startY: 0, dragging: false });

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      dragging: false,
    };
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - touchRef.current.startX;
    const dy = e.touches[0].clientY - touchRef.current.startY;

    if (!touchRef.current.dragging) {
      if (Math.abs(dx) > Math.abs(dy) + 5) {
        touchRef.current.dragging = true;
        onDragStart(e.touches[0].clientX);
      } else if (Math.abs(dy) > Math.abs(dx) + 5) {
        return; // vertical scroll wins
      }
    }
    if (touchRef.current.dragging) {
      e.preventDefault();
      onDragMove(e.touches[0].clientX);
    }
  }, [onDragStart, onDragMove]);

  const onTouchEnd = useCallback(() => {
    if (touchRef.current.dragging) onDragEnd();
    touchRef.current.dragging = false;
  }, [onDragEnd]);

  // ── Preview ───────────────────────────────────────────────────────────────
  const openPreview = useCallback((cert: Certificate) => {
    stopAutoRotate();
    momentumTweenRef.current?.kill();
    setPreview(cert);
  }, [stopAutoRotate]);

  const closePreview = useCallback(() => {
    setPreview(null);
    startAutoRotate();
  }, [startAutoRotate]);

  return (
    <>
      <section
        id="certificates"
        className="cert-section"
        aria-label="Certificates showcase"
      >
        {/* Heading in content column */}
        <div className="mx-auto max-w-7xl px-6 md:px-16">
          <SectionHeading title="ACHIEVEMENTS" />
        </div>

        {/*
          Stage is full-width so the perspective origin is at viewport centre.
          The HS logo sits as a background watermark behind everything.
        */}
        <div
          className="cert-stage"
          style={{ height: stageH }}
          onMouseDown={onMouseDown}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          role="region"
          aria-label="Certificate carousel — drag or touch to rotate, click to preview"
        >
          {/* HS monogram watermark — behind the 3D ring */}
          <div className="cert-bg-logo" aria-hidden="true">
            <Image
              src="/assets/logo/hs-monogram.png"
              alt=""
              fill
              className="cert-bg-logo-img"
              sizes="80vw"
              priority={false}
            />
          </div>

          {/* Perspective origin: dead centre of the stage */}
          <div
            className="cert-perspective"
            style={{ perspective: `${perspective}px`, perspectiveOrigin: '50% 50%' }}
          >
            {/*
              Tilt wrapper — rotateX creates the angled-disc appearance.
              This is static; only the inner ring spins.
            */}
            <div
              className="cert-tilt"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateX(${RING_TILT_X}deg)`,
              }}
            >
              {/* Spinning ring — the only element whose Y rotation changes */}
              <div
                ref={ringRef}
                className="cert-ring"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {CERTIFICATES.map((cert, i) => {
                  const theta = i * ANGLE_STEP;
                  return (
                    <div
                      key={cert.id}
                      className="cert-card"
                      style={{
                        width:      cardW,
                        height:     cardH,
                        marginLeft: -cardW / 2,
                        marginTop:  -cardH / 2,
                        transform:  `rotateY(${theta}deg) translateZ(${radius}px)`,
                      }}
                      onClick={() => openPreview(cert)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openPreview(cert); }}
                      role="button"
                      tabIndex={0}
                      aria-label={`View certificate: ${cert.title} from ${cert.issuer}`}
                    >
                      {/* HUD corner brackets */}
                      <span className="cert-corner cert-corner-tl" aria-hidden="true" />
                      <span className="cert-corner cert-corner-tr" aria-hidden="true" />
                      <span className="cert-corner cert-corner-bl" aria-hidden="true" />
                      <span className="cert-corner cert-corner-br" aria-hidden="true" />

                      {/* Certificate image — contain so full cert is visible */}
                      <div className="cert-card-img-wrap">
                        <Image
                          src={cert.image}
                          alt={cert.title}
                          fill
                          className="cert-card-img"
                          sizes={`${cardW * 2}px`}
                          loading="lazy"
                        />
                      </div>

                      {/* Footer label */}
                      <div className="cert-card-footer">
                        <p className="cert-card-issuer">{cert.issuer}</p>
                        <p className="cert-card-title">{cert.title}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {preview && <CertPreview cert={preview} onClose={closePreview} />}
    </>
  );
}
