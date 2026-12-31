import React, { useMemo, useState } from 'react';
import { BookOpen, RotateCcw, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';

interface FlashcardItem {
  id: string;
  category: 'Structure' | 'Smart Money' | 'Strategies' | 'Risk';
  term: string;
  answer: string;
  rule: string;
}

const FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-bos',
    category: 'Structure',
    term: 'BOS vs CHoCH',
    answer: 'BOS (Break of Structure) continues the CURRENT trend (HH in uptrend, LL in downtrend). CHoCH (Change of Character) is the FIRST break AGAINST the prior trend warning of a reversal.',
    rule: 'Require a real candle BODY close — a wick alone is just a sweep.',
  },
  {
    id: 'fc-fvg',
    category: 'Smart Money',
    term: 'FVG vs IFVG',
    answer: 'An FVG is a 3-candle price imbalance gap (Candle 1 high to Candle 3 low). An IFVG (Inverted FVG) happens when price slams right through that old gap so support flips to resistance (or vice versa).',
    rule: '50% of the gap is Consequent Encroachment (C.E.).',
  },
  {
    id: 'fc-ob',
    category: 'Smart Money',
    term: 'Order Block vs Breaker Block',
    answer: 'A Bullish Order Block is the last red candle before a strong upward BOS. When a held Order Block fails and breaks violently downward, it flips into a Bearish Breaker Block.',
    rule: 'Only trust Order Blocks backed by displacement + an FVG.',
  },
  {
    id: 'fc-liq',
    category: 'Smart Money',
    term: 'BSL vs SSL Liquidity',
    answer: 'BSL (Buy-Side Liquidity) sits above Equal Highs & swing highs (buy-stops). SSL (Sell-Side Liquidity) sits below Equal Lows & swing lows (sell-stops).',
    rule: 'Institutions sweep retail stops FIRST to fill large orders.',
  },
  {
    id: 'fc-ce',
    category: 'Smart Money',
    term: 'Consequent Encroachment (C.E.)',
    answer: 'The exact 50% midpoint of a Fair Value Gap or long wick.',
    rule: 'If candle bodies respect C.E. and bounce, momentum stays strong.',
  },
  {
    id: 'fc-ote',
    category: 'Smart Money',
    term: 'OTE (Optimal Trade Entry)',
    answer: 'The 61.8% – 78.6% Fibonacci retracement zone of a clean impulse leg, with 70.5% as the sweet spot.',
    rule: 'Always buy in Discount (<50%) and sell in Premium (>50%).',
  },
  {
    id: 'fc-amd',
    category: 'Strategies',
    term: 'AMD / Power of 3 (PO3)',
    answer: 'Accumulation (Asian box) → Manipulation (London Judas fakeout sweep) → Distribution (true expansion trend).',
    rule: 'Never chase the first spike out of the Asian box.',
  },
  {
    id: 'fc-crt',
    category: 'Strategies',
    term: 'CRT (Candle Range Theory)',
    answer: 'Mark the prior H4 candle’s High (CRH) and Low (CRL). Wait for price to purge one side and close back inside, then target the opposite edge.',
    rule: 'Purge + reclaim inside = valid setup; strong close outside = stand aside.',
  },
  {
    id: 'fc-pdh',
    category: 'Strategies',
    term: 'PDH / PDL Sweep',
    answer: 'Raiding yesterday’s exact Daily High or Daily Low during London/NY Open, reclaiming back inside, and reversing toward the midpoint.',
    rule: 'Mark both levels before 10:00 EAT every trading day.',
  },
  {
    id: 'fc-smt',
    category: 'Strategies',
    term: 'SMT Divergence',
    answer: 'When correlated twins (EUR/USD vs GBP/USD, or NAS100 vs US30) disagree at a key high/low — one sweeps while the other refuses.',
    rule: 'SMT is a confirmation filter, never a blind solo entry.',
  },
  {
    id: 'fc-fakey',
    category: 'Strategies',
    term: 'Fakey Pattern',
    answer: 'Mother Bar → Inside Bar strictly inside → Fake breakout candle that wicks past the box and snaps back inside.',
    rule: 'Strongest at major H4 / Daily support or resistance.',
  },
  {
    id: 'fc-adr',
    category: 'Strategies',
    term: 'ADR Exhaustion',
    answer: 'When a pair has already moved ~100%+ of its Average Daily Range into an HTF zone during London Close (18:00–20:00 EAT).',
    rule: 'Skip on FOMC/BOE/ECB/NFP trend days — they blow past 200% ADR.',
  },
  {
    id: 'fc-vwap',
    category: 'Strategies',
    term: 'Session VWAP',
    answer: 'Volume-Weighted Average Price — the institutional benchmark line. On trend days, desks reload on calm pullbacks to VWAP.',
    rule: 'Ignore VWAP bounces when the line goes completely flat.',
  },
  {
    id: 'fc-pip',
    category: 'Risk',
    term: '0.01 Micro-Lot Value',
    answer: 'On EUR/USD and GBP/USD, 0.01 lot equals roughly $0.10 per pip (~13 KES). A 20-pip stop loss risks exactly $2.00 (~260 KES).',
    rule: 'Formula: Lots = Risk ($) ÷ (SL Pips × Pip Value).',
  },
  {
    id: 'fc-rr',
    category: 'Risk',
    term: 'Breakeven Win Rate at 1:2 vs 1:3',
    answer: 'At 1:2 R:R you only need 33.3% wins to break even. At 1:3 R:R you only need 25% wins to break even.',
    rule: 'High R:R removes the pressure to be right on every trade.',
  },
  {
    id: 'fc-hol',
    category: 'Risk',
    term: 'Bank Holiday vs Red-Folder News',
    answer: 'Red-folder news (CPI/NFP/FOMC) explodes volatility both ways (-15m/+15m blackout). Bank Holidays drain liquidity, causing wide spreads and lifeless fakeouts.',
    rule: 'Different causes — both reward staying patient or flat.',
  },
];

const MASTERED_KEY = 'pivotfx_flashcards_mastered';

function loadMastered(): string[] {
  try {
    const raw = localStorage.getItem(MASTERED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const TermFlashcardsDeck: React.FC = () => {
  const [category, setCategory] = useState<'All' | FlashcardItem['category']>('All');
  const [masteredIds, setMasteredIds] = useState<string[]>(loadMastered);
  const [flipped, setFlipped] = useState(false);
  const [queue, setQueue] = useState<string[]>(() => FLASHCARDS.map((c) => c.id));

  const poolIds = useMemo(() => {
    const filtered =
      category === 'All' ? FLASHCARDS : FLASHCARDS.filter((c) => c.category === category);
    return filtered.map((c) => c.id);
  }, [category]);

  const activeQueue = useMemo(
    () => queue.filter((id) => poolIds.includes(id)),
    [queue, poolIds]
  );

  const currentCard = useMemo(() => {
    const firstId = activeQueue[0] || poolIds[0];
    return FLASHCARDS.find((c) => c.id === firstId) || FLASHCARDS[0];
  }, [activeQueue, poolIds]);

  const saveMastered = (next: string[]) => {
    setMasteredIds(next);
    try {
      localStorage.setItem(MASTERED_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleGotIt = () => {
    setFlipped(false);
    if (!masteredIds.includes(currentCard.id)) {
      saveMastered([...masteredIds, currentCard.id]);
    }
    setQueue((prev) => {
      const rest = prev.filter((id) => id !== currentCard.id);
      return [...rest, currentCard.id];
    });
  };

  const handleNeedReview = () => {
    setFlipped(false);
    if (masteredIds.includes(currentCard.id)) {
      saveMastered(masteredIds.filter((id) => id !== currentCard.id));
    }
    setQueue((prev) => {
      const rest = prev.filter((id) => id !== currentCard.id);
      const insertAt = Math.min(3, rest.length);
      return [...rest.slice(0, insertAt), currentCard.id, ...rest.slice(insertAt)];
    });
  };

  const handleReset = () => {
    setFlipped(false);
    saveMastered([]);
    setQueue(FLASHCARDS.map((c) => c.id));
  };

  const masteredInPool = poolIds.filter((id) => masteredIds.includes(id)).length;

  return (
    <section
      id="term-flashcards-deck"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/30 p-5 sm:p-7 space-y-5 my-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>60-Second Term Flashcards</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Lock Every Core Concept Into Memory
          </h3>
          <p className="text-xs text-slate-400">
            Tap the card to reveal the answer. Cards marked <strong className="text-white">Review Again</strong> loop back right away until they stick.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs shrink-0">
          <span className="px-3 py-1.5 rounded-xl bg-[#070A11] border border-slate-800 text-[#00C261] font-bold">
            {masteredInPool}/{poolIds.length} Mastered
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300"
            title="Reset flashcard progress"
            aria-label="Reset flashcard progress"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 touch-scroll-x text-xs font-mono">
        {(['All', 'Structure', 'Smart Money', 'Strategies', 'Risk'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategory(cat);
              setFlipped(false);
            }}
            className={`px-3 py-1.5 rounded-xl border whitespace-nowrap shrink-0 transition ${
              category === cat
                ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-bold'
                : 'bg-[#070A11] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive Flip Card */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={`w-full min-h-[200px] p-6 sm:p-8 rounded-2xl border text-left transition flex flex-col justify-between gap-4 ${
          flipped
            ? 'bg-[#0A1322] border-[#00C261]/50'
            : 'bg-[#070A11] border-[#D4AF37]/35 hover:border-[#D4AF37]/70'
        }`}
      >
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-[#D4AF37] font-bold uppercase">{currentCard.category}</span>
          <span className="text-slate-500 inline-flex items-center gap-1">
            {masteredIds.includes(currentCard.id) && (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00C261]" />
            )}
            <span>{flipped ? 'Answer Revealed' : 'Tap to Flip'}</span>
          </span>
        </div>

        {!flipped ? (
          <div className="py-4 text-center space-y-2">
            <div className="text-2xl sm:text-3xl font-black text-white">{currentCard.term}</div>
            <p className="text-xs text-slate-400">Can you explain this in one plain sentence?</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-sm sm:text-base font-bold text-[#F3D36B]">{currentCard.term}</div>
            <p className="text-sm text-slate-200 leading-relaxed">{currentCard.answer}</p>
            <div className="pt-2 border-t border-slate-800 text-xs text-cyan-300 font-mono flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{currentCard.rule}</span>
            </div>
          </div>
        )}
      </button>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-3 flex-wrap">
        {!flipped ? (
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="min-h-[42px] px-6 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] text-black text-xs font-mono font-bold transition"
          >
            Reveal Answer
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleNeedReview}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/45 text-amber-200 text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Review Again</span>
            </button>
            <button
              type="button"
              onClick={handleGotIt}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#00C261] hover:bg-[#00dc6e] text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Got It</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
};
