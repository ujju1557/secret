import fs from 'node:fs';
import path from 'node:path';
import type {
  ChannelSnapshot,
  DatabaseStore,
  PoemEntry,
  SiteSettings,
} from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

function ensureSafeDataPath(targetPath: string): string {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  return resolved;
}

const INITIAL_CHANNEL_SNAPSHOT: ChannelSnapshot = {
  channelId: 'UCVL-aCds1ozNvjFNzcrMvwQ',
  title: 'Feelopedia by Aarush',
  handle: '@FeelopediaByAarush',
  channelUrl: 'https://www.youtube.com/channel/UCVL-aCds1ozNvjFNzcrMvwQ',
  description:
    'Feelopedia by Aarush — Banarasi Chora. Balancing my life between 10-6 grind & soulful emotions. Romantic Voiceovers | Emotional Storytelling | Soulful Shorts. For every broken heart… for every silent smile… for every “main bhi yeh feel karta hoon” moment. हर चुप मुस्कान, हर दिल की खामोशी — यहाँ सब महसूस होगा।',
  profileImageUrl:
    'https://yt3.googleusercontent.com/AS5ugZI9d784GGIriMJyejQW0rHdKuu_WgogS4HoX7S60rlybi5Zk7Wc9Kjzf4rMwaNQuPXQDw=s900-c-k-c0x00ffffff-no-rj',
  bannerImageUrl:
    'https://yt3.googleusercontent.com/o3PZPrZMZxsf_p77VsiovTkGGU4DBhBcPgfyGuaBRQpOxF5JQkr_EGNhwgqOoOqTwcS549tyXA=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj',
  publishedAt: '2022-08-30T12:54:44+00:00',
  country: 'India',
  subscriberCount: 617,
  totalViews: 101657,
  totalVideos: 69,
  source: 'cached_snapshot',
  lastSyncedAt: '2026-12-31T00:00:00.000Z',
  quotaExceeded: false,
  playlists: [],
  videos: [
    {
      id: 'KXiMoZejKds',
      title: 'Beti vs Bahu | दोहरे मुखौटे का सच | Emotional Family Story | Poetry by Aarush',
      description:
        'बेटी और बहू में इतना फर्क क्यों? एक ऐसी Emotional Family Story जो आपको रिश्तों में छिपे भेदभाव और दोहरे व्यवहार के बारे में सोचने पर मजबूर कर देगी।',
      publishedAt: '2026-12-24T16:06:48+00:00',
      thumbnailUrl: 'https://i4.ytimg.com/vi/KXiMoZejKds/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/KXiMoZejKds',
      isShort: true,
      viewCount: 1699,
      category: 'stories',
      featured: true,
    },
    {
      id: 'k_udpYFgCJo',
      title: "This Diwali, I Couldn't Go Home… | Pune to Varanasi | Diwali 2026",
      description:
        'A quiet reflection on being away from Varanasi on Diwali night — balancing distance, dreams, and memories of home.',
      publishedAt: '2026-11-07T12:11:42+00:00',
      thumbnailUrl: 'https://i4.ytimg.com/vi/k_udpYFgCJo/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/k_udpYFgCJo',
      isShort: true,
      viewCount: 39,
      category: 'stories',
      featured: false,
    },
    {
      id: 'SCfiwXXpPRo',
      title: 'Tere Na Hone Ka Mujhko Malaal Ek Taraf | Poetry By Aarush',
      description:
        'Emotional Hindi poetry about absence, lingering silence, and carrying unspoken feelings long after someone leaves.',
      publishedAt: '2026-10-28T15:00:33+00:00',
      thumbnailUrl: 'https://i4.ytimg.com/vi/SCfiwXXpPRo/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/SCfiwXXpPRo',
      isShort: true,
      viewCount: 365,
      category: 'poetry',
      featured: true,
    },
    {
      id: 'ZyyOFyUs1LM',
      title: 'When Love Turns Into Ego | Poetry By Aarush',
      description:
        'A heartfelt reflection on how silence and ego quietly replace love in modern relationships.',
      publishedAt: '2026-10-21T17:59:24+00:00',
      thumbnailUrl: 'https://i3.ytimg.com/vi/ZyyOFyUs1LM/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/ZyyOFyUs1LM',
      isShort: true,
      viewCount: 1810,
      category: 'poetry',
      featured: true,
    },
    {
      id: 'ySWYXvJS9Yc',
      title: 'Woh Tumse Door Kyun Jaati Hai? | Poetry by Aarush',
      description:
        'Understanding the quiet distance that grows when unspoken emotions go unheard.',
      publishedAt: '2026-08-31T14:56:54+00:00',
      thumbnailUrl: 'https://i2.ytimg.com/vi/ySWYXvJS9Yc/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/ySWYXvJS9Yc',
      isShort: true,
      viewCount: 90,
      category: 'poetry',
      featured: false,
    },
    {
      id: 'nWZPSavZ0Wo',
      title: 'Heaven in monsoon',
      description: 'Monsoon stillness, flowing water, and quiet moments in nature.',
      publishedAt: '2026-08-20T08:28:46+00:00',
      thumbnailUrl: 'https://i3.ytimg.com/vi/nWZPSavZ0Wo/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/nWZPSavZ0Wo',
      isShort: true,
      viewCount: 48,
      category: 'general',
      featured: false,
    },
    {
      id: '7WTcAl2zKGg',
      title: 'Women who doubt Very Much | Women in Love | Poetry By Aarush',
      description:
        'Full-length poetic reflection exploring care, vulnerability, overthinking, and emotional depth in love.',
      publishedAt: '2026-07-27T17:39:54+00:00',
      thumbnailUrl: 'https://i4.ytimg.com/vi/7WTcAl2zKGg/hqdefault.jpg',
      url: 'https://www.youtube.com/watch?v=7WTcAl2zKGg',
      isShort: false,
      viewCount: 87,
      category: 'poetry',
      featured: true,
    },
    {
      id: 'Q2cdfbM2uw4',
      title: 'क्या आपने पुणे के इस प्रसिद्ध गणेश मंदिर के दर्शन किए हैं?',
      description: 'A serene glimpse of Pune’s celebrated Ganesh temple.',
      publishedAt: '2026-07-15T11:42:11+00:00',
      thumbnailUrl: 'https://i2.ytimg.com/vi/Q2cdfbM2uw4/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/Q2cdfbM2uw4',
      isShort: true,
      viewCount: 227,
      category: 'general',
      featured: false,
    },
    {
      id: 'v09bwJMHRSA',
      title: 'The Difference Between Love & Attraction | Poetry by Aarush',
      description:
        'Soulful Hindi shayari reflecting on the quiet permanence of real love versus fleeting attraction.',
      publishedAt: '2026-07-11T16:45:28+00:00',
      thumbnailUrl: 'https://i3.ytimg.com/vi/v09bwJMHRSA/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/v09bwJMHRSA',
      isShort: true,
      viewCount: 657,
      category: 'poetry',
      featured: false,
    },
    {
      id: 'hoXSzVXBAWc',
      title: 'Patience is literally the answer',
      description: 'A short life lesson on stillness, patience, and trusting time.',
      publishedAt: '2026-05-02T05:33:07+00:00',
      thumbnailUrl: 'https://i1.ytimg.com/vi/hoXSzVXBAWc/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/hoXSzVXBAWc',
      isShort: true,
      viewCount: 601,
      category: 'stories',
      featured: false,
    },
    {
      id: 'n98ykhoKntU',
      title: 'Jab Ladka Chup Ho Jaaye… Samajh Lena | Aarush Poetry',
      description:
        'When someone who always explained everything suddenly grows quiet, silence speaks louder than words.',
      publishedAt: '2026-03-25T13:34:08+00:00',
      thumbnailUrl: 'https://i3.ytimg.com/vi/n98ykhoKntU/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/n98ykhoKntU',
      isShort: true,
      viewCount: 1017,
      category: 'poetry',
      featured: true,
    },
    {
      id: 'OEKDVcuZmOk',
      title: 'Main Badla Nahi Hoon… Bas Chup Ho Gaya Hoon | Love Poetry by Aarush',
      description:
        'Full-length Hindi poetry piece on emotional exhaustion, silence, and staying gentle despite hurt.',
      publishedAt: '2026-03-24T16:03:31+00:00',
      thumbnailUrl: 'https://i4.ytimg.com/vi/OEKDVcuZmOk/hqdefault.jpg',
      url: 'https://www.youtube.com/watch?v=OEKDVcuZmOk',
      isShort: false,
      viewCount: 104,
      category: 'poetry',
      featured: true,
    },
    {
      id: 'RYxNmsytqF4',
      title: 'Mirror Spoiler You Missed | Did you notice this scene?',
      description: 'A sharp visual detail observation shared in short-form storytelling.',
      publishedAt: '2026-03-24T13:27:15+00:00',
      thumbnailUrl: 'https://i3.ytimg.com/vi/RYxNmsytqF4/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/RYxNmsytqF4',
      isShort: true,
      viewCount: 1364,
      category: 'general',
      featured: false,
    },
    {
      id: 'i5Yu7OScGZc',
      title: 'Effort vs Attention — तुम कौन सा दे रहे हो?',
      description:
        'A candid poetic take on the difference between fleeting attention and genuine emotional effort.',
      publishedAt: '2026-03-22T15:30:26+00:00',
      thumbnailUrl: 'https://i2.ytimg.com/vi/i5Yu7OScGZc/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/i5Yu7OScGZc',
      isShort: true,
      viewCount: 971,
      category: 'stories',
      featured: false,
    },
    {
      id: 'FRJoT-8vzfY',
      title: 'Log itni chalakiyaan kyun karte hai | Poetry by Aarush',
      description:
        'Honest thoughts on innocence, intentions, and why simplicity feels rare today.',
      publishedAt: '2026-03-21T17:31:59+00:00',
      thumbnailUrl: 'https://i3.ytimg.com/vi/FRJoT-8vzfY/hqdefault.jpg',
      url: 'https://www.youtube.com/shorts/FRJoT-8vzfY',
      isShort: true,
      viewCount: 139,
      category: 'poetry',
      featured: false,
    },
  ],
};

const INITIAL_POEMS: PoemEntry[] = [
  {
    id: 'poem-khamoshi-ke-alfaaz',
    title: 'खामोशी के अल्फ़ाज़',
    category: 'Unspoken Feelings',
    language: 'Hindi',
    moodTheme: 'midnight',
    featured: true,
    excerpt: 'कुछ बातें जुबां तक आकर रुक जाती हैं, क्योंकि हर दिल उन्हें सुनने को तैयार नहीं होता।',
    content: `कुछ बातें जुबां तक आकर रुक जाती हैं,
क्योंकि हर दिल उन्हें सुनने को तैयार नहीं होता।
हम मुस्कुराकर टाल देते हैं कई सवालों को,
पर हर चुप मुस्कान के पीछे कोई राज़ ज़रूर होता।

कभी किसी के इंतज़ार में शाम ढल जाती है,
तो कभी खुद से ही शिकायतें बढ़ जाती हैं।
जो लिख न पाए कागज़ पर स्याही से कभी,
वो एहसास आँखों में चुपचाप पढ़े जाते हैं।`,
    createdAt: '2026-12-10T18:00:00.000Z',
    updatedAt: '2026-12-10T18:00:00.000Z',
  },
  {
    id: 'poem-saath-hone-ka-sukoon',
    title: 'साथ होने का सुकून',
    category: 'Love',
    language: 'Hindi',
    moodTheme: 'burgundy',
    featured: true,
    excerpt: 'प्यार शोर में नहीं, किसी की शांत मौजूदगी में महसूस होता है।',
    content: `प्यार बड़ी-बड़ी कसमें नहीं मांगता,
न ही हर पल नए वादे खोजता है।
प्यार तो बस वो सुकून है शाम की चाय जैसा,
जहाँ बिना कुछ कहे भी मन हल्का हो जाता है।

जब दुनिया की भागदौड़ में थककर लौट आऊँ,
और बस तुम्हारी एक नज़र सब ठीक कर दे—
मुझे उस इश्क़ की आदत हो गई है,
जो आवाज़ से नहीं, एहसास से नाम पुकारता है।`,
    createdAt: '2026-11-28T16:30:00.000Z',
    updatedAt: '2026-11-28T16:30:00.000Z',
  },
  {
    id: 'poem-adhoori-mulaqaat',
    title: 'अधूरी मुलाक़ात',
    category: 'Heartbreak',
    language: 'Hindi',
    moodTheme: 'midnight',
    featured: true,
    excerpt: 'जाने वाले सिर्फ़ एक कमरा नहीं छोड़ते, वो कई आदतें भी साथ ले जाते हैं।',
    content: `जाने वाले सिर्फ़ एक शहर या कमरा नहीं छोड़ते,
वो तुम्हारे हिस्से की शामें भी समेट ले जाते हैं।
हम कहते रहे कि सब कुछ वक़्त के साथ ठीक होगा,
पर वक़्त तो सिर्फ़ दर्द को चुप रहने की आदत सिखाता है।

अब शिकायत नहीं रही किसी से भी मुझे,
बस दिल में एक पुरानी तस्वीर सी रखी है—
जिसे देख कर आज भी एक हल्की मुस्कान आ जाती है,
और अगले ही पल आँखें फिर भीग जाती हैं।`,
    createdAt: '2026-11-12T20:15:00.000Z',
    updatedAt: '2026-11-12T20:15:00.000Z',
  },
  {
    id: 'poem-banaras-ki-shaam',
    title: 'शहर से दूर, घर की याद',
    category: 'Memories',
    language: 'Hindi',
    moodTheme: 'parchment',
    featured: true,
    excerpt: 'सपनों की दौड़ में कई बार हम वही आंगन पीछे छोड़ आते हैं, जहाँ सबसे पहले हँसना सीखा था।',
    content: `सपनों के पीछे चलते-चलते इतनी दूर आ गए,
कि अब घर का रास्ता भी नक्शे में कम, यादों में ज़्यादा दिखता है।
त्योहार आते हैं, कमरे में रौशनी भी जलती है,
पर माँ के हाथ की चाय के बिना शाम अधूरी सी लगती है।

घाट की हवाएं, गलियों का अपनापन,
और वो बिना किसी वजह वाली हँसी—
इंसान चाहे जितना बड़ा हो जाए शहर में,
दिल का एक कोना हमेशा अपने घर की दहलीज़ पर बैठा रहता है।`,
    createdAt: '2026-11-05T19:00:00.000Z',
    updatedAt: '2026-11-05T19:00:00.000Z',
  },
  {
    id: 'poem-barabar-ka-rishta',
    title: 'बराबर का सम्मान',
    category: 'Relationships',
    language: 'Hindi',
    moodTheme: 'burgundy',
    featured: false,
    excerpt: 'रिश्ते सिर्फ़ साथ रहने से नहीं, एक-दूसरे को बराबरी से समझने से टिकते हैं।',
    content: `रिश्ता कोई एक तरफ़ा समझौता नहीं होता,
जहाँ एक ही दिल हर बार झुकने को मजबूर हो।
अगर दो घरों के नाम जुड़े हैं एक डोर से,
तो सम्मान का पलड़ा भी दोनों ओर बराबर होना चाहिए।

प्यार में अहम से ऊपर हमेशा अपनापन रखना,
और छोटी बातों पर लंबी चुप्पियाँ मत पालना।
ज़्यादातर रिश्ते किसी तूफ़ान से नहीं टूटते,
वो बस अनकही उम्मीदों के बोझ से थक जाते हैं।`,
    createdAt: '2026-10-19T14:40:00.000Z',
    updatedAt: '2026-10-19T14:40:00.000Z',
  },
  {
    id: 'poem-sabr-ki-taaqat',
    title: 'सब्र और वक़्त',
    category: 'Life',
    language: 'Hindi',
    moodTheme: 'gold',
    featured: false,
    excerpt: 'हर सवाल का जवाब तुरंत नहीं मिलता; कुछ उत्तर सिर्फ़ शांत इंतज़ार के बाद मिलते हैं।',
    content: `हर दिन एक जैसा आसान नहीं होता,
कुछ सुबहें भारी होती हैं, कुछ रातें बेहद लंबी।
पर घबराना मत जब रास्ते धुंधले नज़र आएँ,
क्योंकि सबसे साफ़ सवेरा गहरी रात के बाद ही आता है।

जो टूट गया है उसे ज़िद से मत जोड़ो,
खुद को थोड़ा वक़्त और थोड़ी नरमी दो।
वक़्त सिर्फ़ इम्तिहान ही नहीं लेता ज़िंदगी में,
सही मोड़ पर सही लोग और सही सुकून भी वही लाता है।`,
    createdAt: '2026-09-29T09:10:00.000Z',
    updatedAt: '2026-09-29T09:10:00.000Z',
  },
];

const INITIAL_SETTINGS: SiteSettings = {
  brandName: 'FEELopedia',
  brandSubtitle: 'BY AARUSH',
  tagline: 'Feelings That Speak Louder Than Words.',
  heroSupportingText:
    'Some feelings are too deep for words, yet poetry finds a way to express them.',
  aboutHeading: 'Behind Every Feeling, There Is a Story.',
  aboutIntro:
    'Feelopedia by Aarush is a quiet corner on the internet dedicated to Hindi poetry, emotional voiceovers, and stories that mirror what people carry silently in their hearts.',
  aboutParagraphs: [
    'Rooted in the warmth of Banaras and shaped by everyday life between a 10-to-6 routine and late-night writing, Aarush turns ordinary human moments into verses people immediately recognize as their own.',
    'Every piece begins with a simple feeling—missing home on a festival night, choosing silence over ego, holding onto unspoken love, or pausing to notice fairness inside our families and relationships.',
    'This space exists for every silent smile, every heavy pause, and every quiet moment where someone listens and thinks, "Main bhi yeh feel karta hoon."',
  ],
  aboutLocationNote: 'Banarasi storyteller · Hindi poetry & voiceovers',
  contactEmail: '',
  socialLinks: {
    youtube: 'https://www.youtube.com/channel/UCVL-aCds1ozNvjFNzcrMvwQ',
    instagram: 'https://www.instagram.com/mr_jais01',
    x: '',
    facebook: '',
    spotify: '',
    threads: '',
  },
  updatedAt: '2026-12-31T00:00:00.000Z',
};

function createInitialStore(): DatabaseStore {
  return {
    channelSnapshot: INITIAL_CHANNEL_SNAPSHOT,
    featuredVideoIds: INITIAL_CHANNEL_SNAPSHOT.videos
      .filter((v) => v.featured)
      .map((v) => v.id),
    poems: INITIAL_POEMS,
    enquiries: [],
    settings: INITIAL_SETTINGS,
    analytics: {
      totalPageViews: 0,
      videoModalOpens: 0,
      poemReads: 0,
      enquirySubmissions: 0,
      dailyViews: {},
      recentEvents: [],
    },
    adminCredential: null,
  };
}

let cachedStore: DatabaseStore | null = null;
let storeDirty = false;
let lastBlobHydrateAt = 0;

function isNetlifyRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.NETLIFY_LOCAL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME,
  );
}

const BLOB_STORE_NAME = 'feelopedia-data';
const BLOB_KEY = 'store-v1';

export async function hydrateStore(force = false): Promise<void> {
  if (!isNetlifyRuntime()) {
    getStore();
    return;
  }
  const now = Date.now();
  if (!force && cachedStore && now - lastBlobHydrateAt < 2000) {
    return;
  }
  try {
    const { getStore: getBlobStore } = await import('@netlify/blobs');
    const blobs = getBlobStore(BLOB_STORE_NAME);
    const remote = (await blobs.get(BLOB_KEY, { type: 'json' })) as Partial<DatabaseStore> | null;
    const defaults = createInitialStore();
    if (remote && typeof remote === 'object') {
      cachedStore = {
        channelSnapshot: remote.channelSnapshot ?? defaults.channelSnapshot,
        featuredVideoIds: Array.isArray(remote.featuredVideoIds)
          ? remote.featuredVideoIds
          : defaults.featuredVideoIds,
        poems: Array.isArray(remote.poems) ? remote.poems : defaults.poems,
        enquiries: Array.isArray(remote.enquiries) ? remote.enquiries : [],
        settings: {
          ...defaults.settings,
          ...(remote.settings ?? {}),
          socialLinks: {
            ...defaults.settings.socialLinks,
            ...(remote.settings?.socialLinks ?? {}),
          },
        },
        analytics: remote.analytics ?? defaults.analytics,
        adminCredential: remote.adminCredential ?? null,
        signingSecret:
          typeof remote.signingSecret === 'string' && remote.signingSecret.length >= 32
            ? remote.signingSecret
            : undefined,
      };
      lastBlobHydrateAt = now;
      storeDirty = false;
      return;
    }
  } catch {
    // Fall back to local/initial store if Blobs unavailable during local Netlify CLI preview
  }
  getStore();
  lastBlobHydrateAt = now;
}

export async function flushStore(): Promise<void> {
  if (!isNetlifyRuntime() || !storeDirty || !cachedStore) {
    return;
  }
  try {
    const { getStore: getBlobStore } = await import('@netlify/blobs');
    const blobs = getBlobStore(BLOB_STORE_NAME);
    await blobs.setJSON(BLOB_KEY, cachedStore);
    storeDirty = false;
  } catch {
    // Keep cachedStore in memory even if Blob write fails in restricted context
  }
}

export function getStore(): DatabaseStore {
  if (cachedStore) {
    return cachedStore;
  }

  const safePath = ensureSafeDataPath(STORE_PATH);

  if (fs.existsSync(safePath)) {
    try {
      const raw = fs.readFileSync(safePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<DatabaseStore>;
      const defaults = createInitialStore();
      cachedStore = {
        channelSnapshot: parsed.channelSnapshot ?? defaults.channelSnapshot,
        featuredVideoIds: Array.isArray(parsed.featuredVideoIds)
          ? parsed.featuredVideoIds
          : defaults.featuredVideoIds,
        poems: Array.isArray(parsed.poems) ? parsed.poems : defaults.poems,
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        settings: {
          ...defaults.settings,
          ...(parsed.settings ?? {}),
          socialLinks: {
            ...defaults.settings.socialLinks,
            ...(parsed.settings?.socialLinks ?? {}),
          },
        },
        analytics: parsed.analytics ?? defaults.analytics,
        adminCredential: parsed.adminCredential ?? null,
        signingSecret:
          typeof parsed.signingSecret === 'string' && parsed.signingSecret.length >= 32
            ? parsed.signingSecret
            : undefined,
      };
      return cachedStore;
    } catch {
      const fresh = createInitialStore();
      saveStore(fresh);
      return fresh;
    }
  }

  const fresh = createInitialStore();
  saveStore(fresh);
  return fresh;
}

export function saveStore(store: DatabaseStore): void {
  cachedStore = store;
  storeDirty = true;

  // On Netlify serverless functions the project filesystem is read-only; persist via Netlify Blobs in flushStore()
  if (isNetlifyRuntime()) {
    return;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const safePath = ensureSafeDataPath(STORE_PATH);
  const tempPath = ensureSafeDataPath(path.resolve(DATA_DIR, `store.${process.pid}.tmp`));
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tempPath, safePath);
  storeDirty = false;
}
