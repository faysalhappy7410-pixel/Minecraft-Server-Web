import React from 'react';
import {
  Award,
  Clock,
  Crown,
  Flame,
  Hammer,
  Heart,
  Medal,
  Shield,
  Sparkles,
  Star,
  Swords,
  Trophy,
} from 'lucide-react';
import { PlayerBadgeIcon, PlayerBadgeItem, PlayerBadgeTone } from '../types/cms';

export const BADGE_ICONS: PlayerBadgeIcon[] = [
  'Trophy',
  'Crown',
  'Shield',
  'Flame',
  'Hammer',
  'Star',
  'Award',
  'Swords',
  'Clock',
  'Sparkles',
  'Heart',
  'Medal',
];

export const BADGE_TONES: PlayerBadgeTone[] = [
  'emerald',
  'amber',
  'cyan',
  'rose',
  'indigo',
  'slate',
];

export const BADGE_TONE_CLASSES: Record<
  PlayerBadgeTone,
  { chip: string; icon: string; swatch: string; label: string }
> = {
  emerald: {
    chip: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/70',
    icon: 'text-emerald-400',
    swatch: 'bg-emerald-500',
    label: 'Emerald',
  },
  amber: {
    chip: 'bg-amber-950/60 text-amber-300 border-amber-800/70',
    icon: 'text-amber-400',
    swatch: 'bg-amber-500',
    label: 'Amber',
  },
  cyan: {
    chip: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/70',
    icon: 'text-cyan-400',
    swatch: 'bg-cyan-500',
    label: 'Slate Cyan',
  },
  rose: {
    chip: 'bg-rose-950/60 text-rose-300 border-rose-800/70',
    icon: 'text-rose-400',
    swatch: 'bg-rose-500',
    label: 'Muted Rose',
  },
  indigo: {
    chip: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/70',
    icon: 'text-indigo-400',
    swatch: 'bg-indigo-500',
    label: 'Indigo',
  },
  slate: {
    chip: 'bg-slate-800/80 text-slate-200 border-slate-700/80',
    icon: 'text-slate-300',
    swatch: 'bg-slate-400',
    label: 'Obsidian Slate',
  },
};

export interface BadgePreset {
  badgeTitle: string;
  badgeDescription: string;
  iconName: PlayerBadgeIcon;
  tone: PlayerBadgeTone;
}

export const BADGE_PRESETS: BadgePreset[] = [
  {
    badgeTitle: 'Tournament Winner',
    badgeDescription: 'Won an official PRO PLAYERS server tournament.',
    iconName: 'Crown',
    tone: 'amber',
  },
  {
    badgeTitle: 'Event Champion',
    badgeDescription: 'Placed first in a featured community event.',
    iconName: 'Trophy',
    tone: 'amber',
  },
  {
    badgeTitle: 'Master Builder',
    badgeDescription: 'Recognized for an outstanding server build or showcase project.',
    iconName: 'Hammer',
    tone: 'indigo',
  },
  {
    badgeTitle: 'Top Challenger',
    badgeDescription: 'Completed a verified server challenge or endurance trial.',
    iconName: 'Flame',
    tone: 'rose',
  },
  {
    badgeTitle: 'PvP Standout',
    badgeDescription: 'Awarded for notable skill and sportsmanship in PvP.',
    iconName: 'Swords',
    tone: 'rose',
  },
  {
    badgeTitle: 'Veteran Player',
    badgeDescription: 'Long-time dedicated member of the PRO PLAYERS community.',
    iconName: 'Clock',
    tone: 'cyan',
  },
  {
    badgeTitle: 'Beta Pioneer',
    badgeDescription: 'Joined and supported the server during its early seasons.',
    iconName: 'Sparkles',
    tone: 'emerald',
  },
  {
    badgeTitle: 'Fair-Play Star',
    badgeDescription: 'Consistently upholds fair play, respect, and helpfulness.',
    iconName: 'Star',
    tone: 'emerald',
  },
  {
    badgeTitle: 'Community Helper',
    badgeDescription: 'Welcomes new players and assists the community regularly.',
    iconName: 'Heart',
    tone: 'cyan',
  },
  {
    badgeTitle: 'Official Supporter',
    badgeDescription: 'Helped sustain server hosting and future development.',
    iconName: 'Shield',
    tone: 'slate',
  },
  {
    badgeTitle: 'Early Supporter',
    badgeDescription: 'Voluntarily supported PRO PLAYERS before the next season launch.',
    iconName: 'Heart',
    tone: 'emerald',
  },
  {
    badgeTitle: 'Comeback Pioneer',
    badgeDescription: 'Stayed with the community during the pause and returned for launch.',
    iconName: 'Medal',
    tone: 'amber',
  },
  {
    badgeTitle: 'Season Veteran',
    badgeDescription: 'Returned across multiple PRO PLAYERS seasons.',
    iconName: 'Award',
    tone: 'cyan',
  },
  {
    badgeTitle: 'Hosting Backer',
    badgeDescription: 'Contributed toward dedicated crossplay server hosting costs.',
    iconName: 'Shield',
    tone: 'indigo',
  },
];

export function renderBadgeIcon(iconName: PlayerBadgeIcon | string, className = 'w-3.5 h-3.5') {
  switch (iconName) {
    case 'Crown':
      return <Crown className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Hammer':
      return <Hammer className={className} />;
    case 'Star':
      return <Star className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Swords':
      return <Swords className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'Medal':
      return <Medal className={className} />;
    case 'Trophy':
    default:
      return <Trophy className={className} />;
  }
}

export function getBadgesForUsername(
  badges: PlayerBadgeItem[],
  username: string
): PlayerBadgeItem[] {
  const normalized = (username || '').trim().toLowerCase();
  if (!normalized) return [];
  return badges.filter(
    (badge) =>
      badge.published !== false &&
      badge.minecraftUsername.trim().toLowerCase() === normalized
  );
}
