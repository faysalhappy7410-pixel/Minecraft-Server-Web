import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, CircleDashed, Compass, Loader } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RoadmapStatus } from '../types/cms';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

function getStatusBadge(status: RoadmapStatus) {
  if (status === 'Completed') {
    return {
      icon: CheckCircle2,
      classes: 'bg-emerald-950/80 text-emerald-300 border-emerald-600/40',
    };
  }
  if (status === 'In Progress') {
    return {
      icon: Loader,
      classes: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
    };
  }
  return {
    icon: CircleDashed,
    classes: 'bg-slate-800/80 text-slate-300 border-slate-700',
  };
}

export const ComebackRoadmapSection: React.FC = () => {
  const { siteSettings, roadmapItems } = useApp();
  const [nowMs, setNowMs] = useState(() => Date.now());

  const targetDateMs = useMemo(() => {
    const raw = siteSettings.comebackDateIso?.trim();
    if (!raw) return null;
    const parsed = Date.parse(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }, [siteSettings.comebackDateIso]);

  useEffect(() => {
    if (!targetDateMs) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetDateMs]);

  const countdown = targetDateMs ? getCountdownParts(targetDateMs, nowMs) : null;
  const visibleItems = roadmapItems.filter((item) => item.published !== false);

  if (!countdown && visibleItems.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="roadmap-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-cyan-400">
            <Compass className="w-3.5 h-3.5" />
            <span>Comeback Plan &amp; Next Season</span>
          </div>
          <h2
            id="roadmap-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-slate-100"
          >
            {siteSettings.comebackHeading?.trim() || 'Server Comeback Roadmap'}
          </h2>
        </div>

        {targetDateMs && (
          <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-400">
            <CalendarClock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Target:{' '}
              {new Date(targetDateMs).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>

      {/* Live Countdown Strip */}
      {countdown && (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6">
          {countdown.isPast ? (
            <div className="text-center text-sm font-display font-semibold text-emerald-300">
              Target comeback date reached — check Discord for live launch announcements.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono tabular-nums">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hours', value: countdown.hours },
                { label: 'Minutes', value: countdown.minutes },
                { label: 'Seconds', value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl bg-slate-950/90 border border-slate-800 py-4 px-2"
                >
                  <div className="text-2xl sm:text-4xl font-extrabold text-slate-100">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 mt-1 font-sans">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Roadmap Milestones */}
      {visibleItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((item) => {
            const badge = getStatusBadge(item.status);
            const StatusIcon = badge.icon;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
                      {item.phaseLabel}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${badge.classes}`}
                    >
                      <StatusIcon className="w-3 h-3 shrink-0" />
                      <span>{item.status}</span>
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {item.etaLabel && (
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>ETA</span>
                    <span className="text-slate-200">{item.etaLabel}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
