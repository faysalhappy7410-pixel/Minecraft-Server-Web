import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { AlertCircle, CheckCircle2, Plus, Shield, Users, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { ClanEdition, PrelaunchClanItem } from '../types/cms';
import { MinecraftAvatar } from './MinecraftAvatar';

const MC_USER_REGEX = /^[a-zA-Z0-9_]{3,16}$/;

export const PrelaunchClansSection: React.FC = () => {
  const { userProfile } = useApp();
  const [clans, setClans] = useState<PrelaunchClanItem[]>([]);
  const [formOpen, setFormOpen] = useState(false);

  const [clanName, setClanName] = useState('');
  const [clanTag, setClanTag] = useState('');
  const [leaderUsername, setLeaderUsername] = useState(userProfile?.minecraftUsername || '');
  const [edition, setEdition] = useState<ClanEdition>('Both');
  const [memberEstimate, setMemberEstimate] = useState(4);
  const [motto, setMotto] = useState('');
  const [discordContact, setDiscordContact] = useState(userProfile?.discordUsername || '');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (userProfile?.minecraftUsername && !leaderUsername) {
      setLeaderUsername(userProfile.minecraftUsername);
    }
    if (userProfile?.discordUsername && !discordContact) {
      setDiscordContact(userProfile.discordUsername);
    }
  }, [userProfile?.minecraftUsername, userProfile?.discordUsername, leaderUsername, discordContact]);

  useEffect(() => {
    const q = query(
      collection(db, 'prelaunch_clans'),
      where('approved', '==', true),
      limit(40)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: PrelaunchClanItem[] = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<PrelaunchClanItem, 'id'>) }))
          .sort((a, b) =>
            String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
          );
        setClans(docs);
      },
      () => {
        setClans([]);
      }
    );
    return () => unsub();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const name = clanName.trim().slice(0, 40);
    const tag = clanTag.trim().toUpperCase().replace(/\s+/g, '').slice(0, 6);
    const leader = leaderUsername.trim();
    const est = Math.max(1, Math.min(100, Number(memberEstimate) || 1));
    const trimmedMotto = motto.trim().slice(0, 180);
    const discord = discordContact.trim().slice(0, 60);

    if (name.length < 2) {
      setFeedback({ type: 'error', message: 'Clan name must be at least 2 characters.' });
      return;
    }
    if (tag.length < 2 || tag.length > 6) {
      setFeedback({ type: 'error', message: 'Clan tag must be 2–6 characters.' });
      return;
    }
    if (!MC_USER_REGEX.test(leader)) {
      setFeedback({
        type: 'error',
        message: 'Leader Minecraft username must be 3–16 characters (letters, numbers, or _).',
      });
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const id = `clan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const payload: Omit<PrelaunchClanItem, 'id'> = {
        clanName: name,
        clanTag: tag,
        leaderUsername: leader,
        edition,
        memberEstimate: est,
        motto: trimmedMotto,
        discordContact: discord,
        approved: false,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'prelaunch_clans', id), payload);
      setFeedback({
        type: 'success',
        message: `Clan "${name}" [${tag}] submitted! It will appear here once approved by staff.`,
      });
      setClanName('');
      setClanTag('');
      setMotto('');
      setMemberEstimate(4);
      setFormOpen(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to submit clan right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="prelaunch-clans-heading"
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono uppercase tracking-widest text-indigo-300 flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" />
            <span>Pre-Launch Teams</span>
          </p>
          <h2
            id="prelaunch-clans-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-white"
          >
            Clans &amp; Squad Sign-Up
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Bringing friends for the next launch? Pre-register your clan or squad so everyone knows
            who is jumping in together on Day 1.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setFormOpen((prev) => !prev);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer shrink-0"
        >
          {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{formOpen ? 'Close Form' : 'Register Your Clan'}</span>
        </button>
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
          <span>{feedback.message}</span>
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 space-y-4"
        >
          <h3 className="font-display text-base font-bold text-white">
            Submit a Pre-Launch Clan
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Clan / Squad Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={clanName}
                onChange={(e) => setClanName(e.target.value)}
                placeholder="e.g. Emerald Guard"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Tag (2–6 chars) *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={6}
                value={clanTag}
                onChange={(e) => setClanTag(e.target.value.toUpperCase())}
                placeholder="e.g. EG"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono uppercase text-white focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Leader MC Username *
              </label>
              <input
                type="text"
                required
                minLength={3}
                maxLength={16}
                value={leaderUsername}
                onChange={(e) => setLeaderUsername(e.target.value)}
                placeholder="Steve"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Edition
                </label>
                <select
                  value={edition}
                  onChange={(e) => setEdition(e.target.value as ClanEdition)}
                  className="w-full px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-400"
                >
                  <option value="Both">Both</option>
                  <option value="Java">Java</option>
                  <option value="Bedrock">Bedrock</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Members
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={memberEstimate}
                  onChange={(e) => setMemberEstimate(Number(e.target.value))}
                  className="w-full px-2.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Clan Motto / Focus (Optional)
              </label>
              <input
                type="text"
                maxLength={180}
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                placeholder="e.g. Survival builders & friendly PvP squad."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Leader Discord Handle (Optional)
              </label>
              <input
                type="text"
                maxLength={60}
                value={discordContact}
                onChange={(e) => setDiscordContact(e.target.value)}
                placeholder="e.g. player_name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <span className="text-[11px] text-slate-400">
              Submissions are reviewed by staff before appearing publicly.
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Clan'}
            </button>
          </div>
        </form>
      )}

      {clans.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/65 border border-slate-800/80 p-6 sm:p-8 text-center space-y-1.5">
          <Users className="w-7 h-7 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">
            No pre-launch clans listed yet
          </p>
          <p className="text-xs text-slate-500">
            Be the first squad to register your team for the upcoming comeback!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clans.map((clan) => (
            <div
              key={clan.id}
              className="rounded-2xl bg-slate-900/80 border border-slate-800/90 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MinecraftAvatar username={clan.leaderUsername} size="sm" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-950/70 border border-indigo-500/30 text-indigo-300">
                        [{clan.clanTag}]
                      </span>
                      <h3 className="font-display text-sm font-bold text-white truncate">
                        {clan.clanName}
                      </h3>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 truncate">
                      Leader: {clan.leaderUsername}
                    </p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-mono text-slate-300 shrink-0">
                  {clan.edition}
                </span>
              </div>

              {clan.motto && (
                <p className="text-xs text-slate-300 leading-relaxed">{clan.motto}</p>
              )}

              <div className="pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono tabular-nums">
                  ~{clan.memberEstimate} {clan.memberEstimate === 1 ? 'member' : 'members'}
                </span>
                {clan.discordContact && (
                  <span className="font-mono text-indigo-300 truncate max-w-[140px]">
                    @{clan.discordContact}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
