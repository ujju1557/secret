// server.ts
import "dotenv/config";
import crypto2 from "node:crypto";
import path2 from "node:path";
import express from "express";

// server/auth.ts
import crypto from "node:crypto";

// server/store.ts
import fs from "node:fs";
import path from "node:path";
var DATA_DIR = path.resolve(process.cwd(), "data");
var STORE_PATH = path.resolve(DATA_DIR, "store.json");
function ensureSafeDataPath(targetPath) {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error("Invalid storage path");
  }
  return resolved;
}
var INITIAL_CHANNEL_SNAPSHOT = {
  channelId: "UCVL-aCds1ozNvjFNzcrMvwQ",
  title: "Feelopedia by Aarush",
  handle: "@FeelopediaByAarush",
  channelUrl: "https://www.youtube.com/channel/UCVL-aCds1ozNvjFNzcrMvwQ",
  description: "Feelopedia by Aarush \u2014 Banarasi Chora. Balancing my life between 10-6 grind & soulful emotions. Romantic Voiceovers | Emotional Storytelling | Soulful Shorts. For every broken heart\u2026 for every silent smile\u2026 for every \u201Cmain bhi yeh feel karta hoon\u201D moment. \u0939\u0930 \u091A\u0941\u092A \u092E\u0941\u0938\u094D\u0915\u093E\u0928, \u0939\u0930 \u0926\u093F\u0932 \u0915\u0940 \u0916\u093E\u092E\u094B\u0936\u0940 \u2014 \u092F\u0939\u093E\u0901 \u0938\u092C \u092E\u0939\u0938\u0942\u0938 \u0939\u094B\u0917\u093E\u0964",
  profileImageUrl: "https://yt3.googleusercontent.com/AS5ugZI9d784GGIriMJyejQW0rHdKuu_WgogS4HoX7S60rlybi5Zk7Wc9Kjzf4rMwaNQuPXQDw=s900-c-k-c0x00ffffff-no-rj",
  bannerImageUrl: "https://yt3.googleusercontent.com/o3PZPrZMZxsf_p77VsiovTkGGU4DBhBcPgfyGuaBRQpOxF5JQkr_EGNhwgqOoOqTwcS549tyXA=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj",
  publishedAt: "2022-08-30T12:54:44+00:00",
  country: "India",
  subscriberCount: 617,
  totalViews: 101657,
  totalVideos: 69,
  source: "cached_snapshot",
  lastSyncedAt: "2026-12-31T00:00:00.000Z",
  quotaExceeded: false,
  playlists: [],
  videos: [
    {
      id: "KXiMoZejKds",
      title: "Beti vs Bahu | \u0926\u094B\u0939\u0930\u0947 \u092E\u0941\u0916\u094C\u091F\u0947 \u0915\u093E \u0938\u091A | Emotional Family Story | Poetry by Aarush",
      description: "\u092C\u0947\u091F\u0940 \u0914\u0930 \u092C\u0939\u0942 \u092E\u0947\u0902 \u0907\u0924\u0928\u093E \u092B\u0930\u094D\u0915 \u0915\u094D\u092F\u094B\u0902? \u090F\u0915 \u0910\u0938\u0940 Emotional Family Story \u091C\u094B \u0906\u092A\u0915\u094B \u0930\u093F\u0936\u094D\u0924\u094B\u0902 \u092E\u0947\u0902 \u091B\u093F\u092A\u0947 \u092D\u0947\u0926\u092D\u093E\u0935 \u0914\u0930 \u0926\u094B\u0939\u0930\u0947 \u0935\u094D\u092F\u0935\u0939\u093E\u0930 \u0915\u0947 \u092C\u093E\u0930\u0947 \u092E\u0947\u0902 \u0938\u094B\u091A\u0928\u0947 \u092A\u0930 \u092E\u091C\u092C\u0942\u0930 \u0915\u0930 \u0926\u0947\u0917\u0940\u0964",
      publishedAt: "2026-12-24T16:06:48+00:00",
      thumbnailUrl: "https://i4.ytimg.com/vi/KXiMoZejKds/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/KXiMoZejKds",
      isShort: true,
      viewCount: 1699,
      category: "stories",
      featured: true
    },
    {
      id: "k_udpYFgCJo",
      title: "This Diwali, I Couldn't Go Home\u2026 | Pune to Varanasi | Diwali 2026",
      description: "A quiet reflection on being away from Varanasi on Diwali night \u2014 balancing distance, dreams, and memories of home.",
      publishedAt: "2026-11-07T12:11:42+00:00",
      thumbnailUrl: "https://i4.ytimg.com/vi/k_udpYFgCJo/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/k_udpYFgCJo",
      isShort: true,
      viewCount: 39,
      category: "stories",
      featured: false
    },
    {
      id: "SCfiwXXpPRo",
      title: "Tere Na Hone Ka Mujhko Malaal Ek Taraf | Poetry By Aarush",
      description: "Emotional Hindi poetry about absence, lingering silence, and carrying unspoken feelings long after someone leaves.",
      publishedAt: "2026-10-28T15:00:33+00:00",
      thumbnailUrl: "https://i4.ytimg.com/vi/SCfiwXXpPRo/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/SCfiwXXpPRo",
      isShort: true,
      viewCount: 365,
      category: "poetry",
      featured: true
    },
    {
      id: "ZyyOFyUs1LM",
      title: "When Love Turns Into Ego | Poetry By Aarush",
      description: "A heartfelt reflection on how silence and ego quietly replace love in modern relationships.",
      publishedAt: "2026-10-21T17:59:24+00:00",
      thumbnailUrl: "https://i3.ytimg.com/vi/ZyyOFyUs1LM/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/ZyyOFyUs1LM",
      isShort: true,
      viewCount: 1810,
      category: "poetry",
      featured: true
    },
    {
      id: "ySWYXvJS9Yc",
      title: "Woh Tumse Door Kyun Jaati Hai? | Poetry by Aarush",
      description: "Understanding the quiet distance that grows when unspoken emotions go unheard.",
      publishedAt: "2026-08-31T14:56:54+00:00",
      thumbnailUrl: "https://i2.ytimg.com/vi/ySWYXvJS9Yc/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/ySWYXvJS9Yc",
      isShort: true,
      viewCount: 90,
      category: "poetry",
      featured: false
    },
    {
      id: "nWZPSavZ0Wo",
      title: "Heaven in monsoon",
      description: "Monsoon stillness, flowing water, and quiet moments in nature.",
      publishedAt: "2026-08-20T08:28:46+00:00",
      thumbnailUrl: "https://i3.ytimg.com/vi/nWZPSavZ0Wo/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/nWZPSavZ0Wo",
      isShort: true,
      viewCount: 48,
      category: "general",
      featured: false
    },
    {
      id: "7WTcAl2zKGg",
      title: "Women who doubt Very Much | Women in Love | Poetry By Aarush",
      description: "Full-length poetic reflection exploring care, vulnerability, overthinking, and emotional depth in love.",
      publishedAt: "2026-07-27T17:39:54+00:00",
      thumbnailUrl: "https://i4.ytimg.com/vi/7WTcAl2zKGg/hqdefault.jpg",
      url: "https://www.youtube.com/watch?v=7WTcAl2zKGg",
      isShort: false,
      viewCount: 87,
      category: "poetry",
      featured: true
    },
    {
      id: "Q2cdfbM2uw4",
      title: "\u0915\u094D\u092F\u093E \u0906\u092A\u0928\u0947 \u092A\u0941\u0923\u0947 \u0915\u0947 \u0907\u0938 \u092A\u094D\u0930\u0938\u093F\u0926\u094D\u0927 \u0917\u0923\u0947\u0936 \u092E\u0902\u0926\u093F\u0930 \u0915\u0947 \u0926\u0930\u094D\u0936\u0928 \u0915\u093F\u090F \u0939\u0948\u0902?",
      description: "A serene glimpse of Pune\u2019s celebrated Ganesh temple.",
      publishedAt: "2026-07-15T11:42:11+00:00",
      thumbnailUrl: "https://i2.ytimg.com/vi/Q2cdfbM2uw4/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/Q2cdfbM2uw4",
      isShort: true,
      viewCount: 227,
      category: "general",
      featured: false
    },
    {
      id: "v09bwJMHRSA",
      title: "The Difference Between Love & Attraction | Poetry by Aarush",
      description: "Soulful Hindi shayari reflecting on the quiet permanence of real love versus fleeting attraction.",
      publishedAt: "2026-07-11T16:45:28+00:00",
      thumbnailUrl: "https://i3.ytimg.com/vi/v09bwJMHRSA/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/v09bwJMHRSA",
      isShort: true,
      viewCount: 657,
      category: "poetry",
      featured: false
    },
    {
      id: "hoXSzVXBAWc",
      title: "Patience is literally the answer",
      description: "A short life lesson on stillness, patience, and trusting time.",
      publishedAt: "2026-05-02T05:33:07+00:00",
      thumbnailUrl: "https://i1.ytimg.com/vi/hoXSzVXBAWc/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/hoXSzVXBAWc",
      isShort: true,
      viewCount: 601,
      category: "stories",
      featured: false
    },
    {
      id: "n98ykhoKntU",
      title: "Jab Ladka Chup Ho Jaaye\u2026 Samajh Lena | Aarush Poetry",
      description: "When someone who always explained everything suddenly grows quiet, silence speaks louder than words.",
      publishedAt: "2026-03-25T13:34:08+00:00",
      thumbnailUrl: "https://i3.ytimg.com/vi/n98ykhoKntU/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/n98ykhoKntU",
      isShort: true,
      viewCount: 1017,
      category: "poetry",
      featured: true
    },
    {
      id: "OEKDVcuZmOk",
      title: "Main Badla Nahi Hoon\u2026 Bas Chup Ho Gaya Hoon | Love Poetry by Aarush",
      description: "Full-length Hindi poetry piece on emotional exhaustion, silence, and staying gentle despite hurt.",
      publishedAt: "2026-03-24T16:03:31+00:00",
      thumbnailUrl: "https://i4.ytimg.com/vi/OEKDVcuZmOk/hqdefault.jpg",
      url: "https://www.youtube.com/watch?v=OEKDVcuZmOk",
      isShort: false,
      viewCount: 104,
      category: "poetry",
      featured: true
    },
    {
      id: "RYxNmsytqF4",
      title: "Mirror Spoiler You Missed | Did you notice this scene?",
      description: "A sharp visual detail observation shared in short-form storytelling.",
      publishedAt: "2026-03-24T13:27:15+00:00",
      thumbnailUrl: "https://i3.ytimg.com/vi/RYxNmsytqF4/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/RYxNmsytqF4",
      isShort: true,
      viewCount: 1364,
      category: "general",
      featured: false
    },
    {
      id: "i5Yu7OScGZc",
      title: "Effort vs Attention \u2014 \u0924\u0941\u092E \u0915\u094C\u0928 \u0938\u093E \u0926\u0947 \u0930\u0939\u0947 \u0939\u094B?",
      description: "A candid poetic take on the difference between fleeting attention and genuine emotional effort.",
      publishedAt: "2026-03-22T15:30:26+00:00",
      thumbnailUrl: "https://i2.ytimg.com/vi/i5Yu7OScGZc/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/i5Yu7OScGZc",
      isShort: true,
      viewCount: 971,
      category: "stories",
      featured: false
    },
    {
      id: "FRJoT-8vzfY",
      title: "Log itni chalakiyaan kyun karte hai | Poetry by Aarush",
      description: "Honest thoughts on innocence, intentions, and why simplicity feels rare today.",
      publishedAt: "2026-03-21T17:31:59+00:00",
      thumbnailUrl: "https://i3.ytimg.com/vi/FRJoT-8vzfY/hqdefault.jpg",
      url: "https://www.youtube.com/shorts/FRJoT-8vzfY",
      isShort: true,
      viewCount: 139,
      category: "poetry",
      featured: false
    }
  ]
};
var INITIAL_POEMS = [
  {
    id: "poem-khamoshi-ke-alfaaz",
    title: "\u0916\u093E\u092E\u094B\u0936\u0940 \u0915\u0947 \u0905\u0932\u094D\u092B\u093C\u093E\u091C\u093C",
    category: "Unspoken Feelings",
    language: "Hindi",
    moodTheme: "midnight",
    featured: true,
    excerpt: "\u0915\u0941\u091B \u092C\u093E\u0924\u0947\u0902 \u091C\u0941\u092C\u093E\u0902 \u0924\u0915 \u0906\u0915\u0930 \u0930\u0941\u0915 \u091C\u093E\u0924\u0940 \u0939\u0948\u0902, \u0915\u094D\u092F\u094B\u0902\u0915\u093F \u0939\u0930 \u0926\u093F\u0932 \u0909\u0928\u094D\u0939\u0947\u0902 \u0938\u0941\u0928\u0928\u0947 \u0915\u094B \u0924\u0948\u092F\u093E\u0930 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u093E\u0964",
    content: `\u0915\u0941\u091B \u092C\u093E\u0924\u0947\u0902 \u091C\u0941\u092C\u093E\u0902 \u0924\u0915 \u0906\u0915\u0930 \u0930\u0941\u0915 \u091C\u093E\u0924\u0940 \u0939\u0948\u0902,
\u0915\u094D\u092F\u094B\u0902\u0915\u093F \u0939\u0930 \u0926\u093F\u0932 \u0909\u0928\u094D\u0939\u0947\u0902 \u0938\u0941\u0928\u0928\u0947 \u0915\u094B \u0924\u0948\u092F\u093E\u0930 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u093E\u0964
\u0939\u092E \u092E\u0941\u0938\u094D\u0915\u0941\u0930\u093E\u0915\u0930 \u091F\u093E\u0932 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902 \u0915\u0908 \u0938\u0935\u093E\u0932\u094B\u0902 \u0915\u094B,
\u092A\u0930 \u0939\u0930 \u091A\u0941\u092A \u092E\u0941\u0938\u094D\u0915\u093E\u0928 \u0915\u0947 \u092A\u0940\u091B\u0947 \u0915\u094B\u0908 \u0930\u093E\u091C\u093C \u091C\u093C\u0930\u0942\u0930 \u0939\u094B\u0924\u093E\u0964

\u0915\u092D\u0940 \u0915\u093F\u0938\u0940 \u0915\u0947 \u0907\u0902\u0924\u091C\u093C\u093E\u0930 \u092E\u0947\u0902 \u0936\u093E\u092E \u0922\u0932 \u091C\u093E\u0924\u0940 \u0939\u0948,
\u0924\u094B \u0915\u092D\u0940 \u0916\u0941\u0926 \u0938\u0947 \u0939\u0940 \u0936\u093F\u0915\u093E\u092F\u0924\u0947\u0902 \u092C\u0922\u093C \u091C\u093E\u0924\u0940 \u0939\u0948\u0902\u0964
\u091C\u094B \u0932\u093F\u0916 \u0928 \u092A\u093E\u090F \u0915\u093E\u0917\u091C\u093C \u092A\u0930 \u0938\u094D\u092F\u093E\u0939\u0940 \u0938\u0947 \u0915\u092D\u0940,
\u0935\u094B \u090F\u0939\u0938\u093E\u0938 \u0906\u0901\u0916\u094B\u0902 \u092E\u0947\u0902 \u091A\u0941\u092A\u091A\u093E\u092A \u092A\u0922\u093C\u0947 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964`,
    createdAt: "2026-12-10T18:00:00.000Z",
    updatedAt: "2026-12-10T18:00:00.000Z"
  },
  {
    id: "poem-saath-hone-ka-sukoon",
    title: "\u0938\u093E\u0925 \u0939\u094B\u0928\u0947 \u0915\u093E \u0938\u0941\u0915\u0942\u0928",
    category: "Love",
    language: "Hindi",
    moodTheme: "burgundy",
    featured: true,
    excerpt: "\u092A\u094D\u092F\u093E\u0930 \u0936\u094B\u0930 \u092E\u0947\u0902 \u0928\u0939\u0940\u0902, \u0915\u093F\u0938\u0940 \u0915\u0940 \u0936\u093E\u0902\u0924 \u092E\u094C\u091C\u0942\u0926\u0917\u0940 \u092E\u0947\u0902 \u092E\u0939\u0938\u0942\u0938 \u0939\u094B\u0924\u093E \u0939\u0948\u0964",
    content: `\u092A\u094D\u092F\u093E\u0930 \u092C\u0921\u093C\u0940-\u092C\u0921\u093C\u0940 \u0915\u0938\u092E\u0947\u0902 \u0928\u0939\u0940\u0902 \u092E\u093E\u0902\u0917\u0924\u093E,
\u0928 \u0939\u0940 \u0939\u0930 \u092A\u0932 \u0928\u090F \u0935\u093E\u0926\u0947 \u0916\u094B\u091C\u0924\u093E \u0939\u0948\u0964
\u092A\u094D\u092F\u093E\u0930 \u0924\u094B \u092C\u0938 \u0935\u094B \u0938\u0941\u0915\u0942\u0928 \u0939\u0948 \u0936\u093E\u092E \u0915\u0940 \u091A\u093E\u092F \u091C\u0948\u0938\u093E,
\u091C\u0939\u093E\u0901 \u092C\u093F\u0928\u093E \u0915\u0941\u091B \u0915\u0939\u0947 \u092D\u0940 \u092E\u0928 \u0939\u0932\u094D\u0915\u093E \u0939\u094B \u091C\u093E\u0924\u093E \u0939\u0948\u0964

\u091C\u092C \u0926\u0941\u0928\u093F\u092F\u093E \u0915\u0940 \u092D\u093E\u0917\u0926\u094C\u0921\u093C \u092E\u0947\u0902 \u0925\u0915\u0915\u0930 \u0932\u094C\u091F \u0906\u090A\u0901,
\u0914\u0930 \u092C\u0938 \u0924\u0941\u092E\u094D\u0939\u093E\u0930\u0940 \u090F\u0915 \u0928\u091C\u093C\u0930 \u0938\u092C \u0920\u0940\u0915 \u0915\u0930 \u0926\u0947\u2014
\u092E\u0941\u091D\u0947 \u0909\u0938 \u0907\u0936\u094D\u0915\u093C \u0915\u0940 \u0906\u0926\u0924 \u0939\u094B \u0917\u0908 \u0939\u0948,
\u091C\u094B \u0906\u0935\u093E\u091C\u093C \u0938\u0947 \u0928\u0939\u0940\u0902, \u090F\u0939\u0938\u093E\u0938 \u0938\u0947 \u0928\u093E\u092E \u092A\u0941\u0915\u093E\u0930\u0924\u093E \u0939\u0948\u0964`,
    createdAt: "2026-11-28T16:30:00.000Z",
    updatedAt: "2026-11-28T16:30:00.000Z"
  },
  {
    id: "poem-adhoori-mulaqaat",
    title: "\u0905\u0927\u0942\u0930\u0940 \u092E\u0941\u0932\u093E\u0915\u093C\u093E\u0924",
    category: "Heartbreak",
    language: "Hindi",
    moodTheme: "midnight",
    featured: true,
    excerpt: "\u091C\u093E\u0928\u0947 \u0935\u093E\u0932\u0947 \u0938\u093F\u0930\u094D\u092B\u093C \u090F\u0915 \u0915\u092E\u0930\u093E \u0928\u0939\u0940\u0902 \u091B\u094B\u0921\u093C\u0924\u0947, \u0935\u094B \u0915\u0908 \u0906\u0926\u0924\u0947\u0902 \u092D\u0940 \u0938\u093E\u0925 \u0932\u0947 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964",
    content: `\u091C\u093E\u0928\u0947 \u0935\u093E\u0932\u0947 \u0938\u093F\u0930\u094D\u092B\u093C \u090F\u0915 \u0936\u0939\u0930 \u092F\u093E \u0915\u092E\u0930\u093E \u0928\u0939\u0940\u0902 \u091B\u094B\u0921\u093C\u0924\u0947,
\u0935\u094B \u0924\u0941\u092E\u094D\u0939\u093E\u0930\u0947 \u0939\u093F\u0938\u094D\u0938\u0947 \u0915\u0940 \u0936\u093E\u092E\u0947\u0902 \u092D\u0940 \u0938\u092E\u0947\u091F \u0932\u0947 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964
\u0939\u092E \u0915\u0939\u0924\u0947 \u0930\u0939\u0947 \u0915\u093F \u0938\u092C \u0915\u0941\u091B \u0935\u0915\u093C\u094D\u0924 \u0915\u0947 \u0938\u093E\u0925 \u0920\u0940\u0915 \u0939\u094B\u0917\u093E,
\u092A\u0930 \u0935\u0915\u093C\u094D\u0924 \u0924\u094B \u0938\u093F\u0930\u094D\u092B\u093C \u0926\u0930\u094D\u0926 \u0915\u094B \u091A\u0941\u092A \u0930\u0939\u0928\u0947 \u0915\u0940 \u0906\u0926\u0924 \u0938\u093F\u0916\u093E\u0924\u093E \u0939\u0948\u0964

\u0905\u092C \u0936\u093F\u0915\u093E\u092F\u0924 \u0928\u0939\u0940\u0902 \u0930\u0939\u0940 \u0915\u093F\u0938\u0940 \u0938\u0947 \u092D\u0940 \u092E\u0941\u091D\u0947,
\u092C\u0938 \u0926\u093F\u0932 \u092E\u0947\u0902 \u090F\u0915 \u092A\u0941\u0930\u093E\u0928\u0940 \u0924\u0938\u094D\u0935\u0940\u0930 \u0938\u0940 \u0930\u0916\u0940 \u0939\u0948\u2014
\u091C\u093F\u0938\u0947 \u0926\u0947\u0916 \u0915\u0930 \u0906\u091C \u092D\u0940 \u090F\u0915 \u0939\u0932\u094D\u0915\u0940 \u092E\u0941\u0938\u094D\u0915\u093E\u0928 \u0906 \u091C\u093E\u0924\u0940 \u0939\u0948,
\u0914\u0930 \u0905\u0917\u0932\u0947 \u0939\u0940 \u092A\u0932 \u0906\u0901\u0916\u0947\u0902 \u092B\u093F\u0930 \u092D\u0940\u0917 \u091C\u093E\u0924\u0940 \u0939\u0948\u0902\u0964`,
    createdAt: "2026-11-12T20:15:00.000Z",
    updatedAt: "2026-11-12T20:15:00.000Z"
  },
  {
    id: "poem-banaras-ki-shaam",
    title: "\u0936\u0939\u0930 \u0938\u0947 \u0926\u0942\u0930, \u0918\u0930 \u0915\u0940 \u092F\u093E\u0926",
    category: "Memories",
    language: "Hindi",
    moodTheme: "parchment",
    featured: true,
    excerpt: "\u0938\u092A\u0928\u094B\u0902 \u0915\u0940 \u0926\u094C\u0921\u093C \u092E\u0947\u0902 \u0915\u0908 \u092C\u093E\u0930 \u0939\u092E \u0935\u0939\u0940 \u0906\u0902\u0917\u0928 \u092A\u0940\u091B\u0947 \u091B\u094B\u0921\u093C \u0906\u0924\u0947 \u0939\u0948\u0902, \u091C\u0939\u093E\u0901 \u0938\u092C\u0938\u0947 \u092A\u0939\u0932\u0947 \u0939\u0901\u0938\u0928\u093E \u0938\u0940\u0916\u093E \u0925\u093E\u0964",
    content: `\u0938\u092A\u0928\u094B\u0902 \u0915\u0947 \u092A\u0940\u091B\u0947 \u091A\u0932\u0924\u0947-\u091A\u0932\u0924\u0947 \u0907\u0924\u0928\u0940 \u0926\u0942\u0930 \u0906 \u0917\u090F,
\u0915\u093F \u0905\u092C \u0918\u0930 \u0915\u093E \u0930\u093E\u0938\u094D\u0924\u093E \u092D\u0940 \u0928\u0915\u094D\u0936\u0947 \u092E\u0947\u0902 \u0915\u092E, \u092F\u093E\u0926\u094B\u0902 \u092E\u0947\u0902 \u091C\u093C\u094D\u092F\u093E\u0926\u093E \u0926\u093F\u0916\u0924\u093E \u0939\u0948\u0964
\u0924\u094D\u092F\u094B\u0939\u093E\u0930 \u0906\u0924\u0947 \u0939\u0948\u0902, \u0915\u092E\u0930\u0947 \u092E\u0947\u0902 \u0930\u094C\u0936\u0928\u0940 \u092D\u0940 \u091C\u0932\u0924\u0940 \u0939\u0948,
\u092A\u0930 \u092E\u093E\u0901 \u0915\u0947 \u0939\u093E\u0925 \u0915\u0940 \u091A\u093E\u092F \u0915\u0947 \u092C\u093F\u0928\u093E \u0936\u093E\u092E \u0905\u0927\u0942\u0930\u0940 \u0938\u0940 \u0932\u0917\u0924\u0940 \u0939\u0948\u0964

\u0918\u093E\u091F \u0915\u0940 \u0939\u0935\u093E\u090F\u0902, \u0917\u0932\u093F\u092F\u094B\u0902 \u0915\u093E \u0905\u092A\u0928\u093E\u092A\u0928,
\u0914\u0930 \u0935\u094B \u092C\u093F\u0928\u093E \u0915\u093F\u0938\u0940 \u0935\u091C\u0939 \u0935\u093E\u0932\u0940 \u0939\u0901\u0938\u0940\u2014
\u0907\u0902\u0938\u093E\u0928 \u091A\u093E\u0939\u0947 \u091C\u093F\u0924\u0928\u093E \u092C\u0921\u093C\u093E \u0939\u094B \u091C\u093E\u090F \u0936\u0939\u0930 \u092E\u0947\u0902,
\u0926\u093F\u0932 \u0915\u093E \u090F\u0915 \u0915\u094B\u0928\u093E \u0939\u092E\u0947\u0936\u093E \u0905\u092A\u0928\u0947 \u0918\u0930 \u0915\u0940 \u0926\u0939\u0932\u0940\u091C\u093C \u092A\u0930 \u092C\u0948\u0920\u093E \u0930\u0939\u0924\u093E \u0939\u0948\u0964`,
    createdAt: "2026-11-05T19:00:00.000Z",
    updatedAt: "2026-11-05T19:00:00.000Z"
  },
  {
    id: "poem-barabar-ka-rishta",
    title: "\u092C\u0930\u093E\u092C\u0930 \u0915\u093E \u0938\u092E\u094D\u092E\u093E\u0928",
    category: "Relationships",
    language: "Hindi",
    moodTheme: "burgundy",
    featured: false,
    excerpt: "\u0930\u093F\u0936\u094D\u0924\u0947 \u0938\u093F\u0930\u094D\u092B\u093C \u0938\u093E\u0925 \u0930\u0939\u0928\u0947 \u0938\u0947 \u0928\u0939\u0940\u0902, \u090F\u0915-\u0926\u0942\u0938\u0930\u0947 \u0915\u094B \u092C\u0930\u093E\u092C\u0930\u0940 \u0938\u0947 \u0938\u092E\u091D\u0928\u0947 \u0938\u0947 \u091F\u093F\u0915\u0924\u0947 \u0939\u0948\u0902\u0964",
    content: `\u0930\u093F\u0936\u094D\u0924\u093E \u0915\u094B\u0908 \u090F\u0915 \u0924\u0930\u092B\u093C\u093E \u0938\u092E\u091D\u094C\u0924\u093E \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u093E,
\u091C\u0939\u093E\u0901 \u090F\u0915 \u0939\u0940 \u0926\u093F\u0932 \u0939\u0930 \u092C\u093E\u0930 \u091D\u0941\u0915\u0928\u0947 \u0915\u094B \u092E\u091C\u092C\u0942\u0930 \u0939\u094B\u0964
\u0905\u0917\u0930 \u0926\u094B \u0918\u0930\u094B\u0902 \u0915\u0947 \u0928\u093E\u092E \u091C\u0941\u0921\u093C\u0947 \u0939\u0948\u0902 \u090F\u0915 \u0921\u094B\u0930 \u0938\u0947,
\u0924\u094B \u0938\u092E\u094D\u092E\u093E\u0928 \u0915\u093E \u092A\u0932\u0921\u093C\u093E \u092D\u0940 \u0926\u094B\u0928\u094B\u0902 \u0913\u0930 \u092C\u0930\u093E\u092C\u0930 \u0939\u094B\u0928\u093E \u091A\u093E\u0939\u093F\u090F\u0964

\u092A\u094D\u092F\u093E\u0930 \u092E\u0947\u0902 \u0905\u0939\u092E \u0938\u0947 \u090A\u092A\u0930 \u0939\u092E\u0947\u0936\u093E \u0905\u092A\u0928\u093E\u092A\u0928 \u0930\u0916\u0928\u093E,
\u0914\u0930 \u091B\u094B\u091F\u0940 \u092C\u093E\u0924\u094B\u0902 \u092A\u0930 \u0932\u0902\u092C\u0940 \u091A\u0941\u092A\u094D\u092A\u093F\u092F\u093E\u0901 \u092E\u0924 \u092A\u093E\u0932\u0928\u093E\u0964
\u091C\u093C\u094D\u092F\u093E\u0926\u093E\u0924\u0930 \u0930\u093F\u0936\u094D\u0924\u0947 \u0915\u093F\u0938\u0940 \u0924\u0942\u092B\u093C\u093E\u0928 \u0938\u0947 \u0928\u0939\u0940\u0902 \u091F\u0942\u091F\u0924\u0947,
\u0935\u094B \u092C\u0938 \u0905\u0928\u0915\u0939\u0940 \u0909\u092E\u094D\u092E\u0940\u0926\u094B\u0902 \u0915\u0947 \u092C\u094B\u091D \u0938\u0947 \u0925\u0915 \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964`,
    createdAt: "2026-10-19T14:40:00.000Z",
    updatedAt: "2026-10-19T14:40:00.000Z"
  },
  {
    id: "poem-sabr-ki-taaqat",
    title: "\u0938\u092C\u094D\u0930 \u0914\u0930 \u0935\u0915\u093C\u094D\u0924",
    category: "Life",
    language: "Hindi",
    moodTheme: "gold",
    featured: false,
    excerpt: "\u0939\u0930 \u0938\u0935\u093E\u0932 \u0915\u093E \u091C\u0935\u093E\u092C \u0924\u0941\u0930\u0902\u0924 \u0928\u0939\u0940\u0902 \u092E\u093F\u0932\u0924\u093E; \u0915\u0941\u091B \u0909\u0924\u094D\u0924\u0930 \u0938\u093F\u0930\u094D\u092B\u093C \u0936\u093E\u0902\u0924 \u0907\u0902\u0924\u091C\u093C\u093E\u0930 \u0915\u0947 \u092C\u093E\u0926 \u092E\u093F\u0932\u0924\u0947 \u0939\u0948\u0902\u0964",
    content: `\u0939\u0930 \u0926\u093F\u0928 \u090F\u0915 \u091C\u0948\u0938\u093E \u0906\u0938\u093E\u0928 \u0928\u0939\u0940\u0902 \u0939\u094B\u0924\u093E,
\u0915\u0941\u091B \u0938\u0941\u092C\u0939\u0947\u0902 \u092D\u093E\u0930\u0940 \u0939\u094B\u0924\u0940 \u0939\u0948\u0902, \u0915\u0941\u091B \u0930\u093E\u0924\u0947\u0902 \u092C\u0947\u0939\u0926 \u0932\u0902\u092C\u0940\u0964
\u092A\u0930 \u0918\u092C\u0930\u093E\u0928\u093E \u092E\u0924 \u091C\u092C \u0930\u093E\u0938\u094D\u0924\u0947 \u0927\u0941\u0902\u0927\u0932\u0947 \u0928\u091C\u093C\u0930 \u0906\u090F\u0901,
\u0915\u094D\u092F\u094B\u0902\u0915\u093F \u0938\u092C\u0938\u0947 \u0938\u093E\u092B\u093C \u0938\u0935\u0947\u0930\u093E \u0917\u0939\u0930\u0940 \u0930\u093E\u0924 \u0915\u0947 \u092C\u093E\u0926 \u0939\u0940 \u0906\u0924\u093E \u0939\u0948\u0964

\u091C\u094B \u091F\u0942\u091F \u0917\u092F\u093E \u0939\u0948 \u0909\u0938\u0947 \u091C\u093C\u093F\u0926 \u0938\u0947 \u092E\u0924 \u091C\u094B\u0921\u093C\u094B,
\u0916\u0941\u0926 \u0915\u094B \u0925\u094B\u0921\u093C\u093E \u0935\u0915\u093C\u094D\u0924 \u0914\u0930 \u0925\u094B\u0921\u093C\u0940 \u0928\u0930\u092E\u0940 \u0926\u094B\u0964
\u0935\u0915\u093C\u094D\u0924 \u0938\u093F\u0930\u094D\u092B\u093C \u0907\u092E\u094D\u0924\u093F\u0939\u093E\u0928 \u0939\u0940 \u0928\u0939\u0940\u0902 \u0932\u0947\u0924\u093E \u091C\u093C\u093F\u0902\u0926\u0917\u0940 \u092E\u0947\u0902,
\u0938\u0939\u0940 \u092E\u094B\u0921\u093C \u092A\u0930 \u0938\u0939\u0940 \u0932\u094B\u0917 \u0914\u0930 \u0938\u0939\u0940 \u0938\u0941\u0915\u0942\u0928 \u092D\u0940 \u0935\u0939\u0940 \u0932\u093E\u0924\u093E \u0939\u0948\u0964`,
    createdAt: "2026-09-29T09:10:00.000Z",
    updatedAt: "2026-09-29T09:10:00.000Z"
  }
];
var INITIAL_SETTINGS = {
  brandName: "FEELopedia",
  brandSubtitle: "BY AARUSH",
  tagline: "Feelings That Speak Louder Than Words.",
  heroSupportingText: "Some feelings are too deep for words, yet poetry finds a way to express them.",
  aboutHeading: "Behind Every Feeling, There Is a Story.",
  aboutIntro: "Feelopedia by Aarush is a quiet corner on the internet dedicated to Hindi poetry, emotional voiceovers, and stories that mirror what people carry silently in their hearts.",
  aboutParagraphs: [
    "Rooted in the warmth of Banaras and shaped by everyday life between a 10-to-6 routine and late-night writing, Aarush turns ordinary human moments into verses people immediately recognize as their own.",
    "Every piece begins with a simple feeling\u2014missing home on a festival night, choosing silence over ego, holding onto unspoken love, or pausing to notice fairness inside our families and relationships.",
    'This space exists for every silent smile, every heavy pause, and every quiet moment where someone listens and thinks, "Main bhi yeh feel karta hoon."'
  ],
  aboutLocationNote: "Banarasi storyteller \xB7 Hindi poetry & voiceovers",
  contactEmail: "",
  socialLinks: {
    youtube: "https://www.youtube.com/channel/UCVL-aCds1ozNvjFNzcrMvwQ",
    instagram: "https://www.instagram.com/mr_jais01",
    x: "",
    facebook: "",
    spotify: "",
    threads: ""
  },
  updatedAt: "2026-12-31T00:00:00.000Z"
};
function createInitialStore() {
  return {
    channelSnapshot: INITIAL_CHANNEL_SNAPSHOT,
    featuredVideoIds: INITIAL_CHANNEL_SNAPSHOT.videos.filter((v) => v.featured).map((v) => v.id),
    poems: INITIAL_POEMS,
    enquiries: [],
    settings: INITIAL_SETTINGS,
    analytics: {
      totalPageViews: 0,
      videoModalOpens: 0,
      poemReads: 0,
      enquirySubmissions: 0,
      dailyViews: {},
      recentEvents: []
    },
    adminCredential: null
  };
}
var cachedStore = null;
var storeDirty = false;
function isNetlifyRuntime() {
  return Boolean(
    process.env.NETLIFY || process.env.NETLIFY_LOCAL || process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}
function getStore() {
  if (cachedStore) {
    return cachedStore;
  }
  const safePath = ensureSafeDataPath(STORE_PATH);
  if (fs.existsSync(safePath)) {
    try {
      const raw = fs.readFileSync(safePath, "utf-8");
      const parsed = JSON.parse(raw);
      const defaults = createInitialStore();
      cachedStore = {
        channelSnapshot: parsed.channelSnapshot ?? defaults.channelSnapshot,
        featuredVideoIds: Array.isArray(parsed.featuredVideoIds) ? parsed.featuredVideoIds : defaults.featuredVideoIds,
        poems: Array.isArray(parsed.poems) ? parsed.poems : defaults.poems,
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        settings: {
          ...defaults.settings,
          ...parsed.settings ?? {},
          socialLinks: {
            ...defaults.settings.socialLinks,
            ...parsed.settings?.socialLinks ?? {}
          }
        },
        analytics: parsed.analytics ?? defaults.analytics,
        adminCredential: parsed.adminCredential ?? null,
        signingSecret: typeof parsed.signingSecret === "string" && parsed.signingSecret.length >= 32 ? parsed.signingSecret : void 0
      };
      return cachedStore;
    } catch {
      const fresh2 = createInitialStore();
      saveStore(fresh2);
      return fresh2;
    }
  }
  const fresh = createInitialStore();
  saveStore(fresh);
  return fresh;
}
function saveStore(store) {
  cachedStore = store;
  storeDirty = true;
  if (isNetlifyRuntime()) {
    return;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const safePath = ensureSafeDataPath(STORE_PATH);
  const tempPath = ensureSafeDataPath(path.resolve(DATA_DIR, `store.${process.pid}.tmp`));
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), "utf-8");
  fs.renameSync(tempPath, safePath);
  storeDirty = false;
}

// server/auth.ts
var attemptMap = /* @__PURE__ */ new Map();
var MAX_ATTEMPTS = 8;
var WINDOW_MS = 1e3 * 60 * 15;
function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}
function isRateLimited(ip) {
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}
function recordAuthFailure(ip) {
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}
function clearAuthFailures(ip) {
  attemptMap.delete(ip);
}
function hashPassword(password, salt) {
  const usedSalt = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, usedSalt, 64).toString("hex");
  return { salt: usedSalt, hash: derived };
}
function verifyHash(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
function verifyEnvPassword(password, envPassword) {
  const a = crypto.createHash("sha256").update(password).digest();
  const b = crypto.createHash("sha256").update(envPassword).digest();
  return crypto.timingSafeEqual(a, b);
}
function getAuthStatus() {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return { setupRequired: false, mode: "env" };
  }
  const store = getStore();
  if (store.adminCredential) {
    return { setupRequired: false, mode: "claimed" };
  }
  return { setupRequired: true, mode: "unclaimed" };
}
function claimInitialAdminPassword(password) {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return false;
  }
  const store = getStore();
  if (store.adminCredential) {
    return false;
  }
  const { salt, hash } = hashPassword(password);
  store.adminCredential = {
    salt,
    hash,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  saveStore(store);
  return true;
}
function verifyAdminPassword(password) {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return verifyEnvPassword(password, envPass);
  }
  const store = getStore();
  if (!store.adminCredential) {
    return false;
  }
  return verifyHash(password, store.adminCredential.salt, store.adminCredential.hash);
}
var SESSION_TTL_MS = 1e3 * 60 * 60 * 24;
var revokedTokenHashes = /* @__PURE__ */ new Set();
function getSigningSecret() {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash("sha256").update(envSecret).digest();
  }
  const store = getStore();
  if (!store.signingSecret || store.signingSecret.length < 32) {
    store.signingSecret = crypto.randomBytes(32).toString("hex");
    saveStore(store);
  }
  return Buffer.from(store.signingSecret, "hex");
}
function getCredentialFingerprint() {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return crypto.createHash("sha256").update(`env:${envPass}`).digest("hex").slice(0, 16);
  }
  const store = getStore();
  if (store.adminCredential) {
    return crypto.createHash("sha256").update(`db:${store.adminCredential.hash}`).digest("hex").slice(0, 16);
  }
  return "none";
}
function createSession() {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(12).toString("hex");
  const fingerprint = getCredentialFingerprint();
  const payload = `${expiresAt}.${nonce}.${fingerprint}`;
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("base64url");
  const token = `${Buffer.from(payload).toString("base64url")}.${sig}`;
  return { token, expiresAt };
}
function revokeSession(token) {
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  revokedTokenHashes.add(hash);
}
function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  const token = header.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}
function requireAdmin(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  if (revokedTokenHashes.has(tokenHash)) {
    res.status(401).json({ error: "Session expired. Please sign in again." });
    return;
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    res.status(401).json({ error: "Invalid session token." });
    return;
  }
  try {
    const [encodedPayload, providedSig] = parts;
    const payload = Buffer.from(encodedPayload, "base64url").toString("utf-8");
    const expectedSig = crypto.createHmac("sha256", getSigningSecret()).update(payload).digest("base64url");
    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: "Invalid session token." });
      return;
    }
    const [expStr, , fingerprint] = payload.split(".");
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) {
      res.status(401).json({ error: "Session expired. Please sign in again." });
      return;
    }
    if (fingerprint !== getCredentialFingerprint()) {
      res.status(401).json({ error: "Credentials changed. Please sign in again." });
      return;
    }
    next();
  } catch {
    res.status(401).json({ error: "Invalid session token." });
  }
}

// server/mailer.ts
function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
async function sendEnquiryNotification(enquiry, configuredRecipientEmail) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = (process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || configuredRecipientEmail || "").trim();
  const fromAddress = process.env.SMTP_FROM?.trim() || "Feelopedia by Aarush <onboarding@resend.dev>";
  if (!apiKey || !recipient || !recipient.includes("@")) {
    return "not_configured";
  }
  const html = `
    <div style="font-family: Georgia, serif; background:#101014; color:#F8F5F0; padding:32px; border-radius:12px;">
      <p style="color:#C5A46D; font-size:12px; letter-spacing:2px; margin:0 0 8px;">FEELOPEDIA BY AARUSH</p>
      <h2 style="margin:0 0 20px; font-weight:500;">New Website Enquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(enquiry.fullName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(enquiry.email)}</p>
      ${enquiry.mobile ? `<p><strong>Mobile:</strong> ${escapeHtml(enquiry.mobile)}</p>` : ""}
      <p><strong>Type:</strong> ${escapeHtml(enquiry.enquiryType)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(enquiry.subject)}</p>
      <div style="margin-top:20px; padding:16px; background:#18181f; border-radius:8px; white-space:pre-wrap;">${escapeHtml(enquiry.message)}</div>
    </div>
  `;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: enquiry.email,
        subject: `[Feelopedia Enquiry] ${enquiry.enquiryType}: ${enquiry.subject}`,
        html
      }),
      signal: AbortSignal.timeout(8e3)
    });
    if (!res.ok) {
      return "failed";
    }
    return "sent";
  } catch {
    return "failed";
  }
}

// server/youtube.ts
var DEFAULT_CHANNEL_ID = "UCVL-aCds1ozNvjFNzcrMvwQ";
var CACHE_TTL_MS = 1e3 * 60 * 30;
function decodeXmlEntities(input) {
  return input.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'");
}
function cleanVideoTitle(raw) {
  return decodeXmlEntities(raw).replace(/\s*#[\w\u0900-\u097F]+/g, "").replace(/\s+/g, " ").trim();
}
function classifyVideo(title, description, url) {
  const combined = `${title} ${description}`.toLowerCase();
  const isShort = url.includes("/shorts/") || combined.includes("#shorts") || combined.includes("#short");
  if (combined.includes("story") || combined.includes("kahani") || combined.includes("beti vs bahu") || combined.includes("diwali") || combined.includes("life lesson") || combined.includes("effort vs attention")) {
    return { category: "stories", isShort };
  }
  if (combined.includes("poetry") || combined.includes("shayari") || combined.includes("poem") || combined.includes("love") || combined.includes("chup") || combined.includes("malaal") || combined.includes("ego")) {
    return { category: "poetry", isShort };
  }
  return { category: "general", isShort };
}
function isValidChannelId(id) {
  return /^UC[a-zA-Z0-9_-]{20,26}$/.test(id);
}
async function fetchViaYouTubeDataApi(channelId, apiKey, featuredIds) {
  const channelUrl = new URL("https://www.googleapis.com/youtube/v3/channels");
  channelUrl.searchParams.set("part", "snippet,statistics,brandingSettings,contentDetails");
  channelUrl.searchParams.set("id", channelId);
  channelUrl.searchParams.set("key", apiKey);
  const chRes = await fetch(channelUrl.toString(), { signal: AbortSignal.timeout(8e3) });
  if (chRes.status === 403 || chRes.status === 429) {
    const bodyText = await chRes.text();
    if (bodyText.includes("quotaExceeded") || chRes.status === 429) {
      return { snapshot: null, quotaExceeded: true };
    }
    throw new Error("YouTube API request denied");
  }
  if (!chRes.ok) {
    throw new Error(`YouTube API returned ${chRes.status}`);
  }
  const chJson = await chRes.json();
  const item = chJson.items?.[0];
  if (!item) return { snapshot: null, quotaExceeded: false };
  const uploadsId = item.contentDetails?.relatedPlaylists?.uploads;
  const videos = [];
  if (uploadsId) {
    const plItemsUrl = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    plItemsUrl.searchParams.set("part", "snippet,contentDetails");
    plItemsUrl.searchParams.set("playlistId", uploadsId);
    plItemsUrl.searchParams.set("maxResults", "30");
    plItemsUrl.searchParams.set("key", apiKey);
    const plRes = await fetch(plItemsUrl.toString(), { signal: AbortSignal.timeout(8e3) });
    if (plRes.ok) {
      const plJson = await plRes.json();
      const videoIds = (plJson.items ?? []).map((it) => it.contentDetails?.videoId).filter((v) => typeof v === "string" && v.length > 0);
      const statsMap = /* @__PURE__ */ new Map();
      if (videoIds.length > 0) {
        const vUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
        vUrl.searchParams.set("part", "statistics,contentDetails");
        vUrl.searchParams.set("id", videoIds.join(","));
        vUrl.searchParams.set("key", apiKey);
        const vRes = await fetch(vUrl.toString(), { signal: AbortSignal.timeout(8e3) });
        if (vRes.ok) {
          const vJson = await vRes.json();
          for (const vi of vJson.items ?? []) {
            statsMap.set(vi.id, {
              views: vi.statistics?.viewCount ? Number(vi.statistics.viewCount) : null,
              likes: vi.statistics?.likeCount ? Number(vi.statistics.likeCount) : null,
              duration: vi.contentDetails?.duration ?? null
            });
          }
        }
      }
      for (const entry of plJson.items ?? []) {
        const id = entry.contentDetails?.videoId;
        if (!id) continue;
        const rawTitle = entry.snippet?.title ?? "";
        const rawDesc = entry.snippet?.description ?? "";
        const stat = statsMap.get(id);
        const dur = stat?.duration ?? "";
        const shortByDur = /^PT(?:[0-5]?\dS|1M0S)$/.test(dur);
        const urlHint = shortByDur ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;
        const { category, isShort } = classifyVideo(rawTitle, rawDesc, urlHint);
        const thumb = entry.snippet?.thumbnails?.high?.url || entry.snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
        videos.push({
          id,
          title: cleanVideoTitle(rawTitle),
          description: decodeXmlEntities(rawDesc).slice(0, 500),
          publishedAt: entry.snippet?.publishedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
          thumbnailUrl: thumb,
          url: isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`,
          isShort,
          viewCount: stat?.views ?? null,
          likeCount: stat?.likes ?? null,
          duration: stat?.duration ?? null,
          category,
          featured: featuredIds.includes(id)
        });
      }
    }
  }
  const playlists = [];
  const pUrl = new URL("https://www.googleapis.com/youtube/v3/playlists");
  pUrl.searchParams.set("part", "snippet,contentDetails");
  pUrl.searchParams.set("channelId", channelId);
  pUrl.searchParams.set("maxResults", "10");
  pUrl.searchParams.set("key", apiKey);
  const pRes = await fetch(pUrl.toString(), { signal: AbortSignal.timeout(8e3) });
  if (pRes.ok) {
    const pJson = await pRes.json();
    for (const pl of pJson.items ?? []) {
      playlists.push({
        id: pl.id,
        title: pl.snippet?.title ?? "Playlist",
        description: pl.snippet?.description ?? "",
        thumbnailUrl: pl.snippet?.thumbnails?.high?.url || pl.snippet?.thumbnails?.medium?.url || "",
        itemCount: pl.contentDetails?.itemCount ?? 0,
        url: `https://www.youtube.com/playlist?list=${pl.id}`
      });
    }
  }
  const snapshot = {
    channelId: item.id,
    title: item.snippet.title,
    handle: item.snippet.customUrl || "@FeelopediaByAarush",
    channelUrl: `https://www.youtube.com/channel/${item.id}`,
    description: item.snippet.description,
    profileImageUrl: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || "",
    bannerImageUrl: item.brandingSettings?.image?.bannerExternalUrl || "",
    publishedAt: item.snippet.publishedAt,
    country: item.snippet.country || "India",
    subscriberCount: item.statistics?.hiddenSubscriberCount ? null : item.statistics?.subscriberCount ? Number(item.statistics.subscriberCount) : null,
    totalViews: item.statistics?.viewCount ? Number(item.statistics.viewCount) : null,
    totalVideos: item.statistics?.videoCount ? Number(item.statistics.videoCount) : null,
    source: "youtube_api",
    lastSyncedAt: (/* @__PURE__ */ new Date()).toISOString(),
    quotaExceeded: false,
    videos,
    playlists
  };
  return { snapshot, quotaExceeded: false };
}
async function fetchViaPublicFeed(channelId, existing, featuredIds, quotaExceeded) {
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const rssRes = await fetch(rssUrl, { signal: AbortSignal.timeout(8e3) });
  if (!rssRes.ok) {
    throw new Error(`RSS feed returned ${rssRes.status}`);
  }
  const rss = await rssRes.text();
  const entries = [...rss.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  const videos = [];
  for (const entry of entries) {
    const id = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    if (!id) continue;
    const rawTitle = (entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] ?? "";
    const link = (entry.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] ?? `https://www.youtube.com/watch?v=${id}`;
    const publishedAt = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] ?? (/* @__PURE__ */ new Date()).toISOString();
    const rawDesc = (entry.match(/<media:description>([\s\S]*?)<\/media:description>/) || [])[1] ?? "";
    const viewsRaw = (entry.match(/views="(\d+)"/) || [])[1];
    const thumb = (entry.match(/<media:thumbnail url="([^"]+)"/) || [])[1] ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    const { category, isShort } = classifyVideo(rawTitle, rawDesc, link);
    videos.push({
      id,
      title: cleanVideoTitle(rawTitle),
      description: decodeXmlEntities(rawDesc).split("**SEO Keywords:**")[0].trim().slice(0, 500),
      publishedAt,
      thumbnailUrl: thumb,
      url: link,
      isShort,
      viewCount: viewsRaw ? Number(viewsRaw) : null,
      category,
      featured: featuredIds.includes(id)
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
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "en-US,en;q=0.9"
      },
      signal: AbortSignal.timeout(8e3)
    });
    if (aboutRes.ok) {
      const html = await aboutRes.text();
      const subMatch = html.match(/"subscriberCountText":"([\d,]+)\s+subscribers?"/i);
      const vidMatch = html.match(/"videoCountText":"([\d,]+)\s+videos?"/i);
      const viewMatch = html.match(/"viewCountText":"([\d,]+)\s+views?"/i);
      const ogImg = (html.match(/property="og:image"\s+content="([^"]+)"/) || [])[1];
      const handleMatch = html.match(/"canonicalChannelUrl":"http:\/\/www\.youtube\.com\/(@[^"]+)"/);
      const descMatch = html.match(/"aboutChannelViewModel":\{"description":"((?:\\.|[^"\\])*)"/);
      if (subMatch) subscriberCount = Number(subMatch[1].replace(/,/g, ""));
      if (vidMatch) totalVideos = Number(vidMatch[1].replace(/,/g, ""));
      if (viewMatch) totalViews = Number(viewMatch[1].replace(/,/g, ""));
      if (ogImg) profileImageUrl = ogImg;
      if (handleMatch) handle = handleMatch[1];
      if (descMatch) {
        try {
          description = JSON.parse(`"${descMatch[1]}"`).trim();
        } catch {
        }
      }
    }
  } catch {
  }
  return {
    ...existing,
    description,
    profileImageUrl,
    handle,
    subscriberCount,
    totalVideos,
    totalViews,
    source: "youtube_public_feed",
    lastSyncedAt: (/* @__PURE__ */ new Date()).toISOString(),
    quotaExceeded,
    videos: videos.length > 0 ? videos : existing.videos
  };
}
async function getChannelData(forceRefresh = false) {
  const store = getStore();
  const current = store.channelSnapshot;
  const ageMs = Date.now() - new Date(current.lastSyncedAt).getTime();
  if (!forceRefresh && Number.isFinite(ageMs) && ageMs < CACHE_TTL_MS && current.videos.length > 0) {
    return {
      ...current,
      videos: current.videos.map((v) => ({
        ...v,
        featured: store.featuredVideoIds.includes(v.id)
      }))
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
    }
  }
  try {
    const publicSnapshot = await fetchViaPublicFeed(
      channelId,
      current,
      store.featuredVideoIds,
      quotaExceeded
    );
    store.channelSnapshot = publicSnapshot;
    saveStore(store);
    return publicSnapshot;
  } catch {
    return {
      ...current,
      source: "cached_snapshot",
      quotaExceeded,
      videos: current.videos.map((v) => ({
        ...v,
        featured: store.featuredVideoIds.includes(v.id)
      }))
    };
  }
}

// server.ts
var PORT = Number(process.env.PORT) || 3e3;
var app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
var ALLOWED_ENQUIRY_TYPES = [
  "Collaboration",
  "Brand Promotion",
  "Sponsorship",
  "Poetry / Writing Request",
  "Business Enquiry",
  "General Enquiry",
  "Other"
];
var ALLOWED_POETRY_CATEGORIES = [
  "Love",
  "Heartbreak",
  "Life",
  "Memories",
  "Relationships",
  "Unspoken Feelings"
];
var ALLOWED_MOOD_THEMES = ["midnight", "burgundy", "parchment", "gold"];
var ALLOWED_LANGUAGES = ["Hindi", "Hinglish", "English"];
function isValidHttpUrl(value, allowEmpty = true) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
var enquiryRateMap = /* @__PURE__ */ new Map();
var ENQUIRY_MAX_PER_HOUR = 6;
function createChallengeToken(a, b, expiresAt) {
  const payload = `${a}:${b}:${expiresAt}`;
  const sig = crypto2.createHmac("sha256", getSigningSecret()).update(payload).digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}
function verifyChallengeToken(token, userAnswer) {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const parts = decoded.split(":");
    if (parts.length !== 4) return false;
    const [aStr, bStr, expStr, providedSig] = parts;
    const a = Number(aStr);
    const b = Number(bStr);
    const exp = Number(expStr);
    if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isFinite(exp)) return false;
    if (Date.now() > exp) return false;
    const expectedSig = crypto2.createHmac("sha256", getSigningSecret()).update(`${aStr}:${bStr}:${expStr}`).digest("hex");
    const s1 = Buffer.from(providedSig, "hex");
    const s2 = Buffer.from(expectedSig, "hex");
    if (s1.length !== s2.length || !crypto2.timingSafeEqual(s1, s2)) return false;
    return userAnswer === a + b;
  } catch {
    return false;
  }
}
function recordAnalyticsEvent(type, label) {
  const store = getStore();
  const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  if (type === "page_view") {
    store.analytics.totalPageViews += 1;
    store.analytics.dailyViews[day] = (store.analytics.dailyViews[day] || 0) + 1;
  } else if (type === "video_play") {
    store.analytics.videoModalOpens += 1;
  } else if (type === "poem_read") {
    store.analytics.poemReads += 1;
  } else if (type === "enquiry") {
    store.analytics.enquirySubmissions += 1;
  }
  store.analytics.recentEvents.unshift({
    type,
    label: label.slice(0, 120),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  store.analytics.recentEvents = store.analytics.recentEvents.slice(0, 30);
  saveStore(store);
}
app.get("/robots.txt", (req, res) => {
  const baseUrl = process.env.APP_URL?.trim().replace(/\/$/, "") || `${req.protocol}://${req.get("host")}`;
  res.type("text/plain").send(
    `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/
Sitemap: ${baseUrl}/sitemap.xml
`
  );
});
app.get("/sitemap.xml", (req, res) => {
  const baseUrl = process.env.APP_URL?.trim().replace(/\/$/, "") || `${req.protocol}://${req.get("host")}`;
  const lastMod = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${baseUrl}/#about</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${baseUrl}/#videos</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/#poetry</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/#contact</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
</urlset>`;
  res.type("application/xml").send(xml);
});
app.get("/api/site-data", async (_req, res) => {
  try {
    const store = getStore();
    const channel = await getChannelData(false);
    const publicSettings = {
      ...store.settings,
      // Only expose public contactEmail if admin explicitly configured one
      contactEmail: store.settings.contactEmail || ""
    };
    res.json({
      channel,
      poems: store.poems,
      settings: publicSettings
    });
  } catch {
    res.status(500).json({ error: "Unable to load site content" });
  }
});
app.get("/api/youtube", async (_req, res) => {
  try {
    const channel = await getChannelData(false);
    res.json(channel);
  } catch {
    res.status(500).json({ error: "Unable to load YouTube channel data" });
  }
});
app.get("/api/poetry", (_req, res) => {
  const store = getStore();
  res.json(store.poems);
});
app.post("/api/analytics/track", (req, res) => {
  const { type, label } = req.body ?? {};
  if (type === "page_view" || type === "video_play" || type === "poem_read") {
    recordAnalyticsEvent(type, typeof label === "string" ? label : type);
  }
  res.json({ ok: true });
});
app.get("/api/enquiries/challenge", (_req, res) => {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 7) + 1;
  const expiresAt = Date.now() + 1e3 * 60 * 15;
  const token = createChallengeToken(a, b, expiresAt);
  res.json({ question: `What is ${a} + ${b}?`, token });
});
app.post("/api/enquiries", async (req, res) => {
  const ip = getClientIp(req);
  const now = Date.now();
  const rateEntry = enquiryRateMap.get(ip);
  if (rateEntry && now < rateEntry.resetAt && rateEntry.count >= ENQUIRY_MAX_PER_HOUR) {
    res.status(429).json({ error: "Too many enquiries submitted recently. Please try again later." });
    return;
  }
  const body = req.body ?? {};
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    res.status(400).json({ error: "Spam protection check failed." });
    return;
  }
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const mobile = typeof body.mobile === "string" ? body.mobile.trim() : "";
  const enquiryType = typeof body.enquiryType === "string" ? body.enquiryType.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const consentAccepted = body.consentAccepted === true;
  const challengeToken = typeof body.challengeToken === "string" ? body.challengeToken : "";
  const challengeAnswer = Number(body.challengeAnswer);
  if (!fullName || fullName.length < 2 || fullName.length > 100) {
    res.status(400).json({ error: "Please enter your full name (2\u2013100 characters)." });
    return;
  }
  if (!isValidEmail(email) || email.length > 150) {
    res.status(400).json({ error: "Please enter a valid email address." });
    return;
  }
  if (mobile && (mobile.length > 24 || !/^[+\d\s\-()]+$/.test(mobile))) {
    res.status(400).json({ error: "Please enter a valid mobile number." });
    return;
  }
  if (!ALLOWED_ENQUIRY_TYPES.includes(enquiryType)) {
    res.status(400).json({ error: "Please select a valid enquiry type." });
    return;
  }
  if (!subject || subject.length < 3 || subject.length > 160) {
    res.status(400).json({ error: "Please enter a subject (3\u2013160 characters)." });
    return;
  }
  if (!message || message.length < 10 || message.length > 3e3) {
    res.status(400).json({ error: "Please write a message (10\u20133000 characters)." });
    return;
  }
  if (!consentAccepted) {
    res.status(400).json({ error: "Please accept the Privacy Policy consent to submit your enquiry." });
    return;
  }
  if (!challengeToken || !verifyChallengeToken(challengeToken, challengeAnswer)) {
    res.status(400).json({ error: "Verification answer was incorrect or expired. Please try again." });
    return;
  }
  const store = getStore();
  const dedupeHash = crypto2.createHash("sha256").update(`${email}|${subject.toLowerCase()}|${message.toLowerCase()}`).digest("hex");
  const duplicateWindowMs = 1e3 * 60 * 10;
  const isDuplicate = store.enquiries.some(
    (e) => e.dedupeHash === dedupeHash && now - new Date(e.createdAt).getTime() < duplicateWindowMs
  );
  if (isDuplicate) {
    res.status(409).json({
      error: "This enquiry was already received moments ago. Please wait before submitting again."
    });
    return;
  }
  const enquiry = {
    id: `enq_${crypto2.randomUUID().slice(0, 12)}`,
    fullName,
    email,
    mobile,
    enquiryType,
    subject,
    message,
    consentAccepted: true,
    isRead: false,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    emailNotificationStatus: "not_configured",
    dedupeHash
  };
  enquiry.emailNotificationStatus = await sendEnquiryNotification(
    enquiry,
    store.settings.contactEmail
  );
  store.enquiries.unshift(enquiry);
  saveStore(store);
  recordAnalyticsEvent("enquiry", `${enquiryType}: ${subject}`);
  if (!rateEntry || now > rateEntry.resetAt) {
    enquiryRateMap.set(ip, { count: 1, resetAt: now + 1e3 * 60 * 60 });
  } else {
    rateEntry.count += 1;
  }
  res.status(201).json({
    ok: true,
    message: "Thank you for reaching out! Your message has been received. I'll get back to you soon."
  });
});
app.get("/api/auth/status", (_req, res) => {
  res.json(getAuthStatus());
});
app.post("/api/auth/setup", (req, res) => {
  const status = getAuthStatus();
  if (!status.setupRequired) {
    res.status(409).json({ error: "Admin password is already configured." });
    return;
  }
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: "Please choose a password between 8 and 128 characters." });
    return;
  }
  const claimed = claimInitialAdminPassword(password);
  if (!claimed) {
    res.status(409).json({ error: "Admin password was already claimed." });
    return;
  }
  const session = createSession();
  res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
});
app.post("/api/auth/login", (req, res) => {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({ error: "Too many failed attempts. Please wait 15 minutes." });
    return;
  }
  const status = getAuthStatus();
  if (status.setupRequired) {
    res.status(409).json({ error: "Please complete first-time admin setup first." });
    return;
  }
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!verifyAdminPassword(password)) {
    recordAuthFailure(ip);
    res.status(401).json({ error: "Incorrect password." });
    return;
  }
  clearAuthFailures(ip);
  const session = createSession();
  res.json({ token: session.token, expiresAt: session.expiresAt });
});
app.post("/api/auth/logout", (req, res) => {
  const token = extractBearerToken(req);
  if (token) revokeSession(token);
  res.json({ ok: true });
});
app.get("/api/admin/overview", requireAdmin, async (_req, res) => {
  const store = getStore();
  const channel = await getChannelData(false);
  res.json({
    enquiries: store.enquiries,
    unreadEnquiries: store.enquiries.filter((e) => !e.isRead).length,
    poems: store.poems,
    settings: store.settings,
    analytics: store.analytics,
    channel,
    featuredVideoIds: store.featuredVideoIds,
    emailNotificationsConfigured: Boolean(
      process.env.RESEND_API_KEY?.trim() && (process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || store.settings.contactEmail)
    ),
    youtubeApiConfigured: Boolean(process.env.YOUTUBE_API_KEY?.trim())
  });
});
app.patch("/api/admin/enquiries/:id", requireAdmin, (req, res) => {
  const store = getStore();
  const target = store.enquiries.find((e) => e.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: "Enquiry not found" });
    return;
  }
  if (typeof req.body?.isRead === "boolean") {
    target.isRead = req.body.isRead;
    saveStore(store);
  }
  res.json(target);
});
app.delete("/api/admin/enquiries/:id", requireAdmin, (req, res) => {
  const store = getStore();
  const before = store.enquiries.length;
  store.enquiries = store.enquiries.filter((e) => e.id !== req.params.id);
  if (store.enquiries.length === before) {
    res.status(404).json({ error: "Enquiry not found" });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});
app.post("/api/admin/poetry", requireAdmin, (req, res) => {
  const body = req.body ?? {};
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const category = body.category;
  const language = body.language;
  const moodTheme = body.moodTheme;
  const featured = Boolean(body.featured);
  if (!title || title.length > 140) {
    res.status(400).json({ error: "Title is required (max 140 characters)." });
    return;
  }
  if (!content || content.length > 5e3) {
    res.status(400).json({ error: "Poetry text is required (max 5000 characters)." });
    return;
  }
  if (!ALLOWED_POETRY_CATEGORIES.includes(category)) {
    res.status(400).json({ error: "Invalid poetry category." });
    return;
  }
  if (!ALLOWED_LANGUAGES.includes(language)) {
    res.status(400).json({ error: "Invalid language." });
    return;
  }
  if (!ALLOWED_MOOD_THEMES.includes(moodTheme)) {
    res.status(400).json({ error: "Invalid mood theme." });
    return;
  }
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  const poem = {
    id: `poem_${crypto2.randomUUID().slice(0, 10)}`,
    title,
    content,
    excerpt: excerpt || content.split("\n")[0].slice(0, 160),
    category,
    language,
    moodTheme,
    featured,
    createdAt: nowIso,
    updatedAt: nowIso
  };
  const store = getStore();
  store.poems.unshift(poem);
  saveStore(store);
  res.status(201).json(poem);
});
app.put("/api/admin/poetry/:id", requireAdmin, (req, res) => {
  const store = getStore();
  const index = store.poems.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: "Poem not found" });
    return;
  }
  const body = req.body ?? {};
  const title = typeof body.title === "string" ? body.title.trim() : store.poems[index].title;
  const content = typeof body.content === "string" ? body.content.trim() : store.poems[index].content;
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : store.poems[index].excerpt;
  const category = body.category ?? store.poems[index].category;
  const language = body.language ?? store.poems[index].language;
  const moodTheme = body.moodTheme ?? store.poems[index].moodTheme;
  const featured = typeof body.featured === "boolean" ? body.featured : store.poems[index].featured;
  if (!title || title.length > 140 || !content || content.length > 5e3) {
    res.status(400).json({ error: "Please provide valid title and content." });
    return;
  }
  if (!ALLOWED_POETRY_CATEGORIES.includes(category)) {
    res.status(400).json({ error: "Invalid category." });
    return;
  }
  if (!ALLOWED_LANGUAGES.includes(language)) {
    res.status(400).json({ error: "Invalid language." });
    return;
  }
  if (!ALLOWED_MOOD_THEMES.includes(moodTheme)) {
    res.status(400).json({ error: "Invalid mood theme." });
    return;
  }
  store.poems[index] = {
    ...store.poems[index],
    title,
    content,
    excerpt: excerpt || content.split("\n")[0].slice(0, 160),
    category,
    language,
    moodTheme,
    featured,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  saveStore(store);
  res.json(store.poems[index]);
});
app.delete("/api/admin/poetry/:id", requireAdmin, (req, res) => {
  const store = getStore();
  const before = store.poems.length;
  store.poems = store.poems.filter((p) => p.id !== req.params.id);
  if (store.poems.length === before) {
    res.status(404).json({ error: "Poem not found" });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});
app.put("/api/admin/featured-videos", requireAdmin, (req, res) => {
  const ids = req.body?.featuredVideoIds;
  if (!Array.isArray(ids) || ids.length > 50 || !ids.every((id) => typeof id === "string")) {
    res.status(400).json({ error: "Invalid featuredVideoIds list." });
    return;
  }
  const store = getStore();
  store.featuredVideoIds = ids;
  store.channelSnapshot.videos = store.channelSnapshot.videos.map((v) => ({
    ...v,
    featured: ids.includes(v.id)
  }));
  saveStore(store);
  res.json({ featuredVideoIds: store.featuredVideoIds });
});
app.post("/api/admin/youtube/sync", requireAdmin, async (_req, res) => {
  try {
    const channel = await getChannelData(true);
    res.json(channel);
  } catch {
    res.status(500).json({ error: "Failed to refresh YouTube channel data." });
  }
});
app.put("/api/admin/settings", requireAdmin, (req, res) => {
  const store = getStore();
  const body = req.body ?? {};
  const next = { ...store.settings };
  if (typeof body.brandName === "string" && body.brandName.trim()) {
    next.brandName = body.brandName.trim().slice(0, 80);
  }
  if (typeof body.brandSubtitle === "string") {
    next.brandSubtitle = body.brandSubtitle.trim().slice(0, 60);
  }
  if (typeof body.tagline === "string" && body.tagline.trim()) {
    next.tagline = body.tagline.trim().slice(0, 160);
  }
  if (typeof body.heroSupportingText === "string" && body.heroSupportingText.trim()) {
    next.heroSupportingText = body.heroSupportingText.trim().slice(0, 320);
  }
  if (typeof body.aboutHeading === "string" && body.aboutHeading.trim()) {
    next.aboutHeading = body.aboutHeading.trim().slice(0, 140);
  }
  if (typeof body.aboutIntro === "string" && body.aboutIntro.trim()) {
    next.aboutIntro = body.aboutIntro.trim().slice(0, 500);
  }
  if (Array.isArray(body.aboutParagraphs)) {
    next.aboutParagraphs = body.aboutParagraphs.filter((p) => typeof p === "string" && p.trim().length > 0).map((p) => p.trim().slice(0, 700)).slice(0, 6);
  }
  if (typeof body.aboutLocationNote === "string") {
    next.aboutLocationNote = body.aboutLocationNote.trim().slice(0, 120);
  }
  if (typeof body.contactEmail === "string") {
    const emailTrim = body.contactEmail.trim();
    if (emailTrim && !isValidEmail(emailTrim)) {
      res.status(400).json({ error: "Invalid contact email format." });
      return;
    }
    next.contactEmail = emailTrim;
  }
  if (body.socialLinks && typeof body.socialLinks === "object") {
    const sl = body.socialLinks;
    const fields = ["youtube", "instagram", "x", "facebook", "spotify", "threads"];
    const updatedLinks = { ...next.socialLinks };
    for (const key of fields) {
      if (sl[key] !== void 0) {
        if (!isValidHttpUrl(sl[key], key !== "youtube")) {
          res.status(400).json({ error: `Invalid URL for ${key}. Must start with https:// or http://.` });
          return;
        }
        updatedLinks[key] = typeof sl[key] === "string" ? sl[key].trim() : "";
      }
    }
    next.socialLinks = updatedLinks;
  }
  next.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  store.settings = next;
  saveStore(store);
  res.json(next);
});
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path2.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path2.join(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Feelopedia by Aarush server listening on http://localhost:${PORT}`);
  });
}
var isServerless = Boolean(
  process.env.NETLIFY || process.env.NETLIFY_LOCAL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
if (!isServerless) {
  getStore();
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
export {
  app
};
