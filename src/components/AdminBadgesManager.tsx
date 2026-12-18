import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { assertAdminAccess, db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import {
  PlayerBadgeIcon,
  PlayerBadgeItem,
  PlayerBadgeTone,
} from '../types/cms';
import {
  BADGE_ICONS,
  BADGE_PRESETS,
  BADGE_TONE_CLASSES,
  BADGE_TONES,
  renderBadgeIcon,
} from '../lib/badgeUtils';
import { MinecraftAvatar } from './MinecraftAvatar';

const MC_USERNAME_REGEX = /^[a-zA-Z0-9_]{3,16}$/;

function createEmptyForm() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    minecraftUsername: '',
    badgeTitle: '',
    badgeDescription: '',
    iconName: 'Trophy' as PlayerBadgeIcon,
    tone: 'amber' as PlayerBadgeTone,
    awardedDate: today,
    published: true,
  };
}

export const AdminBadgesManager: React.FC = () => {
  const { leaderboards, staff, isAdmin } = useApp();

  const [badges, setBadges] = useState<PlayerBadgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [editingBadge, setEditingBadge] = useState<PlayerBadgeItem | null>(null);
  const [form, setForm] = useState(createEmptyForm);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    const q = query(collection(db, 'player_badges'), limit(200));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: PlayerBadgeItem[] = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PlayerBadgeItem, 'id'>),
          }))
          .sort((a, b) =>
            String(b.updatedAt || b.createdAt || '').localeCompare(
              String(a.updatedAt || a.createdAt || '')
            )
          );
        setBadges(docs);
        setLoading(false);
      },
      (err) => {
        setFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? `Could not load badges: ${err.message}`
              : 'Could not load badges from Firestore.',
        });
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const knownUsernames = useMemo(() => {
    const set = new Set<string>();
    leaderboards.forEach((l) => {
      if (l.minecraftUsername) set.add(l.minecraftUsername.trim());
    });
    staff.forEach((s) => {
      if (s.minecraftUsername) set.add(s.minecraftUsername.trim());
    });
    badges.forEach((b) => {
      if (b.minecraftUsername) set.add(b.minecraftUsername.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leaderboards, staff, badges]);

  const filteredBadges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return badges;
    return badges.filter(
      (b) =>
        b.minecraftUsername.toLowerCase().includes(q) ||
        b.badgeTitle.toLowerCase().includes(q) ||
        b.badgeDescription.toLowerCase().includes(q)
    );
  }, [badges, searchQuery]);

  const resetForm = () => {
    setEditingBadge(null);
    setForm(createEmptyForm());
  };

  const applyPreset = (presetIndex: number) => {
    const preset = BADGE_PRESETS[presetIndex];
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      badgeTitle: preset.badgeTitle,
      badgeDescription: preset.badgeDescription,
      iconName: preset.iconName,
      tone: preset.tone,
    }));
  };

  const handleEdit = (badge: PlayerBadgeItem) => {
    setFeedback(null);
    setEditingBadge(badge);
    setForm({
      minecraftUsername: badge.minecraftUsername,
      badgeTitle: badge.badgeTitle,
      badgeDescription: badge.badgeDescription || '',
      iconName: badge.iconName,
      tone: badge.tone,
      awardedDate: badge.awardedDate || '',
      published: badge.published !== false,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const mcName = form.minecraftUsername.trim();
    const title = form.badgeTitle.trim().slice(0, 50);
    const description = form.badgeDescription.trim().slice(0, 200);
    const awardedDate = form.awardedDate.trim().slice(0, 40);

    if (!MC_USERNAME_REGEX.test(mcName)) {
      setFeedback({
        type: 'error',
        message: 'Minecraft username must be 3–16 characters (letters, numbers, or underscore).',
      });
      return;
    }
    if (!title) {
      setFeedback({
        type: 'error',
        message: 'Badge title is required.',
      });
      return;
    }

    setSaving(true);
    try {
      assertAdminAccess(isAdmin, 'save player badge');
      const now = new Date().toISOString();
      const docId = editingBadge
        ? editingBadge.id
        : `badge_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const payload: Omit<PlayerBadgeItem, 'id'> = {
        minecraftUsername: mcName,
        badgeTitle: title,
        badgeDescription: description,
        iconName: BADGE_ICONS.includes(form.iconName) ? form.iconName : 'Trophy',
        tone: BADGE_TONES.includes(form.tone) ? form.tone : 'amber',
        awardedDate,
        published: Boolean(form.published),
        createdAt: editingBadge?.createdAt || now,
        updatedAt: now,
      };

      await setDoc(doc(db, 'player_badges', docId), payload);
      setFeedback({
        type: 'success',
        message: editingBadge
          ? `Updated badge "${title}" for ${mcName}.`
          : `Awarded badge "${title}" to ${mcName}.`,
      });
      resetForm();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save badge.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (badge: PlayerBadgeItem) => {
    setFeedback(null);
    try {
      assertAdminAccess(isAdmin, 'update badge visibility');
      const now = new Date().toISOString();
      const payload: Omit<PlayerBadgeItem, 'id'> = {
        minecraftUsername: badge.minecraftUsername,
        badgeTitle: badge.badgeTitle,
        badgeDescription: badge.badgeDescription || '',
        iconName: badge.iconName,
        tone: badge.tone,
        awardedDate: badge.awardedDate || '',
        published: !badge.published,
        createdAt: badge.createdAt || now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'player_badges', badge.id), payload);
      setFeedback({
        type: 'success',
        message: `Badge "${badge.badgeTitle}" for ${badge.minecraftUsername} is now ${
          !badge.published ? 'visible publicly' : 'hidden'
        }.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update badge visibility.',
      });
    }
  };

  const handleDelete = async (badge: PlayerBadgeItem) => {
    setFeedback(null);
    try {
      assertAdminAccess(isAdmin, 'revoke player badge');
      await deleteDoc(doc(db, 'player_badges', badge.id));
      setConfirmDeleteId(null);
      if (editingBadge?.id === badge.id) {
        resetForm();
      }
      setFeedback({
        type: 'success',
        message: `Removed badge "${badge.badgeTitle}" from ${badge.minecraftUsername}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete badge.',
      });
    }
  };

  const previewTone = BADGE_TONE_CLASSES[form.tone] || BADGE_TONE_CLASSES.emerald;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
            <Award className="w-3.5 h-3.5" />
            <span>Manual Recognition System</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Player Badges &amp; Accolades Manager
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl">
            No badges are auto-assigned. Players only display badges that you explicitly award here
            for tournaments, builds, events, challenges, or community contributions.
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-mono text-2xl font-bold text-white">{badges.length}</div>
          <div className="text-[11px] text-slate-400">Awarded Badges</div>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-800/70 text-emerald-200'
              : 'bg-rose-950/60 border-rose-800/70 text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <span className="flex-1">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Award / Edit Badge Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
            {editingBadge ? (
              <>
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>Edit Badge</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>Award New Badge</span>
              </>
            )}
          </h3>
          {editingBadge && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {/* Quick Presets */}
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Quick Badge Presets (Click to fill)
          </div>
          <div className="flex flex-wrap gap-2">
            {BADGE_PRESETS.map((preset, idx) => {
              const style = BADGE_TONE_CLASSES[preset.tone];
              return (
                <button
                  key={preset.badgeTitle}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-opacity hover:opacity-90 cursor-pointer ${style.chip}`}
                >
                  <span className={style.icon}>
                    {renderBadgeIcon(preset.iconName, 'w-3 h-3')}
                  </span>
                  <span>{preset.badgeTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="badge-mc-user"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Minecraft Username *
            </label>
            <input
              id="badge-mc-user"
              list="known-mc-usernames"
              type="text"
              required
              minLength={3}
              maxLength={16}
              value={form.minecraftUsername}
              onChange={(e) => setForm((prev) => ({ ...prev, minecraftUsername: e.target.value }))}
              placeholder="e.g. Steve"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-emerald-500"
            />
            <datalist id="known-mc-usernames">
              {knownUsernames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="badge-title"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Badge Title *
            </label>
            <input
              id="badge-title"
              type="text"
              required
              maxLength={50}
              value={form.badgeTitle}
              onChange={(e) => setForm((prev) => ({ ...prev, badgeTitle: e.target.value }))}
              placeholder="e.g. Tournament Winner"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="badge-date"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Awarded Date (Optional)
            </label>
            <input
              id="badge-date"
              type="text"
              maxLength={40}
              value={form.awardedDate}
              onChange={(e) => setForm((prev) => ({ ...prev, awardedDate: e.target.value }))}
              placeholder="e.g. 2026-12-18 or Season IV"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="badge-desc"
            className="block text-xs font-semibold text-slate-300 mb-1.5"
          >
            How It Was Earned / Description (Optional, max 200 chars)
          </label>
          <input
            id="badge-desc"
            type="text"
            maxLength={200}
            value={form.badgeDescription}
            onChange={(e) => setForm((prev) => ({ ...prev, badgeDescription: e.target.value }))}
            placeholder="e.g. Won the December Crossplay PvP Championship."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Icon selector */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">Icon</div>
            <div className="grid grid-cols-6 gap-2">
              {BADGE_ICONS.map((icon) => {
                const active = form.iconName === icon;
                return (
                  <button
                    key={icon}
                    type="button"
                    title={icon}
                    onClick={() => setForm((prev) => ({ ...prev, iconName: icon }))}
                    className={`flex items-center justify-center p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-950/70 border-emerald-500/70 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {renderBadgeIcon(icon, 'w-4 h-4')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tone selector + live preview */}
          <div className="space-y-3">
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">Color Tone</div>
              <div className="flex flex-wrap gap-2">
                {BADGE_TONES.map((tone) => {
                  const info = BADGE_TONE_CLASSES[tone];
                  const active = form.tone === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, tone }))}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                        active
                          ? `${info.chip} ring-1 ring-white/20`
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${info.swatch}`} />
                      <span>{info.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Preview
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-semibold ${previewTone.chip}`}
              >
                <span className={previewTone.icon}>
                  {renderBadgeIcon(form.iconName, 'w-3.5 h-3.5')}
                </span>
                <span>{form.badgeTitle.trim() || 'Badge Title'}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-800">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm((prev) => ({ ...prev, published: e.target.checked }))}
              className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
            />
            <span>Published publicly on player profiles</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>
              {saving
                ? 'Saving...'
                : editingBadge
                ? 'Save Badge Changes'
                : 'Award Badge to Player'}
            </span>
          </button>
        </div>
      </form>

      {/* Existing Awarded Badges List */}
      <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-white">
            Awarded Badges ({filteredBadges.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by username or badge..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10 text-xs text-slate-400">
            Loading awarded badges...
          </div>
        ) : filteredBadges.length === 0 ? (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-8 text-center space-y-1.5">
            <Award className="w-7 h-7 text-slate-600 mx-auto" />
            <div className="text-sm font-semibold text-slate-300">
              {badges.length === 0
                ? 'No badges have been awarded yet'
                : 'No badges match your search'}
            </div>
            <p className="text-xs text-slate-500">
              {badges.length === 0
                ? 'Use the form above or click a preset to grant your first badge to a player.'
                : 'Try clearing the search box to see all awarded badges.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {filteredBadges.map((badge) => {
              const toneStyle = BADGE_TONE_CLASSES[badge.tone] || BADGE_TONE_CLASSES.emerald;
              return (
                <div
                  key={badge.id}
                  className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <MinecraftAvatar username={badge.minecraftUsername} size="sm" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-white">
                          {badge.minecraftUsername}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold ${toneStyle.chip}`}
                        >
                          <span className={toneStyle.icon}>
                            {renderBadgeIcon(badge.iconName, 'w-3 h-3')}
                          </span>
                          <span>{badge.badgeTitle}</span>
                        </span>
                        {!badge.published && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-mono text-slate-400">
                            Hidden
                          </span>
                        )}
                      </div>
                      {badge.badgeDescription && (
                        <p className="text-xs text-slate-400">{badge.badgeDescription}</p>
                      )}
                      {badge.awardedDate && (
                        <div className="text-[11px] font-mono text-slate-500">
                          Awarded: {badge.awardedDate}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(badge)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                      title={badge.published ? 'Hide badge from public' : 'Publish badge publicly'}
                    >
                      {badge.published ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Show</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(badge)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === badge.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(badge)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(badge.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-950/60 border border-rose-800/60 text-rose-300 hover:bg-rose-900/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Revoke</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
