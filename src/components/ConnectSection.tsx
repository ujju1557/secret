import { useState } from 'react';
import { ExternalLink, Globe, Instagram, Music, Share2, Youtube } from 'lucide-react';
import type { ChannelSnapshot, SocialLinks } from '../types.ts';

interface ConnectSectionProps {
  channel: ChannelSnapshot;
  socialLinks: SocialLinks;
}

export function ConnectSection({ channel, socialLinks }: ConnectSectionProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const secondaryPlatforms = [
    {
      key: 'instagram',
      label: 'Instagram',
      note: 'Reels, glimpses & poetry updates',
      url: socialLinks.instagram,
      icon: Instagram,
    },
    {
      key: 'x',
      label: 'X (Twitter)',
      note: 'Short thoughts & couplets',
      url: socialLinks.x,
      icon: Share2,
    },
    {
      key: 'facebook',
      label: 'Facebook',
      note: 'Community stories & updates',
      url: socialLinks.facebook,
      icon: Globe,
    },
    {
      key: 'spotify',
      label: 'Spotify',
      note: 'Audio poetry & narrations',
      url: socialLinks.spotify,
      icon: Music,
    },
    {
      key: 'threads',
      label: 'Threads',
      note: 'Daily reflections',
      url: socialLinks.threads,
      icon: Share2,
    },
  ].filter((item) => typeof item.url === 'string' && item.url.trim().length > 0);

  return (
    <section
      id="connect"
      className="relative bg-gradient-to-br from-[#3D1E2A] via-[#20141B] to-[#101014] text-[#F8F5F0] py-24 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Primary YouTube Feature */}
          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.2em] text-[#C5A46D] font-medium">
              Connect With Me
            </p>
            <h2 className="mt-3 font-editorial text-balance-heading text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] font-medium text-[#F8F5F0]">
              Stay Close to the Stories
            </h2>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="w-20 h-20 rounded-full overflow-hidden border border-[#C5A46D]/50 bg-[#101014] shrink-0">
                {!avatarFailed && channel.profileImageUrl ? (
                  <img
                    src={channel.profileImageUrl}
                    alt={`${channel.title} profile photo`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-editorial italic text-3xl text-[#C5A46D]">
                    F
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-editorial text-2xl text-[#F8F5F0]">
                  {channel.title}
                </h3>
                <p className="mt-1 text-sm text-[#E9DCCB]/70 tabular-nums">
                  {channel.handle}
                  {channel.subscriberCount !== null
                    ? ` · ${channel.subscriberCount.toLocaleString('en-IN')} subscribers`
                    : ''}
                </p>
              </div>
            </div>

            <p className="mt-6 max-w-xl text-sm md:text-base leading-relaxed text-[#E9DCCB]/80">
              Subscribe on YouTube for new Hindi poetry voiceovers, emotional short films, and
              stories that linger long after the screen fades.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={socialLinks.youtube || channel.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-medium text-[#101014] bg-[#C5A46D] hover:bg-[#d6b782] rounded-full transition-colors whitespace-nowrap"
              >
                <Youtube className="w-4 h-4" />
                Subscribe on YouTube
              </a>
            </div>
          </div>

          {/* Secondary Verified Social Links */}
          <div className="lg:col-span-5">
            <div className="space-y-4">
              {secondaryPlatforms.length > 0 ? (
                secondaryPlatforms.map((platform) => {
                  const Icon = platform.icon;
                  return (
                    <a
                      key={platform.key}
                      href={platform.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 p-5 rounded-2xl bg-[#101014]/55 border border-[#E9DCCB]/15 hover:border-[#C5A46D]/60 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-11 h-11 rounded-full bg-[#542B3A]/60 text-[#E9DCCB] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <p className="font-editorial text-xl text-[#F8F5F0] group-hover:text-[#C5A46D] transition-colors">
                            {platform.label}
                          </p>
                          <p className="text-xs text-[#E9DCCB]/65 mt-0.5">
                            {platform.note}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#E9DCCB]/50 group-hover:text-[#C5A46D] transition-colors shrink-0" />
                    </a>
                  );
                })
              ) : (
                <div className="p-6 rounded-2xl bg-[#101014]/45 border border-[#E9DCCB]/12 text-sm text-[#E9DCCB]/75">
                  Additional social links can be added anytime from the Admin Portal.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
