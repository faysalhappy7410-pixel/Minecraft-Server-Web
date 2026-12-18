import React, { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { FileCode2, Sparkles } from 'lucide-react';
import { db } from '../lib/firebase';
import { DevlogItem, DevlogTag } from '../types/cms';
import { ResilientImage } from './ResilientImage';

const TAG_STYLES: Record<DevlogTag, string> = {
  'Sneak Peek': 'bg-amber-950/70 text-amber-300 border-amber-700/60',
  Devlog: 'bg-cyan-950/70 text-cyan-300 border-cyan-700/60',
  'Map Update': 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60',
  Rules: 'bg-rose-950/70 text-rose-300 border-rose-700/60',
  Hosting: 'bg-indigo-950/70 text-indigo-300 border-indigo-700/60',
};

export const MiniDevlogsSection: React.FC = () => {
  const [devlogs, setDevlogs] = useState<DevlogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'devlogs'),
      where('published', '==', true),
      limit(12)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: DevlogItem[] = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<DevlogItem, 'id'>) }))
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        setDevlogs(docs);
        setLoading(false);
      },
      () => {
        setDevlogs([]);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  if (loading || devlogs.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="mini-devlogs-heading"
      className="space-y-6"
    >
      <div className="space-y-1">
        <p className="text-xs font-mono uppercase tracking-widest text-amber-400 flex items-center gap-2">
          <FileCode2 className="w-3.5 h-3.5" />
          <span>Behind the Scenes</span>
        </p>
        <h2
          id="mini-devlogs-heading"
          className="font-display text-2xl sm:text-3xl font-bold text-white"
        >
          Mini Devlogs &amp; Sneak Peeks
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
          Quick progress notes, world previews, and upcoming rule or hosting changes while we
          prepare the next comeback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {devlogs.map((log) => (
          <article
            key={log.id}
            className="rounded-2xl bg-slate-900/85 border border-slate-800/90 overflow-hidden flex flex-col"
          >
            {log.imageUrl && (
              <div className="h-40 w-full bg-slate-950 overflow-hidden">
                <ResilientImage
                  src={log.imageUrl}
                  alt={log.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-mono font-semibold uppercase tracking-wider ${
                    TAG_STYLES[log.tag] || TAG_STYLES.Devlog
                  }`}
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>{log.tag}</span>
                </span>
                <span className="text-[11px] font-mono text-slate-500">{log.dateLabel}</span>
              </div>

              <h3 className="font-display text-base font-bold text-white leading-snug">
                {log.title}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed flex-1">
                {log.summary}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
