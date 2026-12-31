import React, { useMemo, useState } from 'react';
import { computeDailyMacroSafetyReport, globalLiveStream } from '../../utils/liveMarketEngine';
import { CalendarCheck2, Flame, CheckCircle2, XCircle, Ban, Printer } from 'lucide-react';

type DayGrade = 'PENDING' | 'FOLLOWED' | 'STAYED_FLAT' | 'BROKE_RULE';

interface DailyPlanEntry {
  date: string;
  bias: string;
  focusPairs: string[];
  maxTrades: number;
  morningRule: string;
  grade: DayGrade;
  eveningNote: string;
}

const PLANS_KEY = 'pivotfx_daily_plans';
const PAIR_CHIPS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'XAU/USD', 'NAS100', 'US30', 'USD/CAD'];

function getTodayEatKey(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function loadPlans(): Record<string, DailyPlanEntry> {
  try {
    const raw = localStorage.getItem(PLANS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const DailyTradingPlanCard: React.FC = () => {
  const todayKey = useMemo(() => getTodayEatKey(), []);
  const [plans, setPlans] = useState<Record<string, DailyPlanEntry>>(loadPlans);

  const [macroSafety, setMacroSafety] = useState(() =>
    computeDailyMacroSafetyReport(globalLiveStream.getState().markets)
  );

  React.useEffect(() => {
    const refresh = () => {
      setMacroSafety(computeDailyMacroSafetyReport(globalLiveStream.getState().markets));
    };
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const todayPlan: DailyPlanEntry = plans[todayKey] || {
    date: todayKey,
    bias: 'Bullish USD / Risk-Off',
    focusPairs: ['EUR/USD', 'GBP/USD'],
    maxTrades: 2,
    morningRule: 'Wait for London/NY sweep + body close confirmation. Hard $2 stop.',
    grade: 'PENDING',
    eveningNote: '',
  };

  const updateToday = (patch: Partial<DailyPlanEntry>) => {
    const nextEntry: DailyPlanEntry = { ...todayPlan, ...patch, date: todayKey };
    const next = { ...plans, [todayKey]: nextEntry };
    setPlans(next);
    try {
      localStorage.setItem(PLANS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const togglePair = (pair: string) => {
    const exists = todayPlan.focusPairs.includes(pair);
    if (exists) {
      updateToday({ focusPairs: todayPlan.focusPairs.filter((p) => p !== pair) });
    } else if (todayPlan.focusPairs.length < 2) {
      updateToday({ focusPairs: [...todayPlan.focusPairs, pair] });
    } else {
      updateToday({ focusPairs: [todayPlan.focusPairs[1], pair] });
    }
  };

  const { streak, recentDays } = useMemo(() => {
    const sortedDates = Object.keys(plans).sort().reverse();
    let s = 0;
    for (const d of sortedDates) {
      const g = plans[d]?.grade;
      if (g === 'FOLLOWED' || g === 'STAYED_FLAT') s += 1;
      else if (g === 'BROKE_RULE') break;
    }
    const recent = sortedDates.slice(0, 7).reverse().map((d) => plans[d]);
    return { streak: s, recentDays: recent };
  }, [plans]);

  return (
    <section
      id="daily-trading-plan-card"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/30 p-5 sm:p-7 space-y-5 my-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
            <CalendarCheck2 className="w-3.5 h-3.5" />
            <span>Daily Trading Plan &amp; Discipline Streak · {todayKey} (EAT)</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            2-Minute Morning Plan &amp; Evening Rule Grade
          </h3>
          <p className="text-xs text-slate-400">
            Macro Check Today:{' '}
            <strong
              className={
                macroSafety.overallDaySafety === 'SAFE_OPTIMAL' ||
                macroSafety.overallDaySafety === 'SAFE_SELECTIVE'
                  ? 'text-[#00C261]'
                  : 'text-amber-300'
              }
            >
              {macroSafety.overallHeadline}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden min-h-[40px] px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-[#D4AF37] text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
            title="Print or save today's plan as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <div className="px-4 py-2 rounded-2xl bg-[#070A11] border border-[#D4AF37]/40 font-mono text-xs inline-flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#D4AF37]" />
            <div>
              <span className="text-[10px] text-slate-500 block">DISCIPLINE STREAK</span>
              <strong className="text-white text-sm">{streak} Day{streak === 1 ? '' : 's'}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Morning Plan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
        <div className="space-y-3 p-4 rounded-2xl bg-[#070A11] border border-slate-800">
          <div className="text-[#D4AF37] font-bold uppercase text-[11px]">Morning Prep</div>

          <div>
            <label className="text-[10px] text-slate-500 block mb-1">TODAY&apos;S BIAS</label>
            <select
              value={todayPlan.bias}
              onChange={(e) => updateToday({ bias: e.target.value })}
              className="w-full p-2 rounded-xl bg-slate-950 border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
            >
              <option value="Bullish USD / Risk-Off">Bullish USD / Risk-Off</option>
              <option value="Bearish USD / Risk-On">Bearish USD / Risk-On</option>
              <option value="Mixed / Range Play">Mixed / Range Play</option>
              <option value="No-Trade / Holiday">No-Trade / Holiday</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-500 block mb-1">
              FOCUS PAIRS (MAX 2 — {todayPlan.focusPairs.length}/2)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PAIR_CHIPS.map((pair) => {
                const active = todayPlan.focusPairs.includes(pair);
                return (
                  <button
                    key={pair}
                    type="button"
                    onClick={() => togglePair(pair)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] transition ${
                      active
                        ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {pair}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500">MAX TRADES:</span>
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => updateToday({ maxTrades: n })}
                className={`w-8 h-8 rounded-lg border font-bold transition ${
                  todayPlan.maxTrades === n
                    ? 'bg-cyan-400 text-black border-cyan-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <textarea
            value={todayPlan.morningRule}
            onChange={(e) => updateToday({ morningRule: e.target.value })}
            placeholder="One clear rule to obey today..."
            className="w-full h-16 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-sans text-xs outline-none focus:border-[#D4AF37]"
          />
        </div>

        {/* Evening Review */}
        <div className="space-y-3 p-4 rounded-2xl bg-[#070A11] border border-slate-800 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-[#00C261] font-bold uppercase text-[11px]">Evening Self-Grade</div>
            <p className="text-xs text-slate-400 font-sans">
              Grade your <strong className="text-white">process</strong>, not your P&amp;L. A clean loss obeying your plan still counts as disciplined.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => updateToday({ grade: 'FOLLOWED' })}
                className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1 transition ${
                  todayPlan.grade === 'FOLLOWED'
                    ? 'bg-[#00C261] text-black border-[#00C261]'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-[#00C261]/60'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Followed Plan</span>
              </button>
              <button
                type="button"
                onClick={() => updateToday({ grade: 'STAYED_FLAT' })}
                className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1 transition ${
                  todayPlan.grade === 'STAYED_FLAT'
                    ? 'bg-cyan-400 text-black border-cyan-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-cyan-400/60'
                }`}
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Stayed Flat</span>
              </button>
              <button
                type="button"
                onClick={() => updateToday({ grade: 'BROKE_RULE' })}
                className={`min-h-[40px] px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1 transition ${
                  todayPlan.grade === 'BROKE_RULE'
                    ? 'bg-rose-500 text-white border-rose-400'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-rose-400/60'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Broke Rule</span>
              </button>
            </div>

            <textarea
              value={todayPlan.eveningNote}
              onChange={(e) => updateToday({ eveningNote: e.target.value })}
              placeholder="One honest takeaway from today's session..."
              className="w-full h-16 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-sans text-xs outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Last 7 Days Strip */}
          {recentDays.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <span className="text-[10px] text-slate-500 block">RECENT LOGGED DAYS</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {recentDays.map((entry) => (
                  <span
                    key={entry.date}
                    title={`${entry.date}: ${entry.grade}`}
                    className={`px-2 py-1 rounded-lg border text-[10px] font-bold ${
                      entry.grade === 'FOLLOWED'
                        ? 'bg-emerald-950/40 border-[#00C261]/50 text-[#00C261]'
                        : entry.grade === 'STAYED_FLAT'
                        ? 'bg-cyan-950/40 border-cyan-400/50 text-cyan-300'
                        : entry.grade === 'BROKE_RULE'
                        ? 'bg-rose-950/40 border-rose-500/50 text-rose-300'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    {entry.date.slice(5)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
