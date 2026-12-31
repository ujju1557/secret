import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import {
  claimInitialAdminPassword,
  clearAuthFailures,
  createSession,
  extractBearerToken,
  getAuthStatus,
  getClientIp,
  getSigningSecret,
  isRateLimited,
  recordAuthFailure,
  requireAdmin,
  revokeSession,
  verifyAdminPassword,
} from './server/auth.ts';
import { sendEnquiryNotification } from './server/mailer.ts';
import { getStore, saveStore } from './server/store.ts';
import type {
  EnquiryRecord,
  EnquiryType,
  PoemEntry,
  PoetryCategory,
  SiteSettings,
} from './server/types.ts';
import { getChannelData } from './server/youtube.ts';

const PORT = Number(process.env.PORT) || 3000;
export const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// Mild security headers that remain iframe-safe for preview environments
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const ALLOWED_ENQUIRY_TYPES: EnquiryType[] = [
  'Collaboration',
  'Brand Promotion',
  'Sponsorship',
  'Poetry / Writing Request',
  'Business Enquiry',
  'General Enquiry',
  'Other',
];

const ALLOWED_POETRY_CATEGORIES: PoetryCategory[] = [
  'Love',
  'Heartbreak',
  'Life',
  'Memories',
  'Relationships',
  'Unspoken Feelings',
];

const ALLOWED_MOOD_THEMES = ['midnight', 'burgundy', 'parchment', 'gold'] as const;
const ALLOWED_LANGUAGES = ['Hindi', 'Hinglish', 'English'] as const;

function isValidHttpUrl(value: unknown, allowEmpty = true): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

// Track enquiry rate limit per IP
const enquiryRateMap = new Map<string, { count: number; resetAt: number }>();
const ENQUIRY_MAX_PER_HOUR = 6;

// Signed anti-spam math challenges (stateless HMAC shared across serverless instances)
function createChallengeToken(a: number, b: number, expiresAt: number): string {
  const payload = `${a}:${b}:${expiresAt}`;
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
  return Buffer.from(`${payload}:${sig}`).toString('base64url');
}

function verifyChallengeToken(token: string, userAnswer: number): boolean {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 4) return false;
    const [aStr, bStr, expStr, providedSig] = parts;
    const a = Number(aStr);
    const b = Number(bStr);
    const exp = Number(expStr);
    if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isFinite(exp)) return false;
    if (Date.now() > exp) return false;
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(`${aStr}:${bStr}:${expStr}`)
      .digest('hex');
    const s1 = Buffer.from(providedSig, 'hex');
    const s2 = Buffer.from(expectedSig, 'hex');
    if (s1.length !== s2.length || !crypto.timingSafeEqual(s1, s2)) return false;
    return userAnswer === a + b;
  } catch {
    return false;
  }
}

function recordAnalyticsEvent(
  type: 'page_view' | 'video_play' | 'poem_read' | 'enquiry',
  label: string,
): void {
  const store = getStore();
  const day = new Date().toISOString().slice(0, 10);
  if (type === 'page_view') {
    store.analytics.totalPageViews += 1;
    store.analytics.dailyViews[day] = (store.analytics.dailyViews[day] || 0) + 1;
  } else if (type === 'video_play') {
    store.analytics.videoModalOpens += 1;
  } else if (type === 'poem_read') {
    store.analytics.poemReads += 1;
  } else if (type === 'enquiry') {
    store.analytics.enquirySubmissions += 1;
  }
  store.analytics.recentEvents.unshift({
    type,
    label: label.slice(0, 120),
    timestamp: new Date().toISOString(),
  });
  store.analytics.recentEvents = store.analytics.recentEvents.slice(0, 30);
  saveStore(store);
}

// ==========================================
// SEO ROUTES (sitemap.xml & robots.txt)
// ==========================================
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL?.trim().replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.APP_URL?.trim().replace(/\/$/, '') || `${req.protocol}://${req.get('host')}`;
  const lastMod = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${baseUrl}/#about</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>${baseUrl}/#videos</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/#poetry</loc><lastmod>${lastMod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${baseUrl}/#contact</loc><lastmod>${lastMod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>
</urlset>`;
  res.type('application/xml').send(xml);
});

// ==========================================
// PUBLIC API ROUTES
// ==========================================
app.get('/api/site-data', async (_req: Request, res: Response) => {
  try {
    const store = getStore();
    const channel = await getChannelData(false);
    const publicSettings: SiteSettings = {
      ...store.settings,
      // Only expose public contactEmail if admin explicitly configured one
      contactEmail: store.settings.contactEmail || '',
    };
    res.json({
      channel,
      poems: store.poems,
      settings: publicSettings,
    });
  } catch {
    res.status(500).json({ error: 'Unable to load site content' });
  }
});

app.get('/api/youtube', async (_req: Request, res: Response) => {
  try {
    const channel = await getChannelData(false);
    res.json(channel);
  } catch {
    res.status(500).json({ error: 'Unable to load YouTube channel data' });
  }
});

app.get('/api/poetry', (_req: Request, res: Response) => {
  const store = getStore();
  res.json(store.poems);
});

app.post('/api/analytics/track', (req: Request, res: Response) => {
  const { type, label } = req.body ?? {};
  if (type === 'page_view' || type === 'video_play' || type === 'poem_read') {
    recordAnalyticsEvent(type, typeof label === 'string' ? label : type);
  }
  res.json({ ok: true });
});

app.get('/api/enquiries/challenge', (_req: Request, res: Response) => {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 7) + 1;
  const expiresAt = Date.now() + 1000 * 60 * 15;
  const token = createChallengeToken(a, b, expiresAt);
  res.json({ question: `What is ${a} + ${b}?`, token });
});

app.post('/api/enquiries', async (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const now = Date.now();
  const rateEntry = enquiryRateMap.get(ip);
  if (rateEntry && now < rateEntry.resetAt && rateEntry.count >= ENQUIRY_MAX_PER_HOUR) {
    res.status(429).json({ error: 'Too many enquiries submitted recently. Please try again later.' });
    return;
  }

  const body = req.body ?? {};
  // Honeypot anti-spam trap
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(400).json({ error: 'Spam protection check failed.' });
    return;
  }

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const mobile = typeof body.mobile === 'string' ? body.mobile.trim() : '';
  const enquiryType = typeof body.enquiryType === 'string' ? body.enquiryType.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const consentAccepted = body.consentAccepted === true;
  const challengeToken = typeof body.challengeToken === 'string' ? body.challengeToken : '';
  const challengeAnswer = Number(body.challengeAnswer);

  if (!fullName || fullName.length < 2 || fullName.length > 100) {
    res.status(400).json({ error: 'Please enter your full name (2–100 characters).' });
    return;
  }
  if (!isValidEmail(email) || email.length > 150) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (mobile && (mobile.length > 24 || !/^[+\d\s\-()]+$/.test(mobile))) {
    res.status(400).json({ error: 'Please enter a valid mobile number.' });
    return;
  }
  if (!ALLOWED_ENQUIRY_TYPES.includes(enquiryType as EnquiryType)) {
    res.status(400).json({ error: 'Please select a valid enquiry type.' });
    return;
  }
  if (!subject || subject.length < 3 || subject.length > 160) {
    res.status(400).json({ error: 'Please enter a subject (3–160 characters).' });
    return;
  }
  if (!message || message.length < 10 || message.length > 3000) {
    res.status(400).json({ error: 'Please write a message (10–3000 characters).' });
    return;
  }
  if (!consentAccepted) {
    res.status(400).json({ error: 'Please accept the Privacy Policy consent to submit your enquiry.' });
    return;
  }
  if (!challengeToken || !verifyChallengeToken(challengeToken, challengeAnswer)) {
    res.status(400).json({ error: 'Verification answer was incorrect or expired. Please try again.' });
    return;
  }

  const store = getStore();
  const dedupeHash = crypto
    .createHash('sha256')
    .update(`${email}|${subject.toLowerCase()}|${message.toLowerCase()}`)
    .digest('hex');

  const duplicateWindowMs = 1000 * 60 * 10;
  const isDuplicate = store.enquiries.some(
    (e) =>
      e.dedupeHash === dedupeHash &&
      now - new Date(e.createdAt).getTime() < duplicateWindowMs,
  );
  if (isDuplicate) {
    res.status(409).json({
      error: 'This enquiry was already received moments ago. Please wait before submitting again.',
    });
    return;
  }

  const enquiry: EnquiryRecord = {
    id: `enq_${crypto.randomUUID().slice(0, 12)}`,
    fullName,
    email,
    mobile,
    enquiryType: enquiryType as EnquiryType,
    subject,
    message,
    consentAccepted: true,
    isRead: false,
    createdAt: new Date().toISOString(),
    emailNotificationStatus: 'not_configured',
    dedupeHash,
  };

  enquiry.emailNotificationStatus = await sendEnquiryNotification(
    enquiry,
    store.settings.contactEmail,
  );

  store.enquiries.unshift(enquiry);
  saveStore(store);
  recordAnalyticsEvent('enquiry', `${enquiryType}: ${subject}`);

  if (!rateEntry || now > rateEntry.resetAt) {
    enquiryRateMap.set(ip, { count: 1, resetAt: now + 1000 * 60 * 60 });
  } else {
    rateEntry.count += 1;
  }

  res.status(201).json({
    ok: true,
    message:
      "Thank you for reaching out! Your message has been received. I'll get back to you soon.",
  });
});

// ==========================================
// ADMIN AUTH ROUTES
// ==========================================
app.get('/api/auth/status', (_req: Request, res: Response) => {
  res.json(getAuthStatus());
});

app.post('/api/auth/setup', (req: Request, res: Response) => {
  const status = getAuthStatus();
  if (!status.setupRequired) {
    res.status(409).json({ error: 'Admin password is already configured.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Please choose a password between 8 and 128 characters.' });
    return;
  }
  const claimed = claimInitialAdminPassword(password);
  if (!claimed) {
    res.status(409).json({ error: 'Admin password was already claimed.' });
    return;
  }
  const session = createSession();
  res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes.' });
    return;
  }
  const status = getAuthStatus();
  if (status.setupRequired) {
    res.status(409).json({ error: 'Please complete first-time admin setup first.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!verifyAdminPassword(password)) {
    recordAuthFailure(ip);
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }
  clearAuthFailures(ip);
  const session = createSession();
  res.json({ token: session.token, expiresAt: session.expiresAt });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) revokeSession(token);
  res.json({ ok: true });
});

// ==========================================
// PROTECTED ADMIN ROUTES
// ==========================================
app.get('/api/admin/overview', requireAdmin, async (_req: Request, res: Response) => {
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
      process.env.RESEND_API_KEY?.trim() &&
        (process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || store.settings.contactEmail),
    ),
    youtubeApiConfigured: Boolean(process.env.YOUTUBE_API_KEY?.trim()),
  });
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const store = getStore();
  const target = store.enquiries.find((e) => e.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Enquiry not found' });
    return;
  }
  if (typeof req.body?.isRead === 'boolean') {
    target.isRead = req.body.isRead;
    saveStore(store);
  }
  res.json(target);
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const store = getStore();
  const before = store.enquiries.length;
  store.enquiries = store.enquiries.filter((e) => e.id !== req.params.id);
  if (store.enquiries.length === before) {
    res.status(404).json({ error: 'Enquiry not found' });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});

app.post('/api/admin/poetry', requireAdmin, (req: Request, res: Response) => {
  const body = req.body ?? {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const excerpt = typeof body.excerpt === 'string' ? body.excerpt.trim() : '';
  const category = body.category as PoetryCategory;
  const language = body.language;
  const moodTheme = body.moodTheme;
  const featured = Boolean(body.featured);

  if (!title || title.length > 140) {
    res.status(400).json({ error: 'Title is required (max 140 characters).' });
    return;
  }
  if (!content || content.length > 5000) {
    res.status(400).json({ error: 'Poetry text is required (max 5000 characters).' });
    return;
  }
  if (!ALLOWED_POETRY_CATEGORIES.includes(category)) {
    res.status(400).json({ error: 'Invalid poetry category.' });
    return;
  }
  if (!ALLOWED_LANGUAGES.includes(language)) {
    res.status(400).json({ error: 'Invalid language.' });
    return;
  }
  if (!ALLOWED_MOOD_THEMES.includes(moodTheme)) {
    res.status(400).json({ error: 'Invalid mood theme.' });
    return;
  }

  const nowIso = new Date().toISOString();
  const poem: PoemEntry = {
    id: `poem_${crypto.randomUUID().slice(0, 10)}`,
    title,
    content,
    excerpt: excerpt || content.split('\n')[0].slice(0, 160),
    category,
    language,
    moodTheme,
    featured,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const store = getStore();
  store.poems.unshift(poem);
  saveStore(store);
  res.status(201).json(poem);
});

app.put('/api/admin/poetry/:id', requireAdmin, (req: Request, res: Response) => {
  const store = getStore();
  const index = store.poems.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Poem not found' });
    return;
  }
  const body = req.body ?? {};
  const title = typeof body.title === 'string' ? body.title.trim() : store.poems[index].title;
  const content = typeof body.content === 'string' ? body.content.trim() : store.poems[index].content;
  const excerpt =
    typeof body.excerpt === 'string' ? body.excerpt.trim() : store.poems[index].excerpt;
  const category = body.category ?? store.poems[index].category;
  const language = body.language ?? store.poems[index].language;
  const moodTheme = body.moodTheme ?? store.poems[index].moodTheme;
  const featured =
    typeof body.featured === 'boolean' ? body.featured : store.poems[index].featured;

  if (!title || title.length > 140 || !content || content.length > 5000) {
    res.status(400).json({ error: 'Please provide valid title and content.' });
    return;
  }
  if (!ALLOWED_POETRY_CATEGORIES.includes(category)) {
    res.status(400).json({ error: 'Invalid category.' });
    return;
  }
  if (!ALLOWED_LANGUAGES.includes(language)) {
    res.status(400).json({ error: 'Invalid language.' });
    return;
  }
  if (!ALLOWED_MOOD_THEMES.includes(moodTheme)) {
    res.status(400).json({ error: 'Invalid mood theme.' });
    return;
  }

  store.poems[index] = {
    ...store.poems[index],
    title,
    content,
    excerpt: excerpt || content.split('\n')[0].slice(0, 160),
    category,
    language,
    moodTheme,
    featured,
    updatedAt: new Date().toISOString(),
  };
  saveStore(store);
  res.json(store.poems[index]);
});

app.delete('/api/admin/poetry/:id', requireAdmin, (req: Request, res: Response) => {
  const store = getStore();
  const before = store.poems.length;
  store.poems = store.poems.filter((p) => p.id !== req.params.id);
  if (store.poems.length === before) {
    res.status(404).json({ error: 'Poem not found' });
    return;
  }
  saveStore(store);
  res.json({ ok: true });
});

app.put('/api/admin/featured-videos', requireAdmin, (req: Request, res: Response) => {
  const ids = req.body?.featuredVideoIds;
  if (!Array.isArray(ids) || ids.length > 50 || !ids.every((id) => typeof id === 'string')) {
    res.status(400).json({ error: 'Invalid featuredVideoIds list.' });
    return;
  }
  const store = getStore();
  store.featuredVideoIds = ids;
  store.channelSnapshot.videos = store.channelSnapshot.videos.map((v) => ({
    ...v,
    featured: ids.includes(v.id),
  }));
  saveStore(store);
  res.json({ featuredVideoIds: store.featuredVideoIds });
});

app.post('/api/admin/youtube/sync', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const channel = await getChannelData(true);
    res.json(channel);
  } catch {
    res.status(500).json({ error: 'Failed to refresh YouTube channel data.' });
  }
});

app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
  const store = getStore();
  const body = req.body ?? {};
  const next: SiteSettings = { ...store.settings };

  if (typeof body.brandName === 'string' && body.brandName.trim()) {
    next.brandName = body.brandName.trim().slice(0, 80);
  }
  if (typeof body.brandSubtitle === 'string') {
    next.brandSubtitle = body.brandSubtitle.trim().slice(0, 60);
  }
  if (typeof body.tagline === 'string' && body.tagline.trim()) {
    next.tagline = body.tagline.trim().slice(0, 160);
  }
  if (typeof body.heroSupportingText === 'string' && body.heroSupportingText.trim()) {
    next.heroSupportingText = body.heroSupportingText.trim().slice(0, 320);
  }
  if (typeof body.aboutHeading === 'string' && body.aboutHeading.trim()) {
    next.aboutHeading = body.aboutHeading.trim().slice(0, 140);
  }
  if (typeof body.aboutIntro === 'string' && body.aboutIntro.trim()) {
    next.aboutIntro = body.aboutIntro.trim().slice(0, 500);
  }
  if (Array.isArray(body.aboutParagraphs)) {
    next.aboutParagraphs = body.aboutParagraphs
      .filter((p: unknown): p is string => typeof p === 'string' && p.trim().length > 0)
      .map((p: string) => p.trim().slice(0, 700))
      .slice(0, 6);
  }
  if (typeof body.aboutLocationNote === 'string') {
    next.aboutLocationNote = body.aboutLocationNote.trim().slice(0, 120);
  }
  if (typeof body.contactEmail === 'string') {
    const emailTrim = body.contactEmail.trim();
    if (emailTrim && !isValidEmail(emailTrim)) {
      res.status(400).json({ error: 'Invalid contact email format.' });
      return;
    }
    next.contactEmail = emailTrim;
  }

  if (body.socialLinks && typeof body.socialLinks === 'object') {
    const sl = body.socialLinks as Record<string, unknown>;
    const fields = ['youtube', 'instagram', 'x', 'facebook', 'spotify', 'threads'] as const;
    const updatedLinks = { ...next.socialLinks };
    for (const key of fields) {
      if (sl[key] !== undefined) {
        if (!isValidHttpUrl(sl[key], key !== 'youtube')) {
          res.status(400).json({ error: `Invalid URL for ${key}. Must start with https:// or http://.` });
          return;
        }
        updatedLinks[key] = typeof sl[key] === 'string' ? sl[key].trim() : '';
      }
    }
    next.socialLinks = updatedLinks;
  }

  next.updatedAt = new Date().toISOString();
  store.settings = next;
  saveStore(store);
  res.json(next);
});

// ==========================================
// VITE / STATIC SERVING
// ==========================================
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Feelopedia by Aarush server listening on http://localhost:${PORT}`);
  });
}

// Only bind HTTP port when running directly (skip inside Netlify Functions)
const isServerless = Boolean(
  process.env.NETLIFY ||
    process.env.NETLIFY_LOCAL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME,
);

if (!isServerless) {
  getStore();
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
