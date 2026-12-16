'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { profile } from '@/data/profile';
import { useReducedMotion } from '@/lib/useReducedMotion';
import HeroTerminal from './HeroTerminal';
import HeroStats from './HeroStats';
import { WarpVariantSwitcher } from './WarpField';
import type { WarpVariant } from './WarpField';

const WarpField = dynamic(() => import('@/components/hero/WarpField'), { ssr: false });

export default function HeroSection() {
  const reduced = useReducedMotion();
  const router = useRouter();
  const nameRef = useRef<HTMLHeadingElement>(null);
  const [roleIdx, setRoleIdx] = useState(0);
  const [warpVariant, setWarpVariant] = useState<WarpVariant>('HYPERSPACE');

  // Wave animation refs
  const waveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isWavingRef = useRef(false);
  const startWaveRef = useRef<(() => void) | null>(null);

  // Role cycling
  useEffect(() => {
    const t = setInterval(() => setRoleIdx(i => (i + 1) % profile.roles.length), 2500);
    return () => clearInterval(t);
  }, []);

  // If reduced motion, skip scramble but ensure heading is visible
  useEffect(() => {
    if (!reduced || !nameRef.current) return;
    nameRef.current.style.opacity = '1';
  }, [reduced]);

  // Set up the triggerWave function and store it in startWaveRef
  useEffect(() => {
    function triggerWave() {
      if (isWavingRef.current) return;
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
    return () => { startWaveRef.current = null; };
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
        if (letters.length) gsap.killTweensOf(letters);
      }
    };
  }, []);

  // Name scramble
  useEffect(() => {
    if (reduced || !nameRef.current) return;

    const finalText = 'HARSHIT SHAW';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%';
    const el = nameRef.current;

    function startAutoWave() {
      if (waveIntervalRef.current) clearInterval(waveIntervalRef.current);
      waveIntervalRef.current = setInterval(() => {
        if (startWaveRef.current) startWaveRef.current();
      }, 4500);
    }

    function buildLetterSpans() {
      if (!el) return;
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
      startAutoWave();
    }

    function runScramble() {
      if (!el) return;
      let frame = 0;
      const total = 30;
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
          buildLetterSpans();
        }
      }, 50);
    }

    const preloaderInDom = !!document.querySelector('.pl-root');

    if (preloaderInDom) {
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

  return (
    <section id="hero" className="relative min-h-screen flex flex-col md:flex-row overflow-hidden">
      {/* WarpField Three.js background — z-index 0, pointer-events none */}
      <WarpField
        hideSwitcher
        activeVariant={warpVariant}
        onVariantChange={setWarpVariant}
      />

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

      {/* Left content column */}
      <div className="flex-1 flex flex-col justify-center px-5 sm:px-6 md:px-16 pt-24 md:pt-20 pb-10 md:pb-12 z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 border border-[var(--accent-dim)] bg-[var(--accent-dim)] rounded-full px-3 py-1 mb-6 w-fit">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
          <span className="text-xs font-medium" style={{ color: '#ffffff' }}>BUILDING • LEARNING • INNOVATING</span>
        </div>

        {/* Name */}
        <h1
          ref={nameRef}
          className="text-[clamp(3rem,12vw,8rem)] font-display leading-[0.9] mb-4"
          style={{ fontFamily: 'var(--font-display)', opacity: 0, color: '#ffffff' }}
          onMouseEnter={handleNameInteraction}
          onTouchStart={handleNameInteraction}
        >
          HARSHIT SHAW
        </h1>

        {/* Role typewriter */}
        <div className="mb-4 overflow-hidden" style={{ minHeight: '2rem' }}>
          <AnimatePresence mode="wait">
            <motion.p
              key={roleIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-lg"
              style={{ color: 'var(--accent)' }}
            >
              {profile.roles[roleIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Description */}
        <p className="max-w-lg mb-8 leading-relaxed" style={{ color: '#ffffff' }}>{profile.tagline}</p>

        {/* Buttons */}
        <div className="flex flex-wrap gap-4 mb-8">
          <button
            onClick={() => router.push('/projects')}
            className="hero-view-work-btn"
            aria-label="View my work"
            onPointerDown={(e) => {
              const btn = e.currentTarget;
              btn.classList.add('hero-view-work-btn--tapped');
              setTimeout(() => btn.classList.remove('hero-view-work-btn--tapped'), 600);
            }}
          >
            View My Work
          </button>
        </div>

        {/* Stats */}
        <HeroStats />

        {/* Terminal */}
        <div className="mt-10">
          <HeroTerminal />
        </div>

        {/* Variant switcher — mobile only, below terminal */}
        <div className="mt-6 md:hidden">
          <WarpVariantSwitcher activeVariant={warpVariant} onVariantChange={setWarpVariant} />
        </div>
      </div>

      {/* Variant switcher — desktop only, right side absolute */}
      <div
        className="hidden md:flex"
        style={{
          position: 'absolute',
          right: 16,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 50,
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 8,
          pointerEvents: 'auto',
        }}
      >
        <WarpVariantSwitcher activeVariant={warpVariant} onVariantChange={setWarpVariant} />
      </div>
    </section>
  );
}
