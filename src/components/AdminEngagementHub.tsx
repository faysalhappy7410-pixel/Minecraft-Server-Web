import React, { useEffect, useState } from 'react';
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
  BarChart3,
  CheckCircle2,
  FileCode2,
  Lock,
  Plus,
  Receipt,
  Shield,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { assertAdminAccess, db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import {
  CommunityPollItem,
  DevlogItem,
  DevlogTag,
  HostingCostItem,
  PrelaunchClanItem,
} from '../types/cms';

type SubTab = 'costs' | 'polls' | 'clans' | 'devlogs';

const DEVLOG_TAGS: DevlogTag[] = ['Sneak Peek', 'Devlog', 'Map Update', 'Rules', 'Hosting'];
const BILLING_CYCLES: HostingCostItem['billingCycle'][] = ['Monthly', 'Yearly', 'One-Time'];

export const AdminEngagementHub: React.FC = () => {
  const { isAdmin } = useApp();
  const [subTab, setSubTab] = useState<SubTab>('costs');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Live collections
  const [costs, setCosts] = useState<HostingCostItem[]>([]);
  const [polls, setPolls] = useState<CommunityPollItem[]>([]);
  const [clans, setClans] = useState<PrelaunchClanItem[]>([]);
  const [devlogs, setDevlogs] = useState<DevlogItem[]>([]);

  // Hosting Cost form
  const [costLabel, setCostLabel] = useState('');
  const [costAmount, setCostAmount] = useState('15');
  const [costCurrency, setCostCurrency] = useState('USD');
  const [costCycle, setCostCycle] = useState<HostingCostItem['billingCycle']>('Monthly');
  const [costNote, setCostNote] = useState('');
  const [costOrder, setCostOrder] = useState('1');

  // Poll form
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollDesc, setPollDesc] = useState('');
  const [pollOptionsText, setPollOptionsText] = useState('Survival SMP\nLifesteal PvP\nSkyblock');

  // Devlog form
  const [devlogTitle, setDevlogTitle] = useState('');
  const [devlogTag, setDevlogTag] = useState<DevlogTag>('Sneak Peek');
  const [devlogDate, setDevlogDate] = useState(new Date().toISOString().slice(0, 10));
  const [devlogSummary, setDevlogSummary] = useState('');
  const [devlogImageUrl, setDevlogImageUrl] = useState('');
  const [devlogOrder, setDevlogOrder] = useState('1');

  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsubs = [
      onSnapshot(query(collection(db, 'hosting_costs'), limit(50)), (snap) => {
        setCosts(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<HostingCostItem, 'id'>) }))
            .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        );
      }, () => {}),
      onSnapshot(query(collection(db, 'community_polls'), limit(50)), (snap) => {
        setPolls(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityPollItem, 'id'>) }))
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        );
      }, () => {}),
      onSnapshot(query(collection(db, 'prelaunch_clans'), limit(100)), (snap) => {
        setClans(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<PrelaunchClanItem, 'id'>) }))
            .sort((a, b) => Number(a.approved) - Number(b.approved))
        );
      }, () => {}),
      onSnapshot(query(collection(db, 'devlogs'), limit(50)), (snap) => {
        setDevlogs(
          snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<DevlogItem, 'id'>) }))
            .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
        );
      }, () => {}),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const notify = (type: 'success' | 'error', message: string) => setFeedback({ type, message });

  const handleAddCost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const label = costLabel.trim().slice(0, 80);
    if (!label) return notify('error', 'Cost item label is required.');
    setBusy(true);
    try {
      assertAdminAccess(isAdmin, 'add hosting cost item');
      const now = new Date().toISOString();
      const id = `cost_${Date.now()}`;
      const payload: Omit<HostingCostItem, 'id'> = {
        label,
        amount: Math.max(0, Math.min(1000000, Number(costAmount) || 0)),
        currency: (costCurrency.trim() || 'USD').slice(0, 12),
        billingCycle: costCycle,
        note: costNote.trim().slice(0, 200),
        order: Number(costOrder) || 1,
        published: true,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'hosting_costs', id), payload);
      setCostLabel('');
      setCostNote('');
      notify('success', `Added hosting cost "${label}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save cost item.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCost = async (id: string) => {
    try {
      assertAdminAccess(isAdmin, 'delete hosting cost item');
      await deleteDoc(doc(db, 'hosting_costs', id));
      notify('success', 'Removed hosting cost item.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete cost item.');
    }
  };

  const handleAddPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const question = pollQuestion.trim().slice(0, 160);
    const options = pollOptionsText
      .split('\n')
      .map((s) => s.trim().slice(0, 80))
      .filter(Boolean)
      .slice(0, 6);
    if (!question) return notify('error', 'Poll question is required.');
    if (options.length < 2) return notify('error', 'Enter at least 2 options (one per line).');
    setBusy(true);
    try {
      assertAdminAccess(isAdmin, 'create community poll');
      const now = new Date().toISOString();
      const id = `poll_${Date.now()}`;
      const payload: Omit<CommunityPollItem, 'id'> = {
        question,
        description: pollDesc.trim().slice(0, 300),
        options,
        isActive: true,
        published: true,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'community_polls', id), payload);
      setPollQuestion('');
      setPollDesc('');
      notify('success', `Published poll "${question}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create poll.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePoll = async (poll: CommunityPollItem) => {
    try {
      assertAdminAccess(isAdmin, 'toggle poll status');
      const payload: Omit<CommunityPollItem, 'id'> = {
        question: poll.question,
        description: poll.description || '',
        options: poll.options,
        isActive: !poll.isActive,
        published: poll.published,
        createdAt: poll.createdAt,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'community_polls', poll.id), payload);
      notify('success', `Poll is now ${!poll.isActive ? 'open' : 'closed'}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update poll.');
    }
  };

  const handleDeletePoll = async (id: string) => {
    try {
      assertAdminAccess(isAdmin, 'delete poll');
      await deleteDoc(doc(db, 'community_polls', id));
      notify('success', 'Poll deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete poll.');
    }
  };

  const handleToggleClanApproval = async (clan: PrelaunchClanItem) => {
    try {
      assertAdminAccess(isAdmin, 'approve clan');
      const payload: Omit<PrelaunchClanItem, 'id'> = {
        clanName: clan.clanName,
        clanTag: clan.clanTag,
        leaderUsername: clan.leaderUsername,
        edition: clan.edition,
        memberEstimate: clan.memberEstimate,
        motto: clan.motto || '',
        discordContact: clan.discordContact || '',
        approved: !clan.approved,
        createdAt: clan.createdAt,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'prelaunch_clans', clan.id), payload);
      notify(
        'success',
        `Clan "${clan.clanName}" is now ${!clan.approved ? 'approved publicly' : 'hidden'}.`
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update clan.');
    }
  };

  const handleDeleteClan = async (id: string) => {
    try {
      assertAdminAccess(isAdmin, 'delete clan');
      await deleteDoc(doc(db, 'prelaunch_clans', id));
      notify('success', 'Clan submission removed.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete clan.');
    }
  };

  const handleAddDevlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const title = devlogTitle.trim().slice(0, 120);
    const summary = devlogSummary.trim().slice(0, 500);
    if (!title || !summary) return notify('error', 'Title and summary are required.');
    setBusy(true);
    try {
      assertAdminAccess(isAdmin, 'post devlog');
      const now = new Date().toISOString();
      const id = `devlog_${Date.now()}`;
      const payload: Omit<DevlogItem, 'id'> = {
        title,
        tag: devlogTag,
        dateLabel: (devlogDate.trim() || now.slice(0, 10)).slice(0, 40),
        summary,
        imageUrl: devlogImageUrl.trim().slice(0, 500),
        order: Number(devlogOrder) || 1,
        published: true,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, 'devlogs', id), payload);
      setDevlogTitle('');
      setDevlogSummary('');
      setDevlogImageUrl('');
      notify('success', `Posted devlog "${title}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to post devlog.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDevlog = async (id: string) => {
    try {
      assertAdminAccess(isAdmin, 'delete devlog');
      await deleteDoc(doc(db, 'devlogs', id));
      notify('success', 'Devlog deleted.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete devlog.');
    }
  };

  const pendingClansCount = clans.filter((c) => !c.approved).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Community Hub Extras
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage transparent hosting costs, community polls, pre-launch clan approvals, and mini
            devlog sneak peeks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setSubTab('costs'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'costs'
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Hosting Costs ({costs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => { setSubTab('polls'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'polls'
                ? 'bg-cyan-400 text-slate-950'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Polls ({polls.length})</span>
          </button>

          <button
            type="button"
            onClick={() => { setSubTab('clans'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'clans'
                ? 'bg-indigo-500 text-white'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>
              Pre-Launch Clans ({clans.length}
              {pendingClansCount > 0 ? ` · ${pendingClansCount} pending` : ''})
            </span>
          </button>

          <button
            type="button"
            onClick={() => { setSubTab('devlogs'); setFeedback(null); }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === 'devlogs'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Mini Devlogs ({devlogs.length})</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/60 border-emerald-800/70 text-emerald-200'
              : 'bg-rose-950/60 border-rose-800/70 text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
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

      {/* SUBTAB 1: HOSTING COSTS */}
      {subTab === 'costs' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddCost}
            className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Add Hosting Cost Item</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                maxLength={80}
                value={costLabel}
                onChange={(e) => setCostLabel(e.target.value)}
                placeholder="e.g. Dedicated Game Node"
                className="lg:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={costAmount}
                onChange={(e) => setCostAmount(e.target.value)}
                placeholder="Amount"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
              <input
                type="text"
                maxLength={12}
                value={costCurrency}
                onChange={(e) => setCostCurrency(e.target.value)}
                placeholder="USD / BDT"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
              <select
                value={costCycle}
                onChange={(e) => setCostCycle(e.target.value as HostingCostItem['billingCycle'])}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              >
                {BILLING_CYCLES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                maxLength={200}
                value={costNote}
                onChange={(e) => setCostNote(e.target.value)}
                placeholder="Short note (e.g. 8GB RAM, Singapore region, DDoS protection)"
                className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <input
                type="number"
                value={costOrder}
                onChange={(e) => setCostOrder(e.target.value)}
                placeholder="Order"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 cursor-pointer"
            >
              Add Cost Item
            </button>
          </form>

          <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 divide-y divide-slate-800/80">
            {costs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                No hosting cost items added yet. The breakdown section stays hidden on the Home
                page until you add at least one item.
              </p>
            ) : (
              costs.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {item.label}{' '}
                      <span className="font-mono text-xs text-amber-300 ml-2">
                        {item.currency} {Number(item.amount).toFixed(2)} ({item.billingCycle})
                      </span>
                    </div>
                    {item.note && <div className="text-xs text-slate-400">{item.note}</div>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCost(item.id)}
                    className="p-2 rounded-lg text-rose-300 hover:bg-rose-950/60 cursor-pointer"
                    aria-label="Delete hosting cost"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: POLLS */}
      {subTab === 'polls' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddPoll}
            className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>Create Community Poll</span>
            </h3>
            <input
              type="text"
              required
              maxLength={160}
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Poll question (e.g. Which game mode should launch first next season?)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
            <input
              type="text"
              maxLength={300}
              value={pollDesc}
              onChange={(e) => setPollDesc(e.target.value)}
              placeholder="Optional short description"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Options (one per line, 2–6 options)
              </label>
              <textarea
                rows={4}
                value={pollOptionsText}
                onChange={(e) => setPollOptionsText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 cursor-pointer"
            >
              Publish Poll
            </button>
          </form>

          <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 divide-y divide-slate-800/80">
            {polls.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No polls created yet.</p>
            ) : (
              polls.map((poll) => (
                <div key={poll.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{poll.question}</div>
                    <div className="text-xs text-slate-400">
                      Options: {poll.options.join(' · ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePoll(poll)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                    >
                      {poll.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      <span>{poll.isActive ? 'Close' : 'Reopen'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePoll(poll.id)}
                      className="p-2 rounded-lg text-rose-300 hover:bg-rose-950/60 cursor-pointer"
                      aria-label="Delete poll"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: PRE-LAUNCH CLANS */}
      {subTab === 'clans' && (
        <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 divide-y divide-slate-800/80">
          {clans.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">
              No clan submissions yet. Players can register from the Community page.
            </p>
          ) : (
            clans.map((clan) => (
              <div key={clan.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                      [{clan.clanTag}]
                    </span>
                    <span className="text-sm font-bold text-white">{clan.clanName}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        clan.approved
                          ? 'bg-emerald-950 text-emerald-300'
                          : 'bg-amber-950 text-amber-300'
                      }`}
                    >
                      {clan.approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Leader: <span className="font-mono text-slate-200">{clan.leaderUsername}</span> ·{' '}
                    {clan.edition} · ~{clan.memberEstimate} members
                    {clan.discordContact ? ` · Discord: ${clan.discordContact}` : ''}
                  </div>
                  {clan.motto && <div className="text-xs text-slate-500">{clan.motto}</div>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleClanApproval(clan)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      clan.approved
                        ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    }`}
                  >
                    {clan.approved ? 'Hide' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClan(clan.id)}
                    className="p-2 rounded-lg text-rose-300 hover:bg-rose-950/60 cursor-pointer"
                    aria-label="Delete clan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUBTAB 4: MINI DEVLOGS */}
      {subTab === 'devlogs' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddDevlog}
            className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Post Mini Devlog / Sneak Peek</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                maxLength={120}
                value={devlogTitle}
                onChange={(e) => setDevlogTitle(e.target.value)}
                placeholder="Update title"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <select
                value={devlogTag}
                onChange={(e) => setDevlogTag(e.target.value as DevlogTag)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              >
                {DEVLOG_TAGS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              required
              maxLength={500}
              value={devlogSummary}
              onChange={(e) => setDevlogSummary(e.target.value)}
              placeholder="Short summary of what is changing or being prepared..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                maxLength={500}
                value={devlogImageUrl}
                onChange={(e) => setDevlogImageUrl(e.target.value)}
                placeholder="Optional image URL"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
              />
              <input
                type="text"
                maxLength={40}
                value={devlogDate}
                onChange={(e) => setDevlogDate(e.target.value)}
                placeholder="Date label"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
              <input
                type="number"
                value={devlogOrder}
                onChange={(e) => setDevlogOrder(e.target.value)}
                placeholder="Order"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 cursor-pointer"
            >
              Post Devlog
            </button>
          </form>

          <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-6 divide-y divide-slate-800/80">
            {devlogs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No devlogs posted yet.</p>
            ) : (
              devlogs.map((log) => (
                <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-white">
                      {log.title}{' '}
                      <span className="text-[10px] font-mono text-amber-300 ml-2">
                        [{log.tag}] · {log.dateLabel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{log.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDevlog(log.id)}
                    className="p-2 rounded-lg text-rose-300 hover:bg-rose-950/60 cursor-pointer shrink-0"
                    aria-label="Delete devlog"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
