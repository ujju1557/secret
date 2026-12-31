import { Instagram, Lock, Youtube } from 'lucide-react';
import type { SiteSettings } from '../types.ts';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (sectionId: string) => void;
  onOpenLegal: (type: 'privacy' | 'terms') => void;
  onOpenAdmin: () => void;
}

export function Footer({
  settings,
  onNavigate,
  onOpenLegal,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="bg-[#101014] text-[#F8F5F0] border-t border-[#E9DCCB]/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <p className="font-editorial text-3xl font-medium text-[#F8F5F0]">
              {settings.brandName || 'FEELopedia'}
            </p>
            <p className="mt-1 text-xs tracking-[0.26em] text-[#C5A46D]">
              {settings.brandSubtitle || 'BY AARUSH'}
            </p>
            <p className="mt-4 font-editorial italic text-lg text-[#E9DCCB]/85">
              &ldquo;{settings.tagline}&rdquo;
            </p>

            <div className="mt-6 flex items-center gap-3">
              {settings.socialLinks.youtube && (
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Feelopedia by Aarush on YouTube"
                  className="w-10 h-10 rounded-full border border-[#E9DCCB]/20 text-[#E9DCCB] hover:border-[#C5A46D] hover:text-[#C5A46D] flex items-center justify-center transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {settings.socialLinks.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Feelopedia by Aarush on Instagram"
                  className="w-10 h-10 rounded-full border border-[#E9DCCB]/20 text-[#E9DCCB] hover:border-[#C5A46D] hover:text-[#C5A46D] flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="text-xs tracking-[0.2em] text-[#C5A46D] font-medium mb-4">
              Explore
            </p>
            <ul className="space-y-3 text-sm text-[#E9DCCB]/75">
              {[
                { id: 'top', label: 'Home' },
                { id: 'about', label: 'About' },
                { id: 'videos', label: 'Videos' },
                { id: 'poetry', label: 'Poetry' },
                { id: 'contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="hover:text-[#F8F5F0] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Admin Column */}
          <div className="md:col-span-4">
            <p className="text-xs tracking-[0.2em] text-[#C5A46D] font-medium mb-4">
              Information
            </p>
            <ul className="space-y-3 text-sm text-[#E9DCCB]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[#F8F5F0] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[#F8F5F0] transition-colors cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              {settings.contactEmail && (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="hover:text-[#F8F5F0] transition-colors"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-2 text-xs text-[#E9DCCB]/55 hover:text-[#C5A46D] transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#E9DCCB]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9DCCB]/55">
          <p>© 2026 Feelopedia by Aarush. All Rights Reserved.</p>
          <p>Crafted for emotions, poetry &amp; storytelling.</p>
        </div>
      </div>
    </footer>
  );
}
