import React, { useMemo } from 'react';
import { JournalTrade } from '../../types';
import { TrendingUp, AlertTriangle, Clock, Award } from 'lucide-react';

interface JournalEdgeAnalyticsProps {
  trades: JournalTrade[];
}

interface BucketRow {
  label: string;
  total: number;
  wins: number;
  losses: number;
  winRate: number;
  netUsd: number;
  avgR: number;
}

function inferSessionFromTimestamp(ts: string): string {
  const m = ts.match(/(\d{1,2}):(\d{2})/);
  if (!m) return 'Unspecified';
  const hour = parseInt(m[1], 10);
  if (hour >= 3 && hour < 10) return 'Asian (03–10 EAT)';
  if (hour >= 10 && hour < 15) return 'London (10–15 EAT)';
  if (hour >= 15 && hour < 19) return 'NY Overlap (15–19 EAT)';
  return 'Late NY (19–03 EAT)';
}

function buildBuckets(trades: JournalTrade[], getKey: (t: JournalTrade) => string): BucketRow[] {
  const map = new Map<string, JournalTrade[]>();
  for (const t of trades) {
    if (t.status === 'OPEN') continue;
    const k = getKey(t) || 'Unspecified';
    const arr = map.get(k) || [];
    arr.push(t);
    map.set(k, arr);
  }

  return Array.from(map.entries())
    .map(([label, list]) => {
      const wins = list.filter((t) => t.status === 'WON').length;
      const losses = list.filter((t) => t.status === 'LOST').length;
      const netUsd = list.reduce((sum, t) => sum + (t.pnlUsd || 0), 0);
      const rSum = list.reduce((sum, t) => {
        const risk = t.riskUsd && t.riskUsd > 0 ? t.riskUsd : 2;
        return sum + (t.pnlUsd || 0) / risk;
      }, 0);
      return {
        label,
        total: list.length,
        wins,
        losses,
        winRate: list.length > 0 ? Math.round((wins / list.length) * 100) : 0,
        netUsd: Number(netUsd.toFixed(2)),
        avgR: list.length > 0 ? Number((rSum / list.length).toFixed(2)) : 0,
      };
    })
    .sort((a, b) => b.netUsd - a.netUsd);
}

export const JournalEdgeAnalytics: React.FC<JournalEdgeAnalyticsProps> = ({ trades }) => {
  const bySetup = useMemo(
    () => buildBuckets(trades, (t) => t.setupName || t.mode || 'Unlabeled Setup'),
    [trades]
  );

  const bySession = useMemo(
    () => buildBuckets(trades, (t) => inferSessionFromTimestamp(t.timestamp)),
    [trades]
  );

  const byMistake = useMemo(
    () =>
      buildBuckets(trades, (t) => t.mistakeTag || 'Untagged').sort((a, b) => a.netUsd - b.netUsd),
    [trades]
  );

  const bestSetup = bySetup.length > 0 ? bySetup[0] : null;
  const biggestLeak = byMistake.find((m) => m.netUsd < 0 && m.label !== 'Clean Execution') || null;
  const closedCount = trades.filter((t) => t.status !== 'OPEN').length;

  if (closedCount === 0) {
    return (
      <div className="p-5 rounded-2xl bg-[#070A11] border border-slate-800 text-xs text-slate-400">
        Log at least one closed trade (WON or LOST) to unlock Setup, Session, and Mistake analytics.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Diagnostic Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="p-4 rounded-2xl bg-emerald-950/20 border border-[#00C261]/35 flex items-start gap-3">
          <Award className="w-4 h-4 text-[#00C261] shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] font-mono text-[#00C261] uppercase font-bold block">
              Top Paying Setup
            </span>
            {bestSetup ? (
              <p className="text-slate-200 mt-0.5">
                <strong className="text-white">{bestSetup.label}</strong> · {bestSetup.winRate}% WR ·{' '}
                <strong className={bestSetup.netUsd >= 0 ? 'text-[#00C261]' : 'text-rose-400'}>
                  {bestSetup.netUsd >= 0 ? `+$${bestSetup.netUsd.toFixed(2)}` : `-$${Math.abs(bestSetup.netUsd).toFixed(2)}`}
                </strong>{' '}
                ({bestSetup.avgR >= 0 ? `+${bestSetup.avgR}` : bestSetup.avgR}R avg)
              </p>
            ) : (
              <p className="text-slate-400 mt-0.5">Log more setups to identify your edge.</p>
            )}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/35 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-[10px] font-mono text-rose-300 uppercase font-bold block">
              #1 Profit Leak
            </span>
            {biggestLeak ? (
              <p className="text-slate-200 mt-0.5">
                <strong className="text-white">{biggestLeak.label}</strong> leaked{' '}
                <strong className="text-rose-400">-${Math.abs(biggestLeak.netUsd).toFixed(2)}</strong>{' '}
                across {biggestLeak.total} trade{biggestLeak.total === 1 ? '' : 's'}. Cutting this single habit improves expectancy immediately.
              </p>
            ) : (
              <p className="text-emerald-200 mt-0.5">
                Zero tagged discipline leaks so far — keep protecting your process.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 3 Breakdown Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Setup Edge */}
        <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#D4AF37] uppercase">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>By Setup Strategy</span>
          </div>
          <div className="space-y-2.5 text-xs font-mono tabular-nums">
            {bySetup.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-200 font-sans truncate">{row.label}</span>
                  <span className={row.netUsd >= 0 ? 'text-[#00C261] font-bold shrink-0' : 'text-rose-400 font-bold shrink-0'}>
                    {row.netUsd >= 0 ? `+$${row.netUsd.toFixed(2)}` : `-$${Math.abs(row.netUsd).toFixed(2)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{row.wins}W / {row.losses}L ({row.winRate}%)</span>
                  <span>{row.avgR >= 0 ? `+${row.avgR}` : row.avgR}R avg</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.netUsd >= 0 ? 'bg-[#00C261]' : 'bg-rose-500'}`}
                    style={{ width: `${Math.max(6, row.winRate)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Session Edge */}
        <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300 uppercase">
            <Clock className="w-3.5 h-3.5" />
            <span>By EAT Session</span>
          </div>
          <div className="space-y-2.5 text-xs font-mono tabular-nums">
            {bySession.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-200 font-sans truncate">{row.label}</span>
                  <span className={row.netUsd >= 0 ? 'text-[#00C261] font-bold shrink-0' : 'text-rose-400 font-bold shrink-0'}>
                    {row.netUsd >= 0 ? `+$${row.netUsd.toFixed(2)}` : `-$${Math.abs(row.netUsd).toFixed(2)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{row.total} trades · {row.winRate}% WR</span>
                  <span>{row.avgR >= 0 ? `+${row.avgR}` : row.avgR}R avg</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.netUsd >= 0 ? 'bg-cyan-400' : 'bg-rose-500'}`}
                    style={{ width: `${Math.max(6, row.winRate)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mistake / Discipline Breakdown */}
        <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-rose-300 uppercase">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>By Mistake / Habit</span>
          </div>
          <div className="space-y-2.5 text-xs font-mono tabular-nums">
            {byMistake.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-200 font-sans truncate">{row.label}</span>
                  <span className={row.netUsd >= 0 ? 'text-[#00C261] font-bold shrink-0' : 'text-rose-400 font-bold shrink-0'}>
                    {row.netUsd >= 0 ? `+$${row.netUsd.toFixed(2)}` : `-$${Math.abs(row.netUsd).toFixed(2)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{row.total} trade{row.total === 1 ? '' : 's'} · {row.winRate}% WR</span>
                  <span>{row.avgR >= 0 ? `+${row.avgR}` : row.avgR}R avg</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.label === 'Clean Execution' || row.netUsd >= 0 ? 'bg-[#00C261]' : 'bg-rose-500'}`}
                    style={{ width: `${Math.max(6, Math.round((row.total / closedCount) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
