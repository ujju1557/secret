import { useEffect, useState } from 'react';
import { ArrowDown, Play } from 'lucide-react';
import type { SiteSettings } from '../types.ts';

interface HeroSectionProps {
  settings: SiteSettings;
  onNavigate: (sectionId: string) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_cinematic_poetry_1798720792187.jpg';

export function HeroSection({ settings, onNavigate }: HeroSectionProps) {
  const [scrollY, setScrollY] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleScroll = () => {
      if (window.scrollY < window.innerHeight * 1.2) {
        setScrollY(window.scrollY);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const parallaxOffset = Math.min(scrollY * 0.18, 120);

  return (
    <section
      id="top"
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#101014]"
    >
      {/* Background cinematic visual with subtle parallax */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ transform: `translate3d(0, ${parallaxOffset}px, 0) scale(1.06)` }}
      >
        {!imageError ? (
          <img
            src={HERO_IMAGE}
            alt="Candlelit wooden writing desk with fountain pen and parchment paper beside a rain-streaked window"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center opacity-75"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#101014] via-[#3D1E2A]/60 to-[#101014]" />
        )}
      </div>

      {/* Measured contrast scrims */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#101014]/95 via-[#101014]/72 to-[#101014]/25 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101014] via-transparent to-[#101014]/55 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(84,43,58,0.28),transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 editorial-grain pointer-events-none" />

      {/* Spacer for fixed header */}
      <div className="h-24 shrink-0" />

      {/* Focal Editorial Typography */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 md:px-10 py-14 md:py-20">
        <div className="max-w-3xl animate-hero-in">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px w-10 bg-[#C5A46D]" aria-hidden="true" />
            <span className="text-xs tracking-[0.28em] text-[#C5A46D] font-medium">
              {settings.brandSubtitle || 'BY AARUSH'}
            </span>
          </div>

          <h1 className="font-editorial text-balance-heading text-[clamp(3.25rem,7.2vw,6.25rem)] leading-[0.98] font-medium text-[#F8F5F0] tracking-tight">
            {settings.brandName || 'FEELopedia'}
          </h1>

          <p className="mt-6 font-editorial italic text-[clamp(1.5rem,3vw,2.5rem)] leading-[1.2] text-[#E9DCCB] text-balance-heading">
            &ldquo;{settings.tagline}&rdquo;
          </p>

          <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-[#E9DCCB]/80">
            {settings.heroSupportingText}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('videos')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Explore My Videos
            </button>

            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center px-7 py-3.5 text-sm font-medium text-[#F8F5F0] border border-[#E9DCCB]/30 hover:border-[#C5A46D] hover:text-[#C5A46D] rounded-full transition-colors cursor-pointer whitespace-nowrap"
            >
              About Aarush
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center px-4 py-3.5 text-sm font-medium text-[#E9DCCB]/85 hover:text-[#C5A46D] underline underline-offset-8 decoration-[#E9DCCB]/25 hover:decoration-[#C5A46D] transition-colors cursor-pointer whitespace-nowrap"
            >
              Get In Touch
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 md:px-10 pb-8 flex items-center justify-between text-xs text-[#E9DCCB]/60">
        <span className="hidden sm:inline tracking-wide">
          Hindi poetry · Emotional storytelling · Voiceovers
        </span>
        <button
          type="button"
          onClick={() => onNavigate('about')}
          aria-label="Scroll to About section"
          className="inline-flex items-center gap-2 text-[#E9DCCB]/75 hover:text-[#C5A46D] transition-colors cursor-pointer"
        >
          <span>Scroll</span>
          <ArrowDown className="w-4 h-4 animate-scroll-cue" />
        </button>
      </div>
    </section>
  );
}
