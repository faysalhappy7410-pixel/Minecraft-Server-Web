import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, HeartHandshake, MessageSquare, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';

function formatMoney(amount: number, currency: string): string {
  const safeCurrency = (currency || 'USD').trim().toUpperCase();
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${safeCurrency} ${amount.toLocaleString('en-US')}`;
  }
}

export const FundingGoalCard: React.FC = () => {
  const { siteSettings, socialLinks } = useApp();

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

  const showGoalBar = siteSettings.fundingEnabled === true && (Number(siteSettings.fundingGoalAmount) || 0) > 0;
  const goal = Number(siteSettings.fundingGoalAmount) || 0;
  const current = Math.max(0, Number(siteSettings.fundingCurrentAmount) || 0);
  const currency = siteSettings.fundingCurrency?.trim() || 'USD';
  const pct = goal > 0 ? Math.min(100, Math.round((current / goal) * 100)) : 0;
  const remaining = Math.max(0, goal - current);

  const supportUrl = /^https?:\/\//i.test(siteSettings.fundingSupportUrl?.trim() || '')
    ? siteSettings.fundingSupportUrl!.trim()
    : '';

  return (
    <section aria-labelledby="funding-goal-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-amber-300">
              <Target className="w-3.5 h-3.5" />
              <span>Support &amp; Server Funding</span>
            </div>
            <h2
              id="funding-goal-heading"
              className="font-display text-xl sm:text-2xl font-bold text-slate-100"
            >
              {siteSettings.fundingTitle?.trim() || 'Support PRO PLAYERS Hosting'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {siteSettings.fundingDescription?.trim() ||
                'We do not collect payments directly on the website. If you want to help fund hosting, ask questions, or join us when the server reopens, please reach out to our team on Discord.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 self-start md:self-auto">
            {supportUrl && (
              <a
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors whitespace-nowrap"
              >
                <HeartHandshake className="w-4 h-4 shrink-0" />
                <span>Support Link</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            )}

            {discordUrl ? (
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#4E59BD] hover:bg-[#5865F2] transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Contact Us on Discord</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />
              </a>
            ) : (
              <Link
                to="/links"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#4E59BD] hover:bg-[#5865F2] transition-colors whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Find Us on Discord</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-85" />
              </Link>
            )}
          </div>
        </div>

        {/* Optional Progress Bar — shown only when admin enables it and sets a goal > 0 */}
        {showGoalBar ? (
          <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
            <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono tabular-nums text-xs sm:text-sm">
              <div>
                <span className="text-slate-100 font-bold text-base sm:text-lg">
                  {formatMoney(current, currency)}
                </span>{' '}
                <span className="text-slate-400">
                  raised of {formatMoney(goal, currency)} goal
                </span>
              </div>
              <span className="text-emerald-300 font-bold">{pct}% funded</span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Server hosting funding progress"
              className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                {remaining > 0
                  ? `${formatMoney(remaining, currency)} remaining to reach this month's target.`
                  : 'Monthly hosting goal reached — thank you to the community.'}
              </span>
              <span className="font-mono text-slate-500">Updated by Server Admins</span>
            </div>
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Want to support hosting, collaborate, or play together next season? Join Discord and
              message our staff directly.
            </span>
            <span className="font-mono text-slate-500">No card checkout on site</span>
          </div>
        )}
      </div>
    </section>
  );
};
