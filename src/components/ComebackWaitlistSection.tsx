import React, { useState } from 'react';
import { BellRing, CheckCircle2, Loader2, Send } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { WaitlistPlatform } from '../types/cms';

function createWaitlistDocId(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  return `wl_${random.slice(0, 28)}`;
}

export const ComebackWaitlistSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [minecraftUsername, setMinecraftUsername] = useState('');
  const [platform, setPlatform] = useState<WaitlistPlatform>('Both');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = minecraftUsername.trim();
    const cleanNote = note.trim().slice(0, 280);

    if (!cleanEmail && !cleanUsername) {
      setErrorMsg('Please enter your email address or Minecraft username.');
      return;
    }

    if (cleanEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (cleanUsername && !/^[a-zA-Z0-9_]{3,16}$/.test(cleanUsername)) {
      setErrorMsg('Minecraft username must be 3–16 characters (letters, numbers, underscore).');
      return;
    }

    setSubmitting(true);
    try {
      const entryId = createWaitlistDocId();
      await setDoc(doc(db, 'waitlist', entryId), {
        email: cleanEmail.slice(0, 254),
        minecraftUsername: cleanUsername.slice(0, 16),
        platform,
        note: cleanNote,
        createdAt: new Date().toISOString(),
      });
      setSubmitted(true);
      setEmail('');
      setMinecraftUsername('');
      setNote('');
    } catch {
      setErrorMsg('Could not save your signup right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="waitlist-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-emerald-400">
              <BellRing className="w-3.5 h-3.5" />
              <span>Comeback Alert List</span>
            </div>
            <h2
              id="waitlist-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-slate-100"
            >
              Get Notified When We Reopen
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Leave your email, your Minecraft username, or both. We will let you know when the
              next season launches — your details are kept private and visible only to server
              admins.
            </p>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-xl bg-emerald-950/60 border border-emerald-600/35 p-6 space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-300 font-display font-bold text-lg">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>You&apos;re on the comeback list</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Thanks for staying with PRO PLAYERS. We saved your spot and will reach out before
                  the server returns.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
                >
                  Add another player
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="waitlist-email"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Email Address (optional)
                    </label>
                    <input
                      id="waitlist-email"
                      type="email"
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="player@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="waitlist-username"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Minecraft Username (optional)
                    </label>
                    <input
                      id="waitlist-username"
                      type="text"
                      maxLength={16}
                      value={minecraftUsername}
                      onChange={(e) => setMinecraftUsername(e.target.value)}
                      placeholder="Steve_123"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="waitlist-platform"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      Edition
                    </label>
                    <select
                      id="waitlist-platform"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as WaitlistPlatform)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Both">Java &amp; Bedrock</option>
                      <option value="Java">Java Edition</option>
                      <option value="Bedrock">Bedrock Edition</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="waitlist-note"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      What do you want in the next season? (optional)
                    </label>
                    <input
                      id="waitlist-note"
                      type="text"
                      maxLength={280}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="e.g. Economy survival, weekly PvP cups..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs text-rose-300">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] text-slate-500">
                    Provide at least an email or Minecraft username.
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Notify Me</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
