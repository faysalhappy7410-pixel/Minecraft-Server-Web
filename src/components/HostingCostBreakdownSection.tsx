import React, { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { ExternalLink, Receipt, ShieldCheck } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { HostingCostItem } from '../types/cms';

export const HostingCostBreakdownSection: React.FC = () => {
  const { siteSettings } = useApp();
  const [items, setItems] = useState<HostingCostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'hosting_costs'),
      where('published', '==', true),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs: HostingCostItem[] = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<HostingCostItem, 'id'>) }))
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        setItems(docs);
        setLoading(false);
      },
      () => {
        setItems([]);
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  if (loading || items.length === 0) {
    return null;
  }

  const monthlyItems = items.filter((i) => i.billingCycle === 'Monthly');
  const primaryCurrency = items[0]?.currency || siteSettings.fundingCurrency || 'USD';
  const monthlyTotal = monthlyItems
    .filter((i) => i.currency === primaryCurrency)
    .reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

  return (
    <section
      aria-labelledby="hosting-cost-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-2xl bg-slate-900/85 border border-slate-800/90 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
              <Receipt className="w-3.5 h-3.5" />
              <span>Full Transparency</span>
            </div>
            <h2
              id="hosting-cost-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-white"
            >
              Hosting Cost Breakdown
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Here is exactly what it takes to keep our Java &amp; Bedrock crossplay server online
              smoothly on paid hosting.
            </p>
          </div>

          {monthlyItems.length > 0 && monthlyTotal > 0 && (
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-left sm:text-right shrink-0">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Estimated Monthly Total
              </div>
              <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {primaryCurrency} {monthlyTotal.toFixed(2)}
                <span className="text-xs text-slate-500 font-normal"> /mo</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white">{item.label}</h3>
                  <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] font-mono text-slate-300 shrink-0">
                    {item.billingCycle}
                  </span>
                </div>
                {item.note && (
                  <p className="text-xs text-slate-400 leading-relaxed">{item.note}</p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800/70 font-mono text-base font-bold text-amber-300 tabular-nums">
                {item.currency} {Number(item.amount).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/70 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              All support is 100% voluntary—we do not take direct card payments on this website.
            </span>
          </div>
          {siteSettings.discordUrl && (
            <a
              href={siteSettings.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-300 hover:text-indigo-200 transition-colors shrink-0"
            >
              <span>Ask about hosting on Discord</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
};
