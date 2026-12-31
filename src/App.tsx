import { useCallback, useEffect, useState } from 'react';
import { fetchSiteData, trackEvent } from './api.ts';
import { AboutSection } from './components/AboutSection.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { ConnectSection } from './components/ConnectSection.tsx';
import { EnquirySection } from './components/EnquirySection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { LegalModal } from './components/LegalModal.tsx';
import { Navbar } from './components/Navbar.tsx';
import { PoetrySection } from './components/PoetrySection.tsx';
import { StatsSection } from './components/StatsSection.tsx';
import { VideoGallery } from './components/VideoGallery.tsx';
import { VideoModal } from './components/VideoModal.tsx';
import type { PoemEntry, SiteDataResponse, YouTubeVideo } from './types.ts';

export default function App() {
  const [siteData, setSiteData] = useState<SiteDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [showAdmin, setShowAdmin] = useState(
    () => window.location.pathname === '/admin' || window.location.hash === '#admin',
  );

  const loadData = useCallback(async () => {
    try {
      const data = await fetchSiteData();
      setSiteData(data);
      setError('');
    } catch {
      setError('Unable to load Feelopedia by Aarush right now. Please refresh shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    trackEvent('page_view', 'Home');
  }, [loadData]);

  // Listen to back/forward navigation for /admin
  useEffect(() => {
    const syncRoute = () => {
      setShowAdmin(
        window.location.pathname === '/admin' || window.location.hash === '#admin',
      );
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleNavigate = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectVideo = (video: YouTubeVideo) => {
    setSelectedVideo(video);
    trackEvent('video_play', video.title);
  };

  const handleReadPoem = (poem: PoemEntry) => {
    trackEvent('poem_read', poem.title);
  };

  const openAdmin = () => {
    setShowAdmin(true);
    window.history.pushState({}, '', '#admin');
    window.scrollTo({ top: 0 });
  };

  const closeAdmin = () => {
    setShowAdmin(false);
    window.history.pushState({}, '', window.location.pathname === '/admin' ? '/' : window.location.pathname);
    window.scrollTo({ top: 0 });
  };

  if (showAdmin) {
    return (
      <AdminDashboard
        onBackToSite={closeAdmin}
        onSiteDataChanged={loadData}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#101014] text-[#F8F5F0] flex flex-col items-center justify-center p-6">
        <p className="font-editorial text-4xl text-[#F8F5F0] tracking-wide">
          FEELopedia
        </p>
        <p className="mt-2 text-xs tracking-[0.28em] text-[#C5A46D]">
          BY AARUSH
        </p>
      </div>
    );
  }

  if (error || !siteData) {
    return (
      <div className="min-h-screen bg-[#101014] text-[#F8F5F0] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-editorial text-3xl text-[#E9DCCB]">
          Feelopedia by Aarush
        </p>
        <p className="mt-3 text-sm text-[#E9DCCB]/70 max-w-md">
          {error || 'Content is temporarily unavailable.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadData();
          }}
          className="mt-6 px-6 py-2.5 text-xs font-medium text-[#101014] bg-[#C5A46D] rounded-full cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#101014] text-[#F8F5F0]">
      <Navbar brandName={siteData.settings.brandName} onNavigate={handleNavigate} />

      <main>
        <HeroSection settings={siteData.settings} onNavigate={handleNavigate} />
        <AboutSection settings={siteData.settings} />
        <StatsSection channel={siteData.channel} />
        <VideoGallery channel={siteData.channel} onSelectVideo={handleSelectVideo} />
        <PoetrySection poems={siteData.poems} onReadPoem={handleReadPoem} />
        <ConnectSection
          channel={siteData.channel}
          socialLinks={siteData.settings.socialLinks}
        />
        <EnquirySection onOpenPrivacy={() => setLegalModal('privacy')} />
      </main>

      <Footer
        settings={siteData.settings}
        onNavigate={handleNavigate}
        onOpenLegal={setLegalModal}
        onOpenAdmin={openAdmin}
      />

      <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
