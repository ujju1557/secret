import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { PoemEntry, PoetryCategory } from '../types.ts';

interface PoetrySectionProps {
  poems: PoemEntry[];
  onReadPoem: (poem: PoemEntry) => void;
}

const CATEGORIES: Array<'All' | PoetryCategory> = [
  'All',
  'Love',
  'Heartbreak',
  'Life',
  'Memories',
  'Relationships',
  'Unspoken Feelings',
];

const MOOD_IMAGES: Partial<Record<PoetryCategory, { src: string; alt: string }>> = {
  Love: {
    src: '/src/assets/images/poetry_love_mood_1798720794510.jpg',
    alt: 'Warm linen and ceramic cups with dried burgundy rose petals at twilight',
  },
  Heartbreak: {
    src: '/src/assets/images/poetry_rain_memories_1798720793242.jpg',
    alt: 'Rain streaks across dark glass reflecting amber light beside a sealed envelope',
  },
  Memories: {
    src: '/src/assets/images/poetry_rain_memories_1798720793242.jpg',
    alt: 'Rain-lit window with a quiet keepsake envelope',
  },
  Life: {
    src: '/src/assets/images/poetry_life_reflection_1798720795073.jpg',
    alt: 'Lone wooden boat resting on calm river water at golden dusk',
  },
  Relationships: {
    src: '/src/assets/images/poetry_love_mood_1798720794510.jpg',
    alt: 'Two ceramic teacups beside a sunlit evening window',
  },
  'Unspoken Feelings': {
    src: '/src/assets/images/poetry_life_reflection_1798720795073.jpg',
    alt: 'Still dusk river with distant glowing lamps',
  },
};

function getCardThemeClasses(theme: PoemEntry['moodTheme']) {
  switch (theme) {
    case 'midnight':
      return 'bg-[#101014] text-[#F8F5F0] border-[#E9DCCB]/12 hover:border-[#C5A46D]/45';
    case 'burgundy':
      return 'bg-[#3D1E2A] text-[#F8F5F0] border-[#E9DCCB]/12 hover:border-[#C5A46D]/45';
    case 'gold':
      return 'bg-[#F8F5F0] text-[#101014] border-[#C5A46D]/40 hover:border-[#542B3A]/50';
    case 'parchment':
    default:
      return 'bg-[#F8F5F0] text-[#101014] border-[#101014]/12 hover:border-[#542B3A]/45';
  }
}

export function PoetrySection({ poems, onReadPoem }: PoetrySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | PoetryCategory>('All');
  const [activePoem, setActivePoem] = useState<PoemEntry | null>(null);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return poems;
    return poems.filter((p) => p.category === selectedCategory);
  }, [poems, selectedCategory]);

  useEffect(() => {
    if (!activePoem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePoem(null);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activePoem]);

  const handleOpenPoem = (poem: PoemEntry) => {
    setActivePoem(poem);
    setCopied(false);
    onReadPoem(poem);
  };

  const handleCopy = async () => {
    if (!activePoem) return;
    try {
      await navigator.clipboard.writeText(
        `${activePoem.title}\n\n${activePoem.content}\n\n— Feelopedia by Aarush`,
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <section
      id="poetry"
      className="relative bg-[#E9DCCB] text-[#101014] py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Section header */}
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.2em] text-[#542B3A] font-medium">
            Written Works &amp; Thoughts
          </p>
          <h2 className="mt-3 font-editorial text-balance-heading text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.06] font-medium text-[#101014]">
            Poetry &amp; Quiet Reflections
          </h2>
          <p className="mt-4 text-base text-[#3a3135] leading-relaxed">
            Original Hindi poetry and thoughts written from everyday emotions—love, silence,
            distance, family, and healing.
          </p>
        </div>

        {/* Category mood strip */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              cat: 'Love' as PoetryCategory,
              title: 'Love & Tenderness',
              img: MOOD_IMAGES.Love!.src,
              alt: MOOD_IMAGES.Love!.alt,
            },
            {
              cat: 'Memories' as PoetryCategory,
              title: 'Heartbreak & Memories',
              img: MOOD_IMAGES.Memories!.src,
              alt: MOOD_IMAGES.Memories!.alt,
            },
            {
              cat: 'Life' as PoetryCategory,
              title: 'Life & Unspoken Thoughts',
              img: MOOD_IMAGES.Life!.src,
              alt: MOOD_IMAGES.Life!.alt,
            },
          ].map((item) => (
            <button
              key={item.cat}
              type="button"
              onClick={() => setSelectedCategory(item.cat)}
              className="group relative h-44 rounded-2xl overflow-hidden text-left cursor-pointer"
            >
              <img
                src={item.img}
                alt={item.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101014]/82 via-[#101014]/35 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5">
                <p className="text-xs text-[#C5A46D]">Read chapter</p>
                <p className="font-editorial text-2xl text-[#F8F5F0] mt-0.5">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Interactive filter bar */}
        <div
          role="tablist"
          aria-label="Poetry categories"
          className="mt-12 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#542B3A] text-[#F8F5F0]'
                    : 'text-[#3a3135] hover:text-[#101014] hover:bg-[#101014]/8 border border-[#101014]/15'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Editorial Poetry Cards */}
        {filtered.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((poem) => {
              const isDark = poem.moodTheme === 'midnight' || poem.moodTheme === 'burgundy';
              const isHindi = poem.language === 'Hindi';

              return (
                <article
                  key={poem.id}
                  onClick={() => handleOpenPoem(poem)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenPoem(poem);
                    }
                  }}
                  className={`rounded-2xl p-7 border transition-all duration-300 flex flex-col justify-between min-h-[290px] cursor-pointer hover:-translate-y-1 ${getCardThemeClasses(
                    poem.moodTheme,
                  )}`}
                >
                  <div>
                    <div
                      className={`flex items-center gap-2 text-xs ${
                        isDark ? 'text-[#C5A46D]' : 'text-[#542B3A]'
                      }`}
                    >
                      <span>{poem.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{poem.language}</span>
                    </div>

                    <h3
                      className={`mt-4 text-2xl leading-snug font-medium ${
                        isHindi ? 'font-hindi' : 'font-editorial'
                      }`}
                    >
                      {poem.title}
                    </h3>

                    <p
                      className={`mt-4 text-sm leading-[1.9] line-clamp-4 ${
                        isHindi ? 'font-hindi' : 'font-editorial italic text-base'
                      } ${isDark ? 'text-[#E9DCCB]/85' : 'text-[#3a3135]'}`}
                    >
                      {poem.excerpt}
                    </p>
                  </div>

                  <div
                    className={`mt-8 pt-4 border-t flex items-center justify-between text-xs ${
                      isDark
                        ? 'border-[#E9DCCB]/12 text-[#E9DCCB]/65'
                        : 'border-[#101014]/12 text-[#542B3A]'
                    }`}
                  >
                    <span>Read full poem</span>
                    <span className="tabular-nums">
                      {new Date(poem.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 py-14 text-center rounded-2xl border border-[#101014]/15 bg-[#F4ECE1]">
            <p className="font-editorial text-2xl text-[#101014]">
              No poetry published in this category yet.
            </p>
          </div>
        )}
      </div>

      {/* Poem Reader Modal */}
      {activePoem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="poem-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#101014]/90 backdrop-blur-md"
          onClick={() => setActivePoem(null)}
        >
          <div
            className="animate-modal-in w-full max-w-2xl max-h-[88vh] bg-[#F8F5F0] text-[#101014] rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-7 py-5 border-b border-[#101014]/10">
              <div>
                <p className="text-xs text-[#542B3A]">
                  {activePoem.category} · {activePoem.language}
                </p>
                <h3
                  id="poem-modal-title"
                  className={`mt-1 text-2xl md:text-3xl font-medium ${
                    activePoem.language === 'Hindi' ? 'font-hindi' : 'font-editorial'
                  }`}
                >
                  {activePoem.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Close poem reader"
                onClick={() => setActivePoem(null)}
                className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[#101014]/70 hover:bg-[#101014]/8 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-7 md:px-10 py-8 overflow-y-auto">
              <div
                className={`whitespace-pre-line text-lg md:text-xl leading-[2] text-[#221c1e] ${
                  activePoem.language === 'Hindi' ? 'font-hindi' : 'font-editorial'
                }`}
              >
                {activePoem.content}
              </div>

              <p className="mt-8 pt-5 border-t border-[#101014]/10 font-editorial italic text-sm text-[#542B3A]">
                — Feelopedia by Aarush
              </p>
            </div>

            <div className="px-7 py-4 border-t border-[#101014]/10 bg-[#F4ECE1] flex items-center justify-between gap-4">
              <span className="text-xs text-[#542B3A]/80 tabular-nums">
                {new Date(activePoem.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-medium text-[#F8F5F0] bg-[#542B3A] hover:bg-[#3D1E2A] rounded-full transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Poem
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
