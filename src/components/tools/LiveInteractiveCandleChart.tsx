import React, { useState, useEffect } from 'react';
import { BrokerId, ChartReplayMarker, CurrencyPair, Timeframe } from '../../types';
import {
  OhlcCandle,
  StructureBosAnalysis,
  getPairSpecs,
  getBrokerSpreadForPair,
} from '../../utils/liveMarketEngine';
import {
  CandlestickChart,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Plus,
  Minus,
  Activity,
  GitBranch,
  AlertTriangle,
  Clock
} from 'lucide-react';

interface LiveInteractiveCandleChartProps {
  pair: CurrencyPair;
  timeframe: Timeframe;
  candles: OhlcCandle[];
  livePrice: number;
  ema20: number;
  ema50: number;
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  advisoryEntryPrice?: number;
  invalidationLevel?: number;
  pendingLimitPrice?: number | null;
  replaySignals?: ChartReplayMarker[];
  direction: 'BUY' | 'SELL';
  manualPreviewDirection?: 'BUY' | 'SELL' | null;
  activeOrderDirection?: 'BUY' | 'SELL' | null;
  selectedSideMode?: 'AUTO' | 'BUY' | 'SELL';
  onSelectSideSync?: (side: 'AUTO' | 'BUY' | 'SELL') => void;
  change24hPct?: number;
  lotSize?: number;
  riskUsd?: number;
  broker?: BrokerId;
  brokerSpread?: number;
  executionReadiness?: 'READY_ENTER' | 'WAIT_PULLBACK' | 'NO_TRADE_CHOP' | 'NO_TRADE_CLOSED';
  executionReadinessReason?: string;
  bosAnalysis?: StructureBosAnalysis;
  isLockedToCustom?: boolean;
  onCandlePriceChange: (newPrice: number) => void;
  onResetToLiveStream: () => void;
}

function getTimeframeDurationSeconds(tf: Timeframe): number {
  switch (tf) {
    case 'M1':
      return 60;
    case 'M5':
      return 300;
    case 'M10':
      return 600;
    case 'M15':
      return 900;
    case 'H1':
      return 3600;
    case 'H4':
      return 14400;
    case 'D1':
      return 86400;
    default:
      return 900;
  }
}

function formatBarCountdown(secondsLeft: number): string {
  const s = Math.max(0, secondsLeft);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`;
}

export const LiveInteractiveCandleChart: React.FC<LiveInteractiveCandleChartProps> = ({
  pair,
  timeframe,
  candles,
  livePrice,
  ema20,
  ema50,
  entryPrice,
  stopLoss,
  tp1,
  tp2,
  advisoryEntryPrice,
  invalidationLevel,
  pendingLimitPrice = null,
  replaySignals = [],
  direction = 'BUY',
  manualPreviewDirection = null,
  activeOrderDirection = null,
  selectedSideMode,
  onSelectSideSync,
  change24hPct = 0,
  lotSize,
  riskUsd,
  broker = 'fxpesa',
  brokerSpread,
  executionReadiness,
  executionReadinessReason,
  bosAnalysis,
  isLockedToCustom = false,
  onCandlePriceChange,
  onResetToLiveStream,
}) => {
  const { decimals, pipMultiplier } = getPairSpecs(pair);
  const resolvedSpreadPips = Number(
    (brokerSpread ?? getBrokerSpreadForPair(pair, broker)).toFixed(1)
  );
  const safeLivePrice = Number.isFinite(livePrice) && livePrice > 0 ? livePrice : Number.isFinite(entryPrice) && entryPrice > 0 ? entryPrice : 1;
  const bidQuote = safeLivePrice;
  const askQuote = Number((safeLivePrice + resolvedSpreadPips / pipMultiplier).toFixed(decimals));
  const safeChange24hPct = Number.isFinite(change24hPct) ? change24hPct : 0;
  const safeEma20 = Number.isFinite(ema20) && ema20 > 0 ? ema20 : safeLivePrice;
  const safeEma50 = Number.isFinite(ema50) && ema50 > 0 ? ema50 : safeLivePrice;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showEma20, setShowEma20] = useState<boolean>(true);
  const [showEma50, setShowEma50] = useState<boolean>(true);
  const [showValueZone, setShowValueZone] = useState<boolean>(true);
  const [showAdvisoryLine, setShowAdvisoryLine] = useState<boolean>(true);
  const [showBosLine, setShowBosLine] = useState<boolean>(true);
  const [showProjection, setShowProjection] = useState<boolean>(true);
  const [showReplaySignals, setShowReplaySignals] = useState<boolean>(true);
  const [barSecondsLeft, setBarSecondsLeft] = useState<number>(() => {
    const dur = getTimeframeDurationSeconds(timeframe);
    return dur - (Math.floor(Date.now() / 1000) % dur);
  });

  useEffect(() => {
    const dur = getTimeframeDurationSeconds(timeframe);
    const update = () => {
      setBarSecondsLeft(dur - (Math.floor(Date.now() / 1000) % dur));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [timeframe]);

  const safeLive = safeLivePrice;
  const synthesizedFallback: OhlcCandle[] = React.useMemo(() => {
    if (candles && candles.length >= 5) return [];
    const stepBase = Math.max(2 / pipMultiplier, Math.abs(tp1 - safeLive) * 0.14 || safeLive * 0.0012);
    const out: OhlcCandle[] = [];
    const isBuyInit = direction === 'BUY';
    let cur = ema50 > 0 ? ema50 : isBuyInit ? safeLive - stepBase * 4 : safeLive + stepBase * 4;
    const nowSec = Math.floor(Date.now() / 1000);
    for (let i = 0; i < 24; i++) {
      const wave = Math.sin(i * 0.55) * 0.45 + (isBuyInit ? 0.18 : -0.18);
      const next = i === 23 ? safeLive : cur + wave * stepBase * 0.5;
      const hi = Math.max(cur, next) + stepBase * 0.28;
      const lo = Math.min(cur, next) - stepBase * 0.28;
      out.push({
        time: nowSec - (24 - i) * 900,
        open: Number(cur.toFixed(decimals)),
        high: Number(hi.toFixed(decimals)),
        low: Number(lo.toFixed(decimals)),
        close: Number(next.toFixed(decimals)),
      });
      cur = next;
    }
    return out;
  }, [candles, decimals, direction, ema50, pipMultiplier, safeLive, tp1]);

  const rawVisible = (candles && candles.length >= 5 ? candles : synthesizedFallback).slice(-44);
  const rawLast = rawVisible[rawVisible.length - 1];
  const needsTailAnchor =
    rawVisible.length > 0 &&
    safeLive > 0 &&
    rawLast &&
    rawLast.close > 0 &&
    Math.abs(rawLast.close - safeLive) / safeLive > 0.0018;

  const visibleCandles: OhlcCandle[] = rawVisible.map((c, idx) => {
    if (needsTailAnchor) {
      const ratio = safeLive / rawLast.close;
      return {
        time: c.time,
        open: Number((c.open * ratio).toFixed(decimals)),
        high: Number((c.high * ratio).toFixed(decimals)),
        low: Number((c.low * ratio).toFixed(decimals)),
        close: Number((c.close * ratio).toFixed(decimals))
      };
    }
    if (idx === rawVisible.length - 1 && safeLive > 0) {
      return {
        ...c,
        close: safeLive,
        high: Math.max(c.high, safeLive),
        low: Math.min(c.low, safeLive)
      };
    }
    return c;
  });

  const fullCloses = candles.map((c) =>
    needsTailAnchor && rawLast && rawLast.close > 0 ? c.close * (livePrice / rawLast.close) : c.close
  );
  if (fullCloses.length > 0 && livePrice > 0) {
    fullCloses[fullCloses.length - 1] = livePrice;
  }

  // Compute SMA-seeded EMA series matching computeRealEma and anchor latest bar to live header EMA values
  const computeEmaArray = (vals: number[], period: number): number[] => {
    if (!vals.length) return [];
    const k = 2 / (period + 1);
    const seedLen = Math.min(period, vals.length);
    const initSma = vals.slice(0, seedLen).reduce((acc, v) => acc + v, 0) / seedLen;
    const out: number[] = [];
    let runningSum = 0;
    let prev = initSma;
    for (let i = 0; i < vals.length; i++) {
      if (i < seedLen) {
        runningSum += vals[i];
        prev = runningSum / (i + 1);
      } else {
        prev = vals[i] * k + prev * (1 - k);
      }
      out.push(prev);
    }
    return out;
  };

  const fullEma20 = computeEmaArray(fullCloses, 20);
  const fullEma50 = computeEmaArray(fullCloses, 50);
  if (fullEma20.length > 0 && ema20 > 0) {
    fullEma20[fullEma20.length - 1] = ema20;
  }
  if (fullEma50.length > 0 && ema50 > 0) {
    fullEma50[fullEma50.length - 1] = ema50;
  }
  const visEma20 = fullEma20.slice(-visibleCandles.length);
  const visEma50 = fullEma50.slice(-visibleCandles.length);

  // Determine vertical price bounds including candles, EMAs, EP, SL, TP1, and TP2
  const allPrices: number[] = [
    ...visibleCandles.flatMap((c) => [c.high, c.low]),
    ...visEma20,
    ...visEma50,
    livePrice,
    entryPrice,
    stopLoss,
    tp1,
    tp2,
    ...(advisoryEntryPrice && advisoryEntryPrice > 0 ? [advisoryEntryPrice] : []),
    ...(pendingLimitPrice && pendingLimitPrice > 0 ? [pendingLimitPrice] : []),
    ...(invalidationLevel && invalidationLevel > 0 ? [invalidationLevel] : []),
    ...(bosAnalysis?.bosTriggerLevel && bosAnalysis.bosTriggerLevel > 0 ? [bosAnalysis.bosTriggerLevel] : [])
  ].filter((v) => !isNaN(v) && v > 0);

  const rawMin = allPrices.length ? Math.min(...allPrices) : livePrice * 0.995;
  const rawMax = allPrices.length ? Math.max(...allPrices) : livePrice * 1.005;
  const span = Math.max(rawMax - rawMin, 10 / pipMultiplier);
  const minP = rawMin - span * 0.09;
  const maxP = rawMax + span * 0.09;
  const totalRange = maxP - minP || 1;

  const svgWidth = 760;
  const svgHeight = 320;
  const padLeft = 14;
  const padRight = 104;
  const padTop = 18;
  const padBottom = 26;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  // Leave clean 54px forward-projection lane on the right side of candles for multi-point BUY/SELL trajectory arc
  const candlePlotW = Math.max(120, plotW - 78);

  const priceToY = (p: number) => {
    const ratio = (maxP - p) / totalRange;
    return Math.max(padTop, Math.min(svgHeight - padBottom, padTop + ratio * plotH));
  };

  const indexToX = (idx: number) => {
    if (visibleCandles.length <= 1) return padLeft + candlePlotW / 2;
    const step = candlePlotW / visibleCandles.length;
    return padLeft + idx * step + step * 0.5;
  };

  const buildPolyline = (series: number[]) =>
    series
      .map((val, idx) => `${indexToX(idx).toFixed(1)},${priceToY(val).toFixed(1)}`)
      .join(' ');

  const ema20Points = buildPolyline(visEma20);
  const ema50Points = buildPolyline(visEma50);

  // Dynamic 20/50 EMA Value Retracement Zone Cloud
  const valueZonePolygon =
    visEma20.length && visEma50.length
      ? [
          ...visEma20.map((v, i) => `${indexToX(i).toFixed(1)},${priceToY(v).toFixed(1)}`),
          ...visEma50
            .slice()
            .reverse()
            .map((v, i) => {
              const origIdx = visEma50.length - 1 - i;
              return `${indexToX(origIdx).toFixed(1)},${priceToY(v).toFixed(1)}`;
            })
        ].join(' ')
      : '';

  const inspectedCandle =
    hoveredIdx !== null && visibleCandles[hoveredIdx]
      ? visibleCandles[hoveredIdx]
      : visibleCandles[visibleCandles.length - 1];
  const inspectedTimeEat = inspectedCandle?.time
    ? new Date(inspectedCandle.time * 1000).toLocaleTimeString('en-GB', {
        timeZone: 'Africa/Nairobi',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }) + ' EAT'
    : null;

  const isBtc = pair.includes('BTC');
  const isEth = pair.includes('ETH');
  const isGold = pair.includes('XAU');
  const isIndex = pair === 'US30' || pair === 'NAS100' || pair === 'GER40';
  const isOil = pair.includes('OIL');

  const microStep = isBtc ? 25 : isEth ? 2.5 : isIndex ? 5 : isGold ? 0.5 : isOil ? 0.05 : 0.2 / pipMultiplier;
  const pipStep1 = isBtc ? 100 : isEth ? 10 : isIndex ? 25 : isGold ? 1.5 : isOil ? 0.2 : 1 / pipMultiplier;
  const pipStep10 = isBtc ? 500 : isEth ? 50 : isIndex ? 100 : isGold ? 10.0 : isOil ? 1.0 : 10 / pipMultiplier;

  const handleNudge = (delta: number) => {
    const next = Math.max(1 / pipMultiplier, Number((livePrice + delta).toFixed(decimals)));
    onCandlePriceChange(next);
  };

  const effectiveDirection = manualPreviewDirection || activeOrderDirection || direction;
  const isBuy = effectiveDirection === 'BUY';
  const isNoTrade = executionReadiness === 'NO_TRADE_CHOP' || executionReadiness === 'NO_TRADE_CLOSED';
  const isManualOverrideActive = Boolean(manualPreviewDirection || activeOrderDirection);
  const suppressProjection = isNoTrade && !isManualOverrideActive;
  const lastCandleBull = inspectedCandle ? inspectedCandle.close >= inspectedCandle.open : isBuy;

  // Detect if TP or SL is currently equal/already hit by candle (should never happen on live auto signals)
  const tpTargetAlreadyHit = isBuy ? livePrice >= tp2 : livePrice <= tp2;
  const slStopAlreadyHit = isBuy ? livePrice <= stopLoss : livePrice >= stopLoss;

  // De-collide right-axis pill badges vertically so TP1, TP2, EP, LIVE, and SL never overlap visually
  const rawAxisTags: Array<{
    key: string;
    label: string;
    val: number;
    exactY: number;
    badgeY: number;
    color: string;
    bg: string;
    textColor: string;
    isLive?: boolean;
  }> = [
    {
      key: 'TP2',
      label: `TP2 ${tp2.toFixed(decimals)}`,
      val: tp2,
      exactY: priceToY(tp2),
      badgeY: priceToY(tp2),
      color: '#00C261',
      bg: '#052E16',
      textColor: '#00C261'
    },
    {
      key: 'TP1',
      label: `TP1 ${tp1.toFixed(decimals)}`,
      val: tp1,
      exactY: priceToY(tp1),
      badgeY: priceToY(tp1),
      color: '#22D3EE',
      bg: '#083344',
      textColor: '#22D3EE'
    },
    ...(Math.abs(entryPrice - livePrice) > 0.5 / pipMultiplier
      ? [
          {
            key: 'EP',
            label: `EP ${entryPrice.toFixed(decimals)}`,
            val: entryPrice,
            exactY: priceToY(entryPrice),
            badgeY: priceToY(entryPrice),
            color: '#F8FAFC',
            bg: '#1E293B',
            textColor: '#F8FAFC'
          }
        ]
      : []),
    ...(showAdvisoryLine &&
    advisoryEntryPrice &&
    advisoryEntryPrice > 0 &&
    Math.abs(advisoryEntryPrice - livePrice) > 0.5 / pipMultiplier &&
    Math.abs(advisoryEntryPrice - entryPrice) > 0.5 / pipMultiplier
      ? [
          {
            key: 'ADV',
            label: `ADV ${advisoryEntryPrice.toFixed(decimals)}`,
            val: advisoryEntryPrice,
            exactY: priceToY(advisoryEntryPrice),
            badgeY: priceToY(advisoryEntryPrice),
            color: '#D4AF37',
            bg: '#271E05',
            textColor: '#D4AF37'
          }
        ]
      : []),
    ...(showBosLine &&
    bosAnalysis &&
    bosAnalysis.bosTriggerLevel > 0 &&
    Math.abs(bosAnalysis.bosTriggerLevel - livePrice) > 0.5 / pipMultiplier
      ? [
          {
            key: 'BOS',
            label: `${bosAnalysis.chochDetected ? 'CHoCH' : 'BOS'} ${bosAnalysis.bosTriggerLevel.toFixed(decimals)}`,
            val: bosAnalysis.bosTriggerLevel,
            exactY: priceToY(bosAnalysis.bosTriggerLevel),
            badgeY: priceToY(bosAnalysis.bosTriggerLevel),
            color:
              bosAnalysis.bosDirection === 'BEARISH_BOS' || bosAnalysis.bosDirection === 'BEARISH_CHOCH'
                ? '#F97316'
                : '#38BDF8',
            bg:
              bosAnalysis.bosDirection === 'BEARISH_BOS' || bosAnalysis.bosDirection === 'BEARISH_CHOCH'
                ? '#431407'
                : '#0C4A6E',
            textColor:
              bosAnalysis.bosDirection === 'BEARISH_BOS' || bosAnalysis.bosDirection === 'BEARISH_CHOCH'
                ? '#FDBA74'
                : '#7DD3FC'
          }
        ]
      : []),
    {
      key: 'LIVE',
      label: `${Math.abs(entryPrice - livePrice) <= 0.5 / pipMultiplier ? 'EP ' : ''}${livePrice.toFixed(decimals)}`,
      val: livePrice,
      exactY: priceToY(livePrice),
      badgeY: priceToY(livePrice),
      color: '#D4AF37',
      bg: '#D4AF37',
      textColor: '#000000',
      isLive: true
    },
    {
      key: 'SL',
      label: `SL ${stopLoss.toFixed(decimals)}`,
      val: stopLoss,
      exactY: priceToY(stopLoss),
      badgeY: priceToY(stopLoss),
      color: '#EF4444',
      bg: '#450A0A',
      textColor: '#EF4444'
    },
    ...(invalidationLevel &&
    invalidationLevel > 0 &&
    Math.abs(invalidationLevel - stopLoss) > 0.3 / pipMultiplier
      ? [
          {
            key: 'INV',
            label: `INV ${invalidationLevel.toFixed(decimals)}`,
            val: invalidationLevel,
            exactY: priceToY(invalidationLevel),
            badgeY: priceToY(invalidationLevel),
            color: '#F43F5E',
            bg: '#4C0519',
            textColor: '#FDA4AF'
          }
        ]
      : []),
    ...(pendingLimitPrice && pendingLimitPrice > 0
      ? [
          {
            key: 'LIMIT',
            label: `LMT ${pendingLimitPrice.toFixed(decimals)}`,
            val: pendingLimitPrice,
            exactY: priceToY(pendingLimitPrice),
            badgeY: priceToY(pendingLimitPrice),
            color: '#F59E0B',
            bg: '#451A03',
            textColor: '#FCD34D'
          }
        ]
      : [])
  ];

  // Sort top-to-bottom and enforce minimum 17px separation between right-axis pills
  const sortedTags = [...rawAxisTags].sort((a, b) => a.exactY - b.exactY);
  for (let i = 1; i < sortedTags.length; i++) {
    if (sortedTags[i].badgeY - sortedTags[i - 1].badgeY < 17) {
      sortedTags[i].badgeY = sortedTags[i - 1].badgeY + 17;
    }
  }
  const maxBadgeY = svgHeight - padBottom - 8;
  for (let i = sortedTags.length - 1; i >= 0; i--) {
    if (i === sortedTags.length - 1 && sortedTags[i].badgeY > maxBadgeY) {
      sortedTags[i].badgeY = maxBadgeY;
    } else if (i < sortedTags.length - 1 && sortedTags[i + 1].badgeY - sortedTags[i].badgeY < 17) {
      sortedTags[i].badgeY = Math.max(padTop + 8, sortedTags[i + 1].badgeY - 17);
    }
  }

  // Shaded Buy/Sell Profit & Risk Zone coordinates anchored around entryPrice
  const yEntry = priceToY(entryPrice);
  const yTp1 = priceToY(tp1);
  const yTp2 = priceToY(tp2);
  const ySl = priceToY(stopLoss);
  const profitBandTop = Math.min(yEntry, yTp2);
  const profitBandHeight = Math.max(2, Math.abs(yTp2 - yEntry));
  const riskBandTop = Math.min(yEntry, ySl);
  const riskBandHeight = Math.max(2, Math.abs(ySl - yEntry));
  const lastCandleX = indexToX(Math.max(0, visibleCandles.length - 1));
  const yLiveCoord = priceToY(livePrice);
  const rawRetestY =
    advisoryEntryPrice && advisoryEntryPrice > 0 && Math.abs(advisoryEntryPrice - livePrice) > 0.2 / pipMultiplier
      ? priceToY(advisoryEntryPrice)
      : isBuy
      ? Math.min(ySl - 8, yLiveCoord + Math.max(6, Math.abs(yLiveCoord - yTp1) * 0.22))
      : Math.max(ySl + 8, yLiveCoord - Math.max(6, Math.abs(yLiveCoord - yTp1) * 0.22));
  // Clamp retest/pullback point strictly inside protected [EP, SL] risk corridor so visual trajectory never pierces SL
  const projRetestY = isBuy
    ? Math.min(rawRetestY, Math.max(yEntry, ySl - 6))
    : Math.max(rawRetestY, Math.min(yEntry, ySl + 6));
  const projTarget1Y = tpTargetAlreadyHit ? yLiveCoord : yTp1;
  const projTarget2Y = tpTargetAlreadyHit
    ? isBuy
      ? Math.max(padTop + 10, yLiveCoord - 18)
      : Math.min(svgHeight - padBottom - 10, yLiveCoord + 18)
    : yTp2;
  const projX1 = lastCandleX + 8;
  const projX2 = Math.min(svgWidth - padRight - 46, lastCandleX + 26);
  const projX3 = Math.min(svgWidth - padRight - 24, lastCandleX + 48);
  const projX4 = Math.min(svgWidth - padRight - 6, lastCandleX + 68);
  const trajectoryPolyPoints = `${projX1.toFixed(1)},${yLiveCoord.toFixed(1)} ${projX2.toFixed(1)},${projRetestY.toFixed(1)} ${projX3.toFixed(1)},${projTarget1Y.toFixed(1)} ${projX4.toFixed(1)},${projTarget2Y.toFixed(1)}`;
  const projGhostBars = [
    { x: projX2, openY: yLiveCoord, closeY: projRetestY, bull: projRetestY < yLiveCoord },
    { x: projX3, openY: projRetestY, closeY: projTarget1Y, bull: isBuy },
    { x: projX4, openY: projTarget1Y, closeY: projTarget2Y, bull: isBuy }
  ];

  // Mathematical geometry verification for BUY (SL < EP < TP1 < TP2) & SELL (TP2 < TP1 < EP < SL)
  const slDistPips = Number((Math.abs(entryPrice - stopLoss) * pipMultiplier).toFixed(1));
  const tp1DistPips = Number((Math.abs(tp1 - entryPrice) * pipMultiplier).toFixed(1));
  const tp2DistPips = Number((Math.abs(tp2 - entryPrice) * pipMultiplier).toFixed(1));
  const geomRr = slDistPips > 0 ? Number((tp2DistPips / slDistPips).toFixed(2)) : 0;
  const isGeometryValid = isBuy
    ? stopLoss < entryPrice && entryPrice < tp1 && tp1 < tp2
    : tp2 < tp1 && tp1 < entryPrice && entryPrice < stopLoss;

  return (
    <div className="rounded-2xl bg-[#060B16] border border-[#D4AF37]/40 p-4 space-y-3.5 font-mono tabular-nums shadow-inner">
      {/* Top Chart Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <CandlestickChart className="w-4 h-4 text-[#D4AF37]" />
          <span className="font-black text-white text-sm">
            {pair} [{timeframe}] Live Candles
          </span>
          <span
            className={`px-2.5 py-0.5 rounded bg-slate-900 border font-black inline-flex items-center gap-1 ${
              lastCandleBull
                ? 'border-emerald-500/50 text-[#00C261]'
                : 'border-red-500/50 text-red-400'
            }`}
          >
            <span>{lastCandleBull ? '▲' : '▼'}</span>
            <span className="text-white">@ {safeLive.toFixed(decimals)}</span>
          </span>
          <span
            className={`inline-flex items-center gap-0.5 font-bold ${
              safeChange24hPct >= 0 ? 'text-[#00C261]' : 'text-red-400'
            }`}
          >
            {safeChange24hPct >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {safeChange24hPct >= 0 ? `+${safeChange24hPct.toFixed(2)}%` : `${safeChange24hPct.toFixed(2)}%`}
          </span>
          {lotSize !== undefined && Number.isFinite(lotSize) && (
            <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-[10px] font-black">
              {lotSize.toFixed(2)} Lots{riskUsd !== undefined && Number.isFinite(riskUsd) ? ` · $${riskUsd.toFixed(2)} Risk` : ''}
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded border text-[10px] font-black inline-flex items-center gap-1 ${
              barSecondsLeft <= 30
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-cyan-300'
            }`}
            title={`Time remaining until current ${timeframe} candle closes`}
          >
            <Clock className="w-3 h-3" />
            <span>Bar closes in {formatBarCountdown(barSecondsLeft)}</span>
          </span>
          {onSelectSideSync && (
            <div className="inline-flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-700">
              {(['BUY', 'SELL', 'AUTO'] as const).map((sideBtn) => (
                <button
                  key={sideBtn}
                  type="button"
                  onClick={() => onSelectSideSync(sideBtn)}
                  className={`px-2 py-0.5 rounded text-[10px] font-black transition ${
                    selectedSideMode === sideBtn
                      ? sideBtn === 'BUY'
                        ? 'bg-[#00C261] text-black'
                        : sideBtn === 'SELL'
                        ? 'bg-red-500 text-white'
                        : 'bg-[#D4AF37] text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={
                    sideBtn === 'AUTO'
                      ? 'Follow AI Directional Signal'
                      : `Lock Chart & Order Ticket to ${sideBtn}`
                  }
                >
                  {sideBtn}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Indicator Toggles & Legend */}
        <div className="flex items-center gap-2 text-[11px] text-slate-300 flex-wrap">
          {inspectedCandle && (
            <div className="flex items-center gap-2 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800 text-[10px]">
              {inspectedTimeEat && (
                <span className="text-[#D4AF37] font-bold">{inspectedTimeEat}</span>
              )}
              <span>O:{inspectedCandle.open.toFixed(decimals)}</span>
              <span className="text-emerald-400">H:{inspectedCandle.high.toFixed(decimals)}</span>
              <span className="text-red-400">L:{inspectedCandle.low.toFixed(decimals)}</span>
              <span className="text-white font-bold">C:{inspectedCandle.close.toFixed(decimals)}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowEma20(!showEma20)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
              showEma20
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/60'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            20 EMA ({safeEma20.toFixed(decimals)})
          </button>
          <button
            type="button"
            onClick={() => setShowEma50(!showEma50)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
              showEma50
                ? 'bg-amber-950/80 text-amber-300 border-amber-500/60'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            50 EMA ({safeEma50.toFixed(decimals)})
          </button>
          <button
            type="button"
            onClick={() => setShowValueZone(!showValueZone)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
              showValueZone
                ? 'bg-emerald-950/80 text-[#00C261] border-[#00C261]/60'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title="20/50 EMA Dynamic Retracement Cloud"
          >
            Value Cloud
          </button>
          {advisoryEntryPrice && advisoryEntryPrice > 0 && (
            <button
              type="button"
              onClick={() => setShowAdvisoryLine(!showAdvisoryLine)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border transition ${
                showAdvisoryLine
                  ? 'bg-yellow-950/80 text-[#D4AF37] border-[#D4AF37]/60'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
            >
              1H Adv @ {advisoryEntryPrice.toFixed(decimals)}
            </button>
          )}
          {bosAnalysis && (
            <button
              type="button"
              onClick={() => setShowBosLine(!showBosLine)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border transition inline-flex items-center gap-1 ${
                showBosLine
                  ? 'bg-sky-950/80 text-sky-300 border-sky-500/60'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title={bosAnalysis.structureSummary}
            >
              <GitBranch className="w-3 h-3" />
              <span>{bosAnalysis.bosDirection.replace(/_/g, ' ')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowProjection(!showProjection)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold border transition whitespace-nowrap ${
              showProjection
                ? 'bg-emerald-950/80 text-[#00C261] border-[#00C261]/60'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title="Toggle Forward Price Trajectory & Target Projection Wave"
          >
            Projection {showProjection ? 'ON' : 'OFF'}
          </button>
          {replaySignals.length > 0 && (
            <button
              type="button"
              onClick={() => setShowReplaySignals(!showReplaySignals)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border transition whitespace-nowrap ${
                showReplaySignals
                  ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/60'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title="Toggle Historical Backtest Signal Outcome Markers"
            >
              Replay Signals ({replaySignals.length})
            </button>
          )}
        </div>
      </div>

      {/* SVG Interactive Candlestick Chart Canvas */}
      <div className="relative w-full overflow-hidden rounded-xl bg-[#040811] border border-slate-800/90 touch-pan-y">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-[245px] sm:h-[310px] lg:h-[345px] select-none block"
        >
          {/* Profit & Risk Zone Bands showing exact BUY/SELL direction relative to EP & Candle (muted when suppressed) */}
          <rect
            x={padLeft}
            y={profitBandTop}
            width={plotW}
            height={profitBandHeight}
            fill={suppressProjection ? 'rgba(148,163,184,0.03)' : 'rgba(0,194,97,0.06)'}
          />
          <rect
            x={padLeft}
            y={riskBandTop}
            width={plotW}
            height={riskBandHeight}
            fill={suppressProjection ? 'rgba(148,163,184,0.03)' : 'rgba(239,68,68,0.06)'}
          />
          {/* Armed Pending Limit Entry Corridor */}
          {pendingLimitPrice && pendingLimitPrice > 0 && (() => {
            const yLim = priceToY(pendingLimitPrice);
            return (
              <rect
                x={padLeft}
                y={Math.max(padTop, yLim - 5)}
                width={plotW}
                height={10}
                fill="rgba(245,158,11,0.14)"
                stroke="rgba(245,158,11,0.45)"
                strokeDasharray="4 2"
                strokeWidth="0.9"
              />
            );
          })()}

          {/* 20 EMA Trigger Retest Corridor (When actionable or manually synced) */}
          {!suppressProjection && advisoryEntryPrice && advisoryEntryPrice > 0 && (() => {
            const yAdv = priceToY(advisoryEntryPrice);
            const bandHalf = Math.max(4, Math.min(10, Math.abs(yEntry - ySl) * 0.14));
            return (
              <rect
                x={padLeft}
                y={Math.max(padTop, yAdv - bandHalf)}
                width={plotW}
                height={bandHalf * 2}
                fill="rgba(212,175,55,0.09)"
                stroke="rgba(212,175,55,0.28)"
                strokeDasharray="3 3"
                strokeWidth="0.7"
              />
            );
          })()}

          {/* Horizontal Grid Lines */}
          {[0.15, 0.38, 0.62, 0.85].map((frac, idx) => {
            const y = padTop + frac * plotH;
            const pVal = maxP - frac * totalRange;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  stroke="rgba(148,163,184,0.10)"
                  strokeDasharray="3 3"
                />
                <text
                  x={svgWidth - padRight + 6}
                  y={y + 3}
                  fill="#475569"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {pVal.toFixed(decimals)}
                </text>
              </g>
            );
          })}

          {/* 20/50 EMA Dynamic Value Zone Cloud (Pullback Retracement Zone) */}
          {showValueZone && valueZonePolygon && (
            <polygon
              points={valueZonePolygon}
              fill="rgba(212,175,55,0.08)"
              stroke="none"
            />
          )}

          {/* 50 EMA Baseline Curve */}
          {showEma50 && ema50Points && (
            <polyline
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.6"
              strokeOpacity="0.85"
              points={ema50Points}
            />
          )}

          {/* 20 EMA Dynamic Curve */}
          {showEma20 && ema20Points && (
            <polyline
              fill="none"
              stroke="#22D3EE"
              strokeWidth="2"
              points={ema20Points}
            />
          )}

          {/* Vertical Hover Crosshair Guide */}
          {hoveredIdx !== null && visibleCandles[hoveredIdx] && (
            <line
              x1={indexToX(hoveredIdx)}
              y1={padTop}
              x2={indexToX(hoveredIdx)}
              y2={svgHeight - padBottom}
              stroke="rgba(212,175,55,0.45)"
              strokeWidth="1"
              strokeDasharray="3 3"
              pointerEvents="none"
            />
          )}

          {/* Candlesticks */}
          {visibleCandles.map((c, idx) => {
            const x = indexToX(idx);
            const barW = Math.max(3, Math.min(11, (plotW / visibleCandles.length) * 0.62));
            const bull = c.close >= c.open;
            const color = bull ? '#00C261' : '#EF4444';
            const yHigh = priceToY(c.high);
            const yLow = priceToY(c.low);
            const yOpen = priceToY(c.open);
            const yClose = priceToY(c.close);
            const bodyTop = Math.min(yOpen, yClose);
            const bodyH = Math.max(2, Math.abs(yClose - yOpen));
            const isLast = idx === visibleCandles.length - 1;

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-crosshair"
              >
                {/* Wick */}
                <line
                  x1={x}
                  y1={yHigh}
                  x2={x}
                  y2={yLow}
                  stroke={color}
                  strokeWidth={isLast ? '2' : '1.4'}
                />
                {/* Body */}
                <rect
                  x={x - barW / 2}
                  y={bodyTop}
                  width={barW}
                  height={bodyH}
                  rx={1.2}
                  fill={color}
                  stroke={isLast ? '#FACC15' : 'none'}
                  strokeWidth={isLast ? '1' : '0'}
                />
              </g>
            );
          })}

          {/* Replay Signals: Historical Signal Outcome Markers on Matching Candles */}
          {showReplaySignals &&
            replaySignals.length > 0 &&
            replaySignals.map((sig, sIdx) => {
              let matchIdx = visibleCandles.findIndex((c) => c.time === sig.time);
              if (matchIdx === -1 && visibleCandles.length > 0) {
                let bestDist = Infinity;
                visibleCandles.forEach((c, idx) => {
                  const dist = Math.abs(c.time - sig.time);
                  if (dist < bestDist) {
                    bestDist = dist;
                    matchIdx = idx;
                  }
                });
                if (bestDist > getTimeframeDurationSeconds(timeframe) * 2) matchIdx = -1;
              }
              if (matchIdx === -1) return null;
              const candle = visibleCandles[matchIdx];
              const cx = indexToX(matchIdx);
              const isWin = sig.outcome === 'TP2_WIN' || sig.outcome === 'TP1_BE_SAVE';
              const isLoss = sig.outcome === 'SL_LOSS';
              const markerColor = isWin ? '#00C261' : isLoss ? '#F43F5E' : '#F59E0B';
              const isSigBuy = sig.direction === 'BUY';
              const anchorY = isSigBuy
                ? Math.min(svgHeight - padBottom - 8, priceToY(candle.low) + 12)
                : Math.max(padTop + 10, priceToY(candle.high) - 12);
              const label = isWin
                ? `+${sig.rMultiple.toFixed(1)}R`
                : isLoss
                ? '-1R'
                : 'OP';

              return (
                <g key={`rpl-${sIdx}`}>
                  <polygon
                    points={
                      isSigBuy
                        ? `${cx},${anchorY - 6} ${cx - 4},${anchorY} ${cx + 4},${anchorY}`
                        : `${cx},${anchorY + 6} ${cx - 4},${anchorY} ${cx + 4},${anchorY}`
                    }
                    fill={markerColor}
                  />
                  <text
                    x={cx}
                    y={isSigBuy ? anchorY + 8 : anchorY - 4}
                    fill={markerColor}
                    fontSize="7"
                    fontWeight="bold"
                    fontFamily="monospace"
                    textAnchor="middle"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

          {/* Projected Multi-Point Candlestick Trajectory (Respects manual BUY/SELL sync or actionable directional signal) */}
          {showProjection && !suppressProjection && (
            <g opacity="0.96">
              {/* Vertical separator dividing Live Candles from Forward Projection Lane */}
              <line
                x1={lastCandleX + 4}
                y1={padTop}
                x2={lastCandleX + 4}
                y2={svgHeight - padBottom}
                stroke="rgba(212,175,55,0.22)"
                strokeDasharray="2 3"
              />
              {/* Translucent projected wave candles */}
              {projGhostBars.map((gb, gIdx) => {
                const topY = Math.min(gb.openY, gb.closeY);
                const h = Math.max(4, Math.abs(gb.closeY - gb.openY));
                const barFill = gb.bull ? 'rgba(0, 194, 97, 0.22)' : 'rgba(239, 68, 68, 0.22)';
                const barStroke = gb.bull ? '#00C261' : '#EF4444';
                return (
                  <g key={`ghost-${gIdx}`}>
                    <line
                      x1={gb.x}
                      y1={Math.max(padTop, topY - 4)}
                      x2={gb.x}
                      y2={Math.min(svgHeight - padBottom, topY + h + 4)}
                      stroke={barStroke}
                      strokeOpacity="0.45"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <rect
                      x={gb.x - 4.5}
                      y={topY}
                      width={9}
                      height={h}
                      rx={1.5}
                      fill={barFill}
                      stroke={barStroke}
                      strokeOpacity="0.7"
                      strokeWidth="0.9"
                      strokeDasharray="2 1.5"
                    />
                  </g>
                );
              })}

              <polyline
                fill="none"
                points={trajectoryPolyPoints}
                stroke={isBuy ? '#00C261' : '#EF4444'}
                strokeWidth="2.1"
                strokeDasharray="4 3"
              />
              {/* Pullback / EP Anchor Ring */}
              <circle
                cx={projX2}
                cy={projRetestY}
                r="3"
                fill="#040811"
                stroke="#F8FAFC"
                strokeWidth="1.4"
              />
              {/* TP1 Milestone Node */}
              <circle cx={projX3} cy={projTarget1Y} r="3" fill="#22D3EE" />
              <text
                x={projX3}
                y={isBuy ? projTarget1Y - 6 : projTarget1Y + 11}
                fill="#67E8F9"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="middle"
              >
                TP1
              </text>
              {/* Directional Arrowhead at TP2 Target (Pointing UP for BUY, DOWN for SELL) */}
              <polygon
                points={
                  isBuy
                    ? `${projX4},${projTarget2Y - 5} ${projX4 - 4.2},${projTarget2Y + 3.5} ${projX4 + 4.2},${projTarget2Y + 3.5}`
                    : `${projX4},${projTarget2Y + 5} ${projX4 - 4.2},${projTarget2Y - 3.5} ${projX4 + 4.2},${projTarget2Y - 3.5}`
                }
                fill={isBuy ? '#00C261' : '#EF4444'}
              />
              <text
                x={projX4}
                y={isBuy ? Math.max(padTop + 8, projTarget2Y - 9) : Math.min(svgHeight - padBottom - 3, projTarget2Y + 14)}
                fill={isBuy ? '#00C261' : '#FCA5A5'}
                fontSize="8"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="middle"
              >
                {tpTargetAlreadyHit ? 'EXT' : 'TP2'}
              </text>
            </g>
          )}
          {showProjection && suppressProjection && (
            <g opacity="0.9">
              <line
                x1={lastCandleX + 4}
                y1={padTop}
                x2={lastCandleX + 4}
                y2={svgHeight - padBottom}
                stroke="rgba(148,163,184,0.3)"
                strokeDasharray="2 3"
              />
              <rect
                x={lastCandleX + 8}
                y={svgHeight / 2 - 22}
                width={Math.max(54, svgWidth - padRight - lastCandleX - 12)}
                height={44}
                rx={6}
                fill="rgba(15,23,42,0.9)"
                stroke="rgba(239,68,68,0.5)"
                strokeDasharray="3 2"
              />
              <text
                x={lastCandleX + 8 + Math.max(54, svgWidth - padRight - lastCandleX - 12) / 2}
                y={svgHeight / 2 - 3}
                fill="#FCA5A5"
                fontSize="8"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="middle"
              >
                {executionReadiness === 'NO_TRADE_CLOSED' ? 'CLOSED' : 'CHOP'}
              </text>
              <text
                x={lastCandleX + 8 + Math.max(54, svgWidth - padRight - lastCandleX - 12) / 2}
                y={svgHeight / 2 + 10}
                fill="#94A3B8"
                fontSize="7"
                fontFamily="monospace"
                textAnchor="middle"
              >
                STAND ASIDE
              </text>
            </g>
          )}

          {/* Horizontal Price Lines (Exact Price Y) + De-Collided Axis Pills */}
          {sortedTags.map((tag) => (
            <g key={tag.key}>
              <line
                x1={padLeft}
                y1={tag.exactY}
                x2={svgWidth - padRight}
                y2={tag.exactY}
                stroke={tag.color}
                strokeWidth={tag.isLive ? '1.6' : '1.2'}
                strokeDasharray={tag.isLive ? undefined : tag.key === 'ADV' ? '4 3' : '5 4'}
                strokeOpacity={tag.isLive ? '1' : '0.85'}
              />
              {Math.abs(tag.badgeY - tag.exactY) > 2 && (
                <line
                  x1={svgWidth - padRight}
                  y1={tag.exactY}
                  x2={svgWidth - padRight + 3}
                  y2={tag.badgeY}
                  stroke={tag.color}
                  strokeWidth="0.9"
                  strokeOpacity="0.8"
                />
              )}
              <rect
                x={svgWidth - padRight + 2}
                y={tag.badgeY - 8}
                width={padRight - 5}
                height={16}
                rx={4}
                fill={tag.bg}
                stroke={tag.color}
                strokeWidth={tag.isLive ? '1' : '0.8'}
              />
              <text
                x={svgWidth - padRight + 6}
                y={tag.badgeY + 3}
                fill={tag.textColor}
                fontSize="9"
                fontWeight={tag.isLive ? '900' : 'bold'}
                fontFamily="monospace"
              >
                {tag.label}
              </text>
            </g>
          ))}
        </svg>

        {/* Floating Top-Left Live Signal Stamp */}
        <div className="absolute top-2.5 left-3 flex flex-wrap items-center gap-2 pointer-events-none">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-black shadow ${
              suppressProjection
                ? 'bg-slate-800 text-slate-200 border border-slate-600'
                : isBuy
                ? 'bg-[#00C261] text-black'
                : 'bg-red-600 text-white'
            }`}
          >
            {suppressProjection
              ? executionReadiness === 'NO_TRADE_CLOSED'
                ? 'MARKET CLOSED — STAND ASIDE'
                : 'CHOP — NO VALID ENTRY'
              : activeOrderDirection
              ? `ACTIVE ${effectiveDirection} ORDER ${isBuy ? '▲' : '▼'}`
              : manualPreviewDirection && isNoTrade
              ? `MANUAL ${effectiveDirection} SYNC ${isBuy ? '▲' : '▼'}`
              : isBuy
              ? 'BUY STRUCTURE ▲'
              : 'SELL STRUCTURE ▼'}
          </span>
          {executionReadiness && (
            <span
              title={executionReadinessReason || executionReadiness}
              className={`px-2 py-0.5 rounded text-[10px] font-black shadow ${
                executionReadiness === 'READY_ENTER'
                  ? 'bg-emerald-950/95 text-[#00C261] border border-[#00C261]/60'
                  : executionReadiness === 'WAIT_PULLBACK'
                  ? 'bg-amber-500 text-black'
                  : 'bg-red-600 text-white'
              }`}
            >
              {executionReadiness === 'READY_ENTER'
                ? 'GATE: READY ENTER'
                : executionReadiness === 'WAIT_PULLBACK'
                ? 'GATE: WAIT 20 EMA PULLBACK'
                : executionReadiness === 'NO_TRADE_CLOSED'
                ? 'GATE: MARKET CLOSED'
                : 'GATE: CHOP / STAND ASIDE'}
            </span>
          )}
          {bosAnalysis && (
            <span
              title={bosAnalysis.structureSummary}
              className={`px-2 py-0.5 rounded text-[10px] font-black border shadow inline-flex items-center gap-1 ${
                bosAnalysis.bosDirection === 'BULLISH_BOS' || bosAnalysis.bosDirection === 'BULLISH_CHOCH'
                  ? 'bg-sky-950/95 text-sky-300 border-sky-400/60'
                  : bosAnalysis.bosDirection === 'BEARISH_BOS' || bosAnalysis.bosDirection === 'BEARISH_CHOCH'
                  ? 'bg-orange-950/95 text-orange-300 border-orange-400/60'
                  : 'bg-slate-900/95 text-slate-300 border-slate-700'
              }`}
            >
              <GitBranch className="w-3 h-3" />
              <span>{bosAnalysis.bosDirection.replace(/_/g, ' ')}</span>
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-black/80 border border-slate-700 text-[10px] text-slate-300 flex items-center gap-1">
            <Activity className="w-3 h-3 text-[#00C261]" />
            <span>{isLockedToCustom ? 'Custom Candle Simulation' : '24/7 Live Feed Active'}</span>
          </span>
          {tpTargetAlreadyHit && (
            <span className="px-2 py-0.5 rounded bg-amber-500 text-black text-[10px] font-black">
              TP2 ALREADY REACHED BY CANDLE
            </span>
          )}
          {slStopAlreadyHit && (
            <span className="px-2 py-0.5 rounded bg-red-500 text-white text-[10px] font-black">
              SL LEVEL CROSSED BY CANDLE
            </span>
          )}
        </div>
      </div>

      {/* Mathematical Direction & SL/EP/TP Proof Bar */}
      <div
        className={`px-3 py-2 rounded-xl border text-[11px] flex flex-wrap items-center justify-between gap-2 ${
          suppressProjection
            ? 'bg-slate-900/80 border-slate-700 text-slate-300'
            : isGeometryValid
            ? isBuy
              ? 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200'
              : 'bg-red-950/35 border-red-500/35 text-red-200'
            : 'bg-amber-950/50 border-amber-500/50 text-amber-200'
        }`}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-1.5 py-0.5 rounded font-black text-[10px] ${
              suppressProjection
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : isBuy
                ? 'bg-[#00C261] text-black'
                : 'bg-red-600 text-white'
            }`}
          >
            {suppressProjection
              ? 'REF LEVELS (NO ACTIVE ENTRY)'
              : manualPreviewDirection && isNoTrade
              ? `MANUAL ${effectiveDirection} SIM ${isBuy ? '▲' : '▼'}`
              : isBuy
              ? 'BUY PROOF ▲'
              : 'SELL PROOF ▼'}
          </span>
          {isBuy ? (
            <span>
              SL <strong className="text-red-300">{stopLoss.toFixed(decimals)}</strong>
              {' < '}
              EP <strong className="text-white">{entryPrice.toFixed(decimals)}</strong>
              {' < '}
              TP1 <strong className="text-cyan-300">{tp1.toFixed(decimals)}</strong>
              {' < '}
              TP2 <strong className="text-[#00C261]">{tp2.toFixed(decimals)}</strong>
            </span>
          ) : (
            <span>
              TP2 <strong className="text-[#00C261]">{tp2.toFixed(decimals)}</strong>
              {' < '}
              TP1 <strong className="text-cyan-300">{tp1.toFixed(decimals)}</strong>
              {' < '}
              EP <strong className="text-white">{entryPrice.toFixed(decimals)}</strong>
              {' < '}
              SL <strong className="text-red-300">{stopLoss.toFixed(decimals)}</strong>
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-[10px] font-bold text-slate-300 flex-wrap">
          <span className="text-slate-400">
            Bid <strong className="text-white">{bidQuote.toFixed(decimals)}</strong> · Ask{' '}
            <strong className="text-cyan-300">{askQuote.toFixed(decimals)}</strong> ({resolvedSpreadPips}p)
          </span>
          <span>
            Risk: <strong className="text-red-400">-{slDistPips}p</strong>
          </span>
          <span>
            TP1: <strong className="text-cyan-300">+{tp1DistPips}p</strong>
          </span>
          <span>
            TP2: <strong className="text-[#00C261]">+{tp2DistPips}p</strong>
          </span>
          <span className="text-[#D4AF37]">R:R 1:{geomRr}</span>
        </div>
      </div>

      {/* Inline Execution / BOS Conflict Alert Strip when Trade Readiness is Blocked */}
      {executionReadiness && executionReadiness !== 'READY_ENTER' && executionReadinessReason && (
        <div
          className={`px-3 py-2 rounded-xl border text-[11px] flex items-center gap-2 ${
            executionReadiness === 'WAIT_PULLBACK'
              ? 'bg-amber-950/50 border-amber-500/50 text-amber-200'
              : 'bg-red-950/55 border-red-500/60 text-red-200'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span className="leading-snug">
            <strong>{executionReadiness.replace(/_/g, ' ')}:</strong> {executionReadinessReason}
          </span>
        </div>
      )}

      {/* Interactive Candle Price Controls (Ultra-Fine Sub-Pip & Pip Ticks Update SL, TP, BUY/SELL & Cards Live) */}
      <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-bold mr-1">Move Candle Tick:</span>
          <button
            type="button"
            onClick={() => handleNudge(-pipStep10)}
            className="px-2 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-500/40 font-bold flex items-center gap-0.5 transition active:scale-95"
          >
            <Minus className="w-3 h-3" />
            <span>-10p</span>
          </button>
          <button
            type="button"
            onClick={() => handleNudge(-pipStep1)}
            className="px-2 py-1.5 rounded-lg bg-red-950/45 hover:bg-red-900 text-red-300 border border-red-500/35 font-bold transition active:scale-95"
          >
            -1p
          </button>
          <button
            type="button"
            onClick={() => handleNudge(-microStep)}
            className="px-2 py-1.5 rounded-lg bg-red-950/30 hover:bg-red-900 text-red-200 border border-red-500/25 font-bold transition active:scale-95"
          >
            -0.2p
          </button>

          <input
            type="number"
            step="any"
            value={livePrice}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v > 0) onCandlePriceChange(v);
            }}
            aria-label={`Live candle price for ${pair}`}
            className="w-28 bg-slate-950 border border-[#D4AF37]/60 rounded-lg px-2.5 py-1.5 text-white font-black text-center text-xs focus:border-[#D4AF37] outline-none"
          />

          <button
            type="button"
            onClick={() => handleNudge(microStep)}
            className="px-2 py-1.5 rounded-lg bg-emerald-950/30 hover:bg-emerald-900 text-emerald-200 border border-emerald-500/25 font-bold transition active:scale-95"
          >
            +0.2p
          </button>
          <button
            type="button"
            onClick={() => handleNudge(pipStep1)}
            className="px-2 py-1.5 rounded-lg bg-emerald-950/45 hover:bg-emerald-900 text-[#00C261] border border-emerald-500/35 font-bold transition active:scale-95"
          >
            +1p
          </button>
          <button
            type="button"
            onClick={() => handleNudge(pipStep10)}
            className="px-2 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 text-[#00C261] border border-emerald-500/40 font-bold flex items-center gap-0.5 transition active:scale-95"
          >
            <Plus className="w-3 h-3" />
            <span>+10p</span>
          </button>
        </div>

        <div className="flex items-center justify-between xl:justify-end gap-2">
          <span className="text-[11px] text-slate-400">
            Instantaneous sync across SL, TP, BUY/SELL & all cards
          </span>
          {isLockedToCustom && (
            <button
              type="button"
              onClick={onResetToLiveStream}
              className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-[#00C261] border border-[#00C261]/50 font-bold flex items-center gap-1 transition shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Resume 24/7 Live Feed</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
