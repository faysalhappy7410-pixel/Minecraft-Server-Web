import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  Heart,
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
  const [dismissed, setDismissed] = useState(false);

  const isEnabled = siteSettings.serverDownNoticeEnabled !== false;
  const isOpen = isEnabled && !dismissed;

  const title =
    siteSettings.serverDownNoticeTitle?.trim() || 'Server Is Temporarily Down';
  const message =
    siteSettings.serverDownNoticeMessage?.trim() ||
    'Hey everyone — the PRO PLAYERS Minecraft server is on a short pause right now.';
  const reason1Title =
    siteSettings.serverDownNoticeReason1Title?.trim() || 'Player Shortage';
  const reason1Desc =
    siteSettings.serverDownNoticeReason1Desc?.trim() ||
    "With fewer active players online lately, we've paused the realms until the community is ready to jump back in together.";
  const reason2Title =
    siteSettings.serverDownNoticeReason2Title?.trim() || 'Insufficient Funding';
  const reason2Desc =
    siteSettings.serverDownNoticeReason2Desc?.trim() ||
    "Keeping our crossplay server running requires ongoing hosting funds that we currently don't have enough to cover.";
  const discordNote =
    siteSettings.serverDownNoticeDiscordNote?.trim() ||
    'Want to check on server status, ask a question, or stay updated on when we come back? Connect with us anytime on our official Discord server!';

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
        setDismissed(true);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#070A0D]/82 backdrop-blur-sm overflow-y-auto animate-backdrop-enter"
      onClick={() => setDismissed(true)}
    >
      <div
        className="relative w-full max-w-lg my-auto rounded-2xl overflow-hidden border border-slate-700/80 bg-[#111923] shadow-2xl shadow-black/60 animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Two-Tone Top Accent Bar */}
        <div
          className="h-0.5 w-full bg-gradient-to-r from-amber-500/85 to-emerald-500/85"
          aria-hidden="true"
        />

        {/* Content */}
        <div className="relative p-6 sm:p-7 space-y-5">
          {/* Header Top Row: Status + Close */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-amber-950/70 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-semibold uppercase tracking-wider">
              <ServerOff className="w-3.5 h-3.5 shrink-0" />
              <span>Temporarily Offline</span>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label="Close server notice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Brand & Headline */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center p-2 shrink-0">
              <ResilientImage
                src={siteSettings.officialLogoUrl}
                alt="PRO PLAYERS Logo"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-1">
              <h2
                id="server-down-notice-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight leading-tight"
              >
                {title}
              </h2>
              <p
                id="server-down-notice-desc"
                className="text-sm text-slate-300 leading-relaxed"
              >
                {message}
              </p>
            </div>
          </div>

          {/* Clear Reasons Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-300">
                <Users className="w-4 h-4 shrink-0" />
                <h3 className="font-display text-sm font-bold text-slate-100">
                  {reason1Title}
                </h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {reason1Desc}
              </p>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center gap-2 text-rose-300">
                <Wallet className="w-4 h-4 shrink-0" />
                <h3 className="font-display text-sm font-bold text-slate-100">
                  {reason2Title}
                </h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {reason2Desc}
              </p>
            </div>
          </div>

          {/* Discord Communication Message */}
          <div className="rounded-xl bg-slate-950/65 border border-slate-800 p-4 space-y-2.5">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {discordNote}
              </p>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed flex items-start gap-2 pl-7 border-t border-slate-800/70 pt-2.5">
              <Heart className="w-3.5 h-3.5 text-emerald-400/90 shrink-0 mt-0.5" />
              <span>
                Optional support: Helping with hosting costs is 100% voluntary—message us on
                Discord anytime if you&apos;d like to ask.
              </span>
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            {discordUrl ? (
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#5865F2] hover:bg-[#4752C4] active:scale-[0.99] transition-colors whitespace-nowrap"
              >
                <DiscordIcon className="w-4 h-4 shrink-0" />
                <span>Join Our Discord</span>
                <ExternalLink className="w-4 h-4 shrink-0 opacity-85" />
              </a>
            ) : (
              <Link
                to="/links"
                onClick={() => setDismissed(true)}
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#5865F2] hover:bg-[#4752C4] active:scale-[0.99] transition-colors whitespace-nowrap"
              >
                <DiscordIcon className="w-4 h-4 shrink-0" />
                <span>Find Us on Discord</span>
                <ArrowRight className="w-4 h-4 shrink-0 opacity-85" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="px-5 py-3 rounded-xl text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              Continue to Site
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
