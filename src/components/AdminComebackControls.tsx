import React, { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Compass,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  ServerOff,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { assertAdminAccess, db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { RoadmapItem, RoadmapStatus, WaitlistEntryItem } from '../types/cms';

export const AdminComebackControls: React.FC = () => {
  const { isAdmin, siteSettings, refreshCms } = useApp();

  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Local settings form synced with live siteSettings
  const [popupEnabled, setPopupEnabled] = useState(siteSettings.serverDownNoticeEnabled !== false);
  const [popupTitle, setPopupTitle] = useState(siteSettings.serverDownNoticeTitle || '');
  const [popupMessage, setPopupMessage] = useState(siteSettings.serverDownNoticeMessage || '');
  const [reason1Title, setReason1Title] = useState(siteSettings.serverDownNoticeReason1Title || '');
  const [reason1Desc, setReason1Desc] = useState(siteSettings.serverDownNoticeReason1Desc || '');
  const [reason2Title, setReason2Title] = useState(siteSettings.serverDownNoticeReason2Title || '');
  const [reason2Desc, setReason2Desc] = useState(siteSettings.serverDownNoticeReason2Desc || '');
  const [discordNote, setDiscordNote] = useState(siteSettings.serverDownNoticeDiscordNote || '');

  const [fundingEnabled, setFundingEnabled] = useState(siteSettings.fundingEnabled === true);
  const [fundingTitle, setFundingTitle] = useState(siteSettings.fundingTitle || '');
  const [fundingDesc, setFundingDesc] = useState(siteSettings.fundingDescription || '');
  const [fundingGoal, setFundingGoal] = useState(String(siteSettings.fundingGoalAmount ?? 0));
  const [fundingCurrent, setFundingCurrent] = useState(String(siteSettings.fundingCurrentAmount ?? 0));
  const [fundingCurrency, setFundingCurrency] = useState(siteSettings.fundingCurrency || 'USD');
  const [fundingUrl, setFundingUrl] = useState(siteSettings.fundingSupportUrl || '');

  const [comebackDateIso, setComebackDateIso] = useState(() => {
    const raw = siteSettings.comebackDateIso || '';
    return raw ? raw.slice(0, 16) : '';
  });
  const [comebackHeading, setComebackHeading] = useState(siteSettings.comebackHeading || '');
  const [discordInviteCode, setDiscordInviteCode] = useState(siteSettings.discordInviteCode || '');

  // Roadmap state
  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([]);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [editingRoadmapId, setEditingRoadmapId] = useState<string | null>(null);
  const [rmPhase, setRmPhase] = useState('Phase 1');
  const [rmTitle, setRmTitle] = useState('');
  const [rmDesc, setRmDesc] = useState('');
  const [rmStatus, setRmStatus] = useState<RoadmapStatus>('Planned');
  const [rmEta, setRmEta] = useState('');
  const [rmOrder, setRmOrder] = useState('1');
  const [rmPublished, setRmPublished] = useState(true);

  // Waitlist state (admin read-only PII)
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntryItem[]>([]);
  const [waitlistLoading, setWaitlistLoading] = useState(false);

  useEffect(() => {
    setPopupEnabled(siteSettings.serverDownNoticeEnabled !== false);
    setPopupTitle(siteSettings.serverDownNoticeTitle || '');
    setPopupMessage(siteSettings.serverDownNoticeMessage || '');
    setReason1Title(siteSettings.serverDownNoticeReason1Title || '');
    setReason1Desc(siteSettings.serverDownNoticeReason1Desc || '');
    setReason2Title(siteSettings.serverDownNoticeReason2Title || '');
    setReason2Desc(siteSettings.serverDownNoticeReason2Desc || '');
    setDiscordNote(siteSettings.serverDownNoticeDiscordNote || '');
    setFundingEnabled(siteSettings.fundingEnabled === true);
    setFundingTitle(siteSettings.fundingTitle || '');
    setFundingDesc(siteSettings.fundingDescription || '');
    setFundingGoal(String(siteSettings.fundingGoalAmount ?? 0));
    setFundingCurrent(String(siteSettings.fundingCurrentAmount ?? 0));
    setFundingCurrency(siteSettings.fundingCurrency || 'USD');
    setFundingUrl(siteSettings.fundingSupportUrl || '');
    setComebackDateIso(siteSettings.comebackDateIso ? siteSettings.comebackDateIso.slice(0, 16) : '');
    setComebackHeading(siteSettings.comebackHeading || '');
    setDiscordInviteCode(siteSettings.discordInviteCode || '');
  }, [siteSettings]);

  const loadRoadmap = useCallback(async () => {
    setRoadmapLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'roadmap_items'), limit(100)));
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RoadmapItem, 'id'>) }))
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
      setRoadmapItems(list);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load roadmap items.',
      });
    } finally {
      setRoadmapLoading(false);
    }
  }, []);

  const loadWaitlist = useCallback(async () => {
    setWaitlistLoading(true);
    try {
      const snap = await getDocs(query(collection(db, 'waitlist'), limit(100)));
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<WaitlistEntryItem, 'id'>) }))
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      setWaitlistEntries(list);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to load waitlist entries.',
      });
    } finally {
      setWaitlistLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoadmap();
    loadWaitlist();
  }, [loadRoadmap, loadWaitlist]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      assertAdminAccess(isAdmin, 'update Comeback, Popup, and Funding settings');
      const now = new Date().toISOString();
      const parsedGoal = Math.max(0, Math.min(10000000, Number(fundingGoal) || 0));
      const parsedCurrent = Math.max(0, Math.min(10000000, Number(fundingCurrent) || 0));
      const isoDate = comebackDateIso.trim()
        ? (() => {
            const d = new Date(comebackDateIso.trim());
            return Number.isNaN(d.getTime()) ? '' : d.toISOString();
          })()
        : '';

      await setDoc(
        doc(db, 'site_settings', 'main'),
        {
          serverDownNoticeEnabled: popupEnabled,
          serverDownNoticeTitle: popupTitle.trim().slice(0, 120),
          serverDownNoticeMessage: popupMessage.trim().slice(0, 500),
          serverDownNoticeReason1Title: reason1Title.trim().slice(0, 80),
          serverDownNoticeReason1Desc: reason1Desc.trim().slice(0, 350),
          serverDownNoticeReason2Title: reason2Title.trim().slice(0, 80),
          serverDownNoticeReason2Desc: reason2Desc.trim().slice(0, 350),
          serverDownNoticeDiscordNote: discordNote.trim().slice(0, 400),
          fundingEnabled,
          fundingTitle: fundingTitle.trim().slice(0, 120),
          fundingDescription: fundingDesc.trim().slice(0, 400),
          fundingGoalAmount: parsedGoal,
          fundingCurrentAmount: parsedCurrent,
          fundingCurrency: (fundingCurrency.trim() || 'USD').toUpperCase().slice(0, 12),
          fundingSupportUrl: fundingUrl.trim().slice(0, 300),
          comebackDateIso: isoDate,
          comebackHeading: comebackHeading.trim().slice(0, 120),
          discordInviteCode: discordInviteCode.trim().slice(0, 64),
          updatedAt: now,
        },
        { merge: true }
      );

      await refreshCms();
      setBanner({
        type: 'success',
        message: 'Saved popup notice, funding tracker, countdown, and Discord widget settings.',
      });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save settings.',
      });
    } finally {
      setBusy(false);
    }
  };

  const resetRoadmapForm = () => {
    setEditingRoadmapId(null);
    setRmPhase(`Phase ${roadmapItems.length + 1}`);
    setRmTitle('');
    setRmDesc('');
    setRmStatus('Planned');
    setRmEta('');
    setRmOrder(String(roadmapItems.length + 1));
    setRmPublished(true);
  };

  const handleSaveRoadmapItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rmTitle.trim() || !rmDesc.trim()) {
      setBanner({ type: 'error', message: 'Roadmap title and description are required.' });
      return;
    }
    setBusy(true);
    setBanner(null);
    try {
      assertAdminAccess(isAdmin, 'save roadmap milestone');
      const now = new Date().toISOString();
      const id = editingRoadmapId || `rm_${Date.now().toString(36)}`;
      const existing = roadmapItems.find((i) => i.id === editingRoadmapId);
      await setDoc(doc(db, 'roadmap_items', id), {
        phaseLabel: (rmPhase.trim() || 'Phase 1').slice(0, 40),
        title: rmTitle.trim().slice(0, 120),
        description: rmDesc.trim().slice(0, 600),
        status: rmStatus,
        etaLabel: rmEta.trim().slice(0, 40),
        order: Number(rmOrder) || 1,
        published: rmPublished,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      });
      await loadRoadmap();
      await refreshCms();
      resetRoadmapForm();
      setBanner({ type: 'success', message: 'Roadmap milestone saved.' });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save roadmap milestone.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRoadmapItem = async (id: string) => {
    setBusy(true);
    setBanner(null);
    try {
      assertAdminAccess(isAdmin, 'delete roadmap milestone');
      await deleteDoc(doc(db, 'roadmap_items', id));
      await loadRoadmap();
      await refreshCms();
      setBanner({ type: 'success', message: 'Roadmap milestone deleted.' });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete milestone.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteWaitlistEntry = async (id: string) => {
    setBusy(true);
    setBanner(null);
    try {
      assertAdminAccess(isAdmin, 'delete waitlist entry');
      await deleteDoc(doc(db, 'waitlist', id));
      setWaitlistEntries((prev) => prev.filter((item) => item.id !== id));
      setBanner({ type: 'success', message: 'Waitlist entry removed.' });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to remove waitlist entry.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {banner && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-medium border flex items-center justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {banner.message}
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Popup Notice, Funding Tracker, Countdown & Discord Widget Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-100">
              Comeback Hub, Popup Notice &amp; Funding Tracker
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Control the entry downtime popup, monthly hosting goal bar, comeback countdown, and
              Discord member count widget without touching code.
            </p>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{busy ? 'Saving...' : 'Save All Controls'}</span>
          </button>
        </div>

        {/* Popup Controls */}
        <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-300 font-display font-bold text-base">
              <ServerOff className="w-4 h-4" />
              <span>Entry Server-Down Popup Notice</span>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={popupEnabled}
                onChange={(e) => setPopupEnabled(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-500"
              />
              <span>Show popup on website entry</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Popup Headline</label>
              <input
                type="text"
                maxLength={120}
                value={popupTitle}
                onChange={(e) => setPopupTitle(e.target.value)}
                placeholder="Server Is Temporarily Down"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Short Intro Message</label>
              <input
                type="text"
                maxLength={500}
                value={popupMessage}
                onChange={(e) => setPopupMessage(e.target.value)}
                placeholder="Hey everyone — the server is on a short pause right now."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Reason 1 Title</label>
              <input
                type="text"
                maxLength={80}
                value={reason1Title}
                onChange={(e) => setReason1Title(e.target.value)}
                placeholder="Player Shortage"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Reason 2 Title</label>
              <input
                type="text"
                maxLength={80}
                value={reason2Title}
                onChange={(e) => setReason2Title(e.target.value)}
                placeholder="Insufficient Funding"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Reason 1 Description</label>
              <textarea
                rows={2}
                maxLength={350}
                value={reason1Desc}
                onChange={(e) => setReason1Desc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Reason 2 Description</label>
              <textarea
                rows={2}
                maxLength={350}
                value={reason2Desc}
                onChange={(e) => setReason2Desc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">Discord Callout Note</label>
              <input
                type="text"
                maxLength={400}
                value={discordNote}
                onChange={(e) => setDiscordNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
          </div>
        </div>

        {/* Funding Goal Tracker Controls */}
        <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-300 font-display font-bold text-base">
              <Target className="w-4 h-4" />
              <span>Monthly Funding / Hosting Goal Tracker</span>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={fundingEnabled}
                onChange={(e) => setFundingEnabled(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-500"
              />
              <span>Show funding progress bar (goal &gt; 0)</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Currency Code</label>
              <input
                type="text"
                maxLength={12}
                value={fundingCurrency}
                onChange={(e) => setFundingCurrency(e.target.value)}
                placeholder="USD or BDT"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Current Raised Amount</label>
              <input
                type="number"
                min={0}
                step="any"
                value={fundingCurrent}
                onChange={(e) => setFundingCurrent(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Monthly Target Goal</label>
              <input
                type="number"
                min={0}
                step="any"
                value={fundingGoal}
                onChange={(e) => setFundingGoal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs text-slate-400 mb-1">Card Heading</label>
              <input
                type="text"
                maxLength={120}
                value={fundingTitle}
                onChange={(e) => setFundingTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-400 mb-1">
                External Support URL (optional — leave blank to send users to Discord)
              </label>
              <input
                type="url"
                maxLength={300}
                value={fundingUrl}
                onChange={(e) => setFundingUrl(e.target.value)}
                placeholder="Optional https:// link (blank = Contact Us on Discord)"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-slate-400 mb-1">Short Description</label>
              <input
                type="text"
                maxLength={400}
                value={fundingDesc}
                onChange={(e) => setFundingDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
          </div>
        </div>

        {/* Countdown & Discord Widget Controls */}
        <div className="p-5 rounded-xl bg-slate-950/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="flex items-center gap-1.5 text-xs text-cyan-300 font-semibold mb-1">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Comeback Target Date (optional)</span>
            </label>
            <input
              type="datetime-local"
              value={comebackDateIso}
              onChange={(e) => setComebackDateIso(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 font-semibold mb-1">
              Roadmap Section Heading
            </label>
            <input
              type="text"
              maxLength={120}
              value={comebackHeading}
              onChange={(e) => setComebackHeading(e.target.value)}
              placeholder="Next Season Comeback Countdown"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs text-indigo-300 font-semibold mb-1">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Discord Invite Code (optional)</span>
            </label>
            <input
              type="text"
              maxLength={64}
              value={discordInviteCode}
              onChange={(e) => setDiscordInviteCode(e.target.value)}
              placeholder="Auto-detected from Discord URL"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
            />
          </div>
        </div>
      </form>

      {/* 2. Roadmap Milestones CRUD */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-100">
                Comeback Roadmap Milestones
              </h3>
              <p className="text-xs text-slate-400">
                Add phases showing players what is planned before reopening.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadRoadmap}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${roadmapLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <form
          onSubmit={handleSaveRoadmapItem}
          className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-6 gap-3"
        >
          <input
            type="text"
            maxLength={40}
            value={rmPhase}
            onChange={(e) => setRmPhase(e.target.value)}
            placeholder="Phase 1"
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <input
            type="text"
            maxLength={120}
            value={rmTitle}
            onChange={(e) => setRmTitle(e.target.value)}
            placeholder="Milestone title"
            className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <select
            value={rmStatus}
            onChange={(e) => setRmStatus(e.target.value as RoadmapStatus)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          >
            <option value="Planned">Planned</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <input
            type="text"
            maxLength={40}
            value={rmEta}
            onChange={(e) => setRmEta(e.target.value)}
            placeholder="ETA (e.g. Jan 2027)"
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <input
            type="number"
            min={1}
            value={rmOrder}
            onChange={(e) => setRmOrder(e.target.value)}
            placeholder="Order"
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono"
          />
          <textarea
            rows={2}
            maxLength={600}
            value={rmDesc}
            onChange={(e) => setRmDesc(e.target.value)}
            placeholder="Short milestone description..."
            className="sm:col-span-4 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center justify-end gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer mr-auto">
              <input
                type="checkbox"
                checked={rmPublished}
                onChange={(e) => setRmPublished(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>Published</span>
            </label>
            {editingRoadmapId && (
              <button
                type="button"
                onClick={resetRoadmapForm}
                className="px-3 py-2 rounded-lg text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingRoadmapId ? 'Update' : 'Add Milestone'}</span>
            </button>
          </div>
        </form>

        {roadmapItems.length === 0 ? (
          <p className="text-xs text-slate-400">No roadmap milestones added yet.</p>
        ) : (
          <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 overflow-hidden">
            {roadmapItems.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-slate-400">{item.phaseLabel}</span>
                    <span className="font-display font-bold text-slate-100">{item.title}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                      {item.status}
                    </span>
                    {!item.published && (
                      <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 text-[10px]">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{item.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoadmapId(item.id);
                      setRmPhase(item.phaseLabel);
                      setRmTitle(item.title);
                      setRmDesc(item.description);
                      setRmStatus(item.status);
                      setRmEta(item.etaLabel || '');
                      setRmOrder(String(item.order || 1));
                      setRmPublished(item.published !== false);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoadmapItem(item.id)}
                    className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 cursor-pointer"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Waitlist Signups (Admin-Only PII Viewer) */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <BellRing className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-100">
                Comeback Waitlist Signups ({waitlistEntries.length})
              </h3>
              <p className="text-xs text-slate-400">
                Private submissions visible only to administrators.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadWaitlist}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${waitlistLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {waitlistEntries.length === 0 ? (
          <p className="text-xs text-slate-400">No waitlist signups yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono">
                <tr>
                  <th className="px-4 py-2.5">Player / Email</th>
                  <th className="px-4 py-2.5">Edition</th>
                  <th className="px-4 py-2.5">Note</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/40 text-slate-200">
                {waitlistEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">
                        {entry.minecraftUsername || '—'}
                      </div>
                      <div className="text-slate-400 font-mono text-[11px]">
                        {entry.email || 'No email'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono">{entry.platform}</td>
                    <td className="px-4 py-3 text-slate-300 max-w-xs truncate">
                      {entry.note || '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap">
                      {entry.createdAt ? entry.createdAt.slice(0, 10) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteWaitlistEntry(entry.id)}
                        className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 cursor-pointer"
                        aria-label="Remove waitlist entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
