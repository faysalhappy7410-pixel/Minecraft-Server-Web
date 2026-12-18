import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, History, Landmark, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResilientImage } from './ResilientImage';
import { MinecraftAvatar } from './MinecraftAvatar';

export const SeasonMemoriesSection: React.FC = () => {
  const { gallery, stories, events, leaderboards } = useApp();

  const pastEvents = events.filter((e) => e.isPast && e.published !== false).slice(0, 3);
  const featuredBuilds = gallery.filter((g) => g.published !== false).slice(0, 3);
  const timelineMemories = stories.filter((s) => s.published !== false).slice(0, 3);
  const champions = leaderboards
    .filter((entry) => entry.published !== false && Number(entry.rank) === 1)
    .slice(0, 4);

  const hasAnyMemories =
    featuredBuilds.length > 0 ||
    timelineMemories.length > 0 ||
    pastEvents.length > 0 ||
    champions.length > 0;

  if (!hasAnyMemories) {
    return null;
  }

  return (
    <section
      aria-labelledby="season-memories-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-amber-300">
            <History className="w-3.5 h-3.5" />
            <span>Legacy Archive</span>
          </div>
          <h2
            id="season-memories-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-slate-100"
          >
            Season Memories &amp; Hall of Fame
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Moments, builds, and reigning champions from our community&apos;s journey so far.
          </p>
        </div>

        <Link
          to="/community"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-400 hover:text-emerald-300 shrink-0"
        >
          <span>Full Community Archive</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Reigning #1 Champions Strip */}
      {champions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {champions.map((champ) => (
            <div
              key={champ.id}
              className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 flex items-center gap-3.5"
            >
              <MinecraftAvatar username={champ.minecraftUsername} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 text-[11px] font-mono text-amber-300 truncate">
                  <Crown className="w-3 h-3 shrink-0" />
                  <span className="truncate">{champ.category}</span>
                </div>
                <div className="font-display text-sm font-bold text-slate-100 truncate">
                  {champ.minecraftUsername}
                </div>
                <div className="text-xs font-mono text-slate-400 truncate">
                  {champ.statValue} · {champ.statLabel}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Iconic Builds & Past Moments */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {featuredBuilds.map((build) => (
          <article
            key={build.id}
            className="rounded-2xl overflow-hidden bg-slate-900/90 border border-slate-800 flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] bg-slate-950 overflow-hidden">
                <ResilientImage
                  src={build.imageUrl}
                  alt={build.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                  <Landmark className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span>{build.category}</span>
                  <span>·</span>
                  <span>{build.completionDate}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-100">{build.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                  {build.description}
                </p>
              </div>
            </div>
            <div className="px-5 py-3 border-t border-slate-800/80 text-xs text-slate-400">
              Built by <span className="text-slate-200 font-semibold">{build.builderCredit}</span>
            </div>
          </article>
        ))}

        {featuredBuilds.length === 0 &&
          timelineMemories.map((story) => (
            <article
              key={story.id}
              className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-2.5"
            >
              <div className="text-[11px] font-mono text-amber-300">
                {story.dateLabel} · {story.milestoneType}
              </div>
              <h3 className="font-display text-lg font-bold text-slate-100">{story.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {story.description}
              </p>
            </article>
          ))}
      </div>

      {/* Past Event Recaps */}
      {pastEvents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pastEvents.map((evt) => (
            <div
              key={evt.id}
              className="rounded-xl bg-slate-900/85 border border-slate-800 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <Trophy className="w-3 h-3" />
                  <span>Past Event</span>
                </span>
                <span>{evt.eventDate}</span>
              </div>
              <div className="font-display text-sm font-bold text-slate-100">{evt.title}</div>
              {evt.winnerSummary && (
                <p className="text-xs text-slate-400 line-clamp-2">{evt.winnerSummary}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
