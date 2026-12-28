import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair, PillarLesson, Timeframe } from '../../types';
import { CandlestickVisualizer, CandleData } from './CandlestickVisualizer';
import { LiveInteractiveCandleChart } from '../tools/LiveInteractiveCandleChart';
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
import {
  Activity,
  BookOpen,
  CandlestickChart,
  History,
  Layers,
} from 'lucide-react';

interface LessonCandleIllustrationProps {
  lesson: PillarLesson;
}

const SAMPLE_PAIRS: CurrencyPair[] = ['EUR/USD', 'GBP/USD', 'XAU/USD', 'USD/JPY', 'BTC/USD'];

function detectLessonPair(lesson: PillarLesson): CurrencyPair {
  const txt = `${lesson.title} ${lesson.summary} ${lesson.concept} ${lesson.realWorldExample?.pair || ''}`.toLowerCase();
  if (txt.includes('gold') || txt.includes('xau') || txt.includes('cpi') || txt.includes('nfp')) return 'XAU/USD';
  if (txt.includes('btc') || txt.includes('bitcoin')) return 'BTC/USD';
  if (txt.includes('eth') || txt.includes('ethereum')) return 'ETH/USD';
  if (txt.includes('jpy') || txt.includes('tokyo') || txt.includes('asian')) return 'USD/JPY';
  if (txt.includes('gbp') || txt.includes('tower') || txt.includes('london') || txt.includes('judas')) return 'GBP/USD';
  if (txt.includes('cad') || txt.includes('oil')) return 'USD/CAD';
  if (txt.includes('aud')) return 'AUD/USD';
  if (txt.includes('chf')) return 'USD/CHF';
  return 'EUR/USD';
}

function outcomeBadgeMeta(outcome: 'TP2_WIN' | 'TP1_BE_SAVE' | 'SL_LOSS' | 'OPEN') {
  if (outcome === 'TP2_WIN') {
    return { label: 'TP2 Win', cls: 'bg-emerald-500/15 border-emerald-500/35 text-[#00C261]' };
  }
  if (outcome === 'TP1_BE_SAVE') {
    return { label: 'TP1 + BE', cls: 'bg-sky-500/15 border-sky-500/35 text-sky-300' };
  }
  if (outcome === 'SL_LOSS') {
    return { label: 'SL Loss', cls: 'bg-rose-500/15 border-rose-500/35 text-rose-300' };
  }
  return { label: 'Open', cls: 'bg-amber-500/15 border-amber-500/35 text-amber-300' };
}

export const LessonCandleIllustration: React.FC<LessonCandleIllustrationProps> = ({ lesson }) => {
  // Default to REAL live market chart — never pretend cartoons by default
  const [viewMode, setViewMode] = useState<'live' | 'proof' | 'candles'>('live');
  const [selectedPair, setSelectedPair] = useState<CurrencyPair>(() => detectLessonPair(lesson));
  const [selectedTf, setSelectedTf] = useState<Timeframe>('H1');
  const [streamState, setStreamState] = useState(() => globalLiveStream.getState());
  const [tzTick, setTzTick] = useState<number>(0);
  const [isLoadingBars, setIsLoadingBars] = useState<boolean>(false);
  const [liveCandlesOverride, setLiveCandlesOverride] = useState<
    Array<{ time: number; open: number; high: number; low: number; close: number }> | null
  >(null);

  useEffect(() => {
    setSelectedPair(detectLessonPair(lesson));
    setLiveCandlesOverride(null);
  }, [lesson.id]);

  useEffect(() => {
    const unsub = globalLiveStream.subscribe((next) => setStreamState(next));
    const unsubTz = subscribeTimezoneChange(() => setTzTick((n) => n + 1));
    return () => {
      unsub();
      unsubTz();
    };
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoadingBars(true);
    fetchPairLiveCandleSnapshot(selectedPair, selectedTf)
      .then((snap) => {
        if (active && snap?.candles && snap.candles.length >= 15) {
          setLiveCandlesOverride(snap.candles);
        }
      })
      .catch(() => {
        // gracefully keep cached stream bars
      })
      .finally(() => {
        if (active) setIsLoadingBars(false);
      });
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
    if (liveCandlesOverride && liveCandlesOverride.length >= 15) return liveCandlesOverride;
    if (selectedTf === 'H1' && activeMarket.h1Candles && activeMarket.h1Candles.length >= 15) {
      return activeMarket.h1Candles;
    }
    return activeMarket.candles || [];
  }, [liveCandlesOverride, selectedTf, activeMarket]);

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

  // Real historical walk-forward proof computed directly on the live bars
  const realBacktest = useMemo(() => {
    return runLiveCandleBacktest({
      pair: selectedPair,
      candles: liveBars,
      h1Candles: activeMarket.h1Candles,
      atrPips: activeMarket.atrPips,
      brokerSpread: getBrokerSpreadForPair(selectedPair, 'fxpesa'),
    });
  }, [selectedPair, liveBars, activeMarket.h1Candles, activeMarket.atrPips]);

  // Plain-English breakdown of the actual real bars shown right now
  const realChartRead = useMemo(() => {
    const recent = liveBars.slice(-24);
    const high = recent.length > 0 ? Math.max(...recent.map((c) => c.high)) : activeMarket.price;
    const low = recent.length > 0 ? Math.min(...recent.map((c) => c.low)) : activeMarket.price;
    const rangePips = Math.round((high - low) * specs.pipMultiplier);
    const last = liveBars[liveBars.length - 1];
    const lastBodyPips = last ? Math.abs(last.close - last.open) * specs.pipMultiplier : 0;
    const lastUpperWick = last ? (last.high - Math.max(last.open, last.close)) * specs.pipMultiplier : 0;
    const lastLowerWick = last ? (Math.min(last.open, last.close) - last.low) * specs.pipMultiplier : 0;
    const trendPhrase =
      activeMarket.ema20 > activeMarket.ema50
        ? 'Uptrend: 20 EMA is above 50 EMA, so buyers control the bigger wave. Look for dips/pullbacks instead of chasing tops.'
        : activeMarket.ema20 < activeMarket.ema50
        ? 'Downtrend: 20 EMA is below 50 EMA, so sellers lead the bigger wave. Look for pullbacks upward before selling.'
        : 'Sideways / Flat: 20 EMA and 50 EMA are tangled. Wait for a clear breakout close before risking money.';
    const rsiPhrase =
      activeMarket.rsi >= 68
        ? `RSI ${activeMarket.rsi.toFixed(1)} — Stretched high (overbought zone). Entering a fresh BUY here risks an immediate pullback.`
        : activeMarket.rsi <= 32
        ? `RSI ${activeMarket.rsi.toFixed(1)} — Stretched low (oversold zone). Selling here risks a sudden bounce.`
        : `RSI ${activeMarket.rsi.toFixed(1)} — Healthy mid-zone with room to move before exhaustion.`;
    const candleStory = last
      ? lastUpperWick > lastBodyPips * 1.5 && lastUpperWick > lastLowerWick
        ? `Latest candle has a long top wick (${lastUpperWick.toFixed(1)} pips) — sellers pushed back against higher prices.`
        : lastLowerWick > lastBodyPips * 1.5 && lastLowerWick > lastUpperWick
        ? `Latest candle has a long bottom wick (${lastLowerWick.toFixed(1)} pips) — buyers absorbed lower prices.`
        : last.close >= last.open
        ? `Latest candle closed bullish (green body ${lastBodyPips.toFixed(1)} pips) — buyers held control into the close.`
        : `Latest candle closed bearish (red body ${lastBodyPips.toFixed(1)} pips) — sellers held control into the close.`
      : 'Syncing latest candle...';

    return {
      barCount: liveBars.length,
      high,
      low,
      rangePips,
      trendPhrase,
      rsiPhrase,
      candleStory,
      firstDate: liveBars[0] ? formatDateInUserTz(liveBars[0].time * 1000) : '',
      lastDate: last ? `${formatDateInUserTz(last.time * 1000)} ${formatTimeInUserTz(last.time * 1000, false)}` : '',
    };
  }, [liveBars, activeMarket, specs.pipMultiplier]);

  // Optional simplified concept blueprint (clearly labeled as schematic study diagram)
  const candleSetup = useMemo((): {
    topicTag: string;
    candles: CandleData[];
    trendType: 'bullish' | 'bearish' | 'reversal' | 'range';
    entry?: number;
    sl?: number;
    tp?: number;
    resistance?: number;
    support?: number;
    fvgZone?: { top: number; bottom: number; label: string };
    trendline?: { startIndex: number; startPrice: number; endIndex: number; endPrice: number; label?: string };
    fibLevels?: { level: number; price: number; label: string }[];
  } => {
    const text = `${lesson.title} ${lesson.summary} ${lesson.concept}`.toLowerCase();

    if (text.includes('cpi') || text.includes('nfp') || text.includes('rate decision') || text.includes('news') || text.includes('calendar')) {
      return {
        topicTag: 'News Spike & Retest Schematic',
        trendType: 'reversal',
        resistance: 3966.0,
        support: 3934.0,
        entry: 3944.0,
        sl: 3967.5,
        tp: 3912.0,
        candles: [
          { id: 1, open: 3949.0, high: 3953.0, low: 3946.5, close: 3951.0, label: 'Quiet Pre-News' },
          { id: 2, open: 3951.0, high: 3954.0, low: 3948.0, close: 3950.0, label: 'Wait 15m' },
          { id: 3, open: 3950.0, high: 3966.0, low: 3934.0, close: 3943.0, label: 'Whipsaw', annotation: 'No Trade', annotationType: 'warning' },
          { id: 4, open: 3943.0, high: 3952.0, low: 3938.0, close: 3940.0, label: 'Direction Set' },
          { id: 5, open: 3940.0, high: 3945.5, low: 3939.0, close: 3944.0, label: 'Retest', annotation: 'Confirmed Sell', annotationType: 'entry' },
          { id: 6, open: 3944.0, high: 3944.5, low: 3912.0, close: 3915.0, label: 'Drop', annotation: 'TP', annotationType: 'tp' },
        ],
      };
    }

    if (text.includes('fib') || text.includes('ote') || text.includes('golden pocket')) {
      return {
        topicTag: 'Fibonacci Golden Pocket Schematic',
        trendType: 'bullish',
        entry: 1.3638,
        sl: 1.3610,
        tp: 1.3720,
        fibLevels: [
          { level: 0.0, price: 1.3695, label: '0.0 High' },
          { level: 0.618, price: 1.3646, label: '0.618' },
          { level: 0.705, price: 1.3638, label: '0.705 OTE' },
          { level: 0.786, price: 1.3631, label: '0.786' },
          { level: 1.0, price: 1.3615, label: '1.0 Low' },
        ],
        candles: [
          { id: 1, open: 1.3618, high: 1.3652, low: 1.3615, close: 1.3648, label: 'Low (1.0)' },
          { id: 2, open: 1.3648, high: 1.3695, low: 1.3645, close: 1.3690, label: 'High (0.0)' },
          { id: 3, open: 1.3690, high: 1.3692, low: 1.3656, close: 1.3660, label: 'Pullback' },
          { id: 4, open: 1.3660, high: 1.3662, low: 1.3632, close: 1.3640, label: '0.705 Zone', annotation: 'Buy OTE', annotationType: 'entry' },
          { id: 5, open: 1.3640, high: 1.3688, low: 1.3638, close: 1.3682, label: 'Push' },
          { id: 6, open: 1.3682, high: 1.3724, low: 1.3679, close: 1.3720, label: 'Extension', annotation: 'TP', annotationType: 'tp' },
        ],
      };
    }

    if (text.includes('fvg') || text.includes('imbalance') || text.includes('gap') || text.includes('order block') || text.includes('silver bullet')) {
      return {
        topicTag: 'Imbalance / Order Block Schematic',
        trendType: 'bullish',
        fvgZone: { top: 3960.0, bottom: 3948.0, label: 'Buy Zone (FVG / OB)' },
        entry: 3955.0,
        sl: 3945.5,
        tp: 3979.0,
        candles: [
          { id: 1, open: 3938.0, high: 3948.0, low: 3936.5, close: 3946.0, label: 'Candle 1' },
          { id: 2, open: 3946.0, high: 3968.0, low: 3945.5, close: 3966.5, label: 'Displacement' },
          { id: 3, open: 3966.5, high: 3972.0, low: 3960.0, close: 3969.0, label: 'Candle 3' },
          { id: 4, open: 3969.0, high: 3969.5, low: 3953.5, close: 3955.0, label: 'Retest 50%', annotation: 'Buy Zone', annotationType: 'entry' },
          { id: 5, open: 3955.0, high: 3970.0, low: 3954.0, close: 3968.0, label: 'Bounce' },
          { id: 6, open: 3968.0, high: 3981.0, low: 3966.5, close: 3979.0, label: 'Target', annotation: 'TP', annotationType: 'tp' },
        ],
      };
    }

    if (text.includes('sweep') || text.includes('liquidity') || text.includes('tower') || text.includes('reversal') || text.includes('choch')) {
      return {
        topicTag: 'Liquidity Sweep & Reversal Schematic',
        trendType: 'reversal',
        resistance: 1.1282,
        entry: 1.1267,
        sl: 1.1294,
        tp: 1.1210,
        candles: [
          { id: 1, open: 1.1252, high: 1.1280, low: 1.1248, close: 1.1276, label: 'High 1' },
          { id: 2, open: 1.1276, high: 1.1282, low: 1.1258, close: 1.1262, label: 'High 2' },
          { id: 3, open: 1.1262, high: 1.1292, low: 1.1260, close: 1.1268, label: 'Stop Hunt', annotation: 'Sweep', annotationType: 'sweep' },
          { id: 4, open: 1.1268, high: 1.1270, low: 1.1235, close: 1.1238, label: 'Shift Down' },
          { id: 5, open: 1.1238, high: 1.1267, low: 1.1236, close: 1.1265, label: 'Retest', annotation: 'Sell', annotationType: 'entry' },
          { id: 6, open: 1.1265, high: 1.1268, low: 1.1210, close: 1.1215, label: 'Target', annotation: 'TP', annotationType: 'tp' },
        ],
      };
    }

    return {
      topicTag: 'Trend Pullback & Risk Geometry Schematic',
      trendType: 'bullish',
      trendline: { startIndex: 0, startPrice: 1.1225, endIndex: 4, endPrice: 1.1267, label: 'Trend Support' },
      entry: 1.1267,
      sl: 1.1251,
      tp: 1.1319,
      candles: [
        { id: 1, open: 1.1230, high: 1.1248, low: 1.1225, close: 1.1245, label: 'Low 1' },
        { id: 2, open: 1.1245, high: 1.1272, low: 1.1242, close: 1.1268, label: 'Push Up' },
        { id: 3, open: 1.1268, high: 1.1276, low: 1.1252, close: 1.1255, label: 'Pullback' },
        { id: 4, open: 1.1255, high: 1.1290, low: 1.1253, close: 1.1286, label: 'Higher High' },
        { id: 5, open: 1.1286, high: 1.1288, low: 1.1265, close: 1.1267, label: '20 EMA Dip', annotation: 'Buy', annotationType: 'entry' },
        { id: 6, open: 1.1267, high: 1.1322, low: 1.1265, close: 1.1319, label: 'Target', annotation: 'TP', annotationType: 'tp' },
      ],
    };
  }, [lesson]);

  void tzTick;

  return (
    <div className="space-y-3 tabular-nums">
      {/* Header + 3 Tabs (Real Market Chart DEFAULT!) */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="space-y-0.5">
          <span className="text-xs font-mono font-bold uppercase text-[#00C261] flex items-center gap-1.5">
            <Layers className="w-4 h-4" />
            <span>
              {viewMode === 'live'
                ? `Real Market Chart · ${selectedPair} (${selectedTf} · ${realChartRead.barCount} Live Candles)`
                : viewMode === 'proof'
                ? `Real Past Setups · ${selectedPair} (${selectedTf})`
                : `Concept Diagram · ${candleSetup.topicTag}`}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setViewMode('live')}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 whitespace-nowrap ${
              viewMode === 'live'
                ? 'bg-[#00C261] text-black shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3 h-3" />
            <span>Real Chart</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('proof')}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 whitespace-nowrap ${
              viewMode === 'proof'
                ? 'bg-[#D4AF37] text-black shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-3 h-3" />
            <span>Real Samples ({realBacktest.sampleTrades})</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('candles')}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 whitespace-nowrap ${
              viewMode === 'candles'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CandlestickChart className="w-3 h-3" />
            <span>Diagram</span>
          </button>
        </div>
      </div>

      {/* Pair & Timeframe Selector for Real Chart & Real Samples */}
      {viewMode !== 'candles' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 flex-wrap">
            {SAMPLE_PAIRS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setSelectedPair(p);
                  setLiveCandlesOverride(null);
                }}
                className={`px-2.5 py-1 rounded-lg border transition whitespace-nowrap ${
                  selectedPair === p
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/50 text-[#F3D36B] font-semibold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {isLoadingBars && (
              <span className="text-[10px] text-slate-500">Syncing real bars...</span>
            )}
            {(['M15', 'H1'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  setSelectedTf(tf);
                  setLiveCandlesOverride(null);
                }}
                className={`px-2.5 py-1 rounded-lg border transition ${
                  selectedTf === tf
                    ? 'bg-[#00C261]/15 border-[#00C261]/50 text-[#00C261] font-semibold'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1 (DEFAULT): REAL INTERACTIVE MARKET CHART + BEGINNER READING GUIDE */}
      {viewMode === 'live' && (
        <div className="space-y-3 p-4 rounded-2xl bg-[#070A11] border border-slate-800">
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

          {/* Plain-English Beginner Walkthrough of THESE REAL Candles */}
          <div className="p-4 rounded-xl bg-[#0C1220] border border-slate-800/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-[#D4AF37] font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>How a Beginner Reads This Real Chart ({selectedPair} · {selectedTf})</span>
              </span>
              <span className="text-slate-500">
                24-Bar Range: {realChartRead.low.toFixed(specs.decimals)} – {realChartRead.high.toFixed(specs.decimals)} ({realChartRead.rangePips} pips)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
              <div className="p-3 rounded-lg bg-[#070A11] border border-slate-800/70 space-y-1">
                <span className="text-[11px] font-mono text-sky-300 font-semibold block">
                  1. Trend Direction (EMA Lines)
                </span>
                <p className="text-slate-300">{realChartRead.trendPhrase}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#070A11] border border-slate-800/70 space-y-1">
                <span className="text-[11px] font-mono text-amber-300 font-semibold block">
                  2. Speed &amp; Stretch (RSI)
                </span>
                <p className="text-slate-300">{realChartRead.rsiPhrase}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#070A11] border border-slate-800/70 space-y-1">
                <span className="text-[11px] font-mono text-[#00C261] font-semibold block">
                  3. What Latest Candle Says
                </span>
                <p className="text-slate-300">{realChartRead.candleStory}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REAL HISTORICAL TRADE EXAMPLES FROM LIVE CANDLES */}
      {viewMode === 'proof' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <h4 className="font-semibold text-white">
                Actual {selectedTf} Breakout Examples on {selectedPair} (FXPesa Spread Included)
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {realBacktest.summary}
              </p>
            </div>
            {realBacktest.sampleTrades > 0 && (
              <div className="font-mono text-right">
                <span className="text-[#00C261] font-bold block">
                  {realBacktest.tp1WinRatePct}% TP1+ Hit Rate
                </span>
                <span className="text-slate-400 text-[11px]">
                  {realBacktest.sampleTrades} closed · Avg{' '}
                  {realBacktest.netExpectancyR >= 0 ? '+' : ''}
                  {realBacktest.netExpectancyR.toFixed(2)}R
                </span>
              </div>
            )}
          </div>

          {!realBacktest.recentSignals || realBacktest.recentSignals.length === 0 ? (
            <div className="p-5 rounded-xl bg-[#0C1220] border border-slate-800 text-xs font-mono text-slate-400">
              No breakout signals met the strict rule filter inside this {selectedTf} window on {selectedPair}. Try switching to another pair or timeframe above.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {realBacktest.recentSignals
                .slice(-9)
                .reverse()
                .map((sig, idx) => {
                  const badge = outcomeBadgeMeta(sig.outcome);
                  return (
                    <div
                      key={`${selectedPair}-${sig.time}-${idx}`}
                      className="p-3 rounded-xl bg-[#0C1220] border border-slate-800 flex items-center justify-between gap-2 text-xs font-mono"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-bold ${
                              sig.direction === 'BUY' ? 'text-[#00C261]' : 'text-rose-400'
                            }`}
                          >
                            {sig.direction}
                          </span>
                          <span className="text-white">@ {sig.price.toFixed(specs.decimals)}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                          {formatDateInUserTz(sig.time * 1000)}{' '}
                          {formatTimeInUserTz(sig.time * 1000, false)}
                        </span>
                      </div>
                      <div className="text-right shrink-0 space-y-0.5">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span
                          className={`block text-[10px] font-semibold ${
                            sig.outcome === 'OPEN'
                              ? 'text-slate-400'
                              : sig.rMultiple >= 0
                              ? 'text-[#00C261]'
                              : 'text-rose-400'
                          }`}
                        >
                          {sig.outcome === 'OPEN'
                            ? 'Active'
                            : `${sig.rMultiple >= 0 ? '+' : ''}${sig.rMultiple.toFixed(2)}R`}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SIMPLIFIED CONCEPT SCHEMATIC (OPTIONAL STUDY AID) */}
      {viewMode === 'candles' && (
        <div className="space-y-2">
          <p className="text-[11px] font-mono text-slate-400">
            Simplified schematic illustration to memorize the shape. Switch to <strong className="text-[#00C261]">Real Chart</strong> above to practice on live market candles.
          </p>
          <CandlestickVisualizer
            title={lesson.illustration.title}
            subtitle={lesson.illustration.caption}
            candles={candleSetup.candles}
            trendType={candleSetup.trendType}
            entryLevel={candleSetup.entry}
            slLevel={candleSetup.sl}
            tpLevel={candleSetup.tp}
            resistanceLevel={candleSetup.resistance}
            supportLevel={candleSetup.support}
            fvgZone={candleSetup.fvgZone}
            trendline={candleSetup.trendline}
            fibLevels={candleSetup.fibLevels}
          />
        </div>
      )}
    </div>
  );
};
