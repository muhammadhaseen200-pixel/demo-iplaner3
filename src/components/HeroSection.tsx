import React from 'react';
import { ArrowDownRight, Box } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  onNavigate?: (selector: string) => void;
  parallaxRef?: React.RefObject<HTMLDivElement | null>;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, parallaxRef }) => {
  const scrollToSection = (selector: string) => {
    if (onNavigate) {
      onNavigate(selector);
    } else {
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#000000] pt-28 pb-10 sm:pt-32 sm:pb-12"
    >
      {/* Subtle architectural radial studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 48% at 50% 42%, rgba(255,255,255,0.06) 0%, rgba(161,161,170,0.02) 45%, rgba(5,5,5,0) 78%)',
        }}
      />

      {/* Editorial Copy Block */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-6 text-center">
        <p className="mb-5 text-xs font-medium uppercase tracking-[0.28em] text-zinc-400">
          Phone Store Flagship Showcase · Demonstration Experience
        </p>

        <h1
          className="max-w-4xl font-[family-name:var(--font-display)] text-5xl font-semibold leading-[0.98] tracking-[-0.03em] text-silver-gradient sm:text-7xl lg:text-[5.5rem]"
          style={{ textWrap: 'balance' }}
        >
          THE FUTURE.
          <br />
          IN YOUR HANDS.
        </h1>

        <p className="mt-6 max-w-xl text-base font-normal leading-relaxed text-zinc-400 sm:text-lg">
          Discover a different dimension of iPhone.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton
            type="button"
            onClick={() => scrollToSection('#collection')}
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-xs font-semibold uppercase tracking-[0.16em] text-[#050505] transition-colors duration-200 hover:bg-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>EXPLORE COLLECTION</span>
            <ArrowDownRight className="h-4 w-4" />
          </MagneticButton>

          <MagneticButton
            type="button"
            onClick={() => scrollToSection('#studio-3d')}
            className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.03] px-7 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Box className="h-4 w-4 text-zinc-300" />
            <span>DISCOVER iPHONE</span>
          </MagneticButton>
        </div>
      </div>

      {/* Photorealistic Hero Hardware (Synchronized directly to Lenis scroll frame) */}
      <div
        ref={parallaxRef}
        className="relative z-10 mx-auto mt-8 w-full max-w-5xl px-4 sm:mt-10 sm:px-8 will-change-transform"
      >
        <div className="relative overflow-hidden rounded-2xl bg-[#000000]">
          <img
            src={HERO_IMAGE}
            alt="Official iPhone 18 Pro Max lineup illuminated in studio lighting"
            referrerPolicy="no-referrer"
            decoding="async"
            fetchPriority="high"
            className="mx-auto aspect-[16/9] w-full object-contain object-center"
          />
          {/* Seamless edge vignette blending into #000000 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 88% 82% at 50% 50%, transparent 58%, #000000 100%)',
            }}
          />
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <div className="relative z-10 mt-6 flex flex-col items-center gap-2.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-500">
          Scroll to Explore
        </span>
        <div className="relative h-9 w-[1px] overflow-hidden bg-white/15" aria-hidden="true">
          <div className="animate-scroll-beam h-1/2 w-full bg-gradient-to-b from-transparent via-white to-transparent" />
        </div>
      </div>
    </section>
  );
};
