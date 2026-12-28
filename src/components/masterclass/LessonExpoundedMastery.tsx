import React, { useEffect, useMemo, useState } from 'react';
import { PillarLesson, PillarData, CurrencyPair } from '../../types';
import { getPairSpecs, globalLiveStream } from '../../utils/liveMarketEngine';
import {
  AlertTriangle,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  HelpCircle,
  LineChart,
  ShieldCheck,
  Target,
} from 'lucide-react';

interface LessonExpoundedMasteryProps {
  lesson: PillarLesson;
  pillar: PillarData;
}

interface LessonQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ExampleDefaults {
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  entry: number;
  sl: number;
  tp: number;
  riskUsd: number;
  zeroAnalogy: string;
  zeroCoreTakeaway: string;
  retailTrap: string;
  institutionalEdge: string;
  quizzes: LessonQuizItem[];
}

function buildLessonDefaults(lesson: PillarLesson): ExampleDefaults {
  const id = lesson.id.toLowerCase();
  const txt = `${lesson.title} ${lesson.summary} ${lesson.concept}`.toLowerCase();

  if (id === 'fx-01' || (txt.includes('bid') && txt.includes('ask') && txt.includes('base'))) {
    return {
      pair: 'EUR/USD',
      direction: 'BUY',
      entry: 1.1267,
      sl: 1.1247,
      tp: 1.1337,
      riskUsd: 2,
      zeroAnalogy:
        'Forex works like exchanging money at an airport or bank: currencies always come in pairs. When you buy EUR/USD, you are betting the Euro gains value against the US Dollar.',
      zeroCoreTakeaway:
        'Every 0.0001 move on EUR/USD is 1 pip. Always check the Bid/Ask spread before entering so you start the trade cleanly.',
      retailTrap:
        'Opening trades without checking the spread first, or thinking a single currency moves alone without checking the second currency in the pair.',
      institutionalEdge:
        'Always trade liquid major pairs (EUR/USD, GBP/USD) with tight spreads (<1.5 pips) and calculate exact pip risk before clicking Buy or Sell.',
      quizzes: [
        {
          question: 'When you BUY EUR/USD at 1.12670 (Bid) / 1.12682 (Ask), which price fills your order?',
          options: [
            'The Ask price (1.12682), and the 1.2-pip gap is the spread cost.',
            'The Bid price (1.12670) with zero spread.',
            'Whichever price is lowest during the next hour.',
          ],
          correctIndex: 0,
          explanation: 'Buy orders always execute at the Ask price, while Sell orders execute at the Bid price. The difference is the spread.',
        },
        {
          question: 'If EUR/USD rises from 1.12670 to 1.13370 on a 0.01 micro lot ($0.10/pip), what is your profit?',
          options: ['+$0.70', '+$7.00 (70 pips × $0.10)', '+$70.00'],
          correctIndex: 1,
          explanation: '1.13370 − 1.12670 = 0.00700 = 70 pips. On a 0.01 micro lot ($0.10 per pip), 70 pips equals +$7.00.',
        },
      ],
    };
  }

  if (id === 'fx-02' || txt.includes('central bank') || txt.includes('interbank')) {
    return {
      pair: 'USD/JPY',
      direction: 'SELL',
      entry: 159.55,
      sl: 160.35,
      tp: 156.50,
      riskUsd: 5,
      zeroAnalogy:
        'Retail traders are small fishing boats in an ocean moved by giant cargo ships (Central Banks and Tier-1 Banks). You survive by sailing with the big tide, never blocking it.',
      zeroCoreTakeaway:
        'Respect central bank interest-rate announcements and intervention zones — never fight a 100+ pip institutional impulse.',
      retailTrap:
        'Trying to pick the exact top or bottom against a central bank announcement with oversized leverage.',
      institutionalEdge:
        'Check high-impact central bank dates before trading, step aside during rate releases, and use hard stop losses every single time.',
      quizzes: [
        {
          question: 'Roughly what share of daily forex volume comes from individual retail traders?',
          options: ['Less than 6% — banks and central banks dominate volume.', 'About 50%.', 'Over 80%.'],
          correctIndex: 0,
          explanation: 'Central banks, Tier-1 investment banks, and hedge funds create the real price waves; retail flow is a small fraction.',
        },
        {
          question: 'What is the safest habit around major central bank rate decisions (FOMC, ECB, BOJ)?',
          options: [
            'Double your lot size right before the announcement.',
            'Stay flat 15 minutes before and after until direction and spreads normalize.',
            'Remove your stop loss temporarily.',
          ],
          correctIndex: 1,
          explanation: 'Avoiding the initial announcement whipsaw protects your account from widened spreads and violent reversals.',
        },
      ],
    };
  }

  if (id === 'fx-03' || txt.includes('market structure') || txt.includes('higher high') || txt.includes('choch')) {
    return {
      pair: 'GBP/USD',
      direction: 'SELL',
      entry: 1.2780,
      sl: 1.2855,
      tp: 1.2600,
      riskUsd: 5,
      zeroAnalogy:
        'Market structure is like a staircase. Walking UP creates Higher Highs and Higher Lows. The moment price breaks DOWN below the last step (Higher Low), that staircase has turned downward.',
      zeroCoreTakeaway:
        'Label swings clearly (HH, HL, LH, LL). A candle CLOSE beyond the last Higher Low signals a Change of Character (CHoCH) — stop buying and wait for a sell retest.',
      retailTrap:
        'Buying aggressively just because price dropped and "looks cheap", even after a clear H4 Break of Structure downward.',
      institutionalEdge:
        'Match your lower-timeframe entry (M15) to the higher-timeframe staircase (H1/H4) and wait for a clean close + retest.',
      quizzes: [
        {
          question: 'In a healthy uptrend, what defines the staircase sequence?',
          options: [
            'Lower Highs (LH) and Lower Lows (LL).',
            'Higher Highs (HH) and Higher Lows (HL).',
            'Random equal tops and bottoms.',
          ],
          correctIndex: 1,
          explanation: 'As long as buyers keep defending Higher Lows and printing Higher Highs, demand controls the trend.',
        },
        {
          question: 'GBP/USD rallies from 1.2600 to 1.2850, forms a double top, then CLOSES below its last H4 Higher Low at 1.2780. What happened?',
          options: [
            'A Change of Character (CHoCH) warning of a bearish shift.',
            'Proof that price will immediately shoot to 1.3200.',
            'Nothing — wicks and closes never matter.',
          ],
          correctIndex: 0,
          explanation: 'Closing below the prior Higher Low breaks the uptrend sequence, shifting control toward sellers.',
        },
      ],
    };
  }

  if (id === 'fx-06' || txt.includes('buy limit') || txt.includes('pending order') || txt.includes('mt4') || txt.includes('mt5')) {
    return {
      pair: 'XAU/USD',
      direction: 'BUY',
      entry: 3950.5,
      sl: 3944.0,
      tp: 3968.0,
      riskUsd: 6.5,
      zeroAnalogy:
        'A Market Order is buying groceries right now at the shelf price. A Limit Order is leaving a note: "Call me only if the price drops to my bargain level."',
      zeroCoreTakeaway:
        'For BUY orders, SL must sit BELOW Entry and TP ABOVE Entry. For SELL orders, SL sits ABOVE Entry and TP BELOW Entry.',
      retailTrap:
        'Chasing fast candles with Market orders after price already moved away from support, creating terrible Stop Loss distance.',
      institutionalEdge:
        'Set calm Buy/Sell Limit orders at planned levels with predefined SL & TP so you never panic-click.',
      quizzes: [
        {
          question: 'You want to BUY Gold at $3,950.50 while it is currently trading higher at $3,956.00. Which order type fits?',
          options: ['Buy Stop', 'Buy Limit', 'Sell Limit'],
          correctIndex: 1,
          explanation: 'A Buy Limit waits for price to drop BELOW the current market price to buy at a discount.',
        },
        {
          question: 'Which price geometry is valid for a BUY order?',
          options: ['SL < Entry < TP', 'TP < Entry < SL', 'SL = TP'],
          correctIndex: 0,
          explanation: 'A BUY profits as price rises, so Stop Loss sits below Entry and Take Profit sits above Entry.',
        },
      ],
    };
  }

  if (id === 'fx-08' || id.startsWith('rm-') || (txt.includes('lot') && txt.includes('pip')) || txt.includes('position siz')) {
    return {
      pair: 'GBP/USD',
      direction: 'BUY',
      entry: 1.2720,
      sl: 1.2700,
      tp: 1.2760,
      riskUsd: 2,
      zeroAnalogy:
        'Position sizing is your seatbelt. Even skilled drivers hit unexpected storms — capping each loss at 1% means 5 losses in a row still leave 95% of your account alive.',
      zeroCoreTakeaway:
        'Core Formula: Lot Size = Max Dollar Risk ÷ (SL Pips × Pip Value). Always calculate BEFORE clicking Buy or Sell.',
      retailTrap:
        'Using the exact same big lot size on every trade regardless of how wide the Stop Loss is, or doubling lots to win back a loss.',
      institutionalEdge:
        'Fix dollar risk first (e.g., $2 on a $200 account), then adjust lot size down whenever the Stop Loss needs more room.',
      quizzes: [
        {
          question: 'On a $200 account risking $2.00 (1%) with a 20-pip Stop Loss on GBP/USD ($10/pip per standard lot), what lot size is correct?',
          options: ['0.10 Mini Lot ($20 risk)', '0.01 Micro Lot ($2 risk)', '1.00 Standard Lot ($200 risk)'],
          correctIndex: 1,
          explanation: '$2 ÷ (20 pips × $10/pip) = 0.01 micro lot. If stopped out, you lose exactly $2 (1%).',
        },
        {
          question: 'If price moves near your Stop Loss, what should you do?',
          options: [
            'Widen the Stop Loss so it does not trigger.',
            'Let your planned Stop Loss protect you — never widen risk mid-trade.',
            'Add a second bigger trade in the same direction.',
          ],
          correctIndex: 1,
          explanation: 'Widening a stop breaks your risk math and turns small controlled losses into account-blowing drawdowns.',
        },
      ],
    };
  }

  if (txt.includes('fvg') || txt.includes('fair value') || txt.includes('order block') || txt.includes('imbalance')) {
    return {
      pair: 'GBP/USD',
      direction: 'BUY',
      entry: 1.2833,
      sl: 1.2805,
      tp: 1.2915,
      riskUsd: 2.8,
      zeroAnalogy:
        'Think of a Fair Value Gap like a truck driving so fast through wet paint that it leaves unpainted gaps behind. Price often dips back to fill that gap before continuing.',
      zeroCoreTakeaway:
        'Mark the 3-candle gap between Candle 1’s high and Candle 3’s low. The 50% midpoint (Consequent Encroachment) is your clean pullback focus.',
      retailTrap:
        'Jumping into Candle 2 at the very top of a huge move right before price pulls back to fill the gap.',
      institutionalEdge:
        'Wait patiently for price to retrace into the 50% midpoint of the FVG with a rejection wick and place SL cleanly beyond Candle 1.',
      quizzes: [
        {
          question: 'On a bullish 3-candle Fair Value Gap (FVG), what marks the exact gap zone?',
          options: [
            'Between Candle 1 High and Candle 3 Low.',
            'Between Candle 1 Low and Candle 3 High.',
            'The shadow of a single candle only.',
          ],
          correctIndex: 0,
          explanation: 'In a fast upward move, Candle 2 leaps so far that Candle 1’s high and Candle 3’s low never overlap — leaving an imbalance zone.',
        },
        {
          question: 'What is Consequent Encroachment (C.E.)?',
          options: [
            'The 50% midpoint of the Fair Value Gap.',
            'A broker fee charged overnight.',
            'The moving average crossover.',
          ],
          correctIndex: 0,
          explanation: 'Institutions frequently respect the 50% midpoint of an imbalance as a high-precision reaction level.',
        },
      ],
    };
  }

  if (txt.includes('sweep') || txt.includes('liquidity') || txt.includes('session') || txt.includes('judas')) {
    return {
      pair: 'EUR/USD',
      direction: 'SELL',
      entry: 1.1277,
      sl: 1.1304,
      tp: 1.1207,
      riskUsd: 2.7,
      zeroAnalogy:
        'Big players need lots of sellers to close huge buy orders. Obvious Equal Highs act like magnets packed with stop losses — price often pokes just past them first before reversing.',
      zeroCoreTakeaway:
        'Wait for the spike past the obvious high/low to CLOSE back inside the range before trading in the opposite direction.',
      retailTrap:
        'Buying every tiny breakout above obvious Equal Highs during the first 30 minutes of London Open.',
      institutionalEdge:
        'Let the fakeout wick grab liquidity, confirm with a displacement close back inside, and park your SL past the sweep tip.',
      quizzes: [
        {
          question: 'Why do Equal Highs or Asian session highs often get spiked by a wick and then reverse?',
          options: [
            'Because clusters of retail stop-loss orders sit right above them, creating liquidity for big orders.',
            'Because charts are broken at London Open.',
            'Because spreads always freeze.',
          ],
          correctIndex: 0,
          explanation: 'Sweeping those resting buy stops gives larger desks the opposite flow they need to enter shorts cleanly.',
        },
        {
          question: 'What confirms a sweep reversal instead of a genuine breakout?',
          options: [
            'Price closes decisively back INSIDE the prior range with a strong opposing candle.',
            'Price stays flat above the high.',
            'No candles close at all.',
          ],
          correctIndex: 0,
          explanation: 'A wick above followed by a strong close back inside confirms trapped breakout buyers.',
        },
      ],
    };
  }

  if (txt.includes('cpi') || txt.includes('nfp') || txt.includes('news') || id.startsWith('news-')) {
    return {
      pair: 'XAU/USD',
      direction: 'SELL',
      entry: 3944.0,
      sl: 3955.0,
      tp: 3912.0,
      riskUsd: 11,
      zeroAnalogy:
        'Trading the exact second high-impact news drops is like jumping onto a speeding train in the dark. Step back 15 minutes until the doors open and the direction is clear.',
      zeroCoreTakeaway:
        'Never trade inside the -15m to +15m high-impact news window. Let the whipsaw clear both sides and trade the calm post-news retest.',
      retailTrap:
        'Placing tight stop losses seconds before CPI or NFP and getting stopped out by widened spreads on BOTH directions.',
      institutionalEdge:
        'Mark the pre-news range, wait 15 minutes for spreads to normalize, and enter only if a clean break-and-retest forms.',
      quizzes: [
        {
          question: 'Why do both early buyers AND early sellers often lose during the first minute of CPI/NFP?',
          options: [
            'Rapid two-way whipsaw spikes and wide broker spreads trigger stops on both sides.',
            'The market stops moving completely.',
            'Profit targets automatically vanish.',
          ],
          correctIndex: 0,
          explanation: 'Initial release candles frequently sweep both highs and lows within seconds before picking the real direction.',
        },
        {
          question: 'When is it calmer to evaluate a setup after a red-folder release?',
          options: [
            '5 seconds before the clock hits zero.',
            'After ~15 minutes once spreads normalize and a directional close + retest appears.',
            'Never check the calendar at all.',
          ],
          correctIndex: 1,
          explanation: 'Waiting 15 minutes removes gambling spikes and restores clean chart structure.',
        },
      ],
    };
  }

  // Fallback matched nicely to any other lesson
  const pair: CurrencyPair = txt.includes('xau') || txt.includes('gold')
    ? 'XAU/USD'
    : txt.includes('gbp')
    ? 'GBP/USD'
    : txt.includes('jpy')
    ? 'USD/JPY'
    : 'EUR/USD';
  const entry = pair === 'XAU/USD' ? 3950.5 : pair === 'USD/JPY' ? 156.2 : pair === 'GBP/USD' ? 1.272 : 1.1267;
  const sl = pair === 'XAU/USD' ? 3944.0 : pair === 'USD/JPY' ? 155.8 : pair === 'GBP/USD' ? 1.27 : 1.1251;
  const tp = pair === 'XAU/USD' ? 3968.0 : pair === 'USD/JPY' ? 157.0 : pair === 'GBP/USD' ? 1.276 : 1.1319;

  return {
    pair,
    direction: 'BUY',
    entry,
    sl,
    tp,
    riskUsd: pair === 'XAU/USD' ? 6.5 : 2,
    zeroAnalogy:
      'Think of every trade like a business expense: you decide the exact maximum cost (Stop Loss) before stepping in, and only take deals where the potential upside beats the cost by at least 2x.',
    zeroCoreTakeaway:
      'Follow one simple sequence every time: Direction first, clean Entry level second, fixed Stop Loss + lot size third, Take Profit target fourth.',
    retailTrap:
      'Entering randomly because a candle looks exciting, then guessing where to exit once money is already on the line.',
    institutionalEdge:
      'Plan Entry, Stop Loss, Lot Size, and Take Profit on a calm checklist before opening any position.',
    quizzes: [
      {
        question: 'Before pressing BUY or SELL on any setup, which four numbers must already be decided?',
        options: [
          'Entry price, Stop Loss, Lot Size (max risk), and Take Profit target.',
          'Only the lot size — decide everything else later.',
          'Only the Take Profit target.',
        ],
        correctIndex: 0,
        explanation: 'Knowing all four numbers up front removes emotional guessing and caps your worst-case loss.',
      },
      {
        question: 'What minimum Risk-to-Reward ratio keeps losing trades easily recoverable over time?',
        options: ['1 : 0.2 (risk $10 to make $2)', '1 : 2 or higher (risk $2 to make $4+)', 'No target at all'],
        correctIndex: 1,
        explanation: 'At 1:2 R:R, winning even 4 out of 10 trades still leaves you profitable.',
      },
    ],
  };
}

export const LessonExpoundedMastery: React.FC<LessonExpoundedMasteryProps> = ({
  lesson,
  pillar,
}) => {
  const defaults = useMemo(() => buildLessonDefaults(lesson), [lesson]);
  const specs = useMemo(() => getPairSpecs(defaults.pair), [defaults.pair]);

  // Static Practice Calculator (no live ticks — learner experiments calmly)
  const [entryVal, setEntryVal] = useState<string>(String(defaults.entry));
  const [slVal, setSlVal] = useState<string>(String(defaults.sl));
  const [tpVal, setTpVal] = useState<string>(String(defaults.tp));
  const [riskVal, setRiskVal] = useState<string>(String(defaults.riskUsd));
  const [copiedTicket, setCopiedTicket] = useState<boolean>(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setEntryVal(String(defaults.entry));
    setSlVal(String(defaults.sl));
    setTpVal(String(defaults.tp));
    setRiskVal(String(defaults.riskUsd));
    setQuizAnswers({});
  }, [lesson.id, defaults]);

  // Checklist saved in localStorage
  const storageKey = `pivotfx_checklist_${pillar.id}_${lesson.id}`;
  const [checkedItems, setCheckedItems] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedItems));
    } catch {
      // ignore storage errors
    }
  }, [checkedItems, storageKey]);

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  // Exact offline lot-size & R:R calculation
  const calc = useMemo(() => {
    const entry = parseFloat(entryVal) || 0;
    const sl = parseFloat(slVal) || 0;
    const tp = parseFloat(tpVal) || 0;
    const riskUsd = Math.max(0.5, parseFloat(riskVal) || 2);
    const direction: 'BUY' | 'SELL' = sl < entry ? 'BUY' : 'SELL';
    const slDist = Math.abs(entry - sl);
    const tpDist = Math.abs(tp - entry);
    const slPips = slDist * specs.pipMultiplier;
    const tpPips = tpDist * specs.pipMultiplier;
    const pipValPerStdLot = defaults.pair === 'XAU/USD' ? 10 : defaults.pair === 'USD/JPY' ? 6.5 : 10;
    const rawLot = slPips > 0 ? riskUsd / (slPips * pipValPerStdLot) : 0.01;
    const lot = Math.max(0.01, Math.round(rawLot * 100) / 100);
    const exactRiskUsd = slPips * pipValPerStdLot * lot;
    const rewardUsd = tpPips * pipValPerStdLot * lot;
    const rr = slPips > 0 ? tpPips / slPips : 0;
    const valid =
      entry > 0 &&
      sl > 0 &&
      tp > 0 &&
      ((direction === 'BUY' && sl < entry && tp > entry) ||
        (direction === 'SELL' && sl > entry && tp < entry));

    return {
      entry,
      sl,
      tp,
      direction,
      slPips,
      tpPips,
      lot,
      exactRiskUsd,
      rewardUsd,
      rr,
      valid,
    };
  }, [entryVal, slVal, tpVal, riskVal, specs.pipMultiplier, defaults.pair]);

  const handleCopyTicket = () => {
    const text = `Worked Example · Lesson ${lesson.number}: ${lesson.title}
Pair: ${defaults.pair} (${calc.direction})
Entry: ${calc.entry.toFixed(specs.decimals)}
Stop Loss: ${calc.sl.toFixed(specs.decimals)} (-${calc.slPips.toFixed(1)} pips)
Take Profit: ${calc.tp.toFixed(specs.decimals)} (+${calc.tpPips.toFixed(1)} pips)
Suggested Lot: ${calc.lot.toFixed(2)} lots (Risk ~$${calc.exactRiskUsd.toFixed(2)} · Target ~$${calc.rewardUsd.toFixed(2)})
R:R = 1 : ${calc.rr.toFixed(2)}`;
    navigator.clipboard.writeText(text);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2200);
  };

  return (
    <div className="space-y-5 pt-1">
      {/* Plain-English Analogy + Key Takeaway */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="p-4 sm:p-5 rounded-2xl bg-[#070A11] border border-sky-500/25 space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase text-sky-300 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Simple Everyday Analogy</span>
          </span>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{defaults.zeroAnalogy}</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-[#070A11] border border-[#D4AF37]/30 space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase text-[#D4AF37] block">
            Remember This One Rule
          </span>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{defaults.zeroCoreTakeaway}</p>
        </div>
      </div>

      {/* Real-World Worked Case Study */}
      <div className="p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="text-[#D4AF37] font-mono font-bold text-xs uppercase flex items-center gap-1.5">
            <Target className="w-4 h-4" />
            <span>Real-World Worked Case Study · {lesson.realWorldExample.pair}</span>
          </div>
          <button
            type="button"
            onClick={() => globalLiveStream.requestOpenScannerView('favorable_chart', defaults.pair)}
            className="text-[11px] font-mono text-sky-300 hover:text-white inline-flex items-center gap-1 transition"
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Open Live Desk Later</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
          <div className="p-3 rounded-xl bg-[#0C1220] border border-slate-800/70 space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">1. Context</span>
            <p className="text-slate-200">{lesson.realWorldExample.context}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#0C1220] border border-slate-800/70 space-y-1">
            <span className="text-[10px] font-mono uppercase text-slate-400 block">2. Entry &amp; Risk Setup</span>
            <p className="text-slate-200">{lesson.realWorldExample.setup}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#0C1220] border border-emerald-500/25 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#00C261] block">3. Outcome</span>
            <p className="text-emerald-200 font-medium">{lesson.realWorldExample.outcome}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#0C1220] border border-[#D4AF37]/25 space-y-1">
            <span className="text-[10px] font-mono uppercase text-[#D4AF37] block">4. Lesson Learned</span>
            <p className="text-amber-100">{lesson.realWorldExample.keyTakeaway}</p>
          </div>
        </div>
      </div>

      {/* Static Interactive Worked Math Practice (No Live Ticking) */}
      <div className="p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-white uppercase">
            <Calculator className="w-4 h-4 text-[#D4AF37]" />
            <span>Practice the Example Math ({defaults.pair})</span>
          </div>
          <button
            type="button"
            onClick={handleCopyTicket}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-[#D4AF37]/40 text-[#F3D36B] text-[11px] font-mono font-bold inline-flex items-center gap-1.5 transition"
          >
            {copiedTicket ? <Check className="w-3.5 h-3.5 text-[#00C261]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedTicket ? 'Copied' : 'Copy Example'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <label className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase block">Entry Price</span>
            <input
              type="number"
              step="any"
              value={entryVal}
              onChange={(e) => setEntryVal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0C1220] border border-slate-800 focus:border-[#D4AF37] text-white outline-none tabular-nums"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-rose-400 uppercase block">Stop Loss</span>
            <input
              type="number"
              step="any"
              value={slVal}
              onChange={(e) => setSlVal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0C1220] border border-slate-800 focus:border-rose-400 text-white outline-none tabular-nums"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-[#00C261] uppercase block">Take Profit</span>
            <input
              type="number"
              step="any"
              value={tpVal}
              onChange={(e) => setTpVal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0C1220] border border-slate-800 focus:border-[#00C261] text-white outline-none tabular-nums"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-[#D4AF37] uppercase block">Target Risk ($)</span>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={riskVal}
              onChange={(e) => setRiskVal(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0C1220] border border-slate-800 focus:border-[#D4AF37] text-white outline-none tabular-nums"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono text-xs tabular-nums">
          <div className="p-3 rounded-xl bg-[#0C1220] border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block">Direction</span>
            <strong className={calc.direction === 'BUY' ? 'text-[#00C261]' : 'text-rose-400'}>
              {calc.direction}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-[#0C1220] border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block">Lot Size</span>
            <strong className="text-[#D4AF37]">{calc.lot.toFixed(2)} lots</strong>
          </div>
          <div className="p-3 rounded-xl bg-[#0C1220] border border-rose-500/25">
            <span className="text-[10px] text-rose-400 block">SL Distance / Risk</span>
            <strong className="text-white">
              {calc.slPips.toFixed(1)}p (~${calc.exactRiskUsd.toFixed(2)})
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-[#0C1220] border border-emerald-500/25">
            <span className="text-[10px] text-[#00C261] block">TP Target / R:R</span>
            <strong className="text-white">
              {calc.tpPips.toFixed(1)}p (1:{calc.rr.toFixed(1)})
            </strong>
          </div>
        </div>

        {!calc.valid && (
          <p className="text-[11px] font-mono text-amber-300">
            Tip: For a BUY trade, keep SL below Entry and TP above Entry. For a SELL trade, keep SL above Entry and TP below Entry.
          </p>
        )}
      </div>

      {/* Checklist */}
      {lesson.actionableChecklist && lesson.actionableChecklist.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#00C261]" />
              <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Before You Trade Checklist
              </h5>
            </div>
            <span className="text-[11px] font-mono text-[#D4AF37] tabular-nums">
              {checkedItems.length} / {lesson.actionableChecklist.length} Done
            </span>
          </div>

          <div className="space-y-2">
            {lesson.actionableChecklist.map((item, idx) => {
              const isChecked = checkedItems.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCheck(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 text-xs ${
                    isChecked
                      ? 'bg-emerald-950/25 border-emerald-500/45 text-emerald-200'
                      : 'bg-[#0C1220] border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      isChecked ? 'bg-[#00C261] border-[#00C261] text-black' : 'border-slate-600'
                    }`}
                  >
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className={isChecked ? 'line-through text-slate-400' : ''}>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Common Mistake vs Disciplined Rule */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-950/15 border border-rose-500/30 space-y-1.5">
          <div className="flex items-center gap-2 text-rose-400 font-mono font-bold text-xs uppercase">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Common Beginner Mistake</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{defaults.retailTrap}</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/15 border border-emerald-500/30 space-y-1.5">
          <div className="flex items-center gap-2 text-[#00C261] font-mono font-bold text-xs uppercase">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>What Disciplined Traders Do</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{defaults.institutionalEdge}</p>
        </div>
      </div>

      {/* Lesson-Specific 2-Question Check */}
      <div className="p-5 rounded-2xl bg-[#070A11] border border-sky-500/25 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-sky-300" />
            <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Quick Check · Test What You Learned
            </h5>
          </div>
          <span className="text-[11px] font-mono text-sky-300 tabular-nums">
            {defaults.quizzes.filter((q, idx) => quizAnswers[idx] === q.correctIndex).length} /{' '}
            {defaults.quizzes.length} Right
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {defaults.quizzes.map((q, qIdx) => {
            const chosen = quizAnswers[qIdx];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={qIdx} className="p-4 rounded-xl bg-[#0C1220] border border-slate-800 space-y-2.5">
                <p className="text-xs font-semibold text-white leading-relaxed">
                  Q{qIdx + 1}. {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const right = optIdx === q.correctIndex;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition ${
                          !isAnswered
                            ? 'bg-[#070A11] border-slate-800 text-slate-300 hover:border-[#D4AF37]/55'
                            : right
                            ? 'bg-emerald-950/45 border-[#00C261] text-emerald-200 font-medium'
                            : selected
                            ? 'bg-rose-950/45 border-rose-500 text-rose-200'
                            : 'bg-[#070A11] border-slate-800 text-slate-500'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <p className={`text-[11px] leading-relaxed ${isCorrect ? 'text-[#00C261]' : 'text-amber-300'}`}>
                    {isCorrect ? 'Correct: ' : 'Note: '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
