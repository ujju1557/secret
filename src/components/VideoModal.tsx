import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { YouTubeVideo } from '../types.ts';

interface VideoModalProps {
  video: YouTubeVideo | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [video, onClose]);

  if (!video) return null;

  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
    video.id,
  )}?autoplay=1&rel=0&modestbranding=1`;

  const formattedDate = new Date(video.publishedAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-[#101014]/92 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative w-full max-w-4xl bg-[#17171D] border border-[#E9DCCB]/15 rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 md:px-6 py-4 border-b border-[#E9DCCB]/10">
          <div className="min-w-0">
            <h3
              id="video-modal-title"
              className="font-editorial text-xl md:text-2xl text-[#F8F5F0] truncate"
            >
              {video.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#E9DCCB]/60 tabular-nums">
              <span>{formattedDate}</span>
              {video.viewCount !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{video.viewCount.toLocaleString('en-IN')} views</span>
                </>
              )}
              {video.isShort && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>YouTube Short</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[#E9DCCB]/80 hover:text-[#F8F5F0] hover:bg-[#F8F5F0]/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative w-full aspect-video bg-black shrink-0">
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        </div>

        <div className="px-5 md:px-6 py-4 overflow-y-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#E9DCCB]/75 leading-relaxed line-clamp-3">
            {video.description || 'Watch this story on Feelopedia by Aarush.'}
          </p>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            Watch on YouTube
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
