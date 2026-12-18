import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  MessageSquare,
  ServerOff,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from './ResilientImage';

const DiscordIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

export const ServerDownNoticeModal: React.FC = () => {
  const { siteSettings, socialLinks } = useApp();
  const [isOpen, setIsOpen] = useState(true);

  // Resolve the live Discord URL from Firestore social_links or site_settings
  const discordUrl =
    socialLinks
      .find(
        (link) =>
          link.published !== false &&
          (link.platform?.toLowerCase() === 'discord' || link.isPrimary) &&
          /^https?:\/\//i.test(link.url?.trim() || '')
      )
      ?.url.trim() ||
    (/^https?:\/\//i.test(siteSettings.discordUrl?.trim() || '')
      ? siteSettings.discordUrl.trim()
      : '');

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="server-down-notice-title"
      aria-describedby="server-down-notice-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#04060A]/80 backdrop-blur-md overflow-y-auto animate-backdrop-enter"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="relative w-full max-w-lg my-auto rounded-3xl overflow-hidden border border-amber-500/35 bg-gradient-to-b from-[#151924] via-[#0E121B] to-[#080B11] shadow-2xl shadow-black/75 animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Line */}
        <div
          className="h-1 w-full bg-gradient-to-r from-amber-400 via-rose-500 to-[#5865F2]"
          aria-hidden="true"
        />

        {/* Ambient Corner Glows */}
        <div
          className="pointer-events-none absolute -top-20 -right-16 w-56 h-56 rounded-full bg-amber-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 w-56 h-56 rounded-full bg-[#5865F2]/20 blur-3xl"
          aria-hidden="true"
        />

        {/* Content */}
        <div className="relative p-6 sm:p-8 space-y-6">
          {/* Header Top Row: Status + Close */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-mono font-bold uppercase tracking-wider">
              <ServerOff className="w-3.5 h-3.5 shrink-0" />
              <span>Temporarily Offline</span>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label="Close server notice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Brand & Headline */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-950/70 border border-slate-800/90 flex items-center justify-center p-2 shrink-0 shadow-inner">
              <ResilientImage
                src={siteSettings.officialLogoUrl}
                alt="PRO PLAYERS Logo"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-1">
              <h2
                id="server-down-notice-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight"
              >
                Server Is Temporarily Down
              </h2>
              <p
                id="server-down-notice-desc"
                className="text-sm text-slate-300 leading-relaxed"
              >
                Hey everyone — the PRO PLAYERS Minecraft server is on a short pause right now.
              </p>
            </div>
          </div>

          {/* Clear Reasons Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-slate-900/80 border border-amber-500/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-300">
                <span className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/25">
                  <Users className="w-4 h-4" />
                </span>
                <h3 className="font-display text-sm font-bold text-white">
                  Player Shortage
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                With fewer active players online lately, we&apos;ve paused the realms until the community is ready to jump back in together.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-rose-500/20 p-4 space-y-2">
              <div className="flex items-center gap-2 text-rose-300">
                <span className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-500/25">
                  <Wallet className="w-4 h-4" />
                </span>
                <h3 className="font-display text-sm font-bold text-white">
                  Insufficient Funding
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Keeping our crossplay server running requires ongoing hosting funds that we currently don&apos;t have enough to cover.
              </p>
            </div>
          </div>

          {/* Discord Communication Message */}
          <div className="rounded-2xl bg-[#5865F2]/10 border border-[#5865F2]/30 p-4 flex items-start gap-3">
            <MessageSquare className="w-4 h-4 text-[#8B95F9] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-indigo-100/95 leading-relaxed">
              Want to check on server status, ask a question, or stay updated on when we come back? Connect with us anytime on our official Discord server!
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            {discordUrl ? (
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-[#5865F2] hover:bg-[#4752C4] active:scale-[0.98] transition-all shadow-lg shadow-[#5865F2]/25 whitespace-nowrap"
              >
                <DiscordIcon className="w-5 h-5 shrink-0" />
                <span>Join Our Discord</span>
                <ExternalLink className="w-4 h-4 shrink-0 opacity-90" />
              </a>
            ) : (
              <Link
                to="/links"
                onClick={() => setIsOpen(false)}
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-[#5865F2] hover:bg-[#4752C4] active:scale-[0.98] transition-all shadow-lg shadow-[#5865F2]/25 whitespace-nowrap"
              >
                <DiscordIcon className="w-5 h-5 shrink-0" />
                <span>Find Us on Discord</span>
                <ArrowRight className="w-4 h-4 shrink-0 opacity-90" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 transition-colors cursor-pointer whitespace-nowrap"
            >
              Continue to Site
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
