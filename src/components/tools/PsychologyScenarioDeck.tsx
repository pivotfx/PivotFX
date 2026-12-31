import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

interface ScenarioOption {
  id: string;
  label: string;
  verdict: 'DISCIPLINED' | 'LEAK' | 'TILT';
  outcomeTitle: string;
  explanation: string;
  tenTradeEndBalance: number;
  tenTradeNote: string;
  ruleToLockIn: string;
}

interface PsychologyScenario {
  id: string;
  code: string;
  title: string;
  tag: string;
  situation: string;
  emotionPrompt: string;
  startingBalance: number;
  options: ScenarioOption[];
}

const STORAGE_KEY = 'pivotfx_psych_scenarios_done';

const PSYCH_SCENARIOS: PsychologyScenario[] = [
  {
    id: 'revenge-stopout',
    code: 'SC-01',
    title: 'Revenge Trade After a Stop-Out',
    tag: 'Post-Loss Impulse',
    situation:
      'Your clean EUR/USD buy followed every rule and stopped out for -$10 (-1% on your $1,000 account). Two minutes later, price dips 6 pips lower with no new structure shift.',
    emotionPrompt: 'You feel annoyed and want to "win that $10 back immediately." What do you do?',
    startingBalance: 1000,
    options: [
      {
        id: 'double-lot',
        label: 'Double lot size (2% risk) and buy again immediately',
        verdict: 'TILT',
        outcomeTitle: 'Fast Drawdown Spiral',
        explanation:
          'When price continues down, a normal -1R loss turns into a -3R session. One emotional click erases three disciplined winners.',
        tenTradeEndBalance: 760,
        tenTradeNote: 'Repeating 2× revenge sizing after losses destroys recovery math (-24% in 10 cycles).',
        ruleToLockIn: 'After any stop-out, step away for at least 15 minutes before checking charts again.',
      },
      {
        id: 'small-scalp',
        label: 'Flip short on M1 to try catching quick pips back',
        verdict: 'LEAK',
        outcomeTitle: 'Direction Whiplash',
        explanation:
          'Flipping bias out of frustration puts you chasing noisy lower-timeframe candles instead of waiting for a real shift.',
        tenTradeEndBalance: 890,
        tenTradeNote: 'Random impulse flips add commissions and low-R:R scratches (-11% drift).',
        ruleToLockIn: 'A loss only closes one idea — never change HTF bias on emotion.',
      },
      {
        id: 'step-back',
        label: 'Log the -$10 cleanly, close the ticket, wait for a fresh setup',
        verdict: 'DISCIPLINED',
        outcomeTitle: 'Account & Focus Protected',
        explanation:
          'A valid -1R loss is simply the cost of doing business. Preserving 99% of equity lets your next 1:2.5 setup pay back the loss with room to spare.',
        tenTradeEndBalance: 1120,
        tenTradeNote: 'Fixed 1% risk with 4 wins (+2.5R) & 6 losses (-1R) nets +4R (+$120 / +12% approx.).',
        ruleToLockIn: 'Judge a trade by whether you followed your plan — not by whether it won.',
      },
    ],
  },
  {
    id: 'fomo-chase',
    code: 'SC-02',
    title: 'FOMO Chasing a Breakout Spike',
    tag: 'Missed Entry',
    situation:
      'You spotted GBP/USD setting up at 1.2640, looked away for 10 minutes, and came back to find a huge 38-pip green candle now sitting at 1.2678.',
    emotionPrompt: 'Everyone looks bullish and you fear missing the whole move. What do you do?',
    startingBalance: 1000,
    options: [
      {
        id: 'chase-top',
        label: 'Market Buy at 1.2678 right at the candle top',
        verdict: 'TILT',
        outcomeTitle: 'Buying Premium Liquidity',
        explanation:
          'Your original Stop Loss is now 58 pips away instead of 20 pips. Normal pullback back to 1.2655 hits your emotions or stops you out right before continuation.',
        tenTradeEndBalance: 810,
        tenTradeNote: 'Late entries wreck your R:R ratio and turn winning ideas into losing trades.',
        ruleToLockIn: 'If price ran more than 1× your planned stop distance, the entry train already left.',
      },
      {
        id: 'tight-stop-chase',
        label: 'Buy at 1.2678 with a tiny random 10-pip Stop Loss',
        verdict: 'LEAK',
        outcomeTitle: 'Noise Stop-Out',
        explanation:
          'Shrinking your Stop Loss to force a late entry removes structural protection — even a tiny routine pullback stops you out.',
        tenTradeEndBalance: 870,
        tenTradeNote: 'Random stops suffer far higher loss rates than logical invalidation levels.',
        ruleToLockIn: 'Size the lot to fit the stop — never shrink the stop to force a late entry.',
      },
      {
        id: 'wait-pullback',
        label: 'Set an alert at the broken level/FVG pullback and wait patiently',
        verdict: 'DISCIPLINED',
        outcomeTitle: 'Clean Risk-Reward Preserved',
        explanation:
          'Either price pulls back calmly into your zone for a textbook 1:2.5+ entry, or it flies away and you lose $0 waiting for tomorrow.',
        tenTradeEndBalance: 1140,
        tenTradeNote: 'Skipping late chases keeps average R:R healthy (+14% example edge).',
        ruleToLockIn: 'Missing a trade costs $0. Chasing a trade costs real capital.',
      },
    ],
  },
  {
    id: 'widen-stop',
    code: 'SC-03',
    title: 'Widening Your Stop Loss Mid-Trade',
    tag: 'Loss Avoidance',
    situation:
      'Your Gold (XAU/USD) buy is 80% of the way to hitting your planned -$10 Stop Loss. You notice a lower wick area $5 beneath it and feel tempted to drag your SL down.',
    emotionPrompt: 'You hate taking a red number on your screen. What do you do?',
    startingBalance: 1000,
    options: [
      {
        id: 'drag-sl',
        label: 'Move SL lower to "give the trade more breathing room"',
        verdict: 'TILT',
        outcomeTitle: 'Hidden Account Blow-Up Risk',
        explanation:
          'Once your original invalidation breaks, your trade thesis is wrong. Dragging SL turns a controlled -1% loss into a -3% or -5% disaster.',
        tenTradeEndBalance: 690,
        tenTradeNote: 'Even a single runaway trend wipes out weeks of careful gains.',
        ruleToLockIn: 'Your Stop Loss may move toward profit — never further away into larger risk.',
      },
      {
        id: 'remove-sl',
        label: 'Delete the Stop Loss and watch it manually',
        verdict: 'TILT',
        outcomeTitle: 'Zero Protection',
        explanation:
          'A sudden news headline or broker disconnect leaves the account completely exposed to a catastrophic drawdown.',
        tenTradeEndBalance: 620,
        tenTradeNote: 'Unprotected trades destroy accounts faster than any strategy mistake.',
        ruleToLockIn: 'Never hold a live trade without a hard server-side Stop Loss.',
      },
      {
        id: 'honor-sl',
        label: 'Hands off — let the pre-set Stop Loss close it at -$10 if wrong',
        verdict: 'DISCIPLINED',
        outcomeTitle: 'Strict Invalidation Respected',
        explanation:
          'Risk was already accepted before clicking Buy. Either price reverses cleanly inside your plan or exits swiftly at exactly -1R.',
        tenTradeEndBalance: 1090,
        tenTradeNote: 'Capping losses strictly at -1R guarantees long-term survival & steady growth.',
        ruleToLockIn: 'Decide risk when calm. Never renegotiate it while staring at floating red.',
      },
    ],
  },
  {
    id: 'holiday-boredom',
    code: 'SC-04',
    title: 'Boredom Trading on a Bank Holiday',
    tag: 'Thin Liquidity',
    situation:
      'The live calendar shows Bank Holidays across EUR, GBP, CHF, and USD today. Charts are creeping sideways in tiny 8-pip candles with wider spreads.',
    emotionPrompt: 'You opened your terminal expecting to trade today. What do you do?',
    startingBalance: 1000,
    options: [
      {
        id: 'force-breakout',
        label: 'Take lower-timeframe breakouts to stay active',
        verdict: 'TILT',
        outcomeTitle: 'Choppy Fakeout Death',
        explanation:
          'Without institutional desk volume, breakouts stall immediately and drift back inside the box while wider spreads eat every entry.',
        tenTradeEndBalance: 830,
        tenTradeNote: 'Over-trading flat holiday days drains equity via false signals & spread cost.',
        ruleToLockIn: 'Flat volume days are for journaling and backtesting — not forcing entries.',
      },
      {
        id: 'normal-size',
        label: 'Trade normal full lot size on whatever pair ticks fastest',
        verdict: 'LEAK',
        outcomeTitle: 'Poor Execution Cost',
        explanation:
          'Thin order books create unpredictable slippage spikes and sluggish targets that drag past midnight rollover.',
        tenTradeEndBalance: 910,
        tenTradeNote: 'Lower follow-through erodes win rate and forces early scratch exits.',
        ruleToLockIn: 'Check the News/Holiday banner BEFORE looking at a single chart.',
      },
      {
        id: 'stand-down',
        label: 'Close live trading, review 3 past setups & prepare for normal open',
        verdict: 'DISCIPLINED',
        outcomeTitle: 'Capital & Confidence Preserved',
        explanation:
          'Professionals sit on their hands when market conditions are low-probability. You arrive fresh with 100% equity when real volume returns.',
        tenTradeEndBalance: 1000,
        tenTradeNote: 'Keeping $1,000 flat beats losing $100 forcing low-quality holiday trades.',
        ruleToLockIn: 'Sitting out a bad market day IS a winning trading decision.',
      },
    ],
  },
  {
    id: 'early-exit',
    code: 'SC-05',
    title: 'Closing a Winner Early at +0.4R',
    tag: 'Profit Fear',
    situation:
      'Your textbook USD/JPY buy has a clean 1:3 target (+$30 on $10 risk). It pulls up to +$4 profit, then prints one small red pullback candle.',
    emotionPrompt: 'You worry the small green profit will vanish. What do you do?',
    startingBalance: 1000,
    options: [
      {
        id: 'close-tiny',
        label: 'Panic-close everything right now at +$4 (+0.4R)',
        verdict: 'LEAK',
        outcomeTitle: 'Inverted Risk-Reward Math',
        explanation:
          'Taking -$10 losses in full while cutting winners at +$4 forces you to win over 71% of trades just to break even!',
        tenTradeEndBalance: 900,
        tenTradeNote: 'Even a strong 50% win rate loses money (5×$4 − 5×$10 = −$30 per 10 trades).',
        ruleToLockIn: 'Give clean trades room to breathe to TP1 before managing the runner.',
      },
      {
        id: 'be-too-early',
        label: 'Drag Stop Loss immediately to breakeven (+0 pips)',
        verdict: 'LEAK',
        outcomeTitle: 'Strangled Runner',
        explanation:
          'Normal pullback wicks tap your entry for $0 right before the trade rockets straight to your original 1:3 target.',
        tenTradeEndBalance: 960,
        tenTradeNote: 'Premature breakeven stops turn valid winners into frustrating $0 scratches.',
        ruleToLockIn: 'Only move SL to breakeven after price clears a meaningful structure level (or TP1).',
      },
      {
        id: 'follow-plan',
        label: 'Hold calmly toward TP1 (take 50% & BE), then let runner hit TP2',
        verdict: 'DISCIPLINED',
        outcomeTitle: 'Positive Expectancy Unlocked',
        explanation:
          'Taking half off at TP1 (+1.5R) removes emotional stress while allowing the remaining runner to capture full 1:3 expansion.',
        tenTradeEndBalance: 1130,
        tenTradeNote: 'Asymmetric exits let you profit comfortably even with only a 40–50% win rate.',
        ruleToLockIn: 'Cut wrong ideas quickly and let validated winners pay for your losses.',
      },
    ],
  },
  {
    id: 'pre-news-gamble',
    code: 'SC-06',
    title: 'Clicking Buy 2 Minutes Before US CPI / NFP',
    tag: 'Event Risk',
    situation:
      'Your countdown banner warns: US CPI releases in 2 minutes. Spreads are already widening and M1 candles are freezing tightly.',
    emotionPrompt: 'You think inflation will miss and want to "catch the big candle." What do you do?',
    startingBalance: 1000,
    options: [
      {
        id: 'straddle-gamble',
        label: 'Open a tight market order right before the number prints',
        verdict: 'TILT',
        outcomeTitle: 'Whipsaw & Severe Slippage',
        explanation:
          'First-second algorithms frequently spike price both ways at once — slipping stops far beyond your planned -1R loss.',
        tenTradeEndBalance: 740,
        tenTradeNote: 'Slippage on extreme releases turns planned -$10 risk into -$25 or -$40 hits.',
        ruleToLockIn: 'Respect the strict -15m to +15m blackout window around extreme news.',
      },
      {
        id: 'guess-bias',
        label: 'Halve your lot size and guess direction 60 seconds early',
        verdict: 'LEAK',
        outcomeTitle: 'Still Gambling the Coin Flip',
        explanation:
          'Even if the headline is bullish, market reaction depends on revisions, yields, and prior positioning — unpredictable in minute 1.',
        tenTradeEndBalance: 910,
        tenTradeNote: 'Smaller lot size shrinks the bleed, yet still trades noise instead of structure.',
        ruleToLockIn: 'Wait for the market to reveal its real direction AFTER spreads return to normal.',
      },
      {
        id: 'wait-post-news',
        label: 'Stay completely flat until +15m, then trade a calm pullback FVG',
        verdict: 'DISCIPLINED',
        outcomeTitle: 'Clean Post-News Delivery',
        explanation:
          'Letting the chaotic whipsaw finish eliminates slippage and shows which side institutions truly funded after digesting the data.',
        tenTradeEndBalance: 1110,
        tenTradeNote: 'Avoiding news gambles preserves equity and captures clean directional follow-through.',
        ruleToLockIn: 'Never bet on the news headline — trade the calm reaction 15 minutes later.',
      },
    ],
  },
];

function loadCompleted(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const PsychologyScenarioDeck: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(PSYCH_SCENARIOS[0].id);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [masteredIds, setMasteredIds] = useState<string[]>(() => loadCompleted());

  const scenario = useMemo(
    () => PSYCH_SCENARIOS.find((s) => s.id === selectedId) ?? PSYCH_SCENARIOS[0],
    [selectedId]
  );

  const pickedOption = useMemo(
    () => scenario.options.find((o) => o.id === pickedOptionId) ?? null,
    [scenario, pickedOptionId]
  );

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setPickedOptionId(null);
  };

  const handlePickOption = (opt: ScenarioOption) => {
    setPickedOptionId(opt.id);
    if (opt.verdict === 'DISCIPLINED' && !masteredIds.includes(scenario.id)) {
      const next = [...masteredIds, scenario.id];
      setMasteredIds(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleReset = () => {
    setMasteredIds([]);
    setPickedOptionId(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleNext = () => {
    const idx = PSYCH_SCENARIOS.findIndex((s) => s.id === scenario.id);
    const next = PSYCH_SCENARIOS[(idx + 1) % PSYCH_SCENARIOS.length];
    handleSelectScenario(next.id);
  };

  return (
    <section className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/25 p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
            <Brain className="w-3.5 h-3.5" />
            <span>Interactive Mindset Lab</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Discipline vs. Tilt Scenario Cards
          </h3>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Practice real high-pressure moments before risking live money. Pick how you would react and see the 10-trade impact on a $1,000 account.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[#00C261] font-semibold">
            {masteredIds.length} / {PSYCH_SCENARIOS.length} Mastered
          </span>
          {masteredIds.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[34px] px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white inline-flex items-center gap-1 transition"
              title="Reset scenario progress"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Clickable Scenario Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {PSYCH_SCENARIOS.map((item) => {
          const active = item.id === scenario.id;
          const mastered = masteredIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectScenario(item.id)}
              className={`text-left p-3.5 rounded-2xl border transition flex flex-col gap-1.5 ${
                active
                  ? 'bg-[#D4AF37]/12 border-[#D4AF37]/60'
                  : 'bg-[#070A11] border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className={active ? 'text-[#F3D36B] font-bold' : 'text-slate-500'}>
                  {item.code} · {item.tag}
                </span>
                {mastered && (
                  <span className="inline-flex items-center gap-1 text-[#00C261] font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Passed</span>
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                {item.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Scenario Decision Card */}
      <div className="rounded-2xl bg-[#070A11] border border-slate-800/90 p-5 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#F3D36B] font-bold">
              {scenario.code}
            </span>
            <span className="text-slate-400">{scenario.tag}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-slate-500">Sample Account: $1,000</span>
          </div>
          <h4 className="text-base sm:text-lg font-bold text-white">{scenario.title}</h4>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{scenario.situation}</p>
          <p className="text-xs font-mono text-[#F3D36B] pt-1">{scenario.emotionPrompt}</p>
        </div>

        {/* Choice Buttons */}
        <div className="space-y-2.5">
          {scenario.options.map((opt, idx) => {
            const isPicked = pickedOption?.id === opt.id;
            let stateStyle =
              'bg-[#0C1220] border-slate-800 hover:border-[#D4AF37]/45 text-slate-200';
            if (isPicked) {
              stateStyle =
                opt.verdict === 'DISCIPLINED'
                  ? 'bg-emerald-500/12 border-emerald-500/60 text-white'
                  : opt.verdict === 'LEAK'
                  ? 'bg-amber-500/12 border-amber-500/60 text-white'
                  : 'bg-rose-500/12 border-rose-500/60 text-white';
            }
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePickOption(opt)}
                className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 text-xs sm:text-sm ${stateStyle}`}
              >
                <span className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 font-mono text-[11px] font-bold text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-snug flex-1">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Outcome Breakdown */}
        {pickedOption && (
          <div
            className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
              pickedOption.verdict === 'DISCIPLINED'
                ? 'bg-emerald-950/25 border-emerald-500/40'
                : pickedOption.verdict === 'LEAK'
                ? 'bg-amber-950/20 border-amber-500/40'
                : 'bg-rose-950/25 border-rose-500/40'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold">
                {pickedOption.verdict === 'DISCIPLINED' ? (
                  <ShieldCheck className="w-4 h-4 text-[#00C261]" />
                ) : (
                  <AlertTriangle
                    className={`w-4 h-4 ${
                      pickedOption.verdict === 'LEAK' ? 'text-amber-400' : 'text-rose-400'
                    }`}
                  />
                )}
                <span
                  className={
                    pickedOption.verdict === 'DISCIPLINED'
                      ? 'text-[#00C261]'
                      : pickedOption.verdict === 'LEAK'
                      ? 'text-amber-300'
                      : 'text-rose-300'
                  }
                >
                  {pickedOption.verdict === 'DISCIPLINED'
                    ? 'DISCIPLINED PRO'
                    : pickedOption.verdict === 'LEAK'
                    ? 'PERFORMANCE LEAK'
                    : 'HIGH TILT RISK'}{' '}
                  · {pickedOption.outcomeTitle}
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums ${
                  pickedOption.tenTradeEndBalance >= scenario.startingBalance
                    ? 'text-[#00C261]'
                    : 'text-rose-400'
                }`}
              >
                {pickedOption.tenTradeEndBalance >= scenario.startingBalance ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                <span>
                  After 10 cycles: ${pickedOption.tenTradeEndBalance.toLocaleString()} (
                  {pickedOption.tenTradeEndBalance >= scenario.startingBalance ? '+' : ''}
                  {Math.round(
                    ((pickedOption.tenTradeEndBalance - scenario.startingBalance) /
                      scenario.startingBalance) *
                      100
                  )}
                  %)
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {pickedOption.explanation}
            </p>
            <p className="text-[11px] font-mono text-slate-400">{pickedOption.tenTradeNote}</p>

            <div className="pt-2.5 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#F3D36B] font-medium">
                <strong className="font-mono uppercase tracking-wider text-[10px] mr-1.5 text-[#D4AF37]">
                  Rule to lock in:
                </strong>
                {pickedOption.ruleToLockIn}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[34px] px-3.5 py-1.5 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] text-black text-xs font-mono font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition"
              >
                <span>Next Scenario</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
