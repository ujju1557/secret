export type VideoCategory = 'shorts' | 'poetry' | 'stories' | 'general';

export interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
  url: string;
  isShort: boolean;
  viewCount: number | null;
  likeCount?: number | null;
  duration?: string | null;
  category: VideoCategory;
  featured: boolean;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  itemCount: number;
  url: string;
}

export interface ChannelSnapshot {
  channelId: string;
  title: string;
  handle: string;
  channelUrl: string;
  description: string;
  profileImageUrl: string;
  bannerImageUrl: string;
  publishedAt: string;
  country: string;
  subscriberCount: number | null;
  totalViews: number | null;
  totalVideos: number | null;
  source: 'youtube_api' | 'youtube_public_feed' | 'cached_snapshot';
  lastSyncedAt: string;
  quotaExceeded: boolean;
  videos: YouTubeVideo[];
  playlists: YouTubePlaylist[];
}

export type PoetryCategory =
  | 'Love'
  | 'Heartbreak'
  | 'Life'
  | 'Memories'
  | 'Relationships'
  | 'Unspoken Feelings';

export interface PoemEntry {
  id: string;
  title: string;
  content: string;
  language: 'Hindi' | 'Hinglish' | 'English';
  category: PoetryCategory;
  excerpt: string;
  moodTheme: 'midnight' | 'burgundy' | 'parchment' | 'gold';
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryType =
  | 'Collaboration'
  | 'Brand Promotion'
  | 'Sponsorship'
  | 'Poetry / Writing Request'
  | 'Business Enquiry'
  | 'General Enquiry'
  | 'Other';

export interface EnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  enquiryType: EnquiryType;
  subject: string;
  message: string;
  consentAccepted: boolean;
  isRead: boolean;
  createdAt: string;
  emailNotificationStatus: 'sent' | 'not_configured' | 'failed';
}

export interface SocialLinks {
  youtube: string;
  instagram: string;
  x?: string;
  facebook?: string;
  spotify?: string;
  threads?: string;
}

export interface SiteSettings {
  brandName: string;
  brandSubtitle: string;
  tagline: string;
  heroSupportingText: string;
  aboutHeading: string;
  aboutIntro: string;
  aboutParagraphs: string[];
  aboutLocationNote: string;
  contactEmail: string;
  socialLinks: SocialLinks;
  updatedAt: string;
}

export interface SiteDataResponse {
  channel: ChannelSnapshot;
  poems: PoemEntry[];
  settings: SiteSettings;
}

export interface AnalyticsData {
  totalPageViews: number;
  videoModalOpens: number;
  poemReads: number;
  enquirySubmissions: number;
  dailyViews: Record<string, number>;
  recentEvents: Array<{
    type: 'page_view' | 'video_play' | 'poem_read' | 'enquiry';
    label: string;
    timestamp: string;
  }>;
}

export interface AdminOverviewResponse {
  enquiries: EnquiryRecord[];
  unreadEnquiries: number;
  poems: PoemEntry[];
  settings: SiteSettings;
  analytics: AnalyticsData;
  channel: ChannelSnapshot;
  featuredVideoIds: string[];
  emailNotificationsConfigured: boolean;
  youtubeApiConfigured: boolean;
}
