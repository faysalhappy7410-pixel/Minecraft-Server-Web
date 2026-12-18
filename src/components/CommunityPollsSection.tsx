import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { BarChart3, CheckCircle2, Lock, Vote } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { CommunityPollItem } from '../types/cms';

interface PollCardProps {
  poll: CommunityPollItem;
}

const PollCard: React.FC<PollCardProps> = ({ poll }) => {
  const { user } = useApp();
  const [counts, setCounts] = useState<number[]>(() => poll.options.map(() => 0));
  const [totalVotes, setTotalVotes] = useState(0);
  const [myVote, setMyVote] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const votesRef = collection(db, 'community_polls', poll.id, 'votes');
    const q = query(votesRef, limit(500));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const nextCounts = poll.options.map(() => 0);
        let userChoice: number | null = null;
        snap.docs.forEach((d) => {
          const idx = Number(d.data().optionIndex);
          if (Number.isInteger(idx) && idx >= 0 && idx < poll.options.length) {
            nextCounts[idx] += 1;
          }
          if (user?.uid && d.id === user.uid) {
            userChoice = idx;
          }
        });
        setCounts(nextCounts);
        setTotalVotes(snap.size);
        setMyVote(userChoice);
      },
      () => {
        // Ignore read error if offline
      }
    );
    return () => unsub();
  }, [poll.id, poll.options, user?.uid]);

  const handleVote = async (optionIndex: number) => {
    if (!user?.uid || !poll.isActive || submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const voteRef = doc(db, 'community_polls', poll.id, 'votes', user.uid);
      await setDoc(voteRef, {
        optionIndex,
        createdAt: new Date().toISOString(),
      });
      setMyVote(optionIndex);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to record your vote right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-slate-800/90 p-5 sm:p-6 space-y-4 flex flex-col justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-semibold uppercase tracking-wider border ${
              poll.isActive
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/70'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {poll.isActive ? <Vote className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            <span>{poll.isActive ? 'Open for Votes' : 'Poll Closed'}</span>
          </span>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
            {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
          </span>
        </div>

        <h3 className="font-display text-lg font-bold text-white leading-snug">
          {poll.question}
        </h3>
        {poll.description && (
          <p className="text-xs text-slate-400 leading-relaxed">{poll.description}</p>
        )}
      </div>

      <div className="space-y-2.5">
        {poll.options.map((option, idx) => {
          const count = counts[idx] || 0;
          const percent = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const isSelected = myVote === idx;
          const canVote = Boolean(user && poll.isActive && !submitting);

          return (
            <button
              key={`${poll.id}_opt_${idx}`}
              type="button"
              disabled={!canVote}
              onClick={() => handleVote(idx)}
              className={`relative w-full text-left rounded-xl border px-3.5 py-2.5 overflow-hidden transition-colors ${
                isSelected
                  ? 'border-emerald-500/70 bg-slate-950'
                  : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
              } ${canVote ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                  isSelected ? 'bg-emerald-500/20' : 'bg-slate-800/45'
                }`}
                style={{ width: `${percent}%` }}
              />
              <div className="relative flex items-center justify-between gap-3 text-xs">
                <span className="flex items-center gap-2 font-medium text-slate-100 min-w-0">
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  <span className="truncate">{option}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                  {percent}% <span className="text-slate-500">({count})</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

      {!user && poll.isActive && (
        <div className="pt-2 border-t border-slate-800/70 flex items-center justify-between gap-2 text-xs text-slate-400">
          <span>Sign in to cast your vote.</span>
          <Link
            to="/login"
            className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Sign In
          </Link>
        </div>
      )}
    </div>
  );
};

export const CommunityPollsSection: React.FC = () => {
  const [polls, setPolls] = useState<CommunityPollItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'community_polls'),
      where('published', '==', true),
      limit(12)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: CommunityPollItem[] = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityPollItem, 'id'>) }))
          .sort((a, b) =>
            String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
          );
        setPolls(docs);
        setLoading(false);
      },
      () => {
        setPolls([]);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  if (loading || polls.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="community-polls-heading"
      className="space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-2">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Shape the Next Season</span>
        </p>
        <h2
          id="community-polls-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-white"
        >
          Community Polls &amp; Voting
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
          Vote on upcoming modes, events, and server changes. Every signed-in member gets one
          vote per poll (you can change your choice while the poll is open).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {polls.map((poll) => (
          <PollCard key={poll.id} poll={poll} />
        ))}
      </div>
    </section>
  );
};
