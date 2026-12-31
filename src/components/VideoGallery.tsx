import { useMemo, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { ChannelSnapshot, YouTubeVideo } from '../types.ts';

interface VideoGalleryProps {
  channel: ChannelSnapshot;
  onSelectVideo: (video: YouTubeVideo) => void;
}

type GalleryTab = 'latest' | 'popular' | 'shorts' | 'poetry' | 'stories';

function VideoThumbnail({ video }: { video: YouTubeVideo }) {
  const [failed, setFailed] = useState(false);

  if (failed || !video.thumbnailUrl) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#3D1E2A] via-[#1C1720] to-[#101014] flex flex-col items-center justify-center p-6 text-center">
        <Play className="w-8 h-8 text-[#C5A46D] mb-2 opacity-80" />
        <p className="font-editorial text-sm text-[#E9DCCB]/80 line-clamp-2">
          {video.title}
        </p>
      </div>
    );
  }

  return (
    <img
      src={video.thumbnailUrl}
      alt={video.title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
    />
  );
}

export function VideoGallery({ channel, onSelectVideo }: VideoGalleryProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('latest');
  const [showAll, setShowAll] = useState(false);

  const tabs = useMemo(() => {
    const videos = channel.videos;
    const list: Array<{ id: GalleryTab; label: string; count: number }> = [];
    if (videos.length > 0) {
      list.push({ id: 'latest', label: 'Latest Videos', count: videos.length });
      list.push({ id: 'popular', label: 'Popular Videos', count: videos.length });
    }
    const shortsCount = videos.filter((v) => v.isShort).length;
    if (shortsCount > 0) {
      list.push({ id: 'shorts', label: 'YouTube Shorts', count: shortsCount });
    }
    const poetryCount = videos.filter((v) => v.category === 'poetry').length;
    if (poetryCount > 0) {
      list.push({ id: 'poetry', label: 'Poetry & Shayari', count: poetryCount });
    }
    const storiesCount = videos.filter((v) => v.category === 'stories').length;
    if (storiesCount > 0) {
      list.push({ id: 'stories', label: 'Emotional Stories', count: storiesCount });
    }
    return list;
  }, [channel.videos]);

  const filteredVideos = useMemo(() => {
    const copy = [...channel.videos];
    if (activeTab === 'popular') {
      return copy.sort((a, b) => (b.viewCount ?? 0) - (a.viewCount ?? 0));
    }
    if (activeTab === 'shorts') {
      return copy.filter((v) => v.isShort);
    }
    if (activeTab === 'poetry') {
      return copy.filter((v) => v.category === 'poetry');
    }
    if (activeTab === 'stories') {
      return copy.filter((v) => v.category === 'stories');
    }
    // Latest: featured first, then newest
    return copy.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }, [channel.videos, activeTab]);

  const displayedVideos = showAll ? filteredVideos : filteredVideos.slice(0, 6);

  return (
    <section
      id="videos"
      className="relative bg-[#141419] text-[#F8F5F0] py-24 md:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E9DCCB]/10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-[#C5A46D] font-medium">
              Watch &amp; Listen
            </p>
            <h2 className="mt-3 font-editorial text-balance-heading text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.06] font-medium text-[#F8F5F0]">
              Featured Videos &amp; Shorts
            </h2>
            <p className="mt-4 text-base text-[#E9DCCB]/75 leading-relaxed">
              Every voiceover, poem, and story pulled directly from the Feelopedia by Aarush
              channel. Select any piece to watch right here.
            </p>
          </div>

          <a
            href={channel.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#C5A46D] hover:text-[#E9DCCB] transition-colors whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            Open YouTube Channel
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Category Filter Tabs (shown only when matching videos exist) */}
        {tabs.length > 0 && (
          <div
            role="tablist"
            aria-label="Video categories"
            className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setShowAll(false);
                  }}
                  className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#C5A46D] text-[#101014]'
                      : 'text-[#E9DCCB]/75 hover:text-[#F8F5F0] hover:bg-[#F8F5F0]/8 border border-[#E9DCCB]/15'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Video Grid */}
        {displayedVideos.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedVideos.map((video) => {
              const pubDate = new Date(video.publishedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <article
                  key={video.id}
                  className="group flex flex-col bg-[#1A1A21] rounded-2xl overflow-hidden border border-[#E9DCCB]/10 hover:border-[#C5A46D]/45 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    aria-label={`Play ${video.title}`}
                    className="relative aspect-video w-full overflow-hidden bg-[#101014] cursor-pointer text-left"
                  >
                    <VideoThumbnail video={video} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101014]/75 via-[#101014]/15 to-transparent group-hover:from-[#101014]/60 transition-colors" />

                    {/* Centered refined Play Button */}
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-[#101014]/75 border border-[#C5A46D]/75 text-[#F8F5F0] flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#C5A46D] group-hover:text-[#101014]">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </span>
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#E9DCCB]/55 tabular-nums">
                        <span>{pubDate}</span>
                        {video.viewCount !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{video.viewCount.toLocaleString('en-IN')} views</span>
                          </>
                        )}
                        {video.isShort && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Short</span>
                          </>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-editorial text-xl leading-snug text-[#F8F5F0] group-hover:text-[#C5A46D] transition-colors line-clamp-2">
                        <button
                          type="button"
                          onClick={() => onSelectVideo(video)}
                          className="text-left cursor-pointer"
                        >
                          {video.title}
                        </button>
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-[#E9DCCB]/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectVideo(video)}
                        className="text-xs font-medium text-[#C5A46D] hover:text-[#E9DCCB] transition-colors cursor-pointer"
                      >
                        Play here
                      </button>
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#E9DCCB]/65 hover:text-[#F8F5F0] transition-colors"
                      >
                        YouTube
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-12 py-16 text-center border border-[#E9DCCB]/12 rounded-2xl">
            <p className="font-editorial text-2xl text-[#E9DCCB]">
              Videos are syncing from YouTube.
            </p>
            <a
              href={channel.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-[#C5A46D] hover:underline"
            >
              Visit Feelopedia by Aarush on YouTube
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* View All Videos / Toggle */}
        {filteredVideos.length > 6 && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-8 py-3.5 text-sm font-medium text-[#F8F5F0] border border-[#E9DCCB]/30 hover:border-[#C5A46D] hover:text-[#C5A46D] rounded-full transition-colors cursor-pointer"
            >
              {showAll
                ? 'Show Fewer Videos'
                : `View All Videos (${filteredVideos.length})`}
            </button>
          </div>
        )}

        {/* Playlists Section (rendered only if YouTube API returned playlists) */}
        {channel.playlists.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[#E9DCCB]/10">
            <h3 className="font-editorial text-2xl md:text-3xl text-[#F8F5F0] mb-8">
              Curated Playlists
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {channel.playlists.map((pl) => (
                <a
                  key={pl.id}
                  href={pl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-xl bg-[#1A1A21] border border-[#E9DCCB]/10 hover:border-[#C5A46D]/45 transition-colors flex flex-col justify-between gap-2"
                >
                  <p className="font-editorial text-xl text-[#F8F5F0]">{pl.title}</p>
                  <p className="text-xs text-[#E9DCCB]/60 tabular-nums">
                    {pl.itemCount} videos · Open on YouTube
                  </p>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
