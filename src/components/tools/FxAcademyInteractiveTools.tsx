import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  CandlestickChart,
  History,
  Layers,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { TermFlashcardsDeck } from './TermFlashcardsDeck';
import { CurrencyPair, Timeframe } from '../../types';
import { LiveInteractiveCandleChart } from './LiveInteractiveCandleChart';
import {
  INITIAL_MARKETS_DATA,
  computeRealChartTradeParams,
  fetchPairLiveCandleSnapshot,
  getBrokerSpreadForPair,
  getPairSpecs,
  globalLiveStream,
  runLiveCandleBacktest,
} from '../../utils/liveMarketEngine';
import {
  formatDateInUserTz,
  formatTimeInUserTz,
  subscribeTimezoneChange,
} from '../../utils/timezonePreference';

const ACADEMY_PAIRS: CurrencyPair[] = [
  'EUR/USD',
  'GBP/USD',
  'XAU/USD',
  'USD/JPY',
  'US30',
  'BTC/USD',
];

const BEGINNER_GLOSSARY = [
  {
    term: 'Forex & Currency Pair',
    simple:
      'Forex is simply exchanging one currency for another (like turning USD into EUR). Every pair shows two currencies: the first is the Base you buy or sell, the second is the Quote price.',
    example: 'If EUR/USD is 1.1000, 1 Euro costs $1.10 USD. If you expect Euro to get stronger, you BUY. If weaker, you SELL.',
  },
  {
    term: 'Pip (Price Movement Unit)',
    simple:
      'A pip is how traders measure price movement. On most FX pairs (EUR/USD, GBP/USD), 1 pip is the 4th decimal (0.0001). On JPY pairs it is the 2nd decimal (0.01). On Gold it is $0.10.',
    example: 'EUR/USD moving from 1.1000 to 1.1020 is a 20-pip move.',
  },
  {
    term: 'Lot Size (Trade Size)',
    simple:
      'Lot size decides how much 1 pip is worth. Start with 0.01 (Micro Lot): 1 pip on EUR/USD ≈ $0.10 (about 13 KES). 0.10 Mini ≈ $1/pip. 1.00 Standard ≈ $10/pip.',
    example: 'On a 20-pip stop loss with 0.01 lot, your maximum loss is only $2.00.',
  },
  {
    term: 'Bid, Ask & Spread',
    simple:
      'Every broker shows two prices: SELL at Bid, BUY at Ask. The tiny gap between them is the Spread — that is the broker fee you pay when opening a trade.',
    example: 'Lower spreads (during London & New York) cost less than wide spreads during quiet rollover hours.',
  },
  {
    term: 'Leverage & Margin',
    simple:
      'Leverage lets a small deposit control a larger position, and Margin is the deposit temporarily locked while a trade is open. High leverage increases profit AND loss speed equally.',
    example: 'Never use leverage to bet big. Always size by your Stop Loss dollars ($2 max risk for beginners).',
  },
  {
    term: 'Stop Loss (SL) & Take Profit (TP)',
    simple:
      'Stop Loss automatically closes a losing trade at a small planned loss. Take Profit automatically banks your winning trade at your target price.',
    example: 'Risk $2 (SL) to make $6 (TP) = 1:3 Risk-to-Reward. Even winning 4 out of 10 trades still grows your account!',
  },
  {
    term: 'Candlesticks (OHLC)',
    simple:
      'One candle tells the price story for a time period (e.g., 15 minutes or 1 hour): Open (start), High (top wick), Low (bottom wick), and Close (finish).',
    example: 'Green candle = closed higher than it opened (buyers won). Red = closed lower (sellers won). Long wicks = rejection.',
  },
  {
    term: 'BOS, FVG & Liquidity Sweep',
    simple:
      'BOS (Break of Structure) confirms the trend broke a key high/low. FVG (Fair Value Gap) is a fast gap price often revisits. Liquidity Sweep is a fake spike past highs/lows that hunts retail stops before reversing.',
    example: 'Wait for the sweep and displacement close first — never chase the very tip of a giant candle.',
  },
];

function badgeForOutcome(outcome: 'TP2_WIN' | 'TP1_BE_SAVE' | 'SL_LOSS' | 'OPEN') {
  if (outcome === 'TP2_WIN') return { label: 'TP2 Win', cls: 'bg-emerald-500/15 border-emerald-500/35 text-[#00C261]' };
  if (outcome === 'TP1_BE_SAVE') return { label: 'TP1 + BE', cls: 'bg-sky-500/15 border-sky-500/35 text-sky-300' };
  if (outcome === 'SL_LOSS') return { label: 'SL Loss', cls: 'bg-rose-500/15 border-rose-500/35 text-rose-300' };
  return { label: 'Open', cls: 'bg-amber-500/15 border-amber-500/35 text-amber-300' };
}

export const FxAcademyInteractiveTools: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chart' | 'basics' | 'anatomy' | 'trends' | 'samples'>('chart');
  const [selectedPair, setSelectedPair] = useState<CurrencyPair>('EUR/USD');
  const [selectedTf, setSelectedTf] = useState<Timeframe>('H1');
  const [selectedPart, setSelectedPart] = useState<string>('upper-wick');
  const [streamState, setStreamState] = useState(() => globalLiveStream.getState());
  const [liveOverrideBars, setLiveOverrideBars] = useState<
    Array<{ time: number; open: number; high: number; low: number; close: number }> | null
  >(null);
  const [tzTick, setTzTick] = useState<number>(0);

  // Interactive Beginner Pip & Lot Calculator state
  const [calcBalance, setCalcBalance] = useState<number>(100);
  const [calcRiskPct, setCalcRiskPct] = useState<number>(2);
  const [calcSlPips, setCalcSlPips] = useState<number>(20);
  const [calcTpPips, setCalcTpPips] = useState<number>(60);

  useEffect(() => {
    let lastPush = 0;
    const unsub = globalLiveStream.subscribe((next) => {
      if (document.hidden) return;
      const now = Date.now();
      if (now - lastPush >= 4000) {
        lastPush = now;
        setStreamState(next);
      }
    });
    const unsubTz = subscribeTimezoneChange(() => setTzTick((n) => n + 1));
    return () => {
      unsub();
      unsubTz();
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchPairLiveCandleSnapshot(selectedPair, selectedTf)
      .then((snap) => {
        if (active && snap?.candles && snap.candles.length >= 15) {
          setLiveOverrideBars(snap.candles);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedPair, selectedTf]);

  const activeMarket = useMemo(() => {
    return (
      streamState.markets.find((m) => m.pair === selectedPair) ||
      INITIAL_MARKETS_DATA.find((m) => m.pair === selectedPair) ||
      INITIAL_MARKETS_DATA[0]
    );
  }, [streamState.markets, selectedPair]);

  const specs = useMemo(() => getPairSpecs(selectedPair), [selectedPair]);

  const liveBars = useMemo(() => {
    if (liveOverrideBars && liveOverrideBars.length >= 15) return liveOverrideBars;
    if (selectedTf === 'H1' && activeMarket.h1Candles && activeMarket.h1Candles.length >= 15) {
      return activeMarket.h1Candles;
    }
    return activeMarket.candles || [];
  }, [liveOverrideBars, selectedTf, activeMarket]);

  const liveTrade = useMemo(() => {
    return computeRealChartTradeParams({
      targetPair: selectedPair,
      targetTf: selectedTf,
      targetBroker: 'fxpesa',
      price: activeMarket.price,
      ema20: activeMarket.ema20,
      ema50: activeMarket.ema50,
      rsi: activeMarket.rsi,
      atrPips: activeMarket.atrPips,
      candles: liveBars,
      h1Candles: activeMarket.h1Candles,
    });
  }, [selectedPair, selectedTf, activeMarket, liveBars]);

  // Real latest closed candle for Candle Anatomy tab
  const realLatestCandle = useMemo(() => {
    const arr = activeMarket.h1Candles && activeMarket.h1Candles.length >= 2 ? activeMarket.h1Candles : liveBars;
    const c = arr[arr.length - 2] || arr[arr.length - 1];
    if (!c) return null;
    const isBull = c.close >= c.open;
    const bodyPips = Math.abs(c.close - c.open) * specs.pipMultiplier;
    const upperWick = (c.high - Math.max(c.open, c.close)) * specs.pipMultiplier;
    const lowerWick = (Math.min(c.open, c.close) - c.low) * specs.pipMultiplier;
    return { ...c, isBull, bodyPips, upperWick, lowerWick };
  }, [activeMarket.h1Candles, liveBars, specs.pipMultiplier]);

  // Real multi-pair trend classification for Live Trends tab
  const realTrends = useMemo(() => {
    return streamState.markets.map((m) => {
      const gapPct = m.ema50 > 0 ? ((m.ema20 - m.ema50) / m.ema50) * 100 : 0;
      const state: 'UPTREND' | 'DOWNTREND' | 'RANGE' =
        m.ema20 > m.ema50 && Math.abs(gapPct) >= 0.03
          ? 'UPTREND'
          : m.ema20 < m.ema50 && Math.abs(gapPct) >= 0.03
          ? 'DOWNTREND'
          : 'RANGE';
      return { market: m, state, gapPct };
    });
  }, [streamState.markets]);

  // Real historical setup samples scanned across all 6 academy pairs
  const realSampleCards = useMemo(() => {
    return ACADEMY_PAIRS.map((pair) => {
      const m =
        streamState.markets.find((x) => x.pair === pair) ||
        INITIAL_MARKETS_DATA.find((x) => x.pair === pair)!;
      const bars = m.h1Candles && m.h1Candles.length >= 45 ? m.h1Candles : m.candles;
      const bt = runLiveCandleBacktest({
        pair,
        candles: bars,
        h1Candles: m.h1Candles,
        atrPips: m.atrPips,
        brokerSpread: getBrokerSpreadForPair(pair, 'fxpesa'),
      });
      return { pair, market: m, bt, decimals: getPairSpecs(pair).decimals };
    });
  }, [streamState.markets]);

  // Beginner calculator outputs
  const riskUsd = Math.max(0.5, (calcBalance * calcRiskPct) / 100);
  const pipValPerStandardLot = specs.isJpy ? 9.1 : specs.isGold ? 10 : specs.isIndex ? 1 : 10;
  const recommendedLot = Math.max(
    0.01,
    Number((riskUsd / Math.max(1, calcSlPips * pipValPerStandardLot)).toFixed(2))
  );
  const potentialRewardUsd = Number((riskUsd * (calcTpPips / Math.max(1, calcSlPips))).toFixed(2));
  const rrRatio = (calcTpPips / Math.max(1, calcSlPips)).toFixed(1);

  void tzTick;

  return (
    <div className="space-y-6 tabular-nums">
      {/* Header Bar + 5 Full Pillar 01 Tabs */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0C1220] border border-slate-800/80 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#D4AF37]">
              <CandlestickChart className="w-4 h-4" />
              <span>Pillar 01 · Independent Beginner-to-Pro Academy</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Real Chart Academy, Basics &amp; Live Samples
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Learn directly on real live OHLC market candles — zero cartoon fake charts. Explore real trend structures, past closed trade samples, live pip math, and candle anatomy.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-slate-800/70">
          {([
            { id: 'chart', label: 'Real Chart Lab', icon: <Activity className="w-3.5 h-3.5" /> },
            { id: 'basics', label: 'Basics & Pip Math', icon: <Calculator className="w-3.5 h-3.5" /> },
            { id: 'anatomy', label: 'Candle Anatomy', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'trends', label: 'Live Trends', icon: <TrendingUp className="w-3.5 h-3.5" /> },
            { id: 'samples', label: 'Real Trade Samples', icon: <History className="w-3.5 h-3.5" /> },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition inline-flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#D4AF37] text-black'
                  : 'bg-[#070A11] text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1 (DEFAULT): LIVE REAL CHART LAB */}
      {activeTab === 'chart' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0C1220] border border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-1.5 flex-wrap">
              {ACADEMY_PAIRS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setSelectedPair(p);
                    setLiveOverrideBars(null);
                  }}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg border transition whitespace-nowrap ${
                    selectedPair === p
                      ? 'bg-[#D4AF37]/15 border-[#D4AF37]/50 text-[#F3D36B] font-semibold'
                      : 'bg-[#070A11] border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {(['M15', 'H1', 'H4'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    setSelectedTf(tf);
                    setLiveOverrideBars(null);
                  }}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg border transition ${
                    selectedTf === tf
                      ? 'bg-[#00C261]/15 border-[#00C261]/50 text-[#00C261] font-semibold'
                      : 'bg-[#070A11] border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <LiveInteractiveCandleChart
            pair={selectedPair}
            timeframe={selectedTf}
            candles={liveBars}
            livePrice={activeMarket.price}
            ema20={activeMarket.ema20}
            ema50={activeMarket.ema50}
            entryPrice={liveTrade.entryPrice}
            stopLoss={liveTrade.stopLoss}
            tp1={liveTrade.tp1}
            tp2={liveTrade.tp2}
            direction={liveTrade.direction}
            change24hPct={activeMarket.change24hPct}
            lotSize={liveTrade.lotSize}
            riskUsd={liveTrade.actualRiskUsd}
            broker="fxpesa"
            brokerSpread={getBrokerSpreadForPair(selectedPair, 'fxpesa')}
            executionReadiness={liveTrade.executionReadiness}
            executionReadinessReason={liveTrade.executionReadinessReason}
            bosAnalysis={activeMarket.bosAnalysis}
            onCandlePriceChange={() => {}}
            onResetToLiveStream={() => {}}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
            <div className="p-4 rounded-xl bg-[#070A11] border border-slate-800/80 space-y-1">
              <span className="font-mono text-[11px] font-semibold text-sky-300 block">
                Step 1 · Check Trend Direction
              </span>
              <p className="text-slate-300">
                {activeMarket.ema20 > activeMarket.ema50
                  ? `${selectedPair} is in an uptrend right now (20 EMA ${activeMarket.ema20.toFixed(specs.decimals)} above 50 EMA ${activeMarket.ema50.toFixed(specs.decimals)}). Focus on BUY pullbacks.`
                  : `${selectedPair} is in a downtrend right now (20 EMA ${activeMarket.ema20.toFixed(specs.decimals)} below 50 EMA ${activeMarket.ema50.toFixed(specs.decimals)}). Focus on SELL rallies.`}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#070A11] border border-slate-800/80 space-y-1">
              <span className="font-mono text-[11px] font-semibold text-[#D4AF37] block">
                Step 2 · Planned Levels on Screen
              </span>
              <p className="text-slate-300 font-mono">
                {liveTrade.direction} @ <strong className="text-white">{liveTrade.entryPrice}</strong> · SL{' '}
                <strong className="text-rose-400">{liveTrade.stopLoss}</strong> · TP2{' '}
                <strong className="text-[#00C261]">{liveTrade.tp2}</strong> ({liveTrade.riskReward})
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#070A11] border border-slate-800/80 space-y-1">
              <span className="font-mono text-[11px] font-semibold text-[#00C261] block">
                Step 3 · Beginner Verdict
              </span>
              <p className="text-slate-300">{liveTrade.executionReadinessReason || 'Check RSI and wait for a clean close near EMA 20 before entering.'}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BEGINNER BASICS, GLOSSARY & LIVE PIP/LOT CALCULATOR */}
      {activeTab === 'basics' && (
        <div className="space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0C1220] border border-slate-800/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Interactive Beginner Risk &amp; Lot Size Calculator
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Change your account balance and stop loss to see the exact safe lot size for {selectedPair}.
                </p>
              </div>
              <select
                value={selectedPair}
                onChange={(e) => setSelectedPair(e.target.value as CurrencyPair)}
                className="min-h-[36px] px-3 rounded-lg bg-[#070A11] border border-slate-800 text-xs font-mono text-white outline-none"
              >
                {ACADEMY_PAIRS.map((p) => (
                  <option key={p} value={p} className="bg-[#0C1220]">
                    {p} (Live {streamState.markets.find((m) => m.pair === p)?.price ?? ''})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
              <label className="space-y-1">
                <span className="text-slate-400 block">Account Balance ($)</span>
                <input
                  type="number"
                  min={10}
                  value={calcBalance}
                  onChange={(e) => setCalcBalance(Math.max(10, Number(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#D4AF37] text-white outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 block">Risk Per Trade (%)</span>
                <input
                  type="number"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={calcRiskPct}
                  onChange={(e) => setCalcRiskPct(Math.max(0.5, Math.min(10, Number(e.target.value) || 1)))}
                  className="w-full px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#D4AF37] text-white outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 block">Stop Loss (Pips)</span>
                <input
                  type="number"
                  min={5}
                  value={calcSlPips}
                  onChange={(e) => setCalcSlPips(Math.max(5, Number(e.target.value) || 10))}
                  className="w-full px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#D4AF37] text-white outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 block">Take Profit (Pips)</span>
                <input
                  type="number"
                  min={5}
                  value={calcTpPips}
                  onChange={(e) => setCalcTpPips(Math.max(5, Number(e.target.value) || 10))}
                  className="w-full px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800 focus:border-[#D4AF37] text-white outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 font-mono text-xs">
              <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Max Loss ($)</span>
                <strong className="text-lg text-rose-400">${riskUsd.toFixed(2)}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Safe Lot Size</span>
                <strong className="text-lg text-[#D4AF37]">{recommendedLot.toFixed(2)} lots</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Potential Profit</span>
                <strong className="text-lg text-[#00C261]">+${potentialRewardUsd.toFixed(2)}</strong>
              </div>
              <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800">
                <span className="text-slate-500 block text-[11px]">Risk : Reward</span>
                <strong className="text-lg text-white">1 : {rrRatio}</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BEGINNER_GLOSSARY.map((item) => (
              <div
                key={item.term}
                className="p-5 rounded-2xl bg-[#0C1220] border border-slate-800/80 space-y-2"
              >
                <h4 className="text-sm sm:text-base font-semibold text-white">{item.term}</h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{item.simple}</p>
                <p className="text-xs font-mono text-[#D4AF37] pt-1.5 border-t border-slate-800/70">
                  Example: <span className="text-slate-300 font-sans">{item.example}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CANDLE ANATOMY PAIRED WITH REAL LATEST CLOSED H1 CANDLE */}
      {activeTab === 'anatomy' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0C1220] border border-slate-800/80 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 flex justify-center p-5 rounded-2xl bg-[#070A11] border border-slate-800">
              {realLatestCandle ? (
                <svg width="240" height="300" viewBox="0 0 240 300" className="select-none">
                  <line
                    x1="100"
                    y1="26"
                    x2="100"
                    y2="274"
                    stroke={realLatestCandle.isBull ? '#00C261' : '#F43F5E'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <rect
                    x="58"
                    y="90"
                    width="84"
                    height="120"
                    rx="6"
                    fill={realLatestCandle.isBull ? '#00C261' : '#F43F5E'}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    className="cursor-pointer"
                    onClick={() => setSelectedPart('body')}
                  />
                  <circle cx="100" cy="26" r="5" fill="#FACC15" className="cursor-pointer" onClick={() => setSelectedPart('high')} />
                  <text x="115" y="30" fill="#FACC15" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    H {realLatestCandle.high.toFixed(specs.decimals)}
                  </text>
                  <circle cx="100" cy="90" r="4" fill="#FFFFFF" className="cursor-pointer" onClick={() => setSelectedPart(realLatestCandle.isBull ? 'close' : 'open')} />
                  <text x="148" y="94" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    {realLatestCandle.isBull ? 'C' : 'O'} {(realLatestCandle.isBull ? realLatestCandle.close : realLatestCandle.open).toFixed(specs.decimals)}
                  </text>
                  <circle cx="100" cy="210" r="4" fill="#FFFFFF" className="cursor-pointer" onClick={() => setSelectedPart(realLatestCandle.isBull ? 'open' : 'close')} />
                  <text x="148" y="214" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    {realLatestCandle.isBull ? 'O' : 'C'} {(realLatestCandle.isBull ? realLatestCandle.open : realLatestCandle.close).toFixed(specs.decimals)}
                  </text>
                  <circle cx="100" cy="274" r="5" fill="#38BDF8" className="cursor-pointer" onClick={() => setSelectedPart('low')} />
                  <text x="115" y="278" fill="#38BDF8" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    L {realLatestCandle.low.toFixed(specs.decimals)}
                  </text>
                  <text x="10" y="60" fill="#94A3B8" fontSize="10" fontFamily="monospace" cursor="pointer" onClick={() => setSelectedPart('upper-wick')}>
                    Top Wick →
                  </text>
                  <text x="12" y="152" fill="#94A3B8" fontSize="10" fontFamily="monospace" cursor="pointer" onClick={() => setSelectedPart('body')}>
                    Body →
                  </text>
                  <text x="10" y="246" fill="#94A3B8" fontSize="10" fontFamily="monospace" cursor="pointer" onClick={() => setSelectedPart('lower-wick')}>
                    Low Wick →
                  </text>
                </svg>
              ) : (
                <span className="text-xs font-mono text-slate-500">Syncing real H1 candle...</span>
              )}
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#00C261] font-semibold block">
                    Live Real Candle Anatomy · Last Closed H1 Bar
                  </span>
                  <h3 className="text-lg font-bold text-white">{selectedPair}</h3>
                </div>
                <select
                  value={selectedPair}
                  onChange={(e) => setSelectedPair(e.target.value as CurrencyPair)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#070A11] border border-slate-800 text-xs font-mono text-white outline-none"
                >
                  {ACADEMY_PAIRS.map((p) => (
                    <option key={p} value={p} className="bg-[#0C1220]">{p}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'upper-wick', label: 'Upper Wick' },
                  { id: 'body', label: 'Real Body' },
                  { id: 'lower-wick', label: 'Lower Wick' },
                  { id: 'high', label: 'High' },
                  { id: 'low', label: 'Low' },
                  { id: 'open', label: 'Open' },
                  { id: 'close', label: 'Close' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPart(p.id)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold transition border ${
                      selectedPart === p.id
                        ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                        : 'bg-[#070A11] text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#070A11] border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
                {selectedPart === 'upper-wick' && (
                  <p>
                    <strong className="text-[#D4AF37]">Upper Wick ({realLatestCandle?.upperWick.toFixed(1) ?? '—'} pips on this real candle):</strong> Shows how high buyers pushed before sellers shoved price back down. Long top wicks warn against buying.
                  </p>
                )}
                {selectedPart === 'body' && (
                  <p>
                    <strong className="text-[#00C261]">Real Body ({realLatestCandle?.bodyPips.toFixed(1) ?? '—'} pips on this real candle):</strong> Distance between Open and Close. A large solid body proves real conviction — small bodies mean indecision.
                  </p>
                )}
                {selectedPart === 'lower-wick' && (
                  <p>
                    <strong className="text-sky-300">Lower Wick ({realLatestCandle?.lowerWick.toFixed(1) ?? '—'} pips on this real candle):</strong> Shows how low sellers pushed before buyers stepped in. Long bottom wicks at support show buyer absorption.
                  </p>
                )}
                {(selectedPart === 'high' || selectedPart === 'low' || selectedPart === 'open' || selectedPart === 'close') && (
                  <p>
                    <strong className="text-white uppercase">{selectedPart}:</strong> One of the 4 exact OHLC prices printed on this real {selectedPair} H1 bar ({realLatestCandle ? formatTimeInUserTz(realLatestCandle.time * 1000, false) : '—'}). Every indicator, trendline, and Stop Loss uses these 4 numbers.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LIVE MARKET TRENDS (REPLACES FAKE 6-CANDLE TREND DRAWINGS) */}
      {activeTab === 'trends' && (
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-400">
            Click any live market below to open its <strong className="text-white">real candlestick chart</strong> and practice spotting Higher Highs, Lower Lows, and Consolidation directly on real prices.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {realTrends.map(({ market, state }) => {
              const sp = getPairSpecs(market.pair);
              const badgeCls =
                state === 'UPTREND'
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-[#00C261]'
                  : state === 'DOWNTREND'
                  ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-300';
              return (
                <button
                  key={market.pair}
                  type="button"
                  onClick={() => {
                    setSelectedPair(market.pair);
                    setActiveTab('chart');
                  }}
                  className="p-4 rounded-2xl bg-[#0C1220] border border-slate-800/80 hover:border-[#D4AF37]/50 text-left space-y-2 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-white">{market.pair}</span>
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-semibold inline-flex items-center gap-1 ${badgeCls}`}>
                      {state === 'UPTREND' && <TrendingUp className="w-3 h-3" />}
                      {state === 'DOWNTREND' && <TrendingDown className="w-3 h-3" />}
                      {state === 'RANGE' && <Layers className="w-3 h-3" />}
                      <span>{state}</span>
                    </span>
                  </div>
                  <div className="text-xs font-mono text-slate-300 flex items-center justify-between">
                    <span>Price: <strong className="text-white">{market.price.toFixed(sp.decimals)}</strong></span>
                    <span className="text-slate-500">RSI {market.rsi.toFixed(1)}</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#D4AF37] inline-flex items-center gap-1">
                    <span>Open Real Chart</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: REAL HISTORICAL TRADE SAMPLES (REPLACES FAKE PATTERN CARDS) */}
      {activeTab === 'samples' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {realSampleCards.map(({ pair, bt, decimals }) => (
            <div
              key={pair}
              className="p-5 rounded-2xl bg-[#0C1220] border border-slate-800/80 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-white font-mono">{pair}</h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    {bt.sampleTrades} closed H1 trades · {bt.sampleTrades > 0 ? `${bt.tp1WinRatePct}% TP1+` : 'Selective window'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPair(pair);
                    setActiveTab('chart');
                  }}
                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#F3D36B] hover:text-black border border-[#D4AF37]/40 text-xs font-mono font-semibold inline-flex items-center gap-1 transition"
                >
                  <span>Real Chart</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {!bt.recentSignals || bt.recentSignals.length === 0 ? (
                <p className="text-xs text-slate-500 font-mono">
                  No breakout triggers closed in this H1 window.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {bt.recentSignals.slice(-4).reverse().map((sig, idx) => {
                    const badge = badgeForOutcome(sig.outcome);
                    return (
                      <div
                        key={`${pair}-${sig.time}-${idx}`}
                        className="px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800/70 flex items-center justify-between gap-2 text-[11px] font-mono"
                      >
                        <div>
                          <span className={sig.direction === 'BUY' ? 'text-[#00C261] font-bold' : 'text-rose-400 font-bold'}>
                            {sig.direction}
                          </span>
                          <span className="text-slate-200 ml-1.5">@ {sig.price.toFixed(decimals)}</span>
                          <span className="text-slate-500 ml-2">
                            {formatDateInUserTz(sig.time * 1000)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className={sig.rMultiple >= 0 ? 'text-[#00C261]' : 'text-rose-400'}>
                            {sig.outcome === 'OPEN' ? 'Open' : `${sig.rMultiple >= 0 ? '+' : ''}${sig.rMultiple.toFixed(2)}R`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <TermFlashcardsDeck />
    </div>
  );
};
