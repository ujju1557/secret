import { useEffect, useRef, useState } from 'react';
import type { ChannelSnapshot } from '../types.ts';

interface StatsSectionProps {
  channel: ChannelSnapshot;
}

function useAnimatedCount(target: number | null, active: boolean, duration = 1200): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target === null || !active) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, duration]);

  return value;
}

function formatChannelAge(publishedAt: string): string {
  const start = new Date(publishedAt);
  if (Number.isNaN(start.getTime())) return 'Active';
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years <= 0) {
    return `${Math.max(1, months)} mo`;
  }
  if (months === 0) {
    return `${years} yr${years > 1 ? 's' : ''}`;
  }
  return `${years} yr ${months} mo`;
}

export function StatsSection({ channel }: StatsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const subs = useAnimatedCount(channel.subscriberCount, visible);
  const views = useAnimatedCount(channel.totalViews, visible);
  const videos = useAnimatedCount(channel.totalVideos, visible);
  const ageText = formatChannelAge(channel.publishedAt);
  const joinedYear = new Date(channel.publishedAt).getFullYear();

  const items: Array<{ label: string; value: string; note: string }> = [];

  if (channel.subscriberCount !== null) {
    items.push({
      label: 'Subscribers',
      value: subs.toLocaleString('en-IN'),
      note: 'Community on YouTube',
    });
  }
  if (channel.totalViews !== null) {
    items.push({
      label: 'Total Views',
      value: views.toLocaleString('en-IN'),
      note: 'Across published works',
    });
  }
  if (channel.totalVideos !== null) {
    items.push({
      label: 'Total Videos',
      value: videos.toLocaleString('en-IN'),
      note: 'Shorts & full narrations',
    });
  }
  items.push({
    label: 'Channel Age',
    value: ageText,
    note: Number.isFinite(joinedYear) ? `Writing since ${joinedYear}` : 'Verified channel history',
  });

  const lastSynced = new Date(channel.lastSyncedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Channel statistics"
      className="relative bg-[#101014] text-[#F8F5F0] py-20 md:py-24 border-y border-[#E9DCCB]/10"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs tracking-[0.2em] text-[#C5A46D] font-medium">
              Verified Channel Journey
            </p>
            <h2 className="mt-2 font-editorial text-3xl md:text-4xl font-medium text-[#F8F5F0]">
              Words That Found Their People
            </h2>
          </div>
          <p className="text-xs text-[#E9DCCB]/55 tabular-nums">
            {channel.handle} · Last updated {lastSynced}
          </p>
        </div>

        <div
          className={`grid grid-cols-2 ${
            items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          } gap-x-8 gap-y-10`}
        >
          {items.map((stat) => (
            <div
              key={stat.label}
              className="pt-6 border-t border-[#C5A46D]/30"
            >
              <p className="font-editorial text-[clamp(2.25rem,4vw,3.5rem)] leading-none font-medium text-[#E9DCCB] tabular-nums">
                {stat.value}
              </p>
              <p className="mt-3 text-sm font-medium text-[#F8F5F0]">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-[#E9DCCB]/55">
                {stat.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
