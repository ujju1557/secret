import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Edit3,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Star,
  Trash2,
  Video,
} from 'lucide-react';
import {
  createPoem,
  deleteEnquiry,
  deletePoem,
  fetchAdminOverview,
  fetchAuthStatus,
  loginAdmin,
  logoutAdmin,
  saveFeaturedVideos,
  setupAdminPassword,
  syncYouTubeChannel,
  updateEnquiryReadStatus,
  updatePoem,
  updateSiteSettings,
} from '../api.ts';
import type {
  AdminOverviewResponse,
  EnquiryRecord,
  PoemEntry,
  PoetryCategory,
  SiteSettings,
} from '../types.ts';

interface AdminDashboardProps {
  onBackToSite: () => void;
  onSiteDataChanged: () => void;
}

type AdminTab = 'overview' | 'enquiries' | 'poetry' | 'videos' | 'settings';

const POETRY_CATEGORIES: PoetryCategory[] = [
  'Love',
  'Heartbreak',
  'Life',
  'Memories',
  'Relationships',
  'Unspoken Feelings',
];

const EMPTY_POEM_FORM = {
  title: '',
  category: 'Love' as PoetryCategory,
  language: 'Hindi' as 'Hindi' | 'Hinglish' | 'English',
  moodTheme: 'midnight' as 'midnight' | 'burgundy' | 'parchment' | 'gold',
  excerpt: '',
  content: '',
  featured: false,
};

export function AdminDashboard({
  onBackToSite,
  onSiteDataChanged,
}: AdminDashboardProps) {
  // Strictly in-memory session token (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);

  // Login/Setup form state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard data
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [actionError, setActionError] = useState('');

  // Enquiries UI state
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | 'unread'>('all');

  // Poetry Editor state
  const [editingPoemId, setEditingPoemId] = useState<string | null>(null);
  const [poemForm, setPoemForm] = useState(EMPTY_POEM_FORM);
  const [showPoemEditor, setShowPoemEditor] = useState(false);

  // Videos state
  const [featuredDraft, setFeaturedDraft] = useState<string[]>([]);
  const [syncingYoutube, setSyncingYoutube] = useState(false);

  // Settings draft state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);
  const [paragraphsText, setParagraphsText] = useState('');

  const showToast = (msg: string) => {
    setActionError('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  useEffect(() => {
    fetchAuthStatus()
      .then((res) => setSetupRequired(res.setupRequired))
      .catch(() => setAuthError('Unable to reach server authentication status.'))
      .finally(() => setAuthLoading(false));
  }, []);

  const loadOverview = useCallback(async (authToken: string) => {
    setLoadingOverview(true);
    setActionError('');
    try {
      const data = await fetchAdminOverview(authToken);
      setOverview(data);
      setFeaturedDraft(data.featuredVideoIds);
      setSettingsDraft(data.settings);
      setParagraphsText(data.settings.aboutParagraphs.join('\n\n'));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load dashboard data.';
      if (msg.toLowerCase().includes('session') || msg.toLowerCase().includes('authentication')) {
        setToken(null);
      } else {
        setActionError(msg);
      }
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token, loadOverview]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (setupRequired) {
      if (password.length < 8) {
        setAuthError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const session = setupRequired
        ? await setupAdminPassword(password)
        : await loginAdmin(password);
      setToken(session.token);
      setSetupRequired(false);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await logoutAdmin(token).catch(() => {});
    }
    setToken(null);
    setOverview(null);
    setSelectedEnquiry(null);
  };

  // Enquiries actions
  const handleToggleRead = async (enq: EnquiryRecord) => {
    if (!token) return;
    try {
      const updated = await updateEnquiryReadStatus(token, enq.id, !enq.isRead);
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              enquiries: prev.enquiries.map((e) => (e.id === enq.id ? updated : e)),
              unreadEnquiries: prev.enquiries
                .map((e) => (e.id === enq.id ? updated : e))
                .filter((e) => !e.isRead).length,
            }
          : prev,
      );
      if (selectedEnquiry?.id === enq.id) {
        setSelectedEnquiry(updated);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!token) return;
    try {
      await deleteEnquiry(token, id);
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              enquiries: prev.enquiries.filter((e) => e.id !== id),
              unreadEnquiries: prev.enquiries.filter((e) => e.id !== id && !e.isRead).length,
            }
          : prev,
      );
      if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
      showToast('Enquiry deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete enquiry.');
    }
  };

  // Poetry actions
  const openNewPoem = () => {
    setEditingPoemId(null);
    setPoemForm(EMPTY_POEM_FORM);
    setShowPoemEditor(true);
  };

  const openEditPoem = (poem: PoemEntry) => {
    setEditingPoemId(poem.id);
    setPoemForm({
      title: poem.title,
      category: poem.category,
      language: poem.language,
      moodTheme: poem.moodTheme,
      excerpt: poem.excerpt,
      content: poem.content,
      featured: poem.featured,
    });
    setShowPoemEditor(true);
  };

  const handleSavePoem = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError('');
    try {
      if (editingPoemId) {
        await updatePoem(token, editingPoemId, poemForm);
        showToast('Poem updated successfully.');
      } else {
        await createPoem(token, poemForm);
        showToast('New poem published.');
      }
      setShowPoemEditor(false);
      await loadOverview(token);
      onSiteDataChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save poem.');
    }
  };

  const handleDeletePoem = async (id: string) => {
    if (!token) return;
    try {
      await deletePoem(token, id);
      showToast('Poem removed.');
      await loadOverview(token);
      onSiteDataChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete poem.');
    }
  };

  // Featured Videos actions
  const toggleFeaturedVideo = (videoId: string) => {
    setFeaturedDraft((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId],
    );
  };

  const handleSaveFeatured = async () => {
    if (!token) return;
    try {
      await saveFeaturedVideos(token, featuredDraft);
      showToast('Featured video selection saved.');
      await loadOverview(token);
      onSiteDataChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save featured videos.');
    }
  };

  const handleSyncYouTube = async () => {
    if (!token) return;
    setSyncingYoutube(true);
    setActionError('');
    try {
      await syncYouTubeChannel(token);
      showToast('YouTube channel synced successfully.');
      await loadOverview(token);
      onSiteDataChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'YouTube sync failed.');
    } finally {
      setSyncingYoutube(false);
    }
  };

  // Settings actions
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !settingsDraft) return;
    try {
      const updatedParagraphs = paragraphsText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      await updateSiteSettings(token, {
        ...settingsDraft,
        aboutParagraphs: updatedParagraphs,
      });
      showToast('Website settings updated.');
      await loadOverview(token);
      onSiteDataChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  // ==========================================
  // UNAUTHENTICATED VIEW (Login / First-run setup)
  // ==========================================
  if (!token) {
    return (
      <div className="min-h-screen bg-[#101014] text-[#F8F5F0] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#17171D] border border-[#E9DCCB]/15 rounded-2xl p-8">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-xs text-[#E9DCCB]/70 hover:text-[#C5A46D] transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </button>

          <div className="w-11 h-11 rounded-full bg-[#542B3A]/60 text-[#C5A46D] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="font-editorial text-3xl font-medium text-[#F8F5F0]">
            {setupRequired ? 'Set Up Admin Access' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-sm text-[#E9DCCB]/70 leading-relaxed">
            {setupRequired
              ? 'Create a secure administrator password to claim the Feelopedia by Aarush dashboard. This setup locks permanently once saved.'
              : 'Sign in with your administrator password to manage poetry, enquiries, featured videos, and site settings.'}
          </p>

          {authLoading ? (
            <p className="mt-6 text-sm text-[#E9DCCB]/60">Checking authentication status...</p>
          ) : (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-200 text-xs"
                >
                  {authError}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-pass"
                  className="block text-xs text-[#E9DCCB]/80 mb-2"
                >
                  {setupRequired ? 'New Admin Password' : 'Password'}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0] focus:border-[#C5A46D] focus:outline-none"
                />
              </div>

              {setupRequired && (
                <div>
                  <label
                    htmlFor="admin-pass-confirm"
                    className="block text-xs text-[#E9DCCB]/80 mb-2"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-4 py-3 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0] focus:border-[#C5A46D] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 text-sm font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] disabled:opacity-60 rounded-full transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? 'Please wait...'
                  : setupRequired
                    ? 'Create Admin Password'
                    : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // AUTHENTICATED DASHBOARD
  // ==========================================
  const filteredEnquiries = (overview?.enquiries ?? []).filter((e) =>
    enquiryFilter === 'unread' ? !e.isRead : true,
  );

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: Mail,
      count: overview?.unreadEnquiries || undefined,
    },
    { id: 'poetry', label: 'Poetry', icon: BookOpen },
    { id: 'videos', label: 'Videos', icon: Video },
    { id: 'settings', label: 'Brand & Social', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#101014] text-[#F8F5F0] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#141419] border-b lg:border-b-0 lg:border-r border-[#E9DCCB]/10 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between lg:block mb-6">
            <div>
              <p className="font-editorial text-2xl text-[#F8F5F0]">Feelopedia</p>
              <p className="text-xs text-[#C5A46D] mt-0.5">Admin Dashboard</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs text-[#E9DCCB]/70 hover:text-[#F8F5F0] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#542B3A] text-[#F8F5F0]'
                      : 'text-[#E9DCCB]/70 hover:bg-[#F8F5F0]/6 hover:text-[#F8F5F0]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.count !== undefined && item.count > 0 && (
                    <span className="text-xs tabular-nums text-[#C5A46D] font-medium">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-[#E9DCCB]/10">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 px-4 py-2 text-xs text-[#E9DCCB]/75 hover:text-[#C5A46D] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            View Live Website
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-xs text-[#E9DCCB]/60 hover:text-[#F8F5F0] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 max-w-6xl w-full overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E9DCCB]/10 mb-8">
          <h2 className="font-editorial text-3xl text-[#F8F5F0] capitalize">
            {activeTab === 'settings' ? 'Brand, About & Social Links' : activeTab}
          </h2>

          <button
            type="button"
            onClick={onBackToSite}
            className="lg:hidden inline-flex items-center gap-1.5 text-xs text-[#C5A46D] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </button>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="mb-6 p-3.5 rounded-xl bg-[#C5A46D]/15 border border-[#C5A46D]/40 text-[#E9DCCB] text-sm flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#C5A46D]" />
            {statusMessage}
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mb-6 p-3.5 rounded-xl bg-red-500/12 border border-red-400/35 text-red-200 text-sm"
          >
            {actionError}
          </div>
        )}

        {loadingOverview && !overview ? (
          <p className="text-sm text-[#E9DCCB]/60">Loading dashboard data...</p>
        ) : null}

        {/* OVERVIEW TAB */}
        {overview && activeTab === 'overview' && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Page Views', value: overview.analytics.totalPageViews },
                { label: 'Video Plays', value: overview.analytics.videoModalOpens },
                { label: 'Poem Reads', value: overview.analytics.poemReads },
                {
                  label: 'Enquiries',
                  value: overview.enquiries.length,
                  sub: `${overview.unreadEnquiries} unread`,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10"
                >
                  <p className="text-xs text-[#E9DCCB]/60">{kpi.label}</p>
                  <p className="mt-2 font-editorial text-4xl text-[#E9DCCB] tabular-nums">
                    {kpi.value.toLocaleString('en-IN')}
                  </p>
                  {kpi.sub && <p className="mt-1 text-xs text-[#C5A46D]">{kpi.sub}</p>}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10 space-y-3">
                <h3 className="font-editorial text-xl text-[#F8F5F0]">Integration Status</h3>
                <p className="text-sm text-[#E9DCCB]/75">
                  YouTube source:{' '}
                  <span className="text-[#C5A46D]">
                    {overview.youtubeApiConfigured
                      ? 'YouTube Data API v3'
                      : 'Public RSS & Cached Snapshot'}
                  </span>
                </p>
                <p className="text-sm text-[#E9DCCB]/75">
                  Email notifications:{' '}
                  <span className="text-[#C5A46D]">
                    {overview.emailNotificationsConfigured
                      ? 'Configured'
                      : 'Save RESEND_API_KEY & contact email to enable'}
                  </span>
                </p>
                <p className="text-xs text-[#E9DCCB]/55 tabular-nums">
                  Last YouTube sync:{' '}
                  {new Date(overview.channel.lastSyncedAt).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10">
                <h3 className="font-editorial text-xl text-[#F8F5F0] mb-4">
                  Recent Activity
                </h3>
                {overview.analytics.recentEvents.length > 0 ? (
                  <ul className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {overview.analytics.recentEvents.slice(0, 8).map((ev, idx) => (
                      <li
                        key={`${ev.timestamp}-${idx}`}
                        className="text-xs flex items-center justify-between gap-4 border-b border-[#E9DCCB]/8 pb-2"
                      >
                        <span className="text-[#E9DCCB]/85 truncate">{ev.label}</span>
                        <span className="text-[#E9DCCB]/45 shrink-0 tabular-nums">
                          {new Date(ev.timestamp).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#E9DCCB]/55">
                    Visitor interactions will appear here once guests browse the site.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ENQUIRIES TAB */}
        {overview && activeTab === 'enquiries' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              {(['all', 'unread'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setEnquiryFilter(f)}
                  className={`px-4 py-1.5 text-xs rounded-full transition-colors cursor-pointer ${
                    enquiryFilter === f
                      ? 'bg-[#C5A46D] text-[#101014] font-medium'
                      : 'border border-[#E9DCCB]/15 text-[#E9DCCB]/75 hover:text-[#F8F5F0]'
                  }`}
                >
                  {f === 'all'
                    ? `All (${overview.enquiries.length})`
                    : `Unread (${overview.unreadEnquiries})`}
                </button>
              ))}
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="p-10 rounded-2xl border border-[#E9DCCB]/10 text-center text-sm text-[#E9DCCB]/60">
                No enquiries found in this view.
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-5 space-y-3">
                  {filteredEnquiries.map((enq) => (
                    <button
                      key={enq.id}
                      type="button"
                      onClick={() => setSelectedEnquiry(enq)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        selectedEnquiry?.id === enq.id
                          ? 'bg-[#542B3A]/45 border-[#C5A46D]/60'
                          : enq.isRead
                            ? 'bg-[#17171D] border-[#E9DCCB]/10 hover:border-[#E9DCCB]/25'
                            : 'bg-[#1E1920] border-[#C5A46D]/35 hover:border-[#C5A46D]/65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#C5A46D]">
                        <span>{enq.enquiryType}</span>
                        <span className="tabular-nums text-[#E9DCCB]/55">
                          {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-sm text-[#F8F5F0] truncate">
                        {enq.subject}
                      </p>
                      <p className="mt-0.5 text-xs text-[#E9DCCB]/65 truncate">
                        {enq.fullName} · {enq.isRead ? 'Read' : 'Unread'}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="xl:col-span-7">
                  {selectedEnquiry ? (
                    <div className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/15 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E9DCCB]/10">
                        <div>
                          <p className="text-xs text-[#C5A46D]">
                            {selectedEnquiry.enquiryType} ·{' '}
                            {selectedEnquiry.isRead ? 'Read' : 'Unread'}
                          </p>
                          <h3 className="mt-1 font-editorial text-2xl text-[#F8F5F0]">
                            {selectedEnquiry.subject}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleRead(selectedEnquiry)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-full border border-[#E9DCCB]/20 text-[#E9DCCB] hover:border-[#C5A46D] cursor-pointer"
                          >
                            {selectedEnquiry.isRead ? (
                              <>
                                <Mail className="w-3.5 h-3.5" />
                                Mark Unread
                              </>
                            ) : (
                              <>
                                <MailOpen className="w-3.5 h-3.5" />
                                Mark Read
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(selectedEnquiry.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-full border border-red-400/30 text-red-300 hover:bg-red-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-[#E9DCCB]/55">Full Name</dt>
                          <dd className="text-[#F8F5F0] mt-0.5">{selectedEnquiry.fullName}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#E9DCCB]/55">Email</dt>
                          <dd className="text-[#F8F5F0] mt-0.5">
                            <a
                              href={`mailto:${selectedEnquiry.email}`}
                              className="text-[#C5A46D] hover:underline"
                            >
                              {selectedEnquiry.email}
                            </a>
                          </dd>
                        </div>
                        {selectedEnquiry.mobile && (
                          <div>
                            <dt className="text-xs text-[#E9DCCB]/55">Mobile</dt>
                            <dd className="text-[#F8F5F0] mt-0.5">{selectedEnquiry.mobile}</dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-xs text-[#E9DCCB]/55">Received</dt>
                          <dd className="text-[#F8F5F0] mt-0.5 tabular-nums">
                            {new Date(selectedEnquiry.createdAt).toLocaleString('en-IN')}
                          </dd>
                        </div>
                      </dl>

                      <div className="pt-4 border-t border-[#E9DCCB]/10">
                        <p className="text-xs text-[#E9DCCB]/55 mb-2">Message</p>
                        <p className="text-sm leading-relaxed text-[#E9DCCB]/90 whitespace-pre-wrap">
                          {selectedEnquiry.message}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-10 rounded-2xl border border-[#E9DCCB]/10 text-center text-sm text-[#E9DCCB]/55">
                      Select an enquiry on the left to inspect its details.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* POETRY TAB */}
        {overview && activeTab === 'poetry' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#E9DCCB]/70 tabular-nums">
                {overview.poems.length} published poems
              </p>
              <button
                type="button"
                onClick={openNewPoem}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Poetry
              </button>
            </div>

            {showPoemEditor && (
              <form
                onSubmit={handleSavePoem}
                className="p-6 rounded-2xl bg-[#17171D] border border-[#C5A46D]/35 space-y-4"
              >
                <h3 className="font-editorial text-2xl text-[#F8F5F0]">
                  {editingPoemId ? 'Edit Poem' : 'Publish New Poem'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={poemForm.title}
                    onChange={(e) => setPoemForm({ ...poemForm, title: e.target.value })}
                    placeholder="Poem Title"
                    className="px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                  />

                  <select
                    value={poemForm.category}
                    onChange={(e) =>
                      setPoemForm({
                        ...poemForm,
                        category: e.target.value as PoetryCategory,
                      })
                    }
                    className="px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                  >
                    {POETRY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={poemForm.language}
                    onChange={(e) =>
                      setPoemForm({
                        ...poemForm,
                        language: e.target.value as 'Hindi' | 'Hinglish' | 'English',
                      })
                    }
                    className="px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                  >
                    <option value="Hindi">Hindi</option>
                    <option value="Hinglish">Hinglish</option>
                    <option value="English">English</option>
                  </select>

                  <select
                    value={poemForm.moodTheme}
                    onChange={(e) =>
                      setPoemForm({
                        ...poemForm,
                        moodTheme: e.target.value as 'midnight' | 'burgundy' | 'parchment' | 'gold',
                      })
                    }
                    className="px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                  >
                    <option value="midnight">Midnight Theme</option>
                    <option value="burgundy">Burgundy Theme</option>
                    <option value="parchment">Warm Paper Theme</option>
                    <option value="gold">Muted Gold Theme</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={poemForm.excerpt}
                  onChange={(e) => setPoemForm({ ...poemForm, excerpt: e.target.value })}
                  placeholder="Short excerpt (optional — defaults to first line)"
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                />

                <textarea
                  rows={7}
                  required
                  value={poemForm.content}
                  onChange={(e) => setPoemForm({ ...poemForm, content: e.target.value })}
                  placeholder="Write your poem here..."
                  className="w-full px-4 py-3 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0] font-hindi leading-relaxed"
                />

                <div className="flex items-center justify-between gap-4">
                  <label className="flex items-center gap-2 text-xs text-[#E9DCCB]/80 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={poemForm.featured}
                      onChange={(e) =>
                        setPoemForm({ ...poemForm, featured: e.target.checked })
                      }
                      className="accent-[#C5A46D]"
                    />
                    Mark as featured
                  </label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPoemEditor(false)}
                      className="px-4 py-2 text-xs text-[#E9DCCB]/75 hover:text-[#F8F5F0] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 text-xs font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save Poem
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {overview.poems.map((poem) => (
                <div
                  key={poem.id}
                  className="p-5 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#C5A46D]">
                      {poem.category} · {poem.language}
                    </p>
                    <p
                      className={`mt-1 text-xl text-[#F8F5F0] ${
                        poem.language === 'Hindi' ? 'font-hindi' : 'font-editorial'
                      }`}
                    >
                      {poem.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditPoem(poem)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-full border border-[#E9DCCB]/20 text-[#E9DCCB] hover:border-[#C5A46D] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePoem(poem.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-full border border-red-400/30 text-red-300 hover:bg-red-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIDEOS TAB */}
        {overview && activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#E9DCCB]/70">
                Select featured videos and keep the YouTube cache updated.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSyncYouTube}
                  disabled={syncingYoutube}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#E9DCCB] border border-[#E9DCCB]/25 hover:border-[#C5A46D] rounded-full cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingYoutube ? 'animate-spin' : ''}`} />
                  {syncingYoutube ? 'Syncing...' : 'Sync YouTube Now'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveFeatured}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Featured
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {overview.channel.videos.map((v) => {
                const isFeatured = featuredDraft.includes(v.id);
                return (
                  <div
                    key={v.id}
                    className="p-4 rounded-xl bg-[#17171D] border border-[#E9DCCB]/10 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={v.thumbnailUrl}
                        alt={v.title}
                        referrerPolicy="no-referrer"
                        className="w-24 aspect-video object-cover rounded-lg bg-[#101014] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#F8F5F0] truncate">{v.title}</p>
                        <p className="text-xs text-[#E9DCCB]/55 tabular-nums mt-0.5">
                          {new Date(v.publishedAt).toLocaleDateString('en-IN')}
                          {v.viewCount !== null
                            ? ` · ${v.viewCount.toLocaleString('en-IN')} views`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFeaturedVideo(v.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isFeatured
                          ? 'bg-[#C5A46D] text-[#101014] font-medium'
                          : 'border border-[#E9DCCB]/20 text-[#E9DCCB]/75 hover:border-[#C5A46D]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFeatured ? 'fill-current' : ''}`} />
                      {isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {settingsDraft && activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-8 max-w-3xl">
            <div className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10 space-y-4">
              <h3 className="font-editorial text-2xl text-[#F8F5F0]">Branding &amp; Hero</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">Brand Name</label>
                  <input
                    type="text"
                    value={settingsDraft.brandName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">Subtitle</label>
                  <input
                    type="text"
                    value={settingsDraft.brandSubtitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, brandSubtitle: e.target.value })
                    }
                    className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">Tagline</label>
                <input
                  type="text"
                  value={settingsDraft.tagline}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">
                  Hero Supporting Text
                </label>
                <textarea
                  rows={2}
                  value={settingsDraft.heroSupportingText}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroSupportingText: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10 space-y-4">
              <h3 className="font-editorial text-2xl text-[#F8F5F0]">About Section</h3>
              <div>
                <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">Heading</label>
                <input
                  type="text"
                  value={settingsDraft.aboutHeading}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutHeading: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">Intro Line</label>
                <textarea
                  rows={2}
                  value={settingsDraft.aboutIntro}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutIntro: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">
                  Story Paragraphs (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={6}
                  value={paragraphsText}
                  onChange={(e) => setParagraphsText(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0] leading-relaxed"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#17171D] border border-[#E9DCCB]/10 space-y-4">
              <h3 className="font-editorial text-2xl text-[#F8F5F0]">
                Contact Email &amp; Social Media Links
              </h3>
              <div>
                <label className="block text-xs text-[#E9DCCB]/65 mb-1.5">
                  Contact / Admin Notification Email
                </label>
                <input
                  type="email"
                  placeholder="your-email@example.com"
                  value={settingsDraft.contactEmail}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(['youtube', 'instagram', 'x', 'facebook', 'spotify', 'threads'] as const).map(
                  (platform) => (
                    <div key={platform}>
                      <label className="block text-xs text-[#E9DCCB]/65 mb-1.5 capitalize">
                        {platform} URL
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={settingsDraft.socialLinks[platform] || ''}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            socialLinks: {
                              ...settingsDraft.socialLinks,
                              [platform]: e.target.value,
                            },
                          })
                        }
                        className="w-full px-4 py-2.5 text-sm bg-[#101014] border border-[#E9DCCB]/20 rounded-xl text-[#F8F5F0]"
                      />
                    </div>
                  ),
                )}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save All Changes
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
