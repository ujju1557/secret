import { getStore, saveStore } from './store.ts';
import type {
  ChannelSnapshot,
  VideoCategory,
  YouTubePlaylist,
  YouTubeVideo,
} from './types.ts';

const DEFAULT_CHANNEL_ID = 'UCVL-aCds1ozNvjFNzcrMvwQ';
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

function cleanVideoTitle(raw: string): string {
  return decodeXmlEntities(raw)
    .replace(/\s*#[\w\u0900-\u097F]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyVideo(title: string, description: string, url: string): {
  category: VideoCategory;
  isShort: boolean;
} {
  const combined = `${title} ${description}`.toLowerCase();
  const isShort =
    url.includes('/shorts/') ||
    combined.includes('#shorts') ||
    combined.includes('#short');

  if (
    combined.includes('story') ||
    combined.includes('kahani') ||
    combined.includes('beti vs bahu') ||
    combined.includes('diwali') ||
    combined.includes('life lesson') ||
    combined.includes('effort vs attention')
  ) {
    return { category: 'stories', isShort };
  }

  if (
    combined.includes('poetry') ||
    combined.includes('shayari') ||
    combined.includes('poem') ||
    combined.includes('love') ||
    combined.includes('chup') ||
    combined.includes('malaal') ||
    combined.includes('ego')
  ) {
    return { category: 'poetry', isShort };
  }

  return { category: 'general', isShort };
}

function isValidChannelId(id: string): boolean {
  return /^UC[a-zA-Z0-9_-]{20,26}$/.test(id);
}

async function fetchViaYouTubeDataApi(
  channelId: string,
  apiKey: string,
  featuredIds: string[],
): Promise<{ snapshot: ChannelSnapshot | null; quotaExceeded: boolean }> {
  const channelUrl = new URL('https://www.googleapis.com/youtube/v3/channels');
  channelUrl.searchParams.set('part', 'snippet,statistics,brandingSettings,contentDetails');
  channelUrl.searchParams.set('id', channelId);
  channelUrl.searchParams.set('key', apiKey);

  const chRes = await fetch(channelUrl.toString(), { signal: AbortSignal.timeout(8000) });
  if (chRes.status === 403 || chRes.status === 429) {
    const bodyText = await chRes.text();
    if (bodyText.includes('quotaExceeded') || chRes.status === 429) {
      return { snapshot: null, quotaExceeded: true };
    }
    throw new Error('YouTube API request denied');
  }
  if (!chRes.ok) {
    throw new Error(`YouTube API returned ${chRes.status}`);
  }

  const chJson = (await chRes.json()) as {
    items?: Array<{
      id: string;
      snippet: {
        title: string;
        customUrl?: string;
        description: string;
        publishedAt: string;
        country?: string;
        thumbnails?: { high?: { url: string }; medium?: { url: string } };
      };
      statistics?: {
        subscriberCount?: string;
        viewCount?: string;
        videoCount?: string;
        hiddenSubscriberCount?: boolean;
      };
      brandingSettings?: {
        image?: { bannerExternalUrl?: string };
      };
      contentDetails?: {
        relatedPlaylists?: { uploads?: string };
      };
    }>;
  };

  const item = chJson.items?.[0];
  if (!item) return { snapshot: null, quotaExceeded: false };

  const uploadsId = item.contentDetails?.relatedPlaylists?.uploads;
  const videos: YouTubeVideo[] = [];

  if (uploadsId) {
    const plItemsUrl = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    plItemsUrl.searchParams.set('part', 'snippet,contentDetails');
    plItemsUrl.searchParams.set('playlistId', uploadsId);
    plItemsUrl.searchParams.set('maxResults', '30');
    plItemsUrl.searchParams.set('key', apiKey);

    const plRes = await fetch(plItemsUrl.toString(), { signal: AbortSignal.timeout(8000) });
    if (plRes.ok) {
      const plJson = (await plRes.json()) as {
        items?: Array<{
          contentDetails?: { videoId?: string };
          snippet?: {
            title?: string;
            description?: string;
            publishedAt?: string;
            thumbnails?: {
              high?: { url: string };
              maxres?: { url: string };
              medium?: { url: string };
            };
          };
        }>;
      };

      const videoIds = (plJson.items ?? [])
        .map((it) => it.contentDetails?.videoId)
        .filter((v): v is string => typeof v === 'string' && v.length > 0);

      const statsMap = new Map<string, { views: number | null; likes: number | null; duration: string | null }>();
      if (videoIds.length > 0) {
        const vUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
        vUrl.searchParams.set('part', 'statistics,contentDetails');
        vUrl.searchParams.set('id', videoIds.join(','));
        vUrl.searchParams.set('key', apiKey);
        const vRes = await fetch(vUrl.toString(), { signal: AbortSignal.timeout(8000) });
        if (vRes.ok) {
          const vJson = (await vRes.json()) as {
            items?: Array<{
              id: string;
              statistics?: { viewCount?: string; likeCount?: string };
              contentDetails?: { duration?: string };
            }>;
          };
          for (const vi of vJson.items ?? []) {
            statsMap.set(vi.id, {
              views: vi.statistics?.viewCount ? Number(vi.statistics.viewCount) : null,
              likes: vi.statistics?.likeCount ? Number(vi.statistics.likeCount) : null,
              duration: vi.contentDetails?.duration ?? null,
            });
          }
        }
      }

      for (const entry of plJson.items ?? []) {
        const id = entry.contentDetails?.videoId;
        if (!id) continue;
        const rawTitle = entry.snippet?.title ?? '';
        const rawDesc = entry.snippet?.description ?? '';
        const stat = statsMap.get(id);
        const dur = stat?.duration ?? '';
        const shortByDur = /^PT(?:[0-5]?\dS|1M0S)$/.test(dur);
        const urlHint = shortByDur ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;
        const { category, isShort } = classifyVideo(rawTitle, rawDesc, urlHint);
        const thumb =
          entry.snippet?.thumbnails?.high?.url ||
          entry.snippet?.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

        videos.push({
          id,
          title: cleanVideoTitle(rawTitle),
          description: decodeXmlEntities(rawDesc).slice(0, 500),
          publishedAt: entry.snippet?.publishedAt ?? new Date().toISOString(),
          thumbnailUrl: thumb,
          url: isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
          isShort,
          viewCount: stat?.views ?? null,
          likeCount: stat?.likes ?? null,
          duration: stat?.duration ?? null,
          category,
          featured: featuredIds.includes(id),
        });
      }
    }
  }

  // Fetch public playlists
  const playlists: YouTubePlaylist[] = [];
  const pUrl = new URL('https://www.googleapis.com/youtube/v3/playlists');
  pUrl.searchParams.set('part', 'snippet,contentDetails');
  pUrl.searchParams.set('channelId', channelId);
  pUrl.searchParams.set('maxResults', '10');
  pUrl.searchParams.set('key', apiKey);
  const pRes = await fetch(pUrl.toString(), { signal: AbortSignal.timeout(8000) });
  if (pRes.ok) {
    const pJson = (await pRes.json()) as {
      items?: Array<{
        id: string;
        snippet?: {
          title?: string;
          description?: string;
          thumbnails?: { high?: { url: string }; medium?: { url: string } };
        };
        contentDetails?: { itemCount?: number };
      }>;
    };
    for (const pl of pJson.items ?? []) {
      playlists.push({
        id: pl.id,
        title: pl.snippet?.title ?? 'Playlist',
        description: pl.snippet?.description ?? '',
        thumbnailUrl: pl.snippet?.thumbnails?.high?.url || pl.snippet?.thumbnails?.medium?.url || '',
        itemCount: pl.contentDetails?.itemCount ?? 0,
        url: `https://www.youtube.com/playlist?list=${pl.id}`,
      });
    }
  }

  const snapshot: ChannelSnapshot = {
    channelId: item.id,
    title: item.snippet.title,
    handle: item.snippet.customUrl || '@FeelopediaByAarush',
    channelUrl: `https://www.youtube.com/channel/${item.id}`,
    description: item.snippet.description,
    profileImageUrl:
      item.snippet.thumbnails?.high?.url ||
      item.snippet.thumbnails?.medium?.url ||
      '',
    bannerImageUrl: item.brandingSettings?.image?.bannerExternalUrl || '',
    publishedAt: item.snippet.publishedAt,
    country: item.snippet.country || 'India',
    subscriberCount: item.statistics?.hiddenSubscriberCount
      ? null
      : item.statistics?.subscriberCount
        ? Number(item.statistics.subscriberCount)
        : null,
    totalViews: item.statistics?.viewCount ? Number(item.statistics.viewCount) : null,
    totalVideos: item.statistics?.videoCount ? Number(item.statistics.videoCount) : null,
    source: 'youtube_api',
    lastSyncedAt: new Date().toISOString(),
    quotaExceeded: false,
    videos,
    playlists,
  };

  return { snapshot, quotaExceeded: false };
}

async function fetchViaPublicFeed(
  channelId: string,
  existing: ChannelSnapshot,
  featuredIds: string[],
  quotaExceeded: boolean,
): Promise<ChannelSnapshot> {
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const rssRes = await fetch(rssUrl, { signal: AbortSignal.timeout(8000) });
  if (!rssRes.ok) {
    throw new Error(`RSS feed returned ${rssRes.status}`);
  }
  const rss = await rssRes.text();
  const entries = [...rss.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  const videos: YouTubeVideo[] = [];

  for (const entry of entries) {
    const id = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    if (!id) continue;
    const rawTitle = (entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] ?? '';
    const link = (entry.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] ?? `https://www.youtube.com/watch?v=${id}`;
    const publishedAt = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] ?? new Date().toISOString();
    const rawDesc = (entry.match(/<media:description>([\s\S]*?)<\/media:description>/) || [])[1] ?? '';
    const viewsRaw = (entry.match(/views="(\d+)"/) || [])[1];
    const thumb = (entry.match(/<media:thumbnail url="([^"]+)"/) || [])[1] ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

    const { category, isShort } = classifyVideo(rawTitle, rawDesc, link);

    videos.push({
      id,
      title: cleanVideoTitle(rawTitle),
      description: decodeXmlEntities(rawDesc).split('**SEO Keywords:**')[0].trim().slice(0, 500),
      publishedAt,
      thumbnailUrl: thumb,
      url: link,
      isShort,
      viewCount: viewsRaw ? Number(viewsRaw) : null,
      category,
      featured: featuredIds.includes(id),
    });
  }

  let subscriberCount = existing.subscriberCount;
  let totalVideos = existing.totalVideos;
  let totalViews = existing.totalViews;
  let description = existing.description;
  let profileImageUrl = existing.profileImageUrl;
  let handle = existing.handle;

  try {
    const aboutRes = await fetch(`https://www.youtube.com/channel/${encodeURIComponent(channelId)}/about`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (aboutRes.ok) {
      const html = await aboutRes.text();
      const subMatch = html.match(/"subscriberCountText":"([\d,]+)\s+subscribers?"/i);
      const vidMatch = html.match(/"videoCountText":"([\d,]+)\s+videos?"/i);
      const viewMatch = html.match(/"viewCountText":"([\d,]+)\s+views?"/i);
      const ogImg = (html.match(/property="og:image"\s+content="([^"]+)"/) || [])[1];
      const handleMatch = html.match(/"canonicalChannelUrl":"http:\/\/www\.youtube\.com\/(@[^"]+)"/);
      const descMatch = html.match(/"aboutChannelViewModel":\{"description":"((?:\\.|[^"\\])*)"/);

      if (subMatch) subscriberCount = Number(subMatch[1].replace(/,/g, ''));
      if (vidMatch) totalVideos = Number(vidMatch[1].replace(/,/g, ''));
      if (viewMatch) totalViews = Number(viewMatch[1].replace(/,/g, ''));
      if (ogImg) profileImageUrl = ogImg;
      if (handleMatch) handle = handleMatch[1];
      if (descMatch) {
        try {
          description = JSON.parse(`"${descMatch[1]}"`).trim();
        } catch {
          // keep previous description
        }
      }
    }
  } catch {
    // Keep last verified metadata if about fetch times out
  }

  return {
    ...existing,
    description,
    profileImageUrl,
    handle,
    subscriberCount,
    totalVideos,
    totalViews,
    source: 'youtube_public_feed',
    lastSyncedAt: new Date().toISOString(),
    quotaExceeded,
    videos: videos.length > 0 ? videos : existing.videos,
  };
}

export async function getChannelData(forceRefresh = false): Promise<ChannelSnapshot> {
  const store = getStore();
  const current = store.channelSnapshot;
  const ageMs = Date.now() - new Date(current.lastSyncedAt).getTime();

  if (!forceRefresh && Number.isFinite(ageMs) && ageMs < CACHE_TTL_MS && current.videos.length > 0) {
    // Always apply latest featured flags from admin selection
    return {
      ...current,
      videos: current.videos.map((v) => ({
        ...v,
        featured: store.featuredVideoIds.includes(v.id),
      })),
    };
  }

  const configuredId = process.env.YOUTUBE_CHANNEL_ID?.trim() || DEFAULT_CHANNEL_ID;
  const channelId = isValidChannelId(configuredId) ? configuredId : DEFAULT_CHANNEL_ID;
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  let quotaExceeded = false;

  if (apiKey) {
    try {
      const apiResult = await fetchViaYouTubeDataApi(channelId, apiKey, store.featuredVideoIds);
      quotaExceeded = apiResult.quotaExceeded;
      if (apiResult.snapshot) {
        store.channelSnapshot = apiResult.snapshot;
        saveStore(store);
        return apiResult.snapshot;
      }
    } catch {
      // Fall through to public feed fallback
    }
  }

  try {
    const publicSnapshot = await fetchViaPublicFeed(
      channelId,
      current,
      store.featuredVideoIds,
      quotaExceeded,
    );
    store.channelSnapshot = publicSnapshot;
    saveStore(store);
    return publicSnapshot;
  } catch {
    return {
      ...current,
      source: 'cached_snapshot',
      quotaExceeded,
      videos: current.videos.map((v) => ({
        ...v,
        featured: store.featuredVideoIds.includes(v.id),
      })),
    };
  }
}
