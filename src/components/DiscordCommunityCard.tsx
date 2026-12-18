import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MessageSquare, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DiscordInviteStats {
  guildName: string;
  onlineCount: number;
  memberCount: number;
}

function extractDiscordInviteCode(rawCode?: string, discordUrl?: string): string {
  const direct = (rawCode || '').trim().replace(/^https?:\/\/(www\.)?(discord\.gg|discord\.com\/invite)\//i, '').split(/[/?#]/)[0];
  if (direct && /^[a-zA-Z0-9-]+$/.test(direct)) {
    return direct;
  }

  const url = (discordUrl || '').trim();
  const match = url.match(/discord\.(?:gg|com\/invite)\/([a-zA-Z0-9-]+)/i);
  return match?.[1] || '';
}

export const DiscordCommunityCard: React.FC = () => {
  const { siteSettings, socialLinks } = useApp();
  const [stats, setStats] = useState<DiscordInviteStats | null>(null);

  const discordUrl = useMemo(() => {
    return (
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
        : '')
    );
  }, [socialLinks, siteSettings.discordUrl]);

  const inviteCode = useMemo(
    () => extractDiscordInviteCode(siteSettings.discordInviteCode, discordUrl),
    [siteSettings.discordInviteCode, discordUrl]
  );

  useEffect(() => {
    if (!inviteCode) {
      setStats(null);
      return;
    }

    let active = true;
    const controller = new AbortController();

    async function fetchDiscordCounts() {
      try {
        const res = await fetch(
          `https://discord.com/api/v9/invites/${encodeURIComponent(inviteCode)}?with_counts=true`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        const onlineCount = Number(data?.approximate_presence_count);
        const memberCount = Number(data?.approximate_member_count);
        if (
          active &&
          Number.isFinite(onlineCount) &&
          Number.isFinite(memberCount) &&
          memberCount > 0
        ) {
          setStats({
            guildName: String(data?.guild?.name || 'PRO PLAYERS Official'),
            onlineCount,
            memberCount,
          });
        }
      } catch {
        // Gracefully hide counts when Discord API is unreachable or rate-limited
      }
    }

    fetchDiscordCounts();
    return () => {
      active = false;
      controller.abort();
    };
  }, [inviteCode]);

  const targetHref =
    discordUrl || (inviteCode ? `https://discord.gg/${inviteCode}` : '');

  return (
    <section aria-labelledby="discord-live-card-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-slate-900/90 border border-[#5865F2]/30 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-indigo-300">
            <MessageSquare className="w-3.5 h-3.5 text-[#8B95D6]" />
            <span>Official Discord Community</span>
          </div>
          <h2
            id="discord-live-card-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-100"
          >
            {stats ? stats.guildName : 'Stay Connected on Discord'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Get real-time comeback announcements, chat with fellow players, ask staff questions,
            and vote on what comes next in the new season.
          </p>

          {stats && (
            <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <Users className="w-3.5 h-3.5" />
                <span>{stats.onlineCount.toLocaleString('en-US')} Online Now</span>
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-300">
                {stats.memberCount.toLocaleString('en-US')} Total Members
              </span>
            </div>
          )}
        </div>

        <div className="shrink-0">
          {targetHref ? (
            <a
              href={targetHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-[#4E59BD] hover:bg-[#5865F2] transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Join Discord Server</span>
              <ExternalLink className="w-4 h-4 shrink-0 opacity-85" />
            </a>
          ) : (
            <Link
              to="/links"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-[#4E59BD] hover:bg-[#5865F2] transition-colors whitespace-nowrap"
            >
              <span>View Official Links</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};
