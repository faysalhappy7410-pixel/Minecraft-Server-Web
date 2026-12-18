import React, { useState } from 'react';
import {
  Award,
  Clock,
  Compass,
  Crown,
  ExternalLink,
  Flame,
  Hammer,
  Medal,
  Play,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  Terminal,
  Trophy,
  Video,
  Zap,
} from 'lucide-react';
import { CanonicalLeaderboardCategory, LeaderboardEntryItem } from '../types/cms';
import { normalizeLeaderboardCategory } from '../data/seedData';
import { MinecraftAvatar } from './MinecraftAvatar';

export type LeaderboardFilter = 'All' | CanonicalLeaderboardCategory;

interface LeaderboardViewProps {
  entries: LeaderboardEntryItem[];
  onSelectPlayer: (entry: LeaderboardEntryItem) => void;
  defaultFilter?: LeaderboardFilter;
  title?: string;
  subtitle?: string;
}

interface CategoryStyleConfig {
  id: CanonicalLeaderboardCategory;
  name: string;
  shortLabel: string;
  vibeTag: string;
  description: string;
  icon: React.ElementType;
  primaryColor: string;
  badgeStyle: string;
  badgeIcon: React.ElementType;
  badgeLabel: string;
  tabActiveStyle: string;
  tabInactiveStyle: string;
  cardBorder: string;
  cardBg: string;
  cardGlow: string;
  accentText: string;
  blueprintGrid?: boolean;
  fieryGlow?: boolean;
  neonPurpleGold?: boolean;
  chronoTimeAura?: boolean;
}

export const CATEGORY_STYLES: Record<CanonicalLeaderboardCategory, CategoryStyleConfig> = {
  'PvP Masters': {
    id: 'PvP Masters',
    name: 'PvP Masters',
    shortLabel: 'PvP',
    vibeTag: 'Combat Arena Division',
    description: 'Undefeated duelists, arena combatants, and tournament gladiators competing in ranked combat.',
    icon: Swords,
    primaryColor: '#a65258',
    badgeStyle: 'bg-red-950/90 text-red-200 border border-red-500/40 font-semibold',
    badgeIcon: Swords,
    badgeLabel: 'COMBAT MASTER',
    tabActiveStyle: 'bg-red-900/90 text-red-100 font-bold border border-red-500/50',
    tabInactiveStyle: 'text-red-300/90 hover:text-white bg-slate-900/70 hover:bg-red-950/50 border border-slate-800',
    cardBorder: 'border-red-500/30 hover:border-red-400/50',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-red-900/20 to-transparent',
    accentText: 'text-red-300',
    fieryGlow: false,
  },
  'Builders': {
    id: 'Builders',
    name: 'Builders',
    shortLabel: 'Builders',
    vibeTag: 'Architectural Blueprint Hub',
    description: 'Master architects crafting grand realm citadels, mega-structures, and creative community wonders.',
    icon: Hammer,
    primaryColor: '#467c96',
    badgeStyle: 'bg-cyan-950/90 text-cyan-200 border border-cyan-500/40 font-semibold',
    badgeIcon: Hammer,
    badgeLabel: 'BLUEPRINT ARTISAN',
    tabActiveStyle: 'bg-cyan-900/90 text-cyan-100 font-bold border border-cyan-500/50',
    tabInactiveStyle: 'text-cyan-300/90 hover:text-white bg-slate-900/70 hover:bg-cyan-950/50 border border-slate-800',
    cardBorder: 'border-cyan-500/30 hover:border-cyan-400/50',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-cyan-900/20 to-transparent',
    accentText: 'text-cyan-300',
    blueprintGrid: true,
  },
  'Challengers': {
    id: 'Challengers',
    name: 'Challengers',
    shortLabel: 'Challengers',
    vibeTag: 'Verified Hardcore Gauntlet',
    description: 'Elite trial conquerors completing extreme solo hardcore challenges, flawless runs, and survival gauntlets with video evidence.',
    icon: Flame,
    primaryColor: '#c99d4e',
    badgeStyle: 'bg-purple-950/90 text-amber-200 border border-amber-500/35 font-semibold',
    badgeIcon: ShieldCheck,
    badgeLabel: 'VERIFIED CHALLENGER',
    tabActiveStyle: 'bg-purple-900/90 text-amber-200 font-bold border border-amber-500/45',
    tabInactiveStyle: 'text-amber-300/90 hover:text-white bg-slate-900/70 hover:bg-purple-950/50 border border-slate-800',
    cardBorder: 'border-purple-500/30 hover:border-amber-400/45',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-purple-900/20 to-transparent',
    accentText: 'text-amber-300',
    neonPurpleGold: false,
  },
  'Mini-Game Champions': {
    id: 'Mini-Game Champions',
    name: 'Mini-Game Champions',
    shortLabel: 'Mini-Games',
    vibeTag: 'Arcade Arena League',
    description: 'Speedrun, Parkour, TNT Run, and Spleef champions dominating high-tempo crossplay minigame arenas.',
    icon: Zap,
    primaryColor: '#a89046',
    badgeStyle: 'bg-yellow-950/90 text-yellow-200 border border-yellow-500/40 font-semibold',
    badgeIcon: Zap,
    badgeLabel: 'ARCADE CHAMPION',
    tabActiveStyle: 'bg-yellow-950 text-yellow-200 font-bold border border-yellow-500/50',
    tabInactiveStyle: 'text-yellow-300/90 hover:text-white bg-slate-900/70 hover:bg-yellow-950/40 border border-slate-800',
    cardBorder: 'border-yellow-500/30 hover:border-yellow-400/50',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-yellow-900/15 to-transparent',
    accentText: 'text-yellow-300',
  },
  'Event Winners': {
    id: 'Event Winners',
    name: 'Event Winners',
    shortLabel: 'Event Winners',
    vibeTag: 'Seasonal Tournament Laurels',
    description: 'Trophy holders and champions of official weekend tournaments, Ender Dragon cups, and seasonal festivals.',
    icon: Trophy,
    primaryColor: '#b0833b',
    badgeStyle: 'bg-amber-950/90 text-amber-200 border border-amber-500/40 font-semibold',
    badgeIcon: Medal,
    badgeLabel: 'TOURNAMENT VICTOR',
    tabActiveStyle: 'bg-amber-900/90 text-amber-100 font-bold border border-amber-500/50',
    tabInactiveStyle: 'text-amber-300/90 hover:text-white bg-slate-900/70 hover:bg-amber-950/40 border border-slate-800',
    cardBorder: 'border-amber-500/30 hover:border-amber-400/50',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-amber-900/20 to-transparent',
    accentText: 'text-amber-300',
  },
  'Community Beta': {
    id: 'Community Beta',
    name: 'Community Beta',
    shortLabel: 'Community Beta',
    vibeTag: 'Pioneer Testing Circle',
    description: 'Top beta auditors, test network pioneers, and long-standing citizens shaping server balance and community health.',
    icon: Terminal,
    primaryColor: '#418078',
    badgeStyle: 'bg-teal-950/90 text-teal-200 border border-teal-500/40 font-semibold',
    badgeIcon: Sparkles,
    badgeLabel: 'BETA PIONEER',
    tabActiveStyle: 'bg-teal-900/90 text-teal-100 font-bold border border-teal-500/50',
    tabInactiveStyle: 'text-teal-300/90 hover:text-white bg-slate-900/70 hover:bg-teal-950/40 border border-slate-800',
    cardBorder: 'border-teal-500/30 hover:border-teal-400/50',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-teal-900/20 to-transparent',
    accentText: 'text-teal-300',
  },
  'Most Play Time': {
    id: 'Most Play Time',
    name: 'Most Play Time',
    shortLabel: 'Most Play Time',
    vibeTag: 'Endurance & Dedication Vanguard',
    description: 'Legendary server veterans with the highest cumulative hours logged, tireless survivalists, and realm pioneers.',
    icon: Clock,
    primaryColor: '#636f9e',
    badgeStyle: 'bg-indigo-950/90 text-indigo-200 border border-indigo-400/35 font-semibold',
    badgeIcon: Clock,
    badgeLabel: 'PLAY TIME LEGEND',
    tabActiveStyle: 'bg-indigo-900/90 text-indigo-100 font-bold border border-indigo-400/45',
    tabInactiveStyle: 'text-indigo-300/90 hover:text-white bg-slate-900/70 hover:bg-indigo-950/40 border border-slate-800',
    cardBorder: 'border-indigo-500/30 hover:border-indigo-400/50',
    cardBg: 'bg-slate-900/95',
    cardGlow: 'from-indigo-900/20 to-transparent',
    accentText: 'text-indigo-300',
    chronoTimeAura: false,
  },
};

// Hierarchy of Leaderboard Categories:
// 1. PvP Masters
// 2. Builders
// 3. Challengers
// 4. Mini-Game Champions
// 5. Event Winners
// 6. Most Play Time
// 7. Community Beta
export const ORDERED_CATEGORIES: CanonicalLeaderboardCategory[] = [
  'PvP Masters',
  'Builders',
  'Challengers',
  'Mini-Game Champions',
  'Event Winners',
  'Most Play Time',
  'Community Beta',
];

export const LeaderboardSection: React.FC<LeaderboardViewProps> = ({
  entries,
  onSelectPlayer,
  defaultFilter = 'All',
  title = 'Competitive Hall of Fame',
  subtitle = 'Official seasonal rankings, verified challenge conquerors, and crossplay champions.',
}) => {
  const [activeFilter, setActiveFilter] = useState<LeaderboardFilter>(defaultFilter);

  // Group all entries by canonical category
  const groupedEntries: Record<CanonicalLeaderboardCategory, LeaderboardEntryItem[]> = {
    'PvP Masters': [],
    'Builders': [],
    'Challengers': [],
    'Mini-Game Champions': [],
    'Event Winners': [],
    'Most Play Time': [],
    'Community Beta': [],
  };

  entries.forEach((item) => {
    if (item.published === false) return;
    const cat = normalizeLeaderboardCategory(item.category);
    groupedEntries[cat].push(item);
  });

  // Sort each group by rank ascending
  Object.keys(groupedEntries).forEach((catKey) => {
    groupedEntries[catKey as CanonicalLeaderboardCategory].sort(
      (a, b) => (Number(a.rank) || 1) - (Number(b.rank) || 1)
    );
  });

  const categoriesToRender: CanonicalLeaderboardCategory[] =
    activeFilter === 'All' ? ORDERED_CATEGORIES : [activeFilter];

  return (
    <div className="space-y-8">
      {/* Header and Filter Navigation Bar */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 border-b border-slate-800/80 pb-6">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-xs font-mono uppercase tracking-widest text-emerald-400 mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>Crossplay Season IV Rankings</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Clean Filter Navigation Bar */}
        <div
          role="tablist"
          aria-label="Leaderboard Category Filter"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 w-full xl:w-auto max-w-full shadow-lg"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'All'}
            onClick={() => setActiveFilter('All')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeFilter === 'All'
                ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-400/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>All Categories ({entries.length})</span>
          </button>

          {ORDERED_CATEGORIES.map((cat) => {
            const style = CATEGORY_STYLES[cat];
            const isSelected = activeFilter === cat;
            const count = groupedEntries[cat].length;
            const Icon = style.icon;

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-2 rounded-xl text-xs transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isSelected ? style.tabActiveStyle : style.tabInactiveStyle
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{style.shortLabel}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${isSelected ? 'bg-black/20' : 'bg-slate-950/60'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render Stacked Categories (or Single Category) with Smooth Fade-In and Slide-Up Transition */}
      <div
        key={activeFilter}
        className="space-y-16 animate-category-enter transition-all duration-300 ease-out"
      >
        {categoriesToRender.map((cat) => {
          const style = CATEGORY_STYLES[cat];
          const items = groupedEntries[cat];
          const topThree = items.slice(0, 3);
          const remainingItems = items.slice(3);
          const CategoryIcon = style.icon;
          const BadgeIcon = style.badgeIcon;

          return (
            <section
              key={cat}
              aria-labelledby={`category-heading-${cat.replace(/\s+/g, '-').toLowerCase()}`}
              className="space-y-6"
            >
              {/* Category Showcase Header Banner */}
              <div
                className={`rounded-2xl p-6 sm:p-7 border relative overflow-hidden transition-all shadow-xl ${
                  style.cardBorder
                } ${style.cardBg}`}
              >
                {/* Blueprint grid effect for Builders */}
                {style.blueprintGrid && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-20"
                    style={{
                      backgroundImage:
                        'radial-gradient(#38bdf8 1px, transparent 1px), linear-gradient(to right, #0284c7 1px, transparent 1px), linear-gradient(to bottom, #0284c7 1px, transparent 1px)',
                      backgroundSize: '24px 24px',
                    }}
                  />
                )}

                {/* Fiery ambient aura for PvP Masters */}
                {style.fieryGlow && (
                  <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
                )}

                {/* Golden/Neon-Purple aura for Challengers */}
                {style.neonPurpleGold && (
                  <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
                )}

                {/* Glowing Indigo/Violet Chrono Aura for Most Play Time */}
                {style.chronoTimeAura && (
                  <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
                )}

                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs tracking-wider uppercase ${style.badgeStyle}`}>
                        <BadgeIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{style.badgeLabel}</span>
                      </span>

                      <span className="text-xs font-mono text-slate-400">
                        {style.vibeTag}
                      </span>
                    </div>

                    <h3
                      id={`category-heading-${cat.replace(/\s+/g, '-').toLowerCase()}`}
                      className="font-display text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3"
                    >
                      <CategoryIcon className={`w-7 h-7 ${style.accentText}`} />
                      <span>{style.name}</span>
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {style.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono font-bold text-slate-200">
                      {items.length} {items.length === 1 ? 'Contender' : 'Contenders'} Ranked
                    </span>

                    {activeFilter !== cat && (
                      <button
                        type="button"
                        onClick={() => setActiveFilter(cat)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        Focus View &rarr;
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Category Podium & Player Content */}
              {items.length === 0 ? (
                /* Empty / Awaiting Champion Placeholder */
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map((slotRank) => {
                      const isFirst = slotRank === 1;
                      const isSecond = slotRank === 2;
                      return (
                        <div
                          key={slotRank}
                          className={`rounded-2xl p-6 flex flex-col justify-between space-y-5 border border-dashed ${
                            isFirst
                              ? 'bg-gradient-to-b from-amber-500/10 via-slate-900/80 to-slate-900/80 border-amber-400/40'
                              : isSecond
                                ? 'bg-slate-900/75 border-slate-700'
                                : 'bg-slate-900/75 border-amber-700/40'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                              {isFirst ? (
                                <Crown className="w-6 h-6 text-amber-400/80" />
                              ) : isSecond ? (
                                <Medal className="w-6 h-6 text-slate-300/80" />
                              ) : (
                                <Trophy className="w-6 h-6 text-amber-600/80" />
                              )}
                            </div>
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-mono font-bold ${
                                  isFirst
                                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                                    : isSecond
                                      ? 'bg-slate-300/20 text-slate-200 border border-slate-400/30'
                                      : 'bg-amber-700/25 text-amber-400 border border-amber-600/30'
                                }`}
                              >
                                {isFirst ? 'GOLD #1' : isSecond ? 'SILVER #2' : 'BRONZE #3'}
                              </span>
                              <h4 className="font-display text-lg font-bold text-slate-300 mt-1">
                                Awaiting Contender
                              </h4>
                              <p className="text-xs text-slate-500">{style.name}</p>
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between font-mono text-xs">
                            <span className="text-slate-500 font-sans">Official Record</span>
                            <span className="text-slate-400 font-bold">Unclaimed Slot</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-2xl bg-slate-900/85 border border-slate-800/90 p-7 text-center space-y-2.5 shadow-lg">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Season IV Tournament Ongoing</span>
                    </div>
                    <h4 className="font-display text-xl font-bold text-white">
                      No verified scores registered yet for {style.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
                      Match records and qualifying submissions are verified regularly by the moderation team.
                    </p>
                  </div>
                </div>
              ) : (
                /* Podium Cards & Player Rows */
                <div className="space-y-6">
                  {/* Top 3 Gamified Metallic Podium Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {topThree.map((player) => {
                      const isFirst = player.rank === 1;
                      const isSecond = player.rank === 2;
                      const isThird = player.rank === 3;
                      const isChallengerCategory = cat === 'Challengers';

                      return (
                        <div
                          key={player.id}
                          onClick={() => onSelectPlayer(player)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectPlayer(player);
                            }
                          }}
                          className={`relative rounded-2xl p-6 flex flex-col justify-between space-y-5 border transition-colors cursor-pointer group overflow-hidden bg-slate-900/95 ${
                            isFirst
                              ? 'border-amber-400/65 hover:border-amber-300/80'
                              : isSecond
                                ? 'border-slate-400/55 hover:border-slate-200/75'
                                : 'border-amber-700/60 hover:border-amber-500/75'
                          }`}
                        >
                          {/* Blueprint grid effect for Builders card */}
                          {style.blueprintGrid && (
                            <div
                              className="absolute inset-0 pointer-events-none opacity-10"
                              style={{
                                backgroundImage:
                                  'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
                                backgroundSize: '16px 16px',
                              }}
                            />
                          )}

                          <div className="relative flex items-start justify-between gap-3">
                            <div className="flex items-center gap-4">
                              <div className="relative shrink-0">
                                <MinecraftAvatar username={player.minecraftUsername} size="lg" />
                                <div
                                  className={`absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-md ${
                                    isFirst
                                      ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                                      : isSecond
                                        ? 'bg-slate-200 text-slate-950 ring-2 ring-slate-100'
                                        : 'bg-amber-700 text-amber-100 ring-2 ring-amber-600'
                                  }`}
                                >
                                  {isFirst ? (
                                    <Crown className="w-4 h-4 fill-slate-950" />
                                  ) : isSecond ? (
                                    <Medal className="w-4 h-4" />
                                  ) : (
                                    <Trophy className="w-4 h-4" />
                                  )}
                                </div>
                              </div>

                              <div className="min-w-0">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-mono font-extrabold tracking-wide uppercase ${
                                    isFirst
                                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                                      : isSecond
                                        ? 'bg-slate-200 text-slate-950 shadow-sm'
                                        : 'bg-amber-700 text-amber-100 shadow-sm'
                                  }`}
                                >
                                  {isFirst ? 'GOLD #1' : isSecond ? 'SILVER #2' : 'BRONZE #3'}
                                </span>

                                <h4 className="font-display text-xl font-extrabold text-white mt-1 group-hover:text-emerald-300 transition-colors truncate">
                                  {player.minecraftUsername}
                                </h4>

                                {isChallengerCategory && player.challengeTitle ? (
                                  <p className="text-xs text-amber-200/90 line-clamp-1 mt-0.5 font-medium">
                                    {player.challengeTitle}
                                  </p>
                                ) : (
                                  <p className="text-xs text-slate-400">{style.name}</p>
                                )}
                              </div>
                            </div>

                            {/* Watch Proof / Video Badge on Podium */}
                            {player.videoUrl && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectPlayer(player);
                                }}
                                className={`p-2.5 rounded-xl border text-xs shrink-0 cursor-pointer shadow-md transition-transform hover:scale-105 ${
                                  isChallengerCategory
                                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
                                }`}
                                title="Watch Verified Proof / Video Clip"
                              >
                                <Play className="w-4 h-4 fill-current" />
                              </button>
                            )}
                          </div>

                          {/* Stat Badge Block */}
                          <div className="relative p-3.5 rounded-2xl bg-slate-950/85 border border-slate-800 flex items-center justify-between font-mono">
                            <span className="text-xs text-slate-400 font-sans truncate mr-2">
                              {player.statLabel}
                            </span>
                            <span className={`text-base font-extrabold tabular-nums shrink-0 ${style.accentText}`}>
                              {player.statValue}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Remaining Ranked Contenders Table (Rank 4+) or Full List */}
                  {remainingItems.length > 0 && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 overflow-hidden shadow-xl">
                      <div className="px-5 py-3 bg-slate-950/70 border-b border-slate-800 text-xs font-mono text-slate-400 flex items-center justify-between">
                        <span>Ranked Contenders (Rank #4+)</span>
                        <span>Click row to view profile &amp; verified stats</span>
                      </div>
                      <div className="divide-y divide-slate-800/80">
                        {remainingItems.map((player) => (
                          <div
                            key={player.id}
                            onClick={() => onSelectPlayer(player)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectPlayer(player);
                              }
                            }}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-slate-800/45 transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                                #{player.rank}
                              </div>

                              <MinecraftAvatar username={player.minecraftUsername} size="sm" />

                              <div className="min-w-0">
                                <div className="font-display font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                                  {player.minecraftUsername}
                                </div>
                                <div className="text-xs text-slate-400 truncate">
                                  {cat === 'Challengers' && player.challengeTitle
                                    ? player.challengeTitle
                                    : style.name}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                              {player.videoUrl && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectPlayer(player);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/35 hover:bg-rose-500/25 transition-colors cursor-pointer"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>Watch Proof</span>
                                </button>
                              )}

                              <div className="text-right font-mono tabular-nums">
                                <div className={`text-sm font-bold ${style.accentText}`}>
                                  {player.statValue}
                                </div>
                                <div className="text-[11px] text-slate-400 font-sans">
                                  {player.statLabel}
                                </div>
                              </div>

                              <span className="text-slate-500 group-hover:text-slate-300 transition-colors text-xs font-sans pl-2">
                                &rarr;
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
