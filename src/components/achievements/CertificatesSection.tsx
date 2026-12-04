'use client';

/**
 * CertificatesSection — Cinematic 3D Circular Certificate Carousel
 *
 * Architecture:
 * - 9 cards arranged on a true circular ring using CSS perspective + per-card
 *   rotateY(θ) translateZ(radius). The ring container's rotateY drives all
 *   cards simultaneously — no translateX loops, no conveyor belt.
 * - GSAP is used for smooth momentum-based drag animation (gsap.quickTo /
 *   gsap.to with inertia-style ease). No GSAP plugins needed beyond core.
 * - Scroll laser uses a native scroll event + CSS transform. No layout shift.
 * - Preview modal locks body scroll and restores carousel state on close.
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
      'Earned recognition for completing IBM SkillsBuild\'s Artificial Intelligence Fundamentals learning programme, building foundational knowledge of AI concepts and applications.',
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

const COUNT = CERTIFICATES.length;
const ANGLE_STEP = 360 / COUNT; // degrees between cards

// Radius and card dimensions per breakpoint
const TIERS = {
  desktop: { radius: 560, cardW: 280, cardH: 196, perspective: 1400 },
  tablet:  { radius: 400, cardW: 220, cardH: 154, perspective: 1100 },
  mobile:  { radius: 260, cardW: 160, cardH: 112, perspective:  800 },
} as const;

// ─── Scroll laser ─────────────────────────────────────────────────────────────

function ScrollLaser() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const scrolled = doc.scrollTop || document.body.scrollTop;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? scrolled / total : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${pct})`;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        zIndex: 9998,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        ref={barRef}
        style={{
          transformOrigin: 'left center',
          transform: 'scaleX(0)',
          height: '100%',
          width: '100%',
          background:
            'linear-gradient(90deg, transparent 0%, var(--accent) 20%, var(--accent) 80%, transparent 100%)',
          boxShadow: '0 0 6px var(--accent), 0 0 12px var(--accent-glow)',
          willChange: 'transform',
        }}
      />
    </div>
  );
}

// ─── Preview modal ────────────────────────────────────────────────────────────

interface PreviewProps {
  cert: Certificate;
  onClose: () => void;
}

function CertPreview({ cert, onClose }: PreviewProps) {
  // Lock scroll
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // Escape key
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
        {/* Close button */}
        <button
          className="cert-preview-close"
          onClick={onClose}
          aria-label="Close certificate preview"
        >
          <X size={20} aria-hidden="true" />
        </button>

        {/* Image */}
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

        {/* Info */}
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
  const tier = useMediaTier();
  const { radius, cardW, cardH, perspective } = TIERS[tier];

  // Current rotation angle of the entire ring (degrees)
  const rotationRef = useRef(0);
  const ringRef = useRef<HTMLDivElement>(null);

  // Preview state
  const [preview, setPreview] = useState<Certificate | null>(null);

  // Drag state refs (no re-renders during drag)
  const dragRef = useRef({
    active: false,
    startX: 0,
    startAngle: 0,
    lastX: 0,
    lastDelta: 0,
    lastTime: 0,
    velocity: 0,
  });

  // Auto-rotation tween ref
  const autoTweenRef = useRef<gsap.core.Tween | null>(null);
  const momentumTweenRef = useRef<gsap.core.Tween | null>(null);

  // Apply rotation to DOM directly (no React state → no re-render)
  const applyRotation = useCallback((deg: number) => {
    rotationRef.current = deg;
    if (ringRef.current) {
      ringRef.current.style.transform = `rotateY(${deg}deg)`;
    }
  }, []);

  // Auto-rotate (slow, continuous)
  const startAutoRotate = useCallback(() => {
    if (reduced) return;
    if (autoTweenRef.current) autoTweenRef.current.kill();
    const start = { v: rotationRef.current };
    autoTweenRef.current = gsap.to(start, {
      v: rotationRef.current - 36000, // 100 full rotations worth
      duration: 36000 / 6,            // 6 deg/s
      ease: 'none',
      onUpdate: () => applyRotation(start.v),
    });
  }, [reduced, applyRotation]);

  const stopAutoRotate = useCallback(() => {
    if (autoTweenRef.current) {
      autoTweenRef.current.kill();
      autoTweenRef.current = null;
    }
  }, []);

  useEffect(() => {
    startAutoRotate();
    return () => {
      stopAutoRotate();
      if (momentumTweenRef.current) momentumTweenRef.current.kill();
    };
  }, [startAutoRotate, stopAutoRotate]);

  // ── Drag handlers ─────────────────────────────────────────────────────────

  const onDragStart = useCallback((clientX: number) => {
    stopAutoRotate();
    if (momentumTweenRef.current) momentumTweenRef.current.kill();
    dragRef.current.active = true;
    dragRef.current.startX = clientX;
    dragRef.current.startAngle = rotationRef.current;
    dragRef.current.lastX = clientX;
    dragRef.current.lastDelta = 0;
    dragRef.current.velocity = 0;
    dragRef.current.lastTime = performance.now();
  }, [stopAutoRotate]);

  const onDragMove = useCallback((clientX: number) => {
    if (!dragRef.current.active) return;
    const dx = clientX - dragRef.current.startX;
    // Scale: 1 pixel = 0.25 degrees
    applyRotation(dragRef.current.startAngle + dx * 0.25);

    const now = performance.now();
    const dt = now - dragRef.current.lastTime;
    if (dt > 0) {
      dragRef.current.velocity = (clientX - dragRef.current.lastX) / dt * 16; // deg per frame
    }
    dragRef.current.lastX = clientX;
    dragRef.current.lastTime = now;
  }, [applyRotation]);

  const onDragEnd = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const vel = dragRef.current.velocity * 0.25; // scale to degrees

    if (Math.abs(vel) > 0.5) {
      // Momentum settle
      const target = { v: rotationRef.current };
      momentumTweenRef.current = gsap.to(target, {
        v: rotationRef.current + vel * 18,
        duration: 1.6,
        ease: 'power3.out',
        onUpdate: () => applyRotation(target.v),
        onComplete: startAutoRotate,
      });
    } else {
      startAutoRotate();
    }
  }, [applyRotation, startAutoRotate]);

  // ── Mouse events ──────────────────────────────────────────────────────────

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    onDragStart(e.clientX);
  }, [onDragStart]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => onDragMove(e.clientX);
    const handleMouseUp = () => onDragEnd();
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [onDragMove, onDragEnd]);

  // ── Mouse wheel ───────────────────────────────────────────────────────────

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    stopAutoRotate();
    if (momentumTweenRef.current) momentumTweenRef.current.kill();
    applyRotation(rotationRef.current - e.deltaY * 0.15);
    // Restart auto-rotate after idle
    if (momentumTweenRef.current) momentumTweenRef.current.kill();
    const target = { v: rotationRef.current };
    momentumTweenRef.current = gsap.delayedCall(0.8, startAutoRotate);
  }, [stopAutoRotate, applyRotation, startAutoRotate]);

  // ── Touch events ──────────────────────────────────────────────────────────

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const isTouchDrag = useRef(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
    isTouchDrag.current = false;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - touchStartX.current;
    const dy = e.touches[0].clientY - touchStartY.current;

    // Decide axis on first significant move
    if (!isTouchDrag.current) {
      if (Math.abs(dx) > Math.abs(dy) + 4) {
        isTouchDrag.current = true;
        onDragStart(e.touches[0].clientX);
      } else if (Math.abs(dy) > Math.abs(dx) + 4) {
        // Vertical scroll — do not intercept
        return;
      }
    }

    if (isTouchDrag.current) {
      e.preventDefault();
      onDragMove(e.touches[0].clientX);
    }
  }, [onDragStart, onDragMove]);

  const onTouchEnd = useCallback(() => {
    if (isTouchDrag.current) onDragEnd();
    isTouchDrag.current = false;
  }, [onDragEnd]);

  // ── Preview helpers ───────────────────────────────────────────────────────

  const openPreview = useCallback((cert: Certificate) => {
    stopAutoRotate();
    if (momentumTweenRef.current) momentumTweenRef.current.kill();
    setPreview(cert);
  }, [stopAutoRotate]);

  const closePreview = useCallback(() => {
    setPreview(null);
    startAutoRotate();
  }, [startAutoRotate]);

  // ── Stage height for the carousel viewport ────────────────────────────────
  // The stage must be tall enough to show cards + depth: radius * 2 roughly
  const stageH = radius * 2 + cardH + 60;

  return (
    <>
      <ScrollLaser />

      <section
        id="certificates"
        className="cert-section"
        aria-label="Certificates showcase"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-16">
          <SectionHeading title="ACHIEVEMENTS" />

          {/* Carousel hint */}
          <p className="cert-hint" aria-hidden="true">
            Drag to rotate · Click to view
          </p>

          {/* ── 3D Stage ── */}
          <div
            className="cert-stage"
            style={{ height: stageH }}
            onMouseDown={onMouseDown}
            onWheel={onWheel}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            aria-label="Certificate carousel — drag or use touch to rotate"
            role="region"
          >
            {/* Perspective wrapper */}
            <div
              className="cert-perspective"
              style={{ perspective: `${perspective}px` }}
            >
              {/* The ring — only this element rotates */}
              <div
                ref={ringRef}
                className="cert-ring"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {CERTIFICATES.map((cert, i) => {
                  const theta = i * ANGLE_STEP; // degrees
                  return (
                    <div
                      key={cert.id}
                      className="cert-card"
                      style={{
                        width: cardW,
                        height: cardH,
                        // Position card centred on the ring's origin.
                        // marginLeft/marginTop shift half the card's own dimensions
                        // so the card's centre aligns with the 3D origin point.
                        marginLeft: -cardW / 2,
                        marginTop: -cardH / 2,
                        transform: `rotateY(${theta}deg) translateZ(${radius}px)`,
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

                      <div className="cert-card-img-wrap">
                        <Image
                          src={cert.image}
                          alt={cert.title}
                          fill
                          className="cert-card-img"
                          sizes={`${cardW * 2}px`}
                          loading="lazy"
                        />
                        {/* Overlay gradient for readability */}
                        <div className="cert-card-overlay" aria-hidden="true" />
                      </div>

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
          {/* /carousel */}
        </div>
      </section>

      {/* Preview modal */}
      {preview && <CertPreview cert={preview} onClose={closePreview} />}
    </>
  );
}
