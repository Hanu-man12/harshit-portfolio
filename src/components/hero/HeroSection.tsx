'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { profile } from '@/data/profile';
import { useReducedMotion } from '@/lib/useReducedMotion';
import Button from '@/components/ui/Button';
import HeroTerminal from './HeroTerminal';
import HeroStats from './HeroStats';

const WarpField = dynamic(() => import('@/components/hero/WarpField'), { ssr: false });

const SECTION_DOTS = [
  { id: 'hero', label: '01' },
  { id: 'about', label: '02' },
  { id: 'internship', label: '03' },
  { id: 'skills', label: '04' },
];

export default function HeroSection() {
  const reduced = useReducedMotion();
  const nameRef = useRef<HTMLHeadingElement>(null);
  const [roleIdx, setRoleIdx] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');

  // Wave animation refs — accessible from both the component and the scramble effect
  const waveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isWavingRef = useRef(false);
  // startWave ref holds triggerWave so the scramble effect can call it
  const startWaveRef = useRef<(() => void) | null>(null);

  // Role cycling
  useEffect(() => {
    const t = setInterval(() => setRoleIdx(i => (i + 1) % profile.roles.length), 2500);
    return () => clearInterval(t);
  }, []);

  // Section dots observer
  useEffect(() => {
    const ids = SECTION_DOTS.map(d => d.id);
    const observers: IntersectionObserver[] = [];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id); },
        { threshold: 0.4 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach(o => o.disconnect());
  }, []);

  // If reduced motion, skip scramble but ensure heading is visible
  useEffect(() => {
    if (!reduced || !nameRef.current) return;
    nameRef.current.style.opacity = '1';
  }, [reduced]);

  // Set up the triggerWave function and store it in startWaveRef
  // This effect runs once so the ref is stable
  useEffect(() => {
    function triggerWave() {
      // Guard: skip if already running
      if (isWavingRef.current) return;
      // Skip if user prefers reduced motion
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Skip if nameRef not ready
      const el = nameRef.current;
      if (!el) return;
      const letters = el.querySelectorAll<HTMLElement>('.hero-letter');
      if (!letters.length) return;

      isWavingRef.current = true;

      const tl = gsap.timeline({
        onComplete: () => {
          isWavingRef.current = false;
        },
      });

      tl.to(letters, {
        y: -8,
        scale: 1.12,
        color: 'var(--accent)',
        duration: 0.18,
        stagger: 0.07,
        ease: 'power2.out',
      }).to(letters, {
        y: 0,
        scale: 1,
        color: 'inherit',
        duration: 0.18,
        stagger: 0.07,
        ease: 'power2.in',
      });
    }

    startWaveRef.current = triggerWave;

    return () => {
      startWaveRef.current = null;
    };
  }, []);

  // Cleanup wave interval and GSAP on unmount
  useEffect(() => {
    return () => {
      if (waveIntervalRef.current) {
        clearInterval(waveIntervalRef.current);
        waveIntervalRef.current = null;
      }
      const el = nameRef.current;
      if (el) {
        const letters = el.querySelectorAll<HTMLElement>('.hero-letter');
        if (letters.length) {
          gsap.killTweensOf(letters);
        }
      }
    };
  }, []);

  // Name scramble — fires after preloader exits on initial load,
  // and also on mount for repeat visits (no preloader shown).
  // After scramble completes, the h1 textContent is replaced with
  // individually-wrapped <span> elements for letter-hover.
  // Then the auto-wave interval is started.
  useEffect(() => {
    if (reduced || !nameRef.current) return;

    const finalText = 'HARSHIT SHAW';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%';
    const el = nameRef.current;

    function startAutoWave() {
      // Clear any existing interval before starting
      if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = setInterval(() => {
        if (startWaveRef.current) startWaveRef.current();
      }, 4500);
    }

    function buildLetterSpans() {
      if (!el) return;
      // Split into per-letter spans; space becomes a gap span
      const fragment = document.createDocumentFragment();
      finalText.split('').forEach((char) => {
        if (char === ' ') {
          const sp = document.createElement('span');
          sp.setAttribute('aria-hidden', 'true');
          sp.style.display = 'inline-block';
          sp.style.width = '0.3em';
          fragment.appendChild(sp);
        } else {
          const sp = document.createElement('span');
          sp.textContent = char;
          sp.className = 'hero-letter';
          sp.style.display = 'inline-block';
          fragment.appendChild(sp);
        }
      });
      el.textContent = '';
      el.appendChild(fragment);
      // Start the auto-wave after spans are built
      startAutoWave();
    }

    function runScramble() {
      if (!el) return;
      let frame = 0;
      const total = 30;
      // Make heading visible before scramble starts
      el.style.opacity = '1';
      el.textContent = finalText;
      const anim = setInterval(() => {
        el.textContent = finalText.split('').map((char, i) => {
          if (char === ' ') return ' ';
          if (frame / total > i / finalText.length) return char;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        frame++;
        if (frame > total) {
          el.textContent = finalText;
          clearInterval(anim);
          // After scramble settles, replace text with letter spans for hover + wave
          buildLetterSpans();
        }
      }, 50);
    }

    // Check if preloader is currently in the DOM (initial page load)
    const preloaderInDom = !!document.querySelector('.pl-root');

    if (preloaderInDom) {
      // Keep heading invisible until preloader signals done
      el.style.opacity = '0';
      const handler = () => runScramble();
      window.addEventListener('preloader:done', handler, { once: true });
      return () => {
        window.removeEventListener('preloader:done', handler);
        if (waveIntervalRef.current) {
          clearInterval(waveIntervalRef.current);
          waveIntervalRef.current = null;
        }
      };
    } else {
      // No preloader (navigated back, repeat visit) — ensure visible and run immediately
      el.style.opacity = '1';
      runScramble();
      return () => {
        if (waveIntervalRef.current) {
          clearInterval(waveIntervalRef.current);
          waveIntervalRef.current = null;
        }
      };
    }
  }, [reduced]);

  function handleNameInteraction() {
    if (startWaveRef.current) startWaveRef.current();
  }

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section id="hero" className="relative min-h-screen flex flex-col md:flex-row overflow-hidden">
      {/* WarpField Three.js background — z-index 0, pointer-events none */}
      <WarpField />

      {/* Dark/light scrim for text legibility */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: 'var(--warpfield-scrim)',
        }}
      />

      {/* Left side */}
      <div className="flex-1 flex flex-col justify-center px-5 sm:px-6 md:px-16 pt-24 md:pt-20 pb-10 md:pb-12 z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 border border-[var(--accent-dim)] bg-[var(--accent-dim)] rounded-full px-3 py-1 mb-6 w-fit">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
          <span className="text-xs text-[var(--accent)] font-medium">AVAILABLE FOR INTERNSHIPS</span>
        </div>

        {/* Name — wave triggers on mouse enter (desktop) and touch start (mobile) */}
        <h1
          ref={nameRef}
          className="text-[clamp(3rem,12vw,8rem)] font-display leading-[0.9] text-[var(--text)] mb-4"
          style={{ fontFamily: 'var(--font-display)', opacity: 0 }}
          onMouseEnter={handleNameInteraction}
          onTouchStart={handleNameInteraction}
        >
          HARSHIT SHAW
        </h1>

        {/* Role typewriter */}
        <div className="h-8 mb-4 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={roleIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-lg text-[var(--accent)]"
            >
              {profile.roles[roleIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Tagline */}
        <p className="text-[var(--text-muted)] max-w-lg mb-8 leading-relaxed">{profile.tagline}</p>

        {/* Buttons */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Button onClick={() => scrollToSection('projects')}>View My Work</Button>
          <Button variant="outline" href={profile.resume} target="_blank" rel="noopener noreferrer">Download Resume</Button>
        </div>

        {/* Stats */}
        <HeroStats />

        {/* Terminal */}
        <div className="mt-10">
          <HeroTerminal />
        </div>
      </div>

      {/* Section dots */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-3 z-20">
        {SECTION_DOTS.map(dot => (
          <button
            key={dot.id}
            onClick={() => scrollToSection(dot.id)}
            aria-label={`Scroll to section ${dot.label}`}
            className="flex flex-col items-center gap-1 group"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                activeSection === dot.id ? 'bg-[var(--accent)] scale-125' : 'bg-[var(--border)]'
              }`}
            />
            <span className="text-[9px] font-mono text-[var(--text-muted)] group-hover:text-[var(--accent)]" style={{ fontFamily: 'var(--font-mono)' }}>
              {dot.label}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
