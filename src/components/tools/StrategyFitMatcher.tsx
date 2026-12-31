import React, { useMemo, useState } from 'react';
import { Compass, ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';

type SessionChoice = 'asian' | 'london' | 'ny' | 'london_close' | 'swing';
type MarketMood = 'trending' | 'ranging' | 'news' | 'holiday';
type TimeBudget = 'scalp' | 'intraday' | 'swing';

interface StrategyProfile {
  cardId: string;
  name: string;
  sessions: SessionChoice[];
  moods: MarketMood[];
  times: TimeBudget[];
  summary: string;
  triggerHint: string;
}

const STRATEGY_PROFILES: StrategyProfile[] = [
  {
    cardId: 'top-down',
    name: 'Top-Down HTF → LTF Alignment',
    sessions: ['london', 'ny', 'swing'],
    moods: ['trending'],
    times: ['intraday', 'swing'],
    summary: 'Best anchor framework when H4/D1 direction is crystal clear.',
    triggerHint: 'H4 zone + M15 CHoCH body close.',
  },
  {
    cardId: 'orb',
    name: 'Opening Range Breakout (ORB)',
    sessions: ['ny'],
    moods: ['trending'],
    times: ['scalp', 'intraday'],
    summary: 'Built for the first 15m NY Cash burst on NAS100 & US30.',
    triggerHint: 'M5 body close + retest outside 16:30–16:45 EAT box.',
  },
  {
    cardId: 'crt',
    name: 'Candle Range Theory (CRT)',
    sessions: ['london', 'ny', 'swing'],
    moods: ['ranging', 'trending'],
    times: ['intraday', 'swing'],
    summary: 'Purge one end of prior H4 candle range, target the opposite side.',
    triggerHint: 'Wick past CRH/CRL + close back inside.',
  },
  {
    cardId: 'judas-swing',
    name: 'Judas Swing Fakeout',
    sessions: ['london', 'ny'],
    moods: ['ranging', 'trending'],
    times: ['scalp', 'intraday'],
    summary: 'Fade the opening trap spike past Asian High/Low.',
    triggerHint: 'Sweep extreme + sharp displacement back inside.',
  },
  {
    cardId: 'asian-sweep',
    name: 'Asian Range Liquidity Sweep',
    sessions: ['london'],
    moods: ['ranging', 'trending'],
    times: ['intraday'],
    summary: 'Tight overnight consolidation makes London break-and-reclaims clean.',
    triggerHint: 'Raid Asian Low/High + reclaim close.',
  },
  {
    cardId: 'pdh-pdl-sweep',
    name: 'PDH / PDL Sweep & Reclaim',
    sessions: ['london', 'ny'],
    moods: ['ranging', 'trending'],
    times: ['intraday'],
    summary: 'Yesterday’s exact High/Low attract the deepest institutional liquidity.',
    triggerHint: 'Wick raid past PDH/PDL + body close inside.',
  },
  {
    cardId: 'ict-2022-model',
    name: 'ICT 2022 Model (Sweep → MSS → FVG)',
    sessions: ['london', 'ny'],
    moods: ['trending', 'ranging'],
    times: ['scalp', 'intraday'],
    summary: 'Most mechanical 3-step sequence for precision entries.',
    triggerHint: 'Sweep → violent MSS leaving FVG → retest entry.',
  },
  {
    cardId: 'smt-divergence',
    name: 'SMT Divergence (Correlated Pairs)',
    sessions: ['london', 'ny'],
    moods: ['ranging', 'trending'],
    times: ['intraday'],
    summary: 'Extra X-ray filter comparing EUR/USD vs GBP/USD or NAS100 vs US30.',
    triggerHint: 'One sweeps, twin refuses + confirmation close.',
  },
  {
    cardId: 'breaker-ifvg',
    name: 'Breaker Block / Inverted FVG',
    sessions: ['london', 'ny'],
    moods: ['trending'],
    times: ['intraday'],
    summary: 'Capitalize when a failed FVG/OB flips sharply into continuation fuel.',
    triggerHint: 'Heavy break through gap + retest flip side.',
  },
  {
    cardId: 'ote-fib',
    name: 'OTE Fibonacci (61.8–78.6%)',
    sessions: ['london', 'ny', 'swing'],
    moods: ['trending'],
    times: ['intraday', 'swing'],
    summary: 'Patient discount/premium entries on strong trend impulses.',
    triggerHint: 'Tap 70.5% sweet spot + rejection candle.',
  },
  {
    cardId: 'ema-rsi',
    name: '20/50 EMA Dynamic Bounce',
    sessions: ['london', 'ny', 'asian'],
    moods: ['trending'],
    times: ['intraday', 'swing'],
    summary: 'Beginner-friendly pullback continuation along sloping EMAs.',
    triggerHint: 'Clean tap into 20/50 pocket + RSI mid-range reset.',
  },
  {
    cardId: 'fakey-inside-bar',
    name: 'Fakey Pattern (Inside Bar)',
    sessions: ['swing', 'asian', 'london'],
    moods: ['ranging', 'trending'],
    times: ['swing'],
    summary: 'Ideal if you only check H4 or Daily closes once or twice a day.',
    triggerHint: 'Mother Bar → Inside Bar → false-break rejection close.',
  },
  {
    cardId: 'adr-london-close',
    name: 'ADR Exhaustion / London Close',
    sessions: ['london_close'],
    moods: ['trending', 'ranging'],
    times: ['intraday'],
    summary: 'Fade stretched 100%+ daily runs as European desks lock profit.',
    triggerHint: '≥100% ADR at HTF zone + 18:00–20:00 EAT rejection.',
  },
  {
    cardId: 'vwap-pullback',
    name: 'Session VWAP Value Pullback',
    sessions: ['london', 'ny', 'london_close'],
    moods: ['trending'],
    times: ['scalp', 'intraday'],
    summary: 'High-volume institutional benchmark on Gold, NAS100 & US30.',
    triggerHint: 'Sloping VWAP + calm pullback bounce.',
  },
];

export const StrategyFitMatcher: React.FC = () => {
  const [session, setSession] = useState<SessionChoice>('london');
  const [mood, setMood] = useState<MarketMood>('trending');
  const [time, setTime] = useState<TimeBudget>('intraday');

  const isStandAside = mood === 'news' || mood === 'holiday';

  const matches = useMemo(() => {
    if (isStandAside) return [];
    return STRATEGY_PROFILES.map((sp) => {
      let score = 0;
      if (sp.sessions.includes(session)) score += 3;
      if (sp.moods.includes(mood)) score += 2;
      if (sp.times.includes(time)) score += 2;
      return { sp, score };
    })
      .filter((x) => x.score >= 5)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [session, mood, time, isStandAside]);

  const openCard = (cardId: string) => {
    window.dispatchEvent(
      new CustomEvent('pivotfx:open-visual-card', {
        detail: { cardId, pillarId: '/strategy-vault', openChamber: false },
      })
    );
    window.setTimeout(() => {
      document.getElementById('visual-concept-atlas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  return (
    <section
      id="strategy-fit-matcher"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/30 p-5 sm:p-7 space-y-5 my-8"
    >
      <div className="space-y-1 border-b border-slate-800 pb-4">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5" />
          <span>Which Strategy Fits Today?</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-white">
          Match Your Session &amp; Market State to the Right Playbook
        </h3>
        <p className="text-xs text-slate-400">
          Pick 3 quick conditions below to narrow all 14 Strategy Vault cards down to your top 1–3 highest-probability fits.
        </p>
      </div>

      {/* 3 Picker Groups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs font-mono">
        <div className="space-y-2">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">1. Current Session (EAT)</span>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['asian', 'Asian'],
              ['london', 'London Open'],
              ['ny', 'NY / Overlap'],
              ['london_close', 'London Close'],
              ['swing', 'Any / Swing'],
            ] as [SessionChoice, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSession(id)}
                className={`px-3 py-1.5 rounded-xl border transition ${
                  session === id
                    ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-bold'
                    : 'bg-[#070A11] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">2. Market Condition</span>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['trending', 'Trending'],
              ['ranging', 'Ranging'],
              ['news', 'News Soon'],
              ['holiday', 'Bank Holiday'],
            ] as [MarketMood, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMood(id)}
                className={`px-3 py-1.5 rounded-xl border transition ${
                  mood === id
                    ? id === 'news' || id === 'holiday'
                      ? 'bg-rose-500 text-white border-rose-400 font-bold'
                      : 'bg-[#00C261] text-black border-[#00C261] font-bold'
                    : 'bg-[#070A11] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">3. Time Available</span>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['scalp', 'Scalp (M1/M5)'],
              ['intraday', '1–2 hrs (M15)'],
              ['swing', '10m / Day (H4/D1)'],
            ] as [TimeBudget, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTime(id)}
                className={`px-3 py-1.5 rounded-xl border transition ${
                  time === id
                    ? 'bg-cyan-400 text-black border-cyan-300 font-bold'
                    : 'bg-[#070A11] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {isStandAside ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/25 border border-rose-500/45 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-mono font-bold text-rose-300 uppercase">
              Best Strategy Right Now: Stand Aside (NO TRADE)
            </div>
            <p className="text-slate-200 leading-relaxed">
              {mood === 'news'
                ? 'High-impact news causes two-sided whip spikes and sudden slippage. Wait 15 minutes AFTER the release for spreads to calm down, then re-match your setup.'
                : 'On Bank Holidays, institutional desks are closed and thin order books trigger erratic fake breakouts. Protect your capital — skipping today IS a disciplined winning trade.'}
            </p>
          </div>
        </div>
      ) : matches.length === 0 ? (
        <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          <span>Low-probability combination — switch to London/NY Open or use a calm H4/Daily Fakey / Top-Down setup instead.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {matches.map(({ sp, score }, idx) => (
            <div
              key={sp.cardId}
              className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                idx === 0
                  ? 'bg-[#D4AF37]/10 border-[#D4AF37]/50'
                  : 'bg-[#070A11] border-slate-800'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className={idx === 0 ? 'text-[#F3D36B] font-bold' : 'text-slate-400'}>
                    {idx === 0 ? 'TOP MATCH' : `ALT #${idx + 1}`}
                  </span>
                  <span className="text-[#00C261] font-bold">{Math.round((score / 7) * 100)}% fit</span>
                </div>
                <h4 className="text-sm font-bold text-white">{sp.name}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{sp.summary}</p>
                <p className="text-[11px] font-mono text-cyan-300">
                  Trigger: {sp.triggerHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCard(sp.cardId)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-[#D4AF37] text-[#F3D36B] hover:text-black border border-slate-700 text-xs font-mono font-bold inline-flex items-center justify-center gap-1.5 transition"
              >
                <span>Open Strategy Card</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
