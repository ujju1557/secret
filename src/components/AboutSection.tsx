import { useState } from 'react';
import type { SiteSettings } from '../types.ts';

interface AboutSectionProps {
  settings: SiteSettings;
}

const ABOUT_IMAGE = '/src/assets/images/about_writer_desk_1798720792796.jpg';

const THEMES = [
  'Emotional Hindi Poetry',
  'Love & Relationships',
  'Heartbreak & Memories',
  'Life Lessons',
  'Human Emotions',
  'Meaningful Storytelling',
];

export function AboutSection({ settings }: AboutSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      className="relative bg-[#F4ECE1] text-[#101014] py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Editorial Photograph Column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative overflow-hidden rounded-2xl bg-[#E9DCCB] flex-1 min-h-[400px] lg:min-h-[540px]">
              {!imageError ? (
                <img
                  src={ABOUT_IMAGE}
                  alt="Quiet wooden writing desk beside a rain-streaked window with open poetry journal and clay teacup"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#542B3A] to-[#101014] text-[#E9DCCB] p-8 text-center">
                  <p className="font-editorial italic text-2xl">
                    &ldquo;Every silence carries a story.&rdquo;
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101014]/35 via-transparent to-transparent pointer-events-none" />
            </div>
            <p className="mt-3 text-xs text-[#542B3A]/80 font-editorial italic">
              {settings.aboutLocationNote}
            </p>
          </div>

          {/* Editorial Copy Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-3 text-xs tracking-[0.2em] text-[#542B3A] font-medium">
              <span>About Aarush</span>
              <span aria-hidden="true">·</span>
              <span>Feelopedia</span>
            </div>

            <h2 className="mt-4 font-editorial text-balance-heading text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.08] font-medium text-[#101014]">
              {settings.aboutHeading}
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-[#2a2326] max-w-2xl font-medium">
              {settings.aboutIntro}
            </p>

            <div className="mt-6 space-y-4 text-base leading-[1.8] text-[#3a3135] max-w-2xl">
              {settings.aboutParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Subtle Devanagari Pull Quote */}
            <blockquote className="mt-9 py-6 border-y border-[#101014]/15 max-w-2xl">
              <p className="font-hindi text-xl md:text-2xl leading-relaxed text-[#542B3A]">
                &ldquo;हर चुप मुस्कान, हर दिल की खामोशी — यहाँ सब महसूस होगा।&rdquo;
              </p>
            </blockquote>

            {/* Unboxed Editorial Focus Index */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 max-w-2xl">
              {THEMES.map((theme, index) => (
                <div
                  key={theme}
                  className="flex items-baseline gap-3 py-1.5 border-b border-[#101014]/10 text-sm text-[#2a2326]"
                >
                  <span className="font-editorial text-sm text-[#542B3A] tabular-nums">
                    0{index + 1}.
                  </span>
                  <span>{theme}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
