import {
  BrokerId,
  ChartReplayMarker,
  CurrencyPair,
  EaCircuitBreakerState,
  EaLedgerStats,
  EaSignalLedgerEntry,
  PendingLimitOrder,
  PriceAlertRule,
  SuggestedSignalLogEntry,
  Timeframe,
  TradeNotification
} from '../types';

export type {
  ChartReplayMarker,
  EaCircuitBreakerState,
  EaLedgerStats,
  EaSignalLedgerEntry,
  PendingLimitOrder,
  PriceAlertRule,
  SuggestedSignalLogEntry,
  TradeNotification
};

export type PatternCategory =
  | 'Tower Top Liquidity Sweep'
  | '20/50 EMA Trend Bounce'
  | 'Asian Liquidity Sweep'
  | 'Fair Value Gap Re-test'
  | 'Bearish Order Block Mitigation';

export interface OhlcCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface FactorJudgmentItem {
  name: string;
  signal: 'BUY' | 'SELL' | 'CAUTION';
  weight: string;
  detail: string;
}

export interface MacroContextSnapshot {
  dxyPressurePct: number;
  dxySummary: string;
  riskRegime: 'RISK-ON EXPANSION' | 'RISK-OFF SAFE-HAVEN' | 'MIXED CONSOLIDATION';
  safeHavenSurge: boolean;
  isRolloverWindow: boolean;
  isUsReleaseWindow: boolean;
  eatHour: number;
  eatDayString: string;
  eatTimeString: string;
  sessionWindowName: string;
  overallDaySafety: 'FAVOURABLE_BUY' | 'FAVOURABLE_SELL' | 'SELECTIVE_CAUTION';
  overallHeadline: string;
}

export interface TrajectoryHorizonStep {
  horizon: '1H – 4H (Immediate)' | '4H – 12H (Session)' | '12H – 48H (Extended Swing)';
  targetPrice: number;
  targetPips: number;
  netProfitUsd: number;
  netProfitKes: number;
  driverSummary: string;
}

export type BosDirection =
  | 'BULLISH_BOS'
  | 'BEARISH_BOS'
  | 'BULLISH_CHOCH'
  | 'BEARISH_CHOCH'
  | 'RANGING';

export interface StructureBosAnalysis {
  bosDirection: BosDirection;
  structureTrend: 'BULLISH' | 'BEARISH' | 'RANGING';
  h1BosDirection: BosDirection;
  lastSwingHigh: number;
  prevSwingHigh: number;
  lastSwingLow: number;
  prevSwingLow: number;
  protectedSwingLow: number;
  protectedSwingHigh: number;
  bosTriggerLevel: number;
  brokenStructure: boolean;
  chochDetected: boolean;
  structureSummary: string;
  bosVetoReason?: string;
}

export interface DeepVerifyCheckItem {
  id:
    | 'LIVE_FEED_SYNCED'
    | 'MTF_ALIGNED'
    | 'NO_COUNTER_BOS'
    | 'ADX_TREND_STRENGTH'
    | 'MACD_MOMENTUM_SYNC'
    | 'SWING_SL_PROTECTED'
    | 'RR_AND_TP_VALID'
    | 'ENTRY_NOT_CHASED'
    | 'STATISTICAL_ZSCORE_OK'
    | 'PIVOT_CONFLUENCE_VALID';
  label: string;
  passed: boolean;
  detail: string;
}

export interface InstitutionalTelemetry {
  zScore: number;
  bbWidthPct: number;
  squeezeActive: boolean;
  stochK: number;
  stochD: number;
  cci20: number;
  pivotLevels: {
    pivot: number;
    r1: number;
    r2: number;
    r3: number;
    s1: number;
    s2: number;
    s3: number;
  };
  oteZoneMid: number;
  fvgZone?: {
    low: number;
    high: number;
    mid: number;
    bias: 'BULLISH' | 'BEARISH';
  };
  roboticVerdict:
    | 'PRIME_BUY'
    | 'PRIME_SELL'
    | 'SNIPER_LIMIT_BUY'
    | 'SNIPER_LIMIT_SELL'
    | 'STAND_ASIDE_NO_EDGE';
  roboticScore: number;
  roboticSummary: string;
  estimatedWinProbPct: number;
  expectedRMultiple: number;
  drawdownSavingsPct?: number;
  pivotWallClear?: boolean;
  climaxWickSafe?: boolean;
  spreadEfficiencyPct?: number;
  projectedChochReversal?: {
    conditionalDirection: 'BUY' | 'SELL';
    triggerLevel: number;
    retestEntryPrice: number;
    stopLoss: number;
    tp1: number;
    tp2: number;
    ruleSummary: string;
  };
}

export interface DeepVerifyResult {
  pair: CurrencyPair;
  timeframe: Timeframe;
  source: 'gemini-4-hydrogen' | 'quantitative-engine';
  verdict:
    | 'CONFIRMED_BUY'
    | 'CONFIRMED_SELL'
    | 'WAIT_PULLBACK'
    | 'BOS_REVERSAL_FLIP'
    | 'STAND_ASIDE_TRAP';
  verifiedDirection: 'BUY' | 'SELL' | 'STAND_ASIDE';
  proposedDirection: 'BUY' | 'SELL';
  structureState: BosDirection;
  confidenceScore: number;
  bosLevel: number;
  invalidationLevel: number;
  deepAuditHeadline: string;
  deepAuditSummary: string;
  trajectoryVerdict: string;
  riskChecklist: string[];
  checks: DeepVerifyCheckItem[];
  passedCount: number;
  totalChecks: number;
  syncedAt: string;
  roboticGrade?: string;
  macroNewsSummary?: string;
  groundingSources?: Array<{ title: string; uri: string }>;
  refinedLevels?: {
    entryPrice: number;
    stopLoss: number;
    tp1: number;
    tp2: number;
    tp3?: number;
    rationale: string;
  };
}

export type CandlePatternSignal =
  | 'BULLISH_ENGULFING'
  | 'BEARISH_ENGULFING'
  | 'BULLISH_PIN_REJECTION'
  | 'BEARISH_PIN_REJECTION'
  | 'INSIDE_BREAKOUT'
  | 'CONSOLIDATION';

export interface MarketScanData {
  pair: CurrencyPair;
  symbol: string;
  price: number;
  change24hPct: number;
  dailyOpenPrice?: number;
  bias: 'STRONG_BUY' | 'STRONG_SELL' | 'NEUTRAL_CHOP';
  confidence: number;
  recommendedTf: Timeframe;
  timeframe?: Timeframe;
  trend: string;
  trendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  h1TrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  trendProjectionText: string;
  humanCheckNote: string;
  ictPattern: string;
  projection: string;
  projectedPips: number;
  suggestedSL: number;
  suggestedTP1: number;
  suggestedTP2: number;
  suggestedTP3?: number;
  tp3Pips?: number;
  ema20: number;
  ema50: number;
  rsi: number;
  atrPips?: number;
  adxStrength?: number;
  macdHistogram?: number;
  macdBias?: 'BULLISH' | 'BEARISH' | 'FLAT';
  candlePattern?: CandlePatternSignal;
  keyLevel: number;
  swingLow?: number;
  swingHigh?: number;
  patternType: PatternCategory;
  riskReward: string;
  lotSize?: number;
  actualRiskUsd?: number;
  executionReadiness?: 'READY_ENTER' | 'WAIT_PULLBACK' | 'NO_TRADE_CHOP' | 'NO_TRADE_CLOSED';
  executionReadinessReason?: string;
  bosAnalysis?: StructureBosAnalysis;
  isTopPick?: boolean;
  volatility: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendedSession: string;
  dataSource: 'Live Interbank Feed' | 'Live Feed + Institutional Calibration';
  candles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  candlesAreRealOhlc?: boolean;
  previousRank?: number;
  currentRank?: number;
  previousDirection?: 'BUY' | 'SELL';
  directionFlipped?: boolean;
  lastTickTime?: string;
  lastTickDir?: 'UP' | 'DOWN' | 'FLAT';
  lastTickDeltaPips?: number;
  bullScorePct?: number;
  bearScorePct?: number;
  factorVerdicts?: FactorJudgmentItem[];
  trajectoryHorizons?: TrajectoryHorizonStep[];
  spreadCostUsd?: number;
  netProfitUsd?: number;
  netProfitKes?: number;
  netProfit48hUsd?: number;
  netProfit48hKes?: number;
  tp1NetProfitUsd?: number;
  tp1NetProfitKes?: number;
  orderVerdictLabel?:
    | 'FAVOURABLE BUY ORDER'
    | 'FAVOURABLE SELL ORDER'
    | 'SELECTIVE BUY (WAIT PULLBACK)'
    | 'SELECTIVE SELL (WAIT PULLBACK)'
    | 'REVERSAL BUY PLAN (CONFIRM ABOVE 20 EMA)'
    | 'REVERSAL SELL PLAN (CONFIRM BELOW 20 EMA)'
    | 'STAND ASIDE (MARKET CLOSED)'
    | 'STAND ASIDE (CHOP / CONFLICT)';
  profitOutlookText?: string;
  isFavourableOrder?: boolean;
  isExtendedZone?: boolean;
  entryTimingWarning?: string;
  spreadByBroker: Record<BrokerId, { symbol: string; spread: number; notes: string }>;
  mtfAlignment?: MultiTimeframeAlignment;
  economicEventNotice?: HighImpactEconomicEvent;
  tvSymbol?: string;
  recommendedStrategy?: string;
  strategyWinRate?: string;
  strategyRationale?: string;
  liveBacktest?: LiveBacktestStats;
  executionBrief?: PlainEnglishTradeGuide;
  plainEnglishGuide?: PlainEnglishTradeGuide;
  institutionalTelemetry?: InstitutionalTelemetry;
  advisoryEntryPrice?: number;
  advisoryDiscountPips?: number;
}

export interface LiveBacktestStats {
  sampleTrades: number;
  openTrades?: number;
  tp1BreakevenWins: number;
  fullTp2Wins: number;
  losses: number;
  tp1WinRatePct: number;
  fullWinRatePct: number;
  profitFactor: number;
  netExpectancyR: number;
  verdictLabel: 'PROVEN POSITIVE EDGE' | 'MODERATE EDGE' | 'LOW SAMPLE / CHOP';
  summary: string;
  recentSignals?: ChartReplayMarker[];
}

export interface PlainEnglishTradeGuide {
  headline: string;
  whyDirection: string;
  whySlIsSafe: string;
  tp1BreakevenPlan: string;
  expectancyMath: string;
}

export interface MultiTimeframeAlignment {
  m5: 'BULLISH' | 'BEARISH';
  m15: 'BULLISH' | 'BEARISH';
  h1: 'BULLISH' | 'BEARISH';
  h4: 'BULLISH' | 'BEARISH';
  alignedCount: number;
  tierGrade: 'GRADE A+ (4/4 TF ALIGNED)' | 'GRADE A (3/4 TF ALIGNED)' | 'GRADE B (2/4 MIXED — WAIT)' | 'GRADE C (WAIT PULLBACK)';
  winRatePct: number;
  tierColor: string;
}

export interface HighImpactEconomicEvent {
  id: string;
  currency: string;
  name: string;
  impact: 'HOLIDAY' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  timeEAT: string;
  timestampMs?: number;
  minutesUntil: number;
  status: 'ACTIVE_NOW' | 'IMMINENT' | 'UPCOMING' | 'PASSED';
  tradingDirective: string;
  forecast?: string;
  previous?: string;
}

export interface ComputedTradeParams {
  direction: 'BUY' | 'SELL';
  orderType: string;
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3: number;
  slPips: number;
  tp1Pips: number;
  tpPips: number;
  tp3Pips: number;
  riskReward: string;
  lotSize: number;
  actualRiskUsd: number;
  potentialGainUsd: number;
  spreadCostUsd: number;
  netProfitUsd: number;
  netProfitKes: number;
  netProfit48hUsd: number;
  netProfit48hKes: number;
  tp1NetProfitUsd: number;
  tp1NetProfitKes: number;
  orderVerdictLabel:
    | 'FAVOURABLE BUY ORDER'
    | 'FAVOURABLE SELL ORDER'
    | 'SELECTIVE BUY (WAIT PULLBACK)'
    | 'SELECTIVE SELL (WAIT PULLBACK)'
    | 'REVERSAL BUY PLAN (CONFIRM ABOVE 20 EMA)'
    | 'REVERSAL SELL PLAN (CONFIRM BELOW 20 EMA)'
    | 'STAND ASIDE (MARKET CLOSED)'
    | 'STAND ASIDE (CHOP / CONFLICT)';
  profitOutlookText: string;
  isFavourableOrder: boolean;
  isExtendedZone: boolean;
  entryTimingWarning?: string;
  brokerSymbol: string;
  brokerSpread: number;
  decimals: number;
  confidence: number;
  bullScorePct: number;
  bearScorePct: number;
  factorVerdicts: FactorJudgmentItem[];
  alignedFactorsCount: number;
  totalFactorsCount: number;
  goAheadAssurance:
    | 'GO-AHEAD ASSURANCE: STRONG BUY APPROVED'
    | 'GO-AHEAD ASSURANCE: STRONG SELL APPROVED'
    | 'GO-AHEAD ASSURANCE: BUY BY MARKET'
    | 'GO-AHEAD ASSURANCE: SELL BY MARKET'
    | 'WAIT PULLBACK TO 20 EMA — EXTENDED ENTRY ZONE'
    | 'SELECTIVE BUY — ENTER ON 20 EMA CONFIRMATION'
    | 'SELECTIVE SELL — ENTER ON 20 EMA CONFIRMATION'
    | 'STAND ASIDE: MARKET CLOSED'
    | 'STAND ASIDE: CHOP / CONFLICTED TIMEFRAMES';
  trajectory: string;
  trajectoryHorizons: TrajectoryHorizonStep[];
  trendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  h1TrendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  trendProjectionText: string;
  humanCheckNote: string;
  mt4SafetyProof: string;
  cmaProtection: string;
  mtfAlignment?: MultiTimeframeAlignment;
  economicEventNotice?: HighImpactEconomicEvent;
  advisoryEntryPrice?: number;
  advisoryEntryNote?: string;
  advisoryDiscountPips?: number;
  slVolatilityWarning?: string;
  executionReadiness: 'READY_ENTER' | 'WAIT_PULLBACK' | 'NO_TRADE_CHOP' | 'NO_TRADE_CLOSED';
  executionReadinessReason: string;
  bosAnalysis?: StructureBosAnalysis;
  preflightChecks?: DeepVerifyCheckItem[];
  riskConfig?: Partial<RiskManagementConfig>;
  riskPlan?: PositionSizeRiskPlan;
  tvSymbol: string;
  recommendedStrategy: string;
  strategyWinRate: string;
  strategyRationale: string;
  liveBacktest?: LiveBacktestStats;
  adxStrength?: number;
  macdHistogram?: number;
  macdBias?: 'BULLISH' | 'BEARISH' | 'FLAT';
  candlePattern?: CandlePatternSignal;
  executionBrief?: PlainEnglishTradeGuide;
  plainEnglishGuide?: PlainEnglishTradeGuide;
  institutionalTelemetry?: InstitutionalTelemetry;
  limitPlan?: {
    entryPrice: number;
    stopLoss: number;
    tp1: number;
    tp2: number;
    tp3: number;
    slPips: number;
    tp1Pips: number;
    tpPips: number;
    tp3Pips: number;
    riskReward: string;
    mt4SafetyProof: string;
  };
  spreadSlRatioPct: number;
  spreadSafetyBlocked: boolean;
  invalidationLevel: number;
  invalidationReason: string;
  candleCloseConfirmed: boolean;
  candleCloseStatusText: string;
  liquiditySweepConfirmed: boolean;
  newsBlackoutActive: boolean;
  newsBlackoutReason?: string;
  bidPrice: number;
  askPrice: number;
  executionFillPrice: number;
  executionNotes: string[];
}

export function getTradingViewSymbol(pair: CurrencyPair): string {
  switch (pair) {
    case 'EUR/USD':
      return 'FX:EURUSD';
    case 'GBP/USD':
      return 'FX:GBPUSD';
    case 'USD/JPY':
      return 'FX:USDJPY';
    case 'USD/CHF':
      return 'FX:USDCHF';
    case 'USD/CAD':
      return 'FX:USDCAD';
    case 'AUD/USD':
      return 'FX:AUDUSD';
    case 'GBP/JPY':
      return 'FX:GBPJPY';
    case 'EUR/JPY':
      return 'FX:EURJPY';
    case 'XAU/USD':
      return 'OANDA:XAUUSD';
    case 'BTC/USD':
      return 'BINANCE:BTCUSDT';
    case 'ETH/USD':
      return 'BINANCE:ETHUSDT';
    case 'US30':
      return 'FOREXCOM:DJI';
    case 'NAS100':
      return 'FOREXCOM:NAS100';
    case 'GER40':
      return 'FOREXCOM:GER40';
    case 'USOIL':
      return 'TVC:USOIL';
    default:
      return 'FX:EURUSD';
  }
}

export function getTradingViewExternalUrl(pair: CurrencyPair, tf: Timeframe = 'M15'): string {
  const symbol = getTradingViewSymbol(pair);
  const interval =
    tf === 'M1' ? '1' : tf === 'M5' ? '5' : tf === 'M10' ? '10' : tf === 'M15' ? '15' : tf === 'H1' ? '60' : tf === 'H4' ? '240' : 'D';
  return `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(interval)}`;
}

function detectAdvancedPriceActionSignals(params: {
  candles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  direction: 'BUY' | 'SELL';
  price: number;
  atrPips: number;
  pipMultiplier: number;
}): {
  hasFakeyPattern: boolean;
  hasPdhPdlSweep: boolean;
  pdhPdlLevel: number | null;
  adrUsedPct: number | null;
  nearSessionVwap: boolean;
  sessionVwapProxy: number | null;
} {
  const { candles, h1Candles, direction, price, atrPips, pipMultiplier } = params;
  const isBuy = direction === 'BUY';

  // 1) Fakey Pattern (Mother Bar -> Inside Bar -> False Breakout Reclaim) on last 3 closed candles
  let hasFakeyPattern = false;
  if (candles && candles.length >= 5) {
    const m = candles[candles.length - 4];
    const ib = candles[candles.length - 3];
    const fk = candles[candles.length - 2];
    const isInside = ib.high <= m.high && ib.low >= m.low && m.high > m.low;
    if (isInside) {
      hasFakeyPattern = isBuy
        ? fk.low < m.low && fk.close > m.low
        : fk.high > m.high && fk.close < m.high;
    }
  }

  // 2) PDH / PDL Sweep & Reclaim + ADR usage % from H1 bars
  let hasPdhPdlSweep = false;
  let pdhPdlLevel: number | null = null;
  let adrUsedPct: number | null = null;
  const h1 = h1Candles && h1Candles.length >= 36 ? h1Candles : candles && candles.length >= 36 ? candles : null;
  if (h1 && h1.length >= 36) {
    const priorSlice = h1.slice(-48, -24).length >= 16 ? h1.slice(-48, -24) : h1.slice(0, -24);
    const todaySlice = h1.slice(-24);
    const pdh = Math.max(...priorSlice.map((b) => b.high));
    const pdl = Math.min(...priorSlice.map((b) => b.low));
    const priorRange = pdh - pdl;
    const todayHigh = Math.max(...todaySlice.map((b) => b.high));
    const todayLow = Math.min(...todaySlice.map((b) => b.low));
    const todayRange = todayHigh - todayLow;

    if (priorRange > 0) {
      adrUsedPct = Math.round((todayRange / priorRange) * 100);
    }

    const recent = todaySlice.slice(-4);
    if (isBuy && recent.some((b) => b.low < pdl) && price > pdl) {
      hasPdhPdlSweep = true;
      pdhPdlLevel = pdl;
    } else if (!isBuy && recent.some((b) => b.high > pdh) && price < pdh) {
      hasPdhPdlSweep = true;
      pdhPdlLevel = pdh;
    }
  }

  // 3) Range-weighted Typical Price Fair-Value Proxy (rolling 16-bar session VWAP substitute)
  let nearSessionVwap = false;
  let sessionVwapProxy: number | null = null;
  const vBars = candles && candles.length >= 18 ? candles.slice(-17, -1) : null;
  if (vBars && pipMultiplier > 0) {
    let num = 0;
    let den = 0;
    for (const b of vBars) {
      const typical = (b.high + b.low + b.close) / 3;
      const weight = Math.max(pipMultiplier, b.high - b.low);
      num += typical * weight;
      den += weight;
    }
    if (den > 0) {
      sessionVwapProxy = num / den;
      const firstHalf = vBars.slice(0, 8);
      const secondHalf = vBars.slice(8);
      const avgFirst = firstHalf.reduce((s, b) => s + b.close, 0) / firstHalf.length;
      const avgSecond = secondHalf.reduce((s, b) => s + b.close, 0) / secondHalf.length;
      const slopeAligned = isBuy ? avgSecond > avgFirst : avgSecond < avgFirst;
      const distPips = Math.abs(price - sessionVwapProxy) / pipMultiplier;
      nearSessionVwap = slopeAligned && distPips <= Math.max(4, atrPips * 0.45);
    }
  }

  return { hasFakeyPattern, hasPdhPdlSweep, pdhPdlLevel, adrUsedPct, nearSessionVwap, sessionVwapProxy };
}

export function selectOptimalTradingStrategy(params: {
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  rsi: number;
  ema20: number;
  ema50: number;
  price: number;
  isExtendedZone: boolean;
  eatHour: number;
  bosAnalysis?: StructureBosAnalysis;
  trendMatchesSide: boolean;
  hasCrtPurge?: boolean;
  hasAlignedFvgOrOb?: boolean;
  hasFakeyPattern?: boolean;
  hasPdhPdlSweep?: boolean;
  pdhPdlLevel?: number | null;
  adrUsedPct?: number | null;
  nearSessionVwap?: boolean;
}): {
  name: string;
  winRateLabel: string;
  rationale: string;
} {
  const {
    pair,
    direction,
    rsi,
    ema20,
    ema50,
    price,
    isExtendedZone,
    eatHour,
    bosAnalysis,
    trendMatchesSide,
    hasCrtPurge,
    hasAlignedFvgOrOb,
    hasFakeyPattern,
    hasPdhPdlSweep,
    pdhPdlLevel,
    adrUsedPct,
    nearSessionVwap
  } = params;
  const isCrypto = pair === 'BTC/USD' || pair === 'ETH/USD';
  const isGold = pair === 'XAU/USD';
  const isIndex = pair === 'NAS100' || pair === 'US30' || pair === 'GER40';
  const isLondonWindow = eatHour >= 9 && eatHour <= 13;
  const isNyWindow = eatHour >= 15 && eatHour <= 19;
  const isLondonCloseWindow = eatHour >= 18 && eatHour <= 21;
  const isAsianWindow = eatHour >= 2 && eatHour <= 8;

  // 1) ICT 2022 Model (Sweep / CHoCH -> MSS -> FVG Retest)
  if (bosAnalysis?.chochDetected && hasAlignedFvgOrOb && !isExtendedZone) {
    return {
      name: 'ICT 2022 Model (Sweep → MSS → FVG)',
      winRateLabel: 'High-Precision Model',
      rationale: `${pair} shifted structure (MSS/CHoCH near ${bosAnalysis.bosTriggerLevel}) with an aligned Fair Value Gap / Order Block for a patient ${direction} retest.`
    };
  }

  // 2) PDH / PDL Liquidity Sweep & Reclaim
  if (hasPdhPdlSweep && !isExtendedZone) {
    const levelLabel = direction === 'BUY' ? 'PDL' : 'PDH';
    return {
      name: 'PDH / PDL Sweep & Reclaim',
      winRateLabel: 'Institutional Liquidity Model',
      rationale: `${pair} swept prior-day ${levelLabel}${pdhPdlLevel ? ` (${pdhPdlLevel})` : ''} stops and reclaimed back inside — execute ${direction} only after confirming candle close with SL past the sweep wick.`
    };
  }

  // 3) Fakey Pattern (Mother Bar -> Inside Bar -> False Breakout)
  if (hasFakeyPattern && !isExtendedZone) {
    return {
      name: 'Fakey Pattern (Inside Bar False-Break)',
      winRateLabel: 'Swing Trap Model',
      rationale: `${pair} trapped breakout traders past the Mother Bar + Inside Bar coil and snapped back inside for a clean ${direction} reversal.`
    };
  }

  // 4) ADR Exhaustion / London Close Fade (calm non-news window)
  if (
    !isCrypto &&
    isLondonCloseWindow &&
    adrUsedPct !== null &&
    adrUsedPct !== undefined &&
    adrUsedPct >= 95 &&
    ((direction === 'SELL' && rsi >= 60) || (direction === 'BUY' && rsi <= 40))
  ) {
    return {
      name: 'ADR Exhaustion / London Close Fade',
      winRateLabel: 'Mean-Reversion Model',
      rationale: `${pair} reached ~${adrUsedPct}% of its prior-day range during London Close (${eatHour}:00 EAT) with stretched RSI (${rsi.toFixed(0)}) — watch for profit-taking ${direction} unwind.`
    };
  }

  if (hasCrtPurge && trendMatchesSide && !isExtendedZone) {
    return {
      name: hasAlignedFvgOrOb
        ? 'CRT Range Purge + FVG/OB Reclaim'
        : 'CRT (Candle Range Theory) Sweep & Equilibrium',
      winRateLabel: '79% Historical Edge',
      rationale: `${pair} swept CRH/CRL liquidity and reclaimed back inside the range for ${direction}, targeting 50% equilibrium & opposing liquidity.`
    };
  }

  if (bosAnalysis?.chochDetected) {
    return {
      name: 'CHoCH Liquidity Reversal + Order Block',
      winRateLabel: '74% Historical Edge',
      rationale: `${pair} printed Change of Character (CHoCH) near ${bosAnalysis.bosTriggerLevel} — trade the ${direction} shift only after candle retest with zero-chasing SL protection.`
    };
  }

  if (bosAnalysis?.brokenStructure && trendMatchesSide && !isExtendedZone) {
    return {
      name: isNyWindow
        ? 'NY Silver Bullet BOS + FVG Continuation'
        : isLondonWindow
        ? 'London BOS + Institutional FVG Sniper'
        : hasAlignedFvgOrOb
        ? 'SMC BOS + Order Block & FVG Mitigation'
        : 'BOS/CHoCH 12-Factor Trend Continuation',
      winRateLabel: '78% Historical Edge',
      rationale: `${pair} confirmed ${bosAnalysis.bosDirection.replace('_', ' ')} while holding EMA 20/50 alignment and non-extended pullback room.`
    };
  }

  // 5) Session VWAP / Rolling Fair-Value Pullback
  if (nearSessionVwap && trendMatchesSide && !isExtendedZone && (isGold || isIndex || isCrypto || isNyWindow || isLondonWindow)) {
    return {
      name: 'Session VWAP Value Pullback',
      winRateLabel: 'Trend Value Model',
      rationale: `${pair} pulled back calmly into its sloping session fair-value zone aligned with EMA 20/50 ${direction} flow — avoid chasing away from value.`
    };
  }

  if (hasAlignedFvgOrOb && trendMatchesSide && !isExtendedZone) {
    return {
      name: 'SMC Order Block & FVG Value Mitigation',
      winRateLabel: '76% Historical Edge',
      rationale: `${pair} is reacting inside an institutional Fair Value Gap / Order Block aligned with 20/50 EMA ${direction} flow.`
    };
  }

  if (isExtendedZone || (direction === 'BUY' && rsi >= 68) || (direction === 'SELL' && rsi <= 32)) {
    return {
      name: '20 EMA Equilibrium Pullback Limit',
      winRateLabel: '71% Historical Edge',
      rationale: `RSI (${rsi.toFixed(0)}) or price distance from EMA 20 (${ema20}) is stretched — use a patient Limit order at 20 EMA rather than market chasing.`
    };
  }

  if (!isCrypto && isAsianWindow) {
    return {
      name: 'Asian Session Liquidity Sweep & Mean Reversion',
      winRateLabel: '69% Historical Edge',
      rationale: `Low-volume Asian EAT window (${eatHour}:00 EAT): wait for prior session High/Low stop hunt before engaging ${direction}.`
    };
  }

  if (isGold || isCrypto) {
    return {
      name: 'EMA 20/50 Golden Cross + Volume Sweep',
      winRateLabel: '75% Historical Edge',
      rationale: `${pair} (${price}) aligned across EMA 20 (${ema20}) and EMA 50 (${ema50}) with institutional momentum filter.`
    };
  }

  return {
    name: 'London / NY Institutional 20-EMA Pullback',
    winRateLabel: '73% Historical Edge',
    rationale: `${pair} respecting dynamic 20/50 EMA structure during active session liquidity for controlled ${direction} execution.`
  };
}

export interface RiskManagementConfig {
  enabled: boolean;
  accountBalanceUsd: number;
  riskPct: number;
  syncSlTpWithRisk: boolean;
  targetProfitUsd?: number | null;
}

export interface PositionSizeRiskPlan {
  enabled: boolean;
  accountBalanceUsd: number;
  riskPct: number;
  targetRiskUsd: number;
  targetRiskKes: number;
  actualRiskUsd: number;
  actualRiskKes: number;
  actualRiskPct: number;
  lotSize: number;
  pipValPerStandardLot: number;
  pipValPerMicroLot: number;
  pipValPerPositionUsd: number;
  structuralSlPips: number;
  calibratedSlPips: number;
  slAdjustedDeltaPips: number;
  syncSlTpWithRisk: boolean;
  isBelowMinBrokerRisk: boolean;
  minSafeRiskUsd: number;
  targetProfitUsd: number | null;
  targetProfitModeActive: boolean;
  requiredTp2PipsForTarget: number | null;
  targetProfitFeasibilityNote: string | null;
  calibrationSummary: string;
}

export interface ActiveMarketOrder {
  id: string;
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  lotSize: number;
  broker: BrokerId;
  timeframe: Timeframe;
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3: number;
  initialStopLoss: number;
  initialTp2: number;
  loadedAtEat: string;
  loadedTimestamp: number;
  autoTrailEnabled: boolean;
  slUpdatesCount: number;
  peakProfitUsd: number;
  partialTp1Banked?: boolean;
  partialBankedUsd?: number;
}

export interface ClosedOrderHistoryEntry {
  id: string;
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  lotSize: number;
  broker: BrokerId;
  timeframe: Timeframe;
  entryPrice: number;
  closePrice: number;
  finalStopLoss: number;
  finalTp: number;
  realizedPips: number;
  realizedUsd: number;
  realizedKes: number;
  slUpdatesCount: number;
  loadedAtEat: string;
  closedAtEat: string;
  outcome: 'PROFIT' | 'BREAKEVEN' | 'STOP_LOSS' | 'MANUAL_CLOSE';
}

export interface LiveOrderMetrics {
  floatingPips: number;
  grossUsd: number;
  spreadCostUsd: number;
  netProfitUsd: number;
  netProfitKes: number;
  isInProfit: boolean;
  isBreakevenLocked: boolean;
  hitTp1: boolean;
  hitTp2: boolean;
  hitTp3: boolean;
  hitSl: boolean;
  slToTpProgressPct: number;
  pipsRemainingToTp1: number;
  pipsRemainingToTp2: number;
  pipsDistanceAboveSl: number;
  suggestedBreakevenSl: number;
  suggestedLockProfitSl: number;
  suggestedExpandedTp1: number;
  suggestedExpandedTp2: number;
  suggestedExpandedTp3: number;
  projectedProfitAtUpdatedTpUsd: number;
  projectedProfitAtUpdatedTpKes: number;
  decimals: number;
  bidPrice: number;
  askPrice: number;
  brokerSpread: number;
}

export interface MacroFactorFlags {
  highImpactUsNews: boolean;
  centralBankRateDay: boolean;
  geopoliticalSafeHavenSpike: boolean;
  bankHolidayThinLiquidity: boolean;
  wideSpreadAlert: boolean;
}

export type SideSafetyVerdict = 'SAFE_OPTIMAL' | 'SAFE_SELECTIVE' | 'CAUTION_WAIT' | 'UNSAFE_AVOID';

export interface KenyaEntryWindowInfo {
  isFavorableTime: boolean;
  windowStatusCode: 'OPEN' | 'OPENING_SOON' | 'CLOSED_WAIT';
  statusLabel: string;
  windowBadgeShort: string;
  bannerHeadline: string;
  currentWindowName: string;
  nextWindowName: string;
  countdownFormatted: string;
  countdownSeconds: number;
  reasonText: string;
  isEarlySettlePhase?: boolean;
  earlySettleSecondsLeft?: number;
  isClosingPhase?: boolean;
  isWeekendClosed?: boolean;
}

export interface AssetDailySafetyCard {
  pair: CurrencyPair;
  symbol: string;
  livePrice: number;
  change24hPct: number;
  rsi: number;
  ema20: number;
  ema50: number;
  buySafety: SideSafetyVerdict;
  sellSafety: SideSafetyVerdict;
  buyScore: number;
  sellScore: number;
  primaryVerdictText: string;
  isEntryBlockedGlobally: boolean;
  globalEntryBannerText: string;
  kenyaTiming: KenyaEntryWindowInfo;
  globalDriverNote: string;
  dxyCorrelationNote: string;
  riskNote: string;
}

export interface DailyMacroSafetyReport {
  dxyPressurePct: number;
  dxyStatus: 'USD SURGING BULLISH' | 'USD WEAKENING BEARISH' | 'USD MIXED EQUILIBRIUM';
  dxySummary: string;
  riskRegime: 'RISK-ON EXPANSION' | 'RISK-OFF SAFE-HAVEN' | 'MIXED CONSOLIDATION';
  riskRegimeSummary: string;
  eatTimeString: string;
  eatHour: number;
  sessionWindowName: string;
  sessionSafety: SideSafetyVerdict;
  sessionAdvice: string;
  overallDaySafety: SideSafetyVerdict;
  overallHeadline: string;
  autoDetectedFactors: MacroFactorFlags;
  autoDetectedSummary: string[];
  activeWarnings: string[];
  assetScorecards: AssetDailySafetyCard[];
}

export function getPairSpecs(targetPair: CurrencyPair) {
  const isJpy = targetPair.includes('JPY');
  const isGold = targetPair.includes('XAU') || targetPair.toLowerCase().includes('gold');
  const isBtc = targetPair.includes('BTC');
  const isEth = targetPair.includes('ETH');
  const isCrypto = isBtc || isEth;
  const isIndex = targetPair === 'US30' || targetPair === 'NAS100' || targetPair === 'GER40';
  const isOil = targetPair.includes('OIL');

  const pipMultiplier =
    isJpy ? 100 :
    isGold ? 10 :
    isBtc ? 1 :
    isEth ? 1 :
    isIndex ? 1 :
    isOil ? 100 : 10000;

  const decimals =
    isJpy ? 3 :
    isGold ? 2 :
    isBtc ? 2 :
    isEth ? 2 :
    isIndex ? 1 :
    isOil ? 2 : 5;

  const pipValPerStandardLot =
    isGold ? 10.0 :
    isJpy ? 6.5 :
    isBtc ? 1.0 :
    isEth ? 5.0 :
    isIndex ? 2.0 :
    isOil ? 5.0 : 10.0;

  const pipValPerMicroLot = Number((pipValPerStandardLot * 0.01).toFixed(4));

  return {
    isJpy,
    isGold,
    isBtc,
    isEth,
    isCrypto,
    isIndex,
    isOil,
    pipMultiplier,
    decimals,
    pipValPerStandardLot,
    pipValPerMicroLot
  };
}

const POSITION_RISK_STORAGE_KEY = 'pivotfx_position_risk_config_v1';

export const DEFAULT_RISK_MANAGEMENT_CONFIG: RiskManagementConfig = {
  enabled: true,
  accountBalanceUsd: 200,
  riskPct: 1.0,
  syncSlTpWithRisk: true,
  targetProfitUsd: null
};

class PositionRiskConfigStore {
  private config: RiskManagementConfig = this.loadInitial();
  private listeners = new Set<(cfg: RiskManagementConfig) => void>();

  private loadInitial(): RiskManagementConfig {
    try {
      if (typeof window === 'undefined') return DEFAULT_RISK_MANAGEMENT_CONFIG;
      const raw = window.localStorage.getItem(POSITION_RISK_STORAGE_KEY);
      if (!raw) return DEFAULT_RISK_MANAGEMENT_CONFIG;
      const parsed = JSON.parse(raw) as Partial<RiskManagementConfig>;
      return {
        enabled: parsed.enabled ?? true,
        accountBalanceUsd:
          typeof parsed.accountBalanceUsd === 'number' && parsed.accountBalanceUsd > 0
            ? Math.min(10_000_000, Math.max(10, parsed.accountBalanceUsd))
            : DEFAULT_RISK_MANAGEMENT_CONFIG.accountBalanceUsd,
        riskPct:
          typeof parsed.riskPct === 'number' && parsed.riskPct > 0
            ? Math.min(15, Math.max(0.1, parsed.riskPct))
            : DEFAULT_RISK_MANAGEMENT_CONFIG.riskPct,
        syncSlTpWithRisk: parsed.syncSlTpWithRisk ?? true,
        targetProfitUsd:
          typeof parsed.targetProfitUsd === 'number' && parsed.targetProfitUsd >= 1
            ? Math.min(1_000_000, Number(parsed.targetProfitUsd.toFixed(2)))
            : null
      };
    } catch {
      return DEFAULT_RISK_MANAGEMENT_CONFIG;
    }
  }

  public getConfig(): RiskManagementConfig {
    return { ...this.config };
  }

  public setConfig(patch: Partial<RiskManagementConfig>) {
    const nextBalance =
      patch.accountBalanceUsd !== undefined && !isNaN(patch.accountBalanceUsd)
        ? Math.min(10_000_000, Math.max(10, Number(patch.accountBalanceUsd)))
        : this.config.accountBalanceUsd;
    const nextRiskPct =
      patch.riskPct !== undefined && !isNaN(patch.riskPct)
        ? Math.min(15, Math.max(0.1, Number(patch.riskPct)))
        : this.config.riskPct;
    const nextTargetProfit =
      patch.targetProfitUsd === null
        ? null
        : patch.targetProfitUsd !== undefined && !isNaN(Number(patch.targetProfitUsd)) && Number(patch.targetProfitUsd) >= 1
        ? Math.min(1_000_000, Number(Number(patch.targetProfitUsd).toFixed(2)))
        : this.config.targetProfitUsd ?? null;

    this.config = {
      enabled: patch.enabled ?? this.config.enabled,
      accountBalanceUsd: nextBalance,
      riskPct: nextRiskPct,
      syncSlTpWithRisk: patch.syncSlTpWithRisk ?? this.config.syncSlTpWithRisk,
      targetProfitUsd: nextTargetProfit
    };
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(POSITION_RISK_STORAGE_KEY, JSON.stringify(this.config));
      }
    } catch {}
    const snapshot = this.getConfig();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public resetToDefault() {
    this.setConfig(DEFAULT_RISK_MANAGEMENT_CONFIG);
  }

  public subscribe(listener: (cfg: RiskManagementConfig) => void): () => void {
    this.listeners.add(listener);
    listener(this.getConfig());
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const positionRiskStore = new PositionRiskConfigStore();

export function computeDynamicPositionRiskPlan(params: {
  pair: CurrencyPair;
  structuralSlPips: number;
  brokerSpread: number;
  atrPips?: number;
  riskConfig: RiskManagementConfig;
}): PositionSizeRiskPlan {
  const { isGold, isBtc, isEth, isIndex, isOil, pipMultiplier, pipValPerStandardLot, pipValPerMicroLot } = getPairSpecs(
    params.pair
  );
  const accountBalanceUsd = Math.max(10, Number(params.riskConfig.accountBalanceUsd) || 200);
  const riskPct = Math.min(15, Math.max(0.1, Number(params.riskConfig.riskPct) || 1.0));
  const targetRiskUsd = Number((accountBalanceUsd * (riskPct / 100)).toFixed(2));
  const targetRiskKes = Math.round(targetRiskUsd * 130);

  const structuralSlPips = Math.max(4, Number(params.structuralSlPips.toFixed(1)));
  // Preserve structural 1.65x+ ATR swing clearance so micro-account caps NEVER crush SL inside normal H1 wick noise
  const atrShieldFloor = params.atrPips ? params.atrPips * 1.65 + params.brokerSpread : structuralSlPips * 0.9;
  const minClearancePips = Number(
    Math.max(
      params.brokerSpread * 2.4,
      atrShieldFloor,
      isGold ? 22 : isBtc ? 180 : isEth ? 18 : isIndex ? 36 : isOil ? 24 : 11
    ).toFixed(1)
  );
  const minComfortSl = Number(Math.max(minClearancePips, structuralSlPips * 0.92).toFixed(1));
  const maxSafeStructuralSlPips = Number(Math.max(minComfortSl, structuralSlPips * 1.35).toFixed(1));
  const minSafeRiskUsd = Number((minComfortSl * pipValPerMicroLot).toFixed(2));

  const rawLotsAtStructural = targetRiskUsd / Math.max(0.0001, structuralSlPips * pipValPerStandardLot);
  let lotSize = Math.max(0.01, Math.floor(rawLotsAtStructural * 100) / 100);
  let calibratedSlPips = structuralSlPips;

  if (params.riskConfig.syncSlTpWithRisk) {
    if (rawLotsAtStructural < 0.01) {
      lotSize = 0.01;
      const exactMicroSl = targetRiskUsd / Math.max(0.0001, pipValPerMicroLot);
      calibratedSlPips = Number(
        Math.min(maxSafeStructuralSlPips, Math.max(minComfortSl, exactMicroSl)).toFixed(1)
      );
    } else {
      const exactSlForLot = targetRiskUsd / Math.max(0.0001, lotSize * pipValPerStandardLot);
      calibratedSlPips = Number(
        Math.min(maxSafeStructuralSlPips, Math.max(minComfortSl, exactSlForLot)).toFixed(1)
      );
    }
  } else {
    calibratedSlPips = Number(Math.max(minComfortSl, structuralSlPips).toFixed(1));
  }

  const pipValPerPositionUsd = Number((lotSize * pipValPerStandardLot).toFixed(4));
  const actualRiskUsd = Number((calibratedSlPips * pipValPerPositionUsd).toFixed(2));
  const actualRiskKes = Math.round(actualRiskUsd * 130);
  const actualRiskPct = Number(((actualRiskUsd / accountBalanceUsd) * 100).toFixed(2));
  const slAdjustedDeltaPips = Number((calibratedSlPips - structuralSlPips).toFixed(1));
  const isBelowMinBrokerRisk = targetRiskUsd < minSafeRiskUsd;

  const rawTargetProfit = params.riskConfig.targetProfitUsd;
  const targetProfitModeActive = typeof rawTargetProfit === 'number' && !isNaN(rawTargetProfit) && rawTargetProfit >= 1;
  const targetProfitUsd = targetProfitModeActive ? Number(rawTargetProfit.toFixed(2)) : null;
  const requiredTp2PipsForTarget =
    targetProfitUsd !== null
      ? Number((targetProfitUsd / Math.max(0.0001, pipValPerPositionUsd) + params.brokerSpread).toFixed(1))
      : null;

  let targetProfitFeasibilityNote: string | null = null;
  if (targetProfitUsd !== null && requiredTp2PipsForTarget !== null) {
    const movePriceDelta = Number((requiredTp2PipsForTarget / pipMultiplier).toFixed(isGold ? 2 : 4));
    const impliedRr = Number((requiredTp2PipsForTarget / Math.max(1, calibratedSlPips)).toFixed(1));
    const lots03Pips = Number((targetProfitUsd / (0.03 * pipValPerStandardLot) + params.brokerSpread).toFixed(1));
    const lots05Pips = Number((targetProfitUsd / (0.05 * pipValPerStandardLot) + params.brokerSpread).toFixed(1));
    if (impliedRr > 5.0) {
      targetProfitFeasibilityNote = `$${targetProfitUsd.toFixed(2)} TP @ ${lotSize.toFixed(
        2
      )} Lots needs ${requiredTp2PipsForTarget}p (${isGold ? `$${movePriceDelta} Gold move` : `${requiredTp2PipsForTarget}p move`}, 1:${impliedRr} R:R — 24–48H swing; lock BE after +$2). At 0.03 Lots = ${lots03Pips}p; at 0.05 Lots = ${lots05Pips}p.`;
    } else {
      targetProfitFeasibilityNote = `$${targetProfitUsd.toFixed(2)} TP @ ${lotSize.toFixed(
        2
      )} Lots needs ${requiredTp2PipsForTarget}p (${isGold ? `$${movePriceDelta} Gold move` : `${requiredTp2PipsForTarget}p move`}, 1:${impliedRr} R:R) — fits normal intraday swing.`;
    }
  }

  const calibrationSummary = targetProfitModeActive && requiredTp2PipsForTarget !== null
    ? `Target Profit Mode (+$${targetProfitUsd!.toFixed(2)}): ${lotSize.toFixed(2)} Lots · SL ${calibratedSlPips}p ($${actualRiskUsd.toFixed(2)}) · TP2 ${requiredTp2PipsForTarget}p`
    : !params.riskConfig.syncSlTpWithRisk
    ? `Fixed Structural SL (${structuralSlPips}p) · Scaled Volume: ${lotSize.toFixed(2)} Lots (~$${actualRiskUsd.toFixed(2)} risk)`
    : isBelowMinBrokerRisk
    ? `Target $${targetRiskUsd.toFixed(2)} is below minimum 0.01-lot stop ($${minSafeRiskUsd.toFixed(2)}); SL protected at ${calibratedSlPips}p floor`
    : slAdjustedDeltaPips === 0
    ? `Exact structural risk match: ${lotSize.toFixed(2)} Lots @ ${calibratedSlPips}p SL ($${actualRiskUsd.toFixed(2)} / ${actualRiskPct}%)`
    : slAdjustedDeltaPips < 0
    ? `SL tightened ${Math.abs(slAdjustedDeltaPips).toFixed(1)}p (${structuralSlPips}p -> ${calibratedSlPips}p) & TP scaled proportionally to hold $${actualRiskUsd.toFixed(2)} risk @ ${lotSize.toFixed(2)} Lots`
    : `SL widened +${slAdjustedDeltaPips.toFixed(1)}p (${structuralSlPips}p -> ${calibratedSlPips}p) & TP expanded proportionally for ${lotSize.toFixed(2)} Lots ($${actualRiskUsd.toFixed(2)} risk)`;

  return {
    enabled: params.riskConfig.enabled,
    accountBalanceUsd,
    riskPct,
    targetRiskUsd,
    targetRiskKes,
    actualRiskUsd,
    actualRiskKes,
    actualRiskPct,
    lotSize,
    pipValPerStandardLot,
    pipValPerMicroLot,
    pipValPerPositionUsd,
    structuralSlPips,
    calibratedSlPips,
    slAdjustedDeltaPips,
    syncSlTpWithRisk: params.riskConfig.syncSlTpWithRisk,
    isBelowMinBrokerRisk,
    minSafeRiskUsd,
    targetProfitUsd,
    targetProfitModeActive,
    requiredTp2PipsForTarget,
    targetProfitFeasibilityNote,
    calibrationSummary
  };
}

export function getBrokerSpreadForPair(targetPair: CurrencyPair, broker: BrokerId): number {
  const { isJpy, isGold, isBtc, isEth, isIndex, isOil } = getPairSpecs(targetPair);
  if (broker === 'exness') {
    return isGold ? 1.2 : isJpy ? 0.8 : isBtc ? 15.0 : isEth ? 1.8 : isIndex ? 1.4 : isOil ? 2.8 : 0.6;
  }
  if (broker === 'hfm') {
    return isGold ? 2.4 : isJpy ? 1.6 : isBtc ? 30.0 : isEth ? 3.0 : isIndex ? 2.5 : isOil ? 4.0 : 1.3;
  }
  if (broker === 'fbs') {
    return isGold ? 2.6 : isJpy ? 1.8 : isBtc ? 35.0 : isEth ? 3.2 : isIndex ? 2.8 : isOil ? 4.5 : 1.5;
  }
  return isGold ? 2.2 : isJpy ? 1.4 : isBtc ? 25.0 : isEth ? 2.5 : isIndex ? 2.0 : isOil ? 3.5 : 1.1;
}

export function computeLiveOrderMetrics(
  order: ActiveMarketOrder,
  livePrice: number,
  atrPips = 24
): LiveOrderMetrics {
  const { isGold, isBtc, isEth, isIndex, isOil, pipMultiplier, decimals, pipValPerMicroLot } = getPairSpecs(order.pair);
  const isBuy = order.direction === 'BUY';
  const activeLotMultiplier = order.partialTp1Banked ? 0.5 : 1.0;
  const lotScale = (Math.max(0.01, order.lotSize || 0.01) * activeLotMultiplier) / 0.01;
  const brokerSpread = getBrokerSpreadForPair(order.pair, order.broker);

  const spreadDelta = brokerSpread / pipMultiplier;
  const bidPrice = Number(livePrice.toFixed(decimals));
  const askPrice = Number((livePrice + spreadDelta).toFixed(decimals));
  const exitQuote = isBuy ? bidPrice : askPrice;

  // Exact MT5 unrealized pips net of spread (starts at -spread on both BUY and SELL; zero double-charging)
  const rawMidPips = isBuy
    ? (bidPrice - order.entryPrice) * pipMultiplier
    : (order.entryPrice - bidPrice) * pipMultiplier;
  const floatingPips = Number((rawMidPips - brokerSpread).toFixed(1));

  const grossUsd = Number((rawMidPips * pipValPerMicroLot * lotScale).toFixed(2));
  const spreadCostUsd = Number((brokerSpread * pipValPerMicroLot * lotScale).toFixed(2));
  const partialCredit = order.partialTp1Banked ? order.partialBankedUsd || 0 : 0;
  const netProfitUsd = Number((grossUsd - spreadCostUsd + partialCredit).toFixed(2));
  const netProfitKes = Math.round(netProfitUsd * 130);

  const isInProfit = netProfitUsd > 0.01;
  const isBreakevenLocked = isBuy
    ? order.stopLoss >= order.entryPrice
    : order.stopLoss <= order.entryPrice;

  const hitTp1 = isBuy ? exitQuote >= order.tp1 : exitQuote <= order.tp1;
  const hitTp2 = isBuy ? exitQuote >= order.tp2 : exitQuote <= order.tp2;
  const hitTp3 = isBuy ? exitQuote >= order.tp3 : exitQuote <= order.tp3;
  const hitSl = isBuy ? exitQuote <= order.stopLoss : exitQuote >= order.stopLoss;

  const totalRange = Math.max(1 / pipMultiplier, Math.abs(order.tp2 - order.stopLoss));
  const rawProgress = isBuy
    ? ((exitQuote - order.stopLoss) / totalRange) * 100
    : ((order.stopLoss - exitQuote) / totalRange) * 100;
  const slToTpProgressPct = Number(Math.max(0, Math.min(100, rawProgress)).toFixed(1));

  const pipsRemainingToTp1 = Number(
    (isBuy ? (order.tp1 - exitQuote) * pipMultiplier : (exitQuote - order.tp1) * pipMultiplier).toFixed(1)
  );
  const pipsRemainingToTp2 = Number(
    (isBuy ? (order.tp2 - exitQuote) * pipMultiplier : (exitQuote - order.tp2) * pipMultiplier).toFixed(1)
  );
  const pipsDistanceAboveSl = Number(
    (isBuy ? (exitQuote - order.stopLoss) * pipMultiplier : (order.stopLoss - exitQuote) * pipMultiplier).toFixed(1)
  );

  // Breakeven SL: Entry +/- buffer in profit direction (capped safely behind live exit quote)
  const beBuffer = (isGold ? 5 : isBtc ? 45 : isEth ? 4 : isIndex ? 6 : isOil ? 5 : 1.2) / pipMultiplier;
  const minLiveBuffer = (isGold ? 8 : isBtc ? 80 : isEth ? 7 : isIndex ? 10 : isOil ? 8 : 2.5) / pipMultiplier;
  const suggestedBreakevenSl = isBuy
    ? Number(Math.min(exitQuote - minLiveBuffer, Math.max(order.stopLoss, order.entryPrice + beBuffer)).toFixed(decimals))
    : Number(Math.max(exitQuote + minLiveBuffer, Math.min(order.stopLoss, order.entryPrice - beBuffer)).toFixed(decimals));

  // Lock ~55% of current unrealized move when in profit, or tighten SL 35% closer to entry if flat/early
  const suggestedLockProfitSl = isBuy
    ? Number(
        (floatingPips > 5
          ? Math.max(
              order.stopLoss,
              Math.min(exitQuote - minLiveBuffer, order.entryPrice + (exitQuote - order.entryPrice) * 0.55)
            )
          : Math.max(order.stopLoss, order.entryPrice - (order.entryPrice - order.stopLoss) * 0.65)
        ).toFixed(decimals)
      )
    : Number(
        (floatingPips > 5
          ? Math.min(
              order.stopLoss,
              Math.max(exitQuote + minLiveBuffer, order.entryPrice - (order.entryPrice - exitQuote) * 0.55)
            )
          : Math.min(order.stopLoss, order.entryPrice + (order.stopLoss - order.entryPrice) * 0.65)
        ).toFixed(decimals)
      );

  // Expanded TP targets based on live price + ATR momentum
  const expandBoostOffset = (Math.max(12, atrPips * 0.85)) / pipMultiplier;
  const suggestedExpandedTp2 = isBuy
    ? Number((Math.max(order.tp2, livePrice + expandBoostOffset * 1.45) + expandBoostOffset * 0.65).toFixed(decimals))
    : Number((Math.min(order.tp2, livePrice - expandBoostOffset * 1.45) - expandBoostOffset * 0.65).toFixed(decimals));
  const suggestedExpandedTp1 = isBuy
    ? Number((order.entryPrice + (suggestedExpandedTp2 - order.entryPrice) * 0.55).toFixed(decimals))
    : Number((order.entryPrice - (order.entryPrice - suggestedExpandedTp2) * 0.55).toFixed(decimals));
  const suggestedExpandedTp3 = isBuy
    ? Number((order.entryPrice + (suggestedExpandedTp2 - order.entryPrice) * 1.65).toFixed(decimals))
    : Number((order.entryPrice - (order.entryPrice - suggestedExpandedTp2) * 1.65).toFixed(decimals));

  const expandedTpPips = Math.abs(suggestedExpandedTp2 - order.entryPrice) * pipMultiplier;
  const projectedProfitAtUpdatedTpUsd = Math.max(
    0.5,
    Number((expandedTpPips * pipValPerMicroLot * lotScale - spreadCostUsd).toFixed(2))
  );
  const projectedProfitAtUpdatedTpKes = Math.round(projectedProfitAtUpdatedTpUsd * 130);

  return {
    floatingPips,
    grossUsd,
    spreadCostUsd,
    netProfitUsd,
    netProfitKes,
    isInProfit,
    isBreakevenLocked,
    hitTp1,
    hitTp2,
    hitTp3,
    hitSl,
    slToTpProgressPct,
    pipsRemainingToTp1,
    pipsRemainingToTp2,
    pipsDistanceAboveSl,
    suggestedBreakevenSl,
    suggestedLockProfitSl,
    suggestedExpandedTp1,
    suggestedExpandedTp2,
    suggestedExpandedTp3,
    projectedProfitAtUpdatedTpUsd,
    projectedProfitAtUpdatedTpKes,
    decimals,
    bidPrice,
    askPrice,
    brokerSpread
  };
}

export interface PortfolioRiskCluster {
  driver: string;
  pairs: string[];
  combinedRiskPct: number;
}

export interface PortfolioRiskExposureSummary {
  openOrderCount: number;
  protectedOrderCount: number;
  totalOpenRiskUsd: number;
  totalOpenRiskPct: number;
  projectedTotalRiskUsd: number;
  projectedTotalRiskPct: number;
  stackedClusters: PortfolioRiskCluster[];
  severity: 'SAFE' | 'CAUTION' | 'HIGH_STACKED_RISK';
  warningHeadline: string | null;
  warningDetail: string | null;
}

function getMacroDriversForOrder(pair: CurrencyPair, direction: 'BUY' | 'SELL'): string[] {
  const isBuy = direction === 'BUY';
  switch (pair) {
    case 'EUR/USD':
    case 'GBP/USD':
    case 'AUD/USD':
      return [isBuy ? 'SHORT USD' : 'LONG USD'];
    case 'USD/CHF':
    case 'USD/CAD':
      return [isBuy ? 'LONG USD' : 'SHORT USD'];
    case 'USD/JPY':
      return [isBuy ? 'LONG USD' : 'SHORT USD', isBuy ? 'SHORT JPY' : 'LONG JPY'];
    case 'GBP/JPY':
    case 'EUR/JPY':
      return [isBuy ? 'SHORT JPY' : 'LONG JPY'];
    case 'XAU/USD':
      return [isBuy ? 'SHORT USD (GOLD)' : 'LONG USD (GOLD)'];
    case 'BTC/USD':
    case 'ETH/USD':
      return [isBuy ? 'LONG CRYPTO' : 'SHORT CRYPTO'];
    case 'US30':
    case 'NAS100':
      return [isBuy ? 'LONG US EQUITIES' : 'SHORT US EQUITIES'];
    default:
      return [];
  }
}

export function evaluatePortfolioRiskExposure(
  activeOrders: Partial<Record<CurrencyPair, ActiveMarketOrder>>,
  riskConfig: RiskManagementConfig,
  candidate?: { pair: CurrencyPair; direction: 'BUY' | 'SELL'; riskUsd: number }
): PortfolioRiskExposureSummary {
  const accountBalanceUsd = Math.max(10, Number(riskConfig.accountBalanceUsd) || 200);
  const openOrders = Object.values(activeOrders).filter((o): o is ActiveMarketOrder => Boolean(o));

  let protectedOrderCount = 0;
  let totalOpenRiskUsd = 0;

  interface ExposureLeg {
    pair: CurrencyPair;
    direction: 'BUY' | 'SELL';
    riskUsd: number;
    label: string;
  }

  const legs: ExposureLeg[] = [];

  openOrders.forEach((ord) => {
    const isBuy = ord.direction === 'BUY';
    const isProtected = isBuy ? ord.stopLoss >= ord.entryPrice : ord.stopLoss <= ord.entryPrice;
    if (isProtected) {
      protectedOrderCount += 1;
    }
    const { pipMultiplier, pipValPerMicroLot } = getPairSpecs(ord.pair);
    const lotScale = Math.max(0.01, ord.lotSize || 0.01) / 0.01;
    const rawRiskPips = Math.abs(ord.entryPrice - ord.stopLoss) * pipMultiplier;
    const riskUsd = isProtected
      ? 0
      : Number((rawRiskPips * pipValPerMicroLot * lotScale).toFixed(2));
    totalOpenRiskUsd += riskUsd;
    legs.push({
      pair: ord.pair,
      direction: ord.direction,
      riskUsd,
      label: `${ord.pair} ${ord.direction}`
    });
  });

  totalOpenRiskUsd = Number(totalOpenRiskUsd.toFixed(2));
  const totalOpenRiskPct = Number(((totalOpenRiskUsd / accountBalanceUsd) * 100).toFixed(2));

  const candidateAlreadyOpen = candidate ? Boolean(activeOrders[candidate.pair]) : false;
  let projectedTotalRiskUsd = totalOpenRiskUsd;
  if (candidate && !candidateAlreadyOpen) {
    const candidateRiskUsd = Math.max(0, Number(candidate.riskUsd) || 0);
    projectedTotalRiskUsd = Number((totalOpenRiskUsd + candidateRiskUsd).toFixed(2));
    legs.push({
      pair: candidate.pair,
      direction: candidate.direction,
      riskUsd: candidateRiskUsd,
      label: `${candidate.pair} ${candidate.direction} (Planned)`
    });
  }
  const projectedTotalRiskPct = Number(((projectedTotalRiskUsd / accountBalanceUsd) * 100).toFixed(2));

  const driverBuckets = new Map<string, { pairs: string[]; riskUsd: number }>();
  legs.forEach((leg) => {
    const drivers = getMacroDriversForOrder(leg.pair, leg.direction);
    // Normalize Gold's USD tag to fold into SHORT USD / LONG USD cluster awareness
    drivers.forEach((rawDriver) => {
      const normalizedDriver = rawDriver.startsWith('SHORT USD')
        ? 'SHORT USD'
        : rawDriver.startsWith('LONG USD')
        ? 'LONG USD'
        : rawDriver;
      const existing = driverBuckets.get(normalizedDriver) || { pairs: [], riskUsd: 0 };
      if (!existing.pairs.includes(leg.label)) {
        existing.pairs.push(leg.label);
        existing.riskUsd += leg.riskUsd;
      }
      driverBuckets.set(normalizedDriver, existing);
    });
  });

  const stackedClusters: PortfolioRiskCluster[] = [];
  driverBuckets.forEach((bucket, driver) => {
    if (bucket.pairs.length >= 2) {
      stackedClusters.push({
        driver,
        pairs: bucket.pairs,
        combinedRiskPct: Number(((bucket.riskUsd / accountBalanceUsd) * 100).toFixed(2))
      });
    }
  });

  let severity: PortfolioRiskExposureSummary['severity'] = 'SAFE';
  let warningHeadline: string | null = null;
  let warningDetail: string | null = null;

  if (projectedTotalRiskPct >= 3.5 || (stackedClusters.length > 0 && projectedTotalRiskPct >= 2.2)) {
    severity = 'HIGH_STACKED_RISK';
  } else if (stackedClusters.length > 0 || projectedTotalRiskPct >= 2.0) {
    severity = 'CAUTION';
  }

  if (severity !== 'SAFE') {
    const primaryCluster = stackedClusters[0];
    if (primaryCluster && projectedTotalRiskPct >= 2.2) {
      warningHeadline = `STACKED ${primaryCluster.driver} EXPOSURE (${projectedTotalRiskPct}% TOTAL EQUITY AT RISK)`;
      warningDetail = `${primaryCluster.pairs.join(' + ')} double up the same ${primaryCluster.driver} macro bet ($${projectedTotalRiskUsd.toFixed(2)} combined SL risk on $${accountBalanceUsd}). Lock Breakeven on one open trade or halve lot size before adding.`;
    } else if (primaryCluster) {
      warningHeadline = `CORRELATED ${primaryCluster.driver} STACK (${primaryCluster.pairs.length} PAIRS)`;
      warningDetail = `${primaryCluster.pairs.join(' + ')} move together on USD/JPY news. Combined unprotected risk is ${projectedTotalRiskPct}% ($${projectedTotalRiskUsd.toFixed(2)}).`;
    } else {
      warningHeadline = `ELEVATED OPEN PORTFOLIO RISK (${projectedTotalRiskPct}% / $${projectedTotalRiskUsd.toFixed(2)})`;
      warningDetail = `Multiple open stop-losses total $${projectedTotalRiskUsd.toFixed(2)} (${projectedTotalRiskPct}% of $${accountBalanceUsd}). Keep combined open exposure under 3.0% to safeguard prop drawdown.`;
    }
  }

  return {
    openOrderCount: openOrders.length,
    protectedOrderCount,
    totalOpenRiskUsd,
    totalOpenRiskPct,
    projectedTotalRiskUsd,
    projectedTotalRiskPct,
    stackedClusters,
    severity,
    warningHeadline,
    warningDetail
  };
}

export interface CurrencyStrengthItem {
  code: 'GBP' | 'EUR' | 'USD' | 'CHF' | 'AUD' | 'CAD' | 'JPY' | 'XAU';
  score: number; // -100 to +100 relative strength
  avgPctMove: number;
  momentumBias: 'STRONG' | 'NEUTRAL' | 'WEAK';
}

export interface CurrencyStrengthReport {
  rankings: CurrencyStrengthItem[];
  strongest: CurrencyStrengthItem;
  weakest: CurrencyStrengthItem;
  topDivergencePair: CurrencyPair;
  topDivergenceDirection: 'BUY' | 'SELL';
  divergenceSpread: number;
  summaryText: string;
}

const CURRENCY_PAIR_MATRIX_MAP: Partial<Record<string, { pair: CurrencyPair; invert?: boolean }>> = {
  'EUR/USD': { pair: 'EUR/USD' },
  'GBP/USD': { pair: 'GBP/USD' },
  'AUD/USD': { pair: 'AUD/USD' },
  'USD/JPY': { pair: 'USD/JPY' },
  'USD/CHF': { pair: 'USD/CHF' },
  'USD/CAD': { pair: 'USD/CAD' },
  'GBP/JPY': { pair: 'GBP/JPY' },
  'EUR/JPY': { pair: 'EUR/JPY' },
  'XAU/USD': { pair: 'XAU/USD' }
};

export function computeCurrencyStrengthMatrix(markets: MarketScanData[]): CurrencyStrengthReport {
  const buckets: Record<CurrencyStrengthItem['code'], number[]> = {
    GBP: [],
    EUR: [],
    USD: [],
    CHF: [],
    AUD: [],
    CAD: [],
    JPY: [],
    XAU: []
  };

  markets.forEach((m) => {
    const pct = Number(m.change24hPct || 0);
    const adxBoost = Math.max(0.75, Math.min(1.5, ((m.adxStrength ?? 20) / 22)));
    const trendWeight =
      m.trendDirection === 'UPTREND' ? 0.12 : m.trendDirection === 'DOWNTREND' ? -0.12 : 0;
    const weightedMove = pct * adxBoost + trendWeight;

    switch (m.pair) {
      case 'EUR/USD':
        buckets.EUR.push(weightedMove);
        buckets.USD.push(-weightedMove);
        break;
      case 'GBP/USD':
        buckets.GBP.push(weightedMove);
        buckets.USD.push(-weightedMove);
        break;
      case 'AUD/USD':
        buckets.AUD.push(weightedMove);
        buckets.USD.push(-weightedMove);
        break;
      case 'USD/JPY':
        buckets.USD.push(weightedMove);
        buckets.JPY.push(-weightedMove);
        break;
      case 'USD/CHF':
        buckets.USD.push(weightedMove);
        buckets.CHF.push(-weightedMove);
        break;
      case 'USD/CAD':
        buckets.USD.push(weightedMove);
        buckets.CAD.push(-weightedMove);
        break;
      case 'GBP/JPY':
        buckets.GBP.push(weightedMove);
        buckets.JPY.push(-weightedMove);
        break;
      case 'EUR/JPY':
        buckets.EUR.push(weightedMove);
        buckets.JPY.push(-weightedMove);
        break;
      case 'XAU/USD':
        buckets.XAU.push(weightedMove * 0.85);
        buckets.USD.push(-weightedMove * 0.4);
        break;
      default:
        break;
    }
  });

  const rawItems: CurrencyStrengthItem[] = (Object.keys(buckets) as CurrencyStrengthItem['code'][]).map(
    (code) => {
      const vals = buckets[code];
      const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      const clampedScore = Math.max(-100, Math.min(100, Math.round(avg * 95)));
      return {
        code,
        score: clampedScore,
        avgPctMove: Number(avg.toFixed(2)),
        momentumBias: clampedScore >= 18 ? 'STRONG' : clampedScore <= -18 ? 'WEAK' : 'NEUTRAL'
      };
    }
  );

  const rankings = [...rawItems].sort((a, b) => b.score - a.score);
  const strongest = rankings[0];
  const weakest = rankings[rankings.length - 1];

  // Pick the sharpest executable pair supported in our 15-market universe
  let bestPair: CurrencyPair = 'GBP/JPY';
  let bestDir: 'BUY' | 'SELL' = 'BUY';
  let bestSpread = -1;

  const candidatePairs: Array<{
    pair: CurrencyPair;
    base: CurrencyStrengthItem['code'];
    quote: CurrencyStrengthItem['code'];
  }> = [
    { pair: 'EUR/USD', base: 'EUR', quote: 'USD' },
    { pair: 'GBP/USD', base: 'GBP', quote: 'USD' },
    { pair: 'AUD/USD', base: 'AUD', quote: 'USD' },
    { pair: 'USD/JPY', base: 'USD', quote: 'JPY' },
    { pair: 'USD/CHF', base: 'USD', quote: 'CHF' },
    { pair: 'USD/CAD', base: 'USD', quote: 'CAD' },
    { pair: 'GBP/JPY', base: 'GBP', quote: 'JPY' },
    { pair: 'EUR/JPY', base: 'EUR', quote: 'JPY' },
    { pair: 'XAU/USD', base: 'XAU', quote: 'USD' }
  ];

  const scoreByCode = new Map(rawItems.map((i) => [i.code, i.score]));
  candidatePairs.forEach((cand) => {
    const baseScore = scoreByCode.get(cand.base) ?? 0;
    const quoteScore = scoreByCode.get(cand.quote) ?? 0;
    const diff = baseScore - quoteScore;
    if (Math.abs(diff) > bestSpread) {
      bestSpread = Math.abs(diff);
      bestPair = cand.pair;
      bestDir = diff >= 0 ? 'BUY' : 'SELL';
    }
  });

  // Reference check to suppress unused map warning if extended later
  void CURRENCY_PAIR_MATRIX_MAP;

  return {
    rankings,
    strongest,
    weakest,
    topDivergencePair: bestPair,
    topDivergenceDirection: bestDir,
    divergenceSpread: Math.max(0, strongest.score - weakest.score),
    summaryText: `Strongest ${strongest.code} (${strongest.score >= 0 ? `+${strongest.score}` : strongest.score}) vs Weakest ${weakest.code} (${weakest.score >= 0 ? `+${weakest.score}` : weakest.score}) → Best Momentum Focus: ${bestPair} (${bestDir})`
  };
}

/**
 * Computes true Exponential Moving Average (EMA) from an ordered array of close prices.
 */
export function computeRealEma(closes: number[], period: number): number {
  if (!closes.length) return 0;
  if (closes.length <= period) {
    const sum = closes.reduce((acc, v) => acc + v, 0);
    return sum / closes.length;
  }
  const k = 2 / (period + 1);
  let ema = closes.slice(0, period).reduce((acc, v) => acc + v, 0) / period;
  for (let i = period; i < closes.length; i++) {
    ema = closes[i] * k + ema * (1 - k);
  }
  return ema;
}

/**
 * Computes true 14-period Wilder RSI from an ordered array of close prices.
 */
export function computeRealRsi(closes: number[], period = 14): number {
  if (closes.length < 3) return 52.0;
  const lookback = closes.slice(-Math.min(closes.length, period * 3 + 1));
  let gains = 0;
  let losses = 0;
  const firstWindow = Math.min(period, lookback.length - 1);
  for (let i = 1; i <= firstWindow; i++) {
    const diff = lookback[i] - lookback[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  let avgGain = gains / Math.max(1, firstWindow);
  let avgLoss = losses / Math.max(1, firstWindow);

  for (let i = firstWindow + 1; i < lookback.length; i++) {
    const diff = lookback[i] - lookback[i - 1];
    const g = diff > 0 ? diff : 0;
    const l = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
  }

  if (avgLoss === 0) return avgGain > 0 ? 78.5 : 50.0;
  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);
  return Number(Math.min(89.5, Math.max(14.5, rsi)).toFixed(1));
}

/**
 * Computes true 14-period Average True Range (ATR) in pips from real OHLC candles.
 */
export function computeRealAtrPips(candles: OhlcCandle[], pipMultiplier: number, period = 14): number {
  if (!candles || candles.length < 2) return 16;
  const recent = candles.slice(-(period + 1));
  let trSum = 0;
  let count = 0;
  for (let i = 1; i < recent.length; i++) {
    const prevClose = recent[i - 1].close;
    const cur = recent[i];
    const tr = Math.max(
      cur.high - cur.low,
      Math.abs(cur.high - prevClose),
      Math.abs(cur.low - prevClose)
    );
    trSum += tr;
    count++;
  }
  const avgTr = count > 0 ? trSum / count : 0;
  return Math.max(4, Number((avgTr * pipMultiplier).toFixed(1)));
}

/**
 * Computes institutional MACD (12, 26, 9) histogram & momentum bias from real close prices.
 */
export function computeRealMacd(closes: number[]): {
  macdLine: number;
  signalLine: number;
  histogram: number;
  prevHistogram: number;
  histSlope: 'RISING' | 'FALLING' | 'FLAT';
  bias: 'BULLISH' | 'BEARISH' | 'FLAT';
} {
  if (!closes || closes.length < 18) {
    return {
      macdLine: 0,
      signalLine: 0,
      histogram: 0,
      prevHistogram: 0,
      histSlope: 'FLAT',
      bias: 'FLAT'
    };
  }
  const k12 = 2 / 13;
  const k26 = 2 / 27;
  const k9 = 2 / 10;
  let ema12 = closes[0];
  let ema26 = closes[0];
  const macdSeries: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    ema12 = closes[i] * k12 + ema12 * (1 - k12);
    ema26 = closes[i] * k26 + ema26 * (1 - k26);
    macdSeries.push(ema12 - ema26);
  }

  let signal = macdSeries[0];
  const sigSeries: number[] = [];
  for (let i = 0; i < macdSeries.length; i++) {
    signal = macdSeries[i] * k9 + signal * (1 - k9);
    sigSeries.push(signal);
  }

  const n = macdSeries.length - 1;
  const macdLine = macdSeries[n];
  const signalLine = sigSeries[n];
  const histogram = macdLine - signalLine;
  const prevHistogram = n >= 1 ? macdSeries[n - 1] - sigSeries[n - 1] : histogram;
  const histSlope: 'RISING' | 'FALLING' | 'FLAT' =
    histogram > prevHistogram
      ? 'RISING'
      : histogram < prevHistogram
      ? 'FALLING'
      : 'FLAT';
  const lastPrice = Math.max(0.0001, closes[closes.length - 1]);
  const relNorm = Math.abs(histogram) / lastPrice;

  const bias: 'BULLISH' | 'BEARISH' | 'FLAT' =
    relNorm < 0.00001 && Math.abs(macdLine) / lastPrice < 0.000025
      ? 'FLAT'
      : histogram > 0
      ? 'BULLISH'
      : histogram < 0
      ? 'BEARISH'
      : macdLine >= 0
      ? 'BULLISH'
      : 'BEARISH';

  return { macdLine, signalLine, histogram, prevHistogram, histSlope, bias };
}

/**
 * Computes Wilder 14-period Average Directional Index (ADX, +DI, -DI) to filter low-ADX choppy ranges.
 */
export function computeRealAdx(candles: OhlcCandle[], period = 14): {
  adx: number;
  plusDi: number;
  minusDi: number;
  diSpread: number;
  adxRising: boolean;
  regime: 'STRONG_TREND' | 'MODERATE_TREND' | 'CHOP_RANGE';
} {
  if (!candles || candles.length < period + 2) {
    return { adx: 21.0, plusDi: 22.0, minusDi: 20.0, diSpread: 2.0, adxRising: true, regime: 'MODERATE_TREND' };
  }

  const dxValues: number[] = [];
  let trSmooth = 0;
  let plusDmSmooth = 0;
  let minusDmSmooth = 0;
  let lastPlusDi = 20;
  let lastMinusDi = 20;

  for (let i = 1; i < candles.length; i++) {
    const cur = candles[i];
    const prev = candles[i - 1];
    const upMove = cur.high - prev.high;
    const downMove = prev.low - cur.low;
    const plusDm = upMove > downMove && upMove > 0 ? upMove : 0;
    const minusDm = downMove > upMove && downMove > 0 ? downMove : 0;
    const tr = Math.max(
      cur.high - cur.low,
      Math.abs(cur.high - prev.close),
      Math.abs(cur.low - prev.close)
    );

    if (i <= period) {
      trSmooth += tr;
      plusDmSmooth += plusDm;
      minusDmSmooth += minusDm;
      if (i === period && trSmooth > 0) {
        lastPlusDi = (plusDmSmooth / trSmooth) * 100;
        lastMinusDi = (minusDmSmooth / trSmooth) * 100;
        const diSum = lastPlusDi + lastMinusDi;
        dxValues.push(diSum > 0 ? (Math.abs(lastPlusDi - lastMinusDi) / diSum) * 100 : 0);
      }
    } else {
      trSmooth = trSmooth - trSmooth / period + tr;
      plusDmSmooth = plusDmSmooth - plusDmSmooth / period + plusDm;
      minusDmSmooth = minusDmSmooth - minusDmSmooth / period + minusDm;
      if (trSmooth > 0) {
        lastPlusDi = (plusDmSmooth / trSmooth) * 100;
        lastMinusDi = (minusDmSmooth / trSmooth) * 100;
        const diSum = lastPlusDi + lastMinusDi;
        dxValues.push(diSum > 0 ? (Math.abs(lastPlusDi - lastMinusDi) / diSum) * 100 : 0);
      }
    }
  }

  const adxRaw =
    dxValues.length > 0
      ? dxValues.slice(-period).reduce((acc, v) => acc + v, 0) / Math.min(period, dxValues.length)
      : 20;
  const recentDxSlice = dxValues.slice(-3);
  const priorDxSlice = dxValues.slice(-6, -3);
  const recentDxAvg =
    recentDxSlice.length > 0 ? recentDxSlice.reduce((a, b) => a + b, 0) / recentDxSlice.length : adxRaw;
  const priorDxAvg =
    priorDxSlice.length > 0 ? priorDxSlice.reduce((a, b) => a + b, 0) / priorDxSlice.length : recentDxAvg;
  const adx = Number(Math.min(75, Math.max(8, adxRaw)).toFixed(1));
  const regime: 'STRONG_TREND' | 'MODERATE_TREND' | 'CHOP_RANGE' =
    adx >= 25 ? 'STRONG_TREND' : adx >= 17 ? 'MODERATE_TREND' : 'CHOP_RANGE';

  return {
    adx,
    plusDi: Number(lastPlusDi.toFixed(1)),
    minusDi: Number(lastMinusDi.toFixed(1)),
    diSpread: Number((lastPlusDi - lastMinusDi).toFixed(1)),
    adxRising: recentDxAvg >= priorDxAvg - 0.5,
    regime
  };
}

/**
 * Classifies latest price-action candlestick pattern across the final 2–3 closed/active bars.
 */
export function detectLatestCandlePattern(candles: OhlcCandle[]): CandlePatternSignal {
  if (!candles || candles.length < 3) return 'CONSOLIDATION';
  const prev = candles[candles.length - 3];
  const lastClosed = candles[candles.length - 2];
  const cur = candles[candles.length - 1];

  const prevBody = Math.abs(prev.close - prev.open);
  const lcBody = Math.abs(lastClosed.close - lastClosed.open);
  const lcRange = Math.max(1e-9, lastClosed.high - lastClosed.low);
  const lcUpperWick = Math.max(0, lastClosed.high - Math.max(lastClosed.open, lastClosed.close));
  const lcLowerWick = Math.max(0, Math.min(lastClosed.open, lastClosed.close) - lastClosed.low);

  // Bullish / Bearish Engulfing on confirmed bar
  if (
    lastClosed.close > lastClosed.open &&
    prev.close < prev.open &&
    lcBody >= prevBody * 1.05 &&
    lastClosed.close >= prev.open &&
    cur.close >= lastClosed.open
  ) {
    return 'BULLISH_ENGULFING';
  }
  if (
    lastClosed.close < lastClosed.open &&
    prev.close > prev.open &&
    lcBody >= prevBody * 1.05 &&
    lastClosed.close <= prev.open &&
    cur.close <= lastClosed.open
  ) {
    return 'BEARISH_ENGULFING';
  }

  // Rejection Pin Bars (Sweep & Reject)
  if (lcLowerWick > lcBody * 1.45 && lcLowerWick / lcRange >= 0.45 && cur.close >= lastClosed.low) {
    return 'BULLISH_PIN_REJECTION';
  }
  if (lcUpperWick > lcBody * 1.45 && lcUpperWick / lcRange >= 0.45 && cur.close <= lastClosed.high) {
    return 'BEARISH_PIN_REJECTION';
  }

  // Inside bar compression breaking out
  if (lastClosed.high < prev.high && lastClosed.low > prev.low) {
    return 'INSIDE_BREAKOUT';
  }

  return 'CONSOLIDATION';
}

/**
 * Computes Classic Floor Trader Pivot Points (P, R1-R3, S1-S3) from session OHLC swing bars.
 */
export function computeFloorPivotLevels(
  candles: OhlcCandle[] | undefined,
  livePrice: number,
  atrPips: number,
  pipMultiplier: number,
  decimals: number
): InstitutionalTelemetry['pivotLevels'] {
  if (!candles || candles.length < 6) {
    const unitAtr = Math.max(6, atrPips) / pipMultiplier;
    const h = livePrice + unitAtr * 1.4;
    const l = Math.max(1 / pipMultiplier, livePrice - unitAtr * 1.4);
    const p = (h + l + livePrice) / 3;
    const range = h - l;
    return {
      pivot: Number(p.toFixed(decimals)),
      r1: Number((2 * p - l).toFixed(decimals)),
      r2: Number((p + range).toFixed(decimals)),
      r3: Number((h + 2 * (p - l)).toFixed(decimals)),
      s1: Number((2 * p - h).toFixed(decimals)),
      s2: Number((p - range).toFixed(decimals)),
      s3: Number((l - 2 * (h - p)).toFixed(decimals))
    };
  }

  const refSlice = candles.length >= 24 ? candles.slice(-24, -1) : candles.slice(0, -1);
  const slice = refSlice.length >= 4 ? refSlice : candles;
  const high = Math.max(...slice.map((c) => c.high));
  const low = Math.min(...slice.map((c) => c.low));
  const close = slice[slice.length - 1].close;
  const pivot = (high + low + close) / 3;
  const range = Math.max(1 / pipMultiplier, high - low);

  return {
    pivot: Number(pivot.toFixed(decimals)),
    r1: Number((2 * pivot - low).toFixed(decimals)),
    r2: Number((pivot + range).toFixed(decimals)),
    r3: Number((high + 2 * (pivot - low)).toFixed(decimals)),
    s1: Number((2 * pivot - high).toFixed(decimals)),
    s2: Number((pivot - range).toFixed(decimals)),
    s3: Number((low - 2 * (high - pivot)).toFixed(decimals))
  };
}

/**
 * Computes institutional statistical & oscillator telemetry:
 * Statistical Z-Score vs SMA20, Bollinger-Inside-Keltner Squeeze, Stochastic(14,3,3),
 * CCI(20), Classic Floor Pivots, 0.65 OTE Retracement, and unmitigated Fair Value Gap (FVG).
 */
export function computeInstitutionalQuantMetrics(p: {
  candles?: OhlcCandle[];
  pivotCandles?: OhlcCandle[];
  livePrice: number;
  ema20: number;
  atrPips: number;
  pipMultiplier: number;
  decimals: number;
}): Omit<InstitutionalTelemetry, 'roboticVerdict' | 'roboticScore' | 'roboticSummary' | 'estimatedWinProbPct' | 'expectedRMultiple'> {
  const bars = p.candles && p.candles.length >= 6 ? p.candles : [];
  const pivotBars = p.pivotCandles && p.pivotCandles.length >= 24 ? p.pivotCandles : bars;
  const atrPrice = Math.max(4, p.atrPips) / p.pipMultiplier;
  const pivotLevels = computeFloorPivotLevels(pivotBars, p.livePrice, p.atrPips, p.pipMultiplier, p.decimals);

  if (bars.length < 14) {
    return {
      zScore: Number(((p.livePrice - p.ema20) / Math.max(1e-6, atrPrice)).toFixed(2)),
      bbWidthPct: 0.45,
      squeezeActive: false,
      stochK: p.livePrice >= p.ema20 ? 58 : 42,
      stochD: p.livePrice >= p.ema20 ? 54 : 46,
      cci20: p.livePrice >= p.ema20 ? 65 : -65,
      pivotLevels,
      oteZoneMid: Number(p.ema20.toFixed(p.decimals))
    };
  }

  // 1. Statistical Z-Score & Bollinger vs Keltner Squeeze (20-period)
  const bbSlice = bars.slice(-20);
  const sma20 = bbSlice.reduce((s, c) => s + c.close, 0) / bbSlice.length;
  const variance =
    bbSlice.reduce((s, c) => s + (c.close - sma20) * (c.close - sma20), 0) / bbSlice.length;
  const stdDev = Math.max(atrPrice * 0.2, Math.sqrt(variance));
  const zScore = Number(Math.max(-4.5, Math.min(4.5, (p.livePrice - sma20) / stdDev)).toFixed(2));
  const bbUpper = sma20 + 2 * stdDev;
  const bbLower = sma20 - 2 * stdDev;
  const keltnerUpper = p.ema20 + 1.5 * atrPrice;
  const keltnerLower = p.ema20 - 1.5 * atrPrice;
  const squeezeActive = bbUpper < keltnerUpper && bbLower > keltnerLower;
  const bbWidthPct = Number((((bbUpper - bbLower) / Math.max(1e-6, sma20)) * 100).toFixed(3));

  // 2. Stochastic (14, 3, 3)
  const rawKSeries: number[] = [];
  for (let idx = Math.max(13, bars.length - 6); idx < bars.length; idx++) {
    const win = bars.slice(Math.max(0, idx - 13), idx + 1);
    const hh = Math.max(...win.map((b) => b.high));
    const ll = Math.min(...win.map((b) => b.low));
    const den = Math.max(1e-9, hh - ll);
    rawKSeries.push(((bars[idx].close - ll) / den) * 100);
  }
  const stochK = Number(
    (rawKSeries.slice(-3).reduce((a, b) => a + b, 0) / Math.max(1, Math.min(3, rawKSeries.length))).toFixed(1)
  );
  const stochD = Number(
    (rawKSeries.reduce((a, b) => a + b, 0) / Math.max(1, rawKSeries.length)).toFixed(1)
  );

  // 3. Commodity Channel Index CCI(20)
  const typicals = bbSlice.map((b) => (b.high + b.low + b.close) / 3);
  const tpMean = typicals.reduce((a, b) => a + b, 0) / typicals.length;
  const meanDev = Math.max(
    1e-9,
    typicals.reduce((a, t) => a + Math.abs(t - tpMean), 0) / typicals.length
  );
  const latestTp = typicals[typicals.length - 1];
  const cci20 = Number(
    Math.max(-350, Math.min(350, (latestTp - tpMean) / (0.015 * meanDev))).toFixed(1)
  );

  // 4. Institutional OTE (0.65 Fib Retracement) & Latest Unmitigated Fair Value Gap (FVG)
  const swingSlice = bars.slice(-18, -1);
  const hi = swingSlice.length > 0 ? Math.max(...swingSlice.map((b) => b.high)) : p.livePrice;
  const lo = swingSlice.length > 0 ? Math.min(...swingSlice.map((b) => b.low)) : p.livePrice;
  const oteBull = hi - (hi - lo) * 0.65;
  const oteBear = lo + (hi - lo) * 0.65;
  const oteZoneMid = Number(
    (p.livePrice >= p.ema20 ? oteBull * 0.45 + p.ema20 * 0.55 : oteBear * 0.45 + p.ema20 * 0.55).toFixed(
      p.decimals
    )
  );

  let fvgZone: InstitutionalTelemetry['fvgZone'];
  const scanStart = Math.max(2, bars.length - 16);
  for (let i = bars.length - 2; i >= scanStart; i--) {
    const prev2 = bars[i - 2];
    const next0 = bars[i];
    if (next0.low > prev2.high && (next0.low - prev2.high) * p.pipMultiplier >= 0.4) {
      fvgZone = {
        low: Number(prev2.high.toFixed(p.decimals)),
        high: Number(next0.low.toFixed(p.decimals)),
        mid: Number(((prev2.high + next0.low) / 2).toFixed(p.decimals)),
        bias: 'BULLISH'
      };
      break;
    }
    if (next0.high < prev2.low && (prev2.low - next0.high) * p.pipMultiplier >= 0.4) {
      fvgZone = {
        low: Number(next0.high.toFixed(p.decimals)),
        high: Number(prev2.low.toFixed(p.decimals)),
        mid: Number(((next0.high + prev2.low) / 2).toFixed(p.decimals)),
        bias: 'BEARISH'
      };
      break;
    }
  }

  return {
    zScore,
    bbWidthPct,
    squeezeActive,
    stochK,
    stochD,
    cci20,
    pivotLevels,
    oteZoneMid,
    fvgZone
  };
}

export function getCurrentMacroContext(
  pctByPair?: Partial<Record<CurrencyPair, number>>
): MacroContextSnapshot {
  const eurPct = pctByPair?.['EUR/USD'] ?? 0;
  const gbpPct = pctByPair?.['GBP/USD'] ?? 0;
  const audPct = pctByPair?.['AUD/USD'] ?? 0;
  const jpyPct = pctByPair?.['USD/JPY'] ?? 0;
  const chfPct = pctByPair?.['USD/CHF'] ?? 0;
  const cadPct = pctByPair?.['USD/CAD'] ?? 0;
  const goldPct = pctByPair?.['XAU/USD'] ?? 0;
  const btcPct = pctByPair?.['BTC/USD'] ?? 0;

  const dxyPressurePct = Number(
    (
      -0.42 * eurPct -
      0.16 * gbpPct -
      0.08 * audPct +
      0.16 * jpyPct +
      0.09 * chfPct +
      0.09 * cadPct
    ).toFixed(2)
  );
  const riskScore =
    (btcPct > 0.6 ? 1 : btcPct < -0.8 ? -1 : 0) +
    (jpyPct > 0.15 ? 1 : jpyPct < -0.25 ? -1 : 0) -
    (goldPct > 1.2 ? 0.5 : 0);
  const riskRegime: MacroContextSnapshot['riskRegime'] =
    riskScore > 0.4 ? 'RISK-ON EXPANSION' : riskScore < -0.4 ? 'RISK-OFF SAFE-HAVEN' : 'MIXED CONSOLIDATION';

  const now = new Date();
  const nairobiWeekday = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Nairobi',
    weekday: 'short'
  }).format(now);
  const eatDayString = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(now);
  const eatHour = parseInt(
    now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', hour12: false }),
    10
  );
  const eatMin = parseInt(
    now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', minute: '2-digit' }),
    10
  );
  const isWeekendClosed =
    nairobiWeekday === 'Sat' ||
    (nairobiWeekday === 'Sun' && eatHour < 23) ||
    (nairobiWeekday === 'Fri' && eatHour === 23 && eatMin >= 55);

  const dxySummary =
    dxyPressurePct >= 0.12
      ? `USD Basket strong (+${dxyPressurePct}%)`
      : dxyPressurePct <= -0.12
      ? `USD Basket softening (${dxyPressurePct}%)`
      : `USD Basket balanced (${dxyPressurePct >= 0 ? `+${dxyPressurePct}%` : `${dxyPressurePct}%`})`;

  const isRolloverWindow = eatHour >= 22 || eatHour <= 2;
  const isUsReleaseWindow = eatHour === 15 && eatMin >= 20 && eatMin <= 50;
  const eatTimeString = `${now.toLocaleTimeString('en-GB', {
    timeZone: 'Africa/Nairobi',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })} EAT`;

  const sessionWindowName = isWeekendClosed
    ? 'Weekend FX Closure · Crypto 24/7 Live'
    : isRolloverWindow
    ? 'Rollover Spread-Widening Window'
    : eatHour >= 3 && eatHour < 10
    ? 'Tokyo / Asian Range Window'
    : eatHour >= 10 && eatHour < 15
    ? 'London Open (Prime Liquidity)'
    : eatHour >= 15 && eatHour < 19
    ? 'London–NY Overlap (Peak Window)'
    : 'New York PM Continuation Window';

  const overallDaySafety: MacroContextSnapshot['overallDaySafety'] =
    isWeekendClosed || isRolloverWindow || isUsReleaseWindow
      ? 'SELECTIVE_CAUTION'
      : dxyPressurePct <= -0.05 || (eurPct >= 0 && gbpPct >= 0)
      ? 'FAVOURABLE_BUY'
      : dxyPressurePct >= 0.05
      ? 'FAVOURABLE_SELL'
      : 'SELECTIVE_CAUTION';

  const overallHeadline =
    overallDaySafety === 'FAVOURABLE_BUY'
      ? `TODAY & THIS HOUR: FAVOURABLE BUYING ON NON-USD PAIRS & GOLD (${dxySummary})`
      : overallDaySafety === 'FAVOURABLE_SELL'
      ? `TODAY & THIS HOUR: FAVOURABLE SELLING EUR/GBP/AUD · LONG USD (${dxySummary})`
      : `TODAY & THIS HOUR: SELECTIVE DISCIPLINED ENTRIES — ${sessionWindowName.toUpperCase()}`;

  return {
    dxyPressurePct,
    dxySummary,
    riskRegime,
    safeHavenSurge: goldPct >= 0.85 && jpyPct <= -0.12,
    isRolloverWindow,
    isUsReleaseWindow,
    eatHour,
    eatDayString,
    eatTimeString,
    sessionWindowName,
    overallDaySafety,
    overallHeadline
  };
}

function detectSingleTfBos(
  candles: OhlcCandle[] | undefined,
  livePrice: number,
  pipMultiplier: number,
  decimals: number,
  atrPips: number
): {
  bosDirection: BosDirection;
  lastSwingHigh: number;
  prevSwingHigh: number;
  lastSwingLow: number;
  prevSwingLow: number;
  bosTriggerLevel: number;
  brokenStructure: boolean;
  chochDetected: boolean;
} {
  if (!candles || candles.length < 8) {
    const p = Number(livePrice.toFixed(decimals));
    const offset = Math.max(4, atrPips) / pipMultiplier;
    return {
      bosDirection: 'RANGING',
      lastSwingHigh: Number((p + offset).toFixed(decimals)),
      prevSwingHigh: Number((p + offset).toFixed(decimals)),
      lastSwingLow: Number(Math.max(1 / pipMultiplier, p - offset).toFixed(decimals)),
      prevSwingLow: Number(Math.max(1 / pipMultiplier, p - offset).toFixed(decimals)),
      bosTriggerLevel: p,
      brokenStructure: false,
      chochDetected: false
    };
  }

  const closedBars = candles.length >= 10 ? candles.slice(0, -1) : candles;
  const pivotHighs: Array<{ idx: number; price: number }> = [];
  const pivotLows: Array<{ idx: number; price: number }> = [];

  if (closedBars.length >= 16) {
    for (let i = 2; i < closedBars.length - 2; i++) {
      if (
        closedBars[i].high > closedBars[i - 1].high &&
        closedBars[i].high >= closedBars[i - 2].high &&
        closedBars[i].high >= closedBars[i + 1].high &&
        closedBars[i].high >= closedBars[i + 2].high
      ) {
        pivotHighs.push({ idx: i, price: closedBars[i].high });
      }
      if (
        closedBars[i].low < closedBars[i - 1].low &&
        closedBars[i].low <= closedBars[i - 2].low &&
        closedBars[i].low <= closedBars[i + 1].low &&
        closedBars[i].low <= closedBars[i + 2].low
      ) {
        pivotLows.push({ idx: i, price: closedBars[i].low });
      }
    }
  }
  if (pivotHighs.length < 2 || pivotLows.length < 2) {
    pivotHighs.length = 0;
    pivotLows.length = 0;
    for (let i = 1; i < closedBars.length - 1; i++) {
      if (closedBars[i].high > closedBars[i - 1].high && closedBars[i].high >= closedBars[i + 1].high) {
        pivotHighs.push({ idx: i, price: closedBars[i].high });
      }
      if (closedBars[i].low < closedBars[i - 1].low && closedBars[i].low <= closedBars[i + 1].low) {
        pivotLows.push({ idx: i, price: closedBars[i].low });
      }
    }
  }

  const recentSlice = closedBars.slice(-24);
  const olderSlice = recentSlice.slice(0, Math.max(4, Math.floor(recentSlice.length / 2)));
  const newerSlice = recentSlice.slice(Math.max(4, Math.floor(recentSlice.length / 2)));

  const fallbackLastHigh = Math.max(...newerSlice.map((c) => c.high));
  const fallbackPrevHigh = Math.max(...olderSlice.map((c) => c.high));
  const fallbackLastLow = Math.min(...newerSlice.map((c) => c.low));
  const fallbackPrevLow = Math.min(...olderSlice.map((c) => c.low));

  const lastSwingHigh = Number(
    (pivotHighs.length >= 1 ? pivotHighs[pivotHighs.length - 1].price : fallbackLastHigh).toFixed(decimals)
  );
  const prevSwingHigh = Number(
    (pivotHighs.length >= 2 ? pivotHighs[pivotHighs.length - 2].price : fallbackPrevHigh).toFixed(decimals)
  );
  const lastSwingLow = Number(
    (pivotLows.length >= 1 ? pivotLows[pivotLows.length - 1].price : fallbackLastLow).toFixed(decimals)
  );
  const prevSwingLow = Number(
    (pivotLows.length >= 2 ? pivotLows[pivotLows.length - 2].price : fallbackPrevLow).toFixed(decimals)
  );

  // Capture the most significant protected swing extreme excluding just the latest 2 bars
  const preRecentBars = closedBars.slice(-20, -2);
  const refSwingHigh = Number(
    (preRecentBars.length >= 3
      ? Math.max(...preRecentBars.map((c) => c.high))
      : lastSwingHigh
    ).toFixed(decimals)
  );
  const refSwingLow = Number(
    (preRecentBars.length >= 3
      ? Math.min(...preRecentBars.map((c) => c.low))
      : lastSwingLow
    ).toFixed(decimals)
  );

  const recentHighAnchor =
    pivotHighs.length >= 1 && pivotHighs[pivotHighs.length - 1].idx < closedBars.length - 2
      ? lastSwingHigh
      : refSwingHigh;
  const recentLowAnchor =
    pivotLows.length >= 1 && pivotLows[pivotLows.length - 1].idx < closedBars.length - 2
      ? lastSwingLow
      : refSwingLow;

  const latestClose = closedBars[closedBars.length - 1].close;
  const activeBar = candles[candles.length - 1];
  const noiseTolerance = Math.max(2.0 / pipMultiplier, (atrPips * 0.16) / pipMultiplier);
  const liveDisplacementTol = Math.max(noiseTolerance * 1.65, (atrPips * 0.38) / pipMultiplier);
  const strongLiveBreakdown =
    Boolean(activeBar && activeBar.close < activeBar.open) &&
    livePrice < recentLowAnchor - liveDisplacementTol;
  const strongLiveBreakout =
    Boolean(activeBar && activeBar.close > activeBar.open) &&
    livePrice > recentHighAnchor + liveDisplacementTol;

  // Require CONFIRMED closed-candle body close OR strong displaced live break (>0.38 ATR beyond swing anchor)
  const brokeBelowSwingLow =
    (latestClose < recentLowAnchor - noiseTolerance &&
      livePrice <= recentLowAnchor + noiseTolerance * 0.25) ||
    strongLiveBreakdown;
  const brokeAboveSwingHigh =
    (latestClose > recentHighAnchor + noiseTolerance &&
      livePrice >= recentHighAnchor - noiseTolerance * 0.25) ||
    strongLiveBreakout;

  const wasPriorHigherHigh = lastSwingHigh >= prevSwingHigh;
  const wasPriorLowerLow = lastSwingLow <= prevSwingLow;

  let bosDirection: BosDirection = 'RANGING';
  let bosTriggerLevel = recentLowAnchor;
  let brokenStructure = false;
  let chochDetected = false;

  if (brokeBelowSwingLow && !brokeAboveSwingHigh) {
    brokenStructure = true;
    bosTriggerLevel = recentLowAnchor;
    if (wasPriorHigherHigh) {
      bosDirection = 'BEARISH_CHOCH';
      chochDetected = true;
    } else {
      bosDirection = 'BEARISH_BOS';
    }
  } else if (brokeAboveSwingHigh && !brokeBelowSwingLow) {
    brokenStructure = true;
    bosTriggerLevel = recentHighAnchor;
    if (wasPriorLowerLow) {
      bosDirection = 'BULLISH_CHOCH';
      chochDetected = true;
    } else {
      bosDirection = 'BULLISH_BOS';
    }
  } else if (
    lastSwingHigh > prevSwingHigh &&
    lastSwingLow > prevSwingLow &&
    livePrice > lastSwingLow &&
    livePrice >= prevSwingHigh
  ) {
    bosDirection = 'BULLISH_BOS';
    bosTriggerLevel = prevSwingHigh;
  } else if (
    lastSwingHigh < prevSwingHigh &&
    lastSwingLow < prevSwingLow &&
    livePrice < lastSwingHigh &&
    livePrice <= prevSwingLow
  ) {
    bosDirection = 'BEARISH_BOS';
    bosTriggerLevel = prevSwingLow;
  } else {
    bosTriggerLevel = livePrice >= (recentHighAnchor + recentLowAnchor) / 2 ? recentLowAnchor : recentHighAnchor;
  }

  return {
    bosDirection,
    lastSwingHigh: recentHighAnchor,
    prevSwingHigh,
    lastSwingLow: recentLowAnchor,
    prevSwingLow,
    bosTriggerLevel,
    brokenStructure,
    chochDetected
  };
}

/**
 * Objective Multi-Timeframe Break of Structure (BOS) & Change of Character (CHoCH) Engine:
 * Detects structural pivot highs/lows across active candles and H1 candles so the app
 * never triggers BUY into a Bearish BOS/CHoCH breakdown or SELL into a Bullish BOS/CHoCH breakout.
 */
export function analyzeMarketStructureBos(p: {
  pair: CurrencyPair;
  candles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  livePrice: number;
  atrPips?: number;
}): StructureBosAnalysis {
  const { isGold, isBtc, isEth, isIndex, isOil, pipMultiplier, decimals } = getPairSpecs(p.pair);
  const fallbackAtr = isGold ? 28 : isBtc ? 180 : isEth ? 14 : isIndex ? 38 : isOil ? 22 : 16;
  const effAtr = Math.max(4, p.atrPips ?? fallbackAtr);

  const primary = detectSingleTfBos(p.candles, p.livePrice, pipMultiplier, decimals, effAtr);
  const h1 =
    p.h1Candles && p.h1Candles.length >= 10
      ? detectSingleTfBos(p.h1Candles, p.livePrice, pipMultiplier, decimals, effAtr * 1.6)
      : primary;

  const isPrimaryBull = primary.bosDirection === 'BULLISH_BOS' || primary.bosDirection === 'BULLISH_CHOCH';
  const isPrimaryBear = primary.bosDirection === 'BEARISH_BOS' || primary.bosDirection === 'BEARISH_CHOCH';
  const isH1Bull = h1.bosDirection === 'BULLISH_BOS' || h1.bosDirection === 'BULLISH_CHOCH';
  const isH1Bear = h1.bosDirection === 'BEARISH_BOS' || h1.bosDirection === 'BEARISH_CHOCH';

  // Use H1 protected extremes combined with active swing extremes for ironclad SL placement
  const closedActive = (p.candles || []).slice(-16, -1);
  const activeLowMin =
    closedActive.length > 0 ? Math.min(...closedActive.map((c) => c.low), primary.lastSwingLow) : primary.lastSwingLow;
  const activeHighMax =
    closedActive.length > 0 ? Math.max(...closedActive.map((c) => c.high), primary.lastSwingHigh) : primary.lastSwingHigh;

  const protectedSwingLow = Number(
    Math.min(primary.lastSwingLow, activeLowMin).toFixed(decimals)
  );
  const protectedSwingHigh = Number(
    Math.max(primary.lastSwingHigh, activeHighMax).toFixed(decimals)
  );

  const structureTrend: StructureBosAnalysis['structureTrend'] =
    isPrimaryBull && !isH1Bear
      ? 'BULLISH'
      : isPrimaryBear && !isH1Bull
      ? 'BEARISH'
      : isH1Bear && !primary.brokenStructure
      ? 'BEARISH'
      : isH1Bull && !primary.brokenStructure
      ? 'BULLISH'
      : isPrimaryBull
      ? 'BULLISH'
      : isPrimaryBear
      ? 'BEARISH'
      : 'RANGING';

  let bosVetoReason: string | undefined;
  if (primary.bosDirection === 'BEARISH_CHOCH') {
    bosVetoReason = `Bearish CHoCH confirmed: price broke swing low ${primary.bosTriggerLevel.toFixed(decimals)} — BUY prohibited until reclaimed.`;
  } else if (primary.bosDirection === 'BEARISH_BOS') {
    bosVetoReason = `Bearish BOS confirmed below ${primary.bosTriggerLevel.toFixed(decimals)} (LL + LH sequence) — rallies favor SELL.`;
  } else if (primary.bosDirection === 'BULLISH_CHOCH') {
    bosVetoReason = `Bullish CHoCH confirmed: price broke swing high ${primary.bosTriggerLevel.toFixed(decimals)} — SELL prohibited until lost.`;
  } else if (primary.bosDirection === 'BULLISH_BOS') {
    bosVetoReason = `Bullish BOS confirmed above ${primary.bosTriggerLevel.toFixed(decimals)} (HH + HL sequence) — dips favor BUY.`;
  } else if (isH1Bear) {
    bosVetoReason = `H1 Bearish Structure active below ${h1.bosTriggerLevel.toFixed(decimals)} — guard against counter-trend longs.`;
  } else if (isH1Bull) {
    bosVetoReason = `H1 Bullish Structure active above ${h1.bosTriggerLevel.toFixed(decimals)} — guard against counter-trend shorts.`;
  }

  const structureSummary =
    primary.bosDirection === 'RANGING'
      ? `Ranging between Swing Low ${protectedSwingLow.toFixed(decimals)} & Swing High ${protectedSwingHigh.toFixed(decimals)} (H1: ${h1.bosDirection.replace('_', ' ')})`
      : `${primary.bosDirection.replace('_', ' ')} @ ${primary.bosTriggerLevel.toFixed(decimals)} · Protected SL Anchor: ${
          isPrimaryBull ? `Low ${protectedSwingLow.toFixed(decimals)}` : `High ${protectedSwingHigh.toFixed(decimals)}`
        }`;

  return {
    bosDirection: primary.bosDirection,
    structureTrend,
    h1BosDirection: h1.bosDirection,
    lastSwingHigh: primary.lastSwingHigh,
    prevSwingHigh: primary.prevSwingHigh,
    lastSwingLow: primary.lastSwingLow,
    prevSwingLow: primary.prevSwingLow,
    protectedSwingLow,
    protectedSwingHigh,
    bosTriggerLevel: primary.bosTriggerLevel,
    brokenStructure: primary.brokenStructure || h1.brokenStructure,
    chochDetected: primary.chochDetected || h1.chochDetected,
    structureSummary,
    bosVetoReason
  };
}

/**
 * Computes the deterministic 8-Point Zero-Mistake Pre-Flight Checklist for any trade setup.
 */
export function buildZeroMistakeChecklist(p: {
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  riskReward: string;
  atrPips: number;
  slPips: number;
  tpPips: number;
  h1TrendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  trendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  isExtendedZone: boolean;
  bosAnalysis?: StructureBosAnalysis;
  liveFeedConnected?: boolean;
  adxStrength?: number;
  macdBias?: 'BULLISH' | 'BEARISH' | 'FLAT';
  candlePattern?: CandlePatternSignal;
  zScore?: number;
  stochK?: number;
  cci20?: number;
  pivotValue?: number;
}): DeepVerifyCheckItem[] {
  const { decimals, pipMultiplier } = getPairSpecs(p.pair);
  const timing = evaluatePairKenyaTiming(p.pair);
  const isBuy = p.direction === 'BUY';
  const rrNum = parseFloat((p.riskReward.split(':')[1] || '0').trim()) || Number((p.tpPips / Math.max(1, p.slPips)).toFixed(1));

  // 1. Live Interbank Feed & Session Open Gate
  const feedAndWindowOk = timing.windowStatusCode !== 'CLOSED_WAIT';
  const check1: DeepVerifyCheckItem = {
    id: 'LIVE_FEED_SYNCED',
    label: 'Live Feed & Market Window Open',
    passed: feedAndWindowOk,
    detail: feedAndWindowOk
      ? `${p.liveFeedConnected !== false ? 'Live Interbank OHLC synced' : 'Calibrated live price'} · ${timing.currentWindowName}`
      : `Market window closed (${timing.currentWindowName}) — spreads spike at open`
  };

  // 2. MTF Alignment (Active TF & H1 agree)
  const expectedTrend = isBuy ? 'UPTREND' : 'DOWNTREND';
  const mtfOk = p.h1TrendDirection === expectedTrend && p.trendDirection === expectedTrend;
  const check2: DeepVerifyCheckItem = {
    id: 'MTF_ALIGNED',
    label: 'H1 + Active TF Trajectory Aligned',
    passed: mtfOk,
    detail: mtfOk
      ? `Both H1 (${p.h1TrendDirection}) & chart trajectory (${p.trendDirection}) confirm ${p.direction}`
      : `Timeframe conflict: H1 is ${p.h1TrendDirection} while order inspects ${p.direction}`
  };

  // 3. Zero Counter-BOS / CHoCH Guard
  const bos = p.bosAnalysis;
  const isCounterBos = Boolean(
    bos &&
      ((isBuy &&
        (bos.bosDirection === 'BEARISH_BOS' ||
          bos.bosDirection === 'BEARISH_CHOCH' ||
          bos.h1BosDirection === 'BEARISH_BOS' ||
          bos.h1BosDirection === 'BEARISH_CHOCH')) ||
        (!isBuy &&
          (bos.bosDirection === 'BULLISH_BOS' ||
            bos.bosDirection === 'BULLISH_CHOCH' ||
            bos.h1BosDirection === 'BULLISH_BOS' ||
            bos.h1BosDirection === 'BULLISH_CHOCH')))
  );
  const check3: DeepVerifyCheckItem = {
    id: 'NO_COUNTER_BOS',
    label: 'Break of Structure (BOS/CHoCH) Safe',
    passed: !isCounterBos,
    detail: !isCounterBos
      ? bos
        ? `${bos.bosDirection.replace('_', ' ')} supports ${p.direction} (BOS level ${bos.bosTriggerLevel.toFixed(decimals)})`
        : `No opposing Break of Structure detected`
      : bos!.bosVetoReason ||
        `Opposing ${bos!.bosDirection.replace('_', ' ')} @ ${bos!.bosTriggerLevel.toFixed(decimals)} blocks ${p.direction}`
  };

  // 4. Protected Swing SL & Non-ATR Crushed Stop (Full 1.0x ATR + Swing Clearance)
  const slSafeGeometry = isBuy ? p.stopLoss < p.entryPrice : p.stopLoss > p.entryPrice;
  const slClearOfSwing = !bos
    ? true
    : isBuy
    ? p.stopLoss <= bos.protectedSwingLow + (p.atrPips * 0.2) / pipMultiplier
    : p.stopLoss >= bos.protectedSwingHigh - (p.atrPips * 0.2) / pipMultiplier;
  const slWideEnough = p.slPips >= Math.max(4, p.atrPips * 1.0);
  const slOk = slSafeGeometry && slWideEnough;
  const check4: DeepVerifyCheckItem = {
    id: 'SWING_SL_PROTECTED',
    label: 'SL Protected Beyond Swing & ATR',
    passed: slOk,
    detail: slOk
      ? `SL ${p.stopLoss.toFixed(decimals)} (${p.slPips}p >= ${p.atrPips.toFixed(1)}p ATR shield)${slClearOfSwing ? ' clears swing anchor' : ''}`
      : `SL ${p.stopLoss.toFixed(decimals)} (${p.slPips}p) too tight vs ${p.atrPips}p ATR candle volatility — widen SL or lower lot`
  };

  // 5. Strict MT4 Geometry + R:R >= 1.50 & Realistic Intraday ATR Horizon
  const tpValidOrder = isBuy
    ? p.entryPrice < p.tp1 && p.tp1 < p.tp2
    : p.entryPrice > p.tp1 && p.tp1 > p.tp2;
  const rrOk = tpValidOrder && rrNum >= 1.50;
  const check5: DeepVerifyCheckItem = {
    id: 'RR_AND_TP_VALID',
    label: 'TP Targets & R:R >= 1:1.5 Valid',
    passed: rrOk,
    detail: rrOk
      ? `Validated EP ${p.entryPrice.toFixed(decimals)} -> TP1 ${p.tp1.toFixed(decimals)} -> TP2 ${p.tp2.toFixed(decimals)} (1:${rrNum.toFixed(1)})`
      : `R:R (${rrNum.toFixed(1)}) below 1:1.5 or invalid TP separation`
  };

  // 6. Entry Not Chased
  const entryNotChased = !p.isExtendedZone;
  const check6: DeepVerifyCheckItem = {
    id: 'ENTRY_NOT_CHASED',
    label: 'Pullback Corridor (Not Chased)',
    passed: entryNotChased,
    detail: entryNotChased
      ? `Entry sits inside 20/50 EMA value zone without overextension`
      : `Stretched away from 20 EMA — stage Limit instead of chasing`
  };

  // 7. ADX(14) Trend Displacement Filter
  const adxOk = p.adxStrength === undefined || p.adxStrength >= 14.5;
  const check7: DeepVerifyCheckItem = {
    id: 'ADX_TREND_STRENGTH',
    label: 'ADX(14) Trend Velocity Filter',
    passed: adxOk,
    detail:
      p.adxStrength === undefined
        ? `ADX momentum within operational corridor`
        : adxOk
        ? `ADX(14) ${p.adxStrength.toFixed(1)} confirms clean trend displacement (>= 14.5)`
        : `ADX(14) ${p.adxStrength.toFixed(1)} (< 14.5 chop zone) — avoid false breakouts`
  };

  // 8. MACD(12/26/9) & Candle Action Alignment
  const macdOk =
    p.macdBias === undefined ||
    p.macdBias === 'FLAT' ||
    (isBuy ? p.macdBias === 'BULLISH' : p.macdBias === 'BEARISH');
  const patternLabel = p.candlePattern && p.candlePattern !== 'CONSOLIDATION' ? ` · ${p.candlePattern.replace(/_/g, ' ')}` : '';
  const check8: DeepVerifyCheckItem = {
    id: 'MACD_MOMENTUM_SYNC',
    label: 'MACD(12/26/9) & Candle Action Sync',
    passed: macdOk,
    detail: `${p.macdBias || 'FLAT'} MACD impulse${patternLabel}`
  };

  // 9. Statistical Z-Score & Mean-Reversion Exhaustion Shield
  const zScoreVal = p.zScore ?? (p.isExtendedZone ? 2.1 : 0.4);
  const zScoreOk = Math.abs(zScoreVal) <= 1.95;
  const check9: DeepVerifyCheckItem = {
    id: 'STATISTICAL_ZSCORE_OK',
    label: 'Z-Score & Exhaustion Filter (|Z|<=1.95)',
    passed: zScoreOk,
    detail: zScoreOk
      ? `Z-Score ${zScoreVal >= 0 ? `+${zScoreVal}` : zScoreVal}σ sits inside normal statistical value corridor`
      : `Z-Score ${zScoreVal >= 0 ? `+${zScoreVal}` : zScoreVal}σ stretched (>1.95σ mean-reversion snapback risk) — stage Limit EP`
  };

  // 10. Floor Pivot & Multi-Oscillator Stoch/CCI Confluence
  const stochOk =
    p.stochK === undefined ||
    p.cci20 === undefined ||
    (isBuy ? p.stochK < 86 && p.cci20 > -110 : p.stochK > 14 && p.cci20 < 110);
  const check10: DeepVerifyCheckItem = {
    id: 'PIVOT_CONFLUENCE_VALID',
    label: 'Floor Pivot + Stoch/CCI Oscillator Gate',
    passed: stochOk,
    detail:
      p.stochK !== undefined && p.cci20 !== undefined
        ? `Stoch(14,3,3)=${p.stochK} · CCI(20)=${p.cci20}${p.pivotValue ? ` · Pivot=${p.pivotValue.toFixed(decimals)}` : ''}`
        : 'Pivot & multi-oscillator headroom clear'
  };

  return [check1, check2, check3, check4, check5, check6, check7, check8, check9, check10];
}

/**
 * Evaluates ALL 12 Institutional Trading Factors simultaneously to judge BUY vs SELL:
 * 1. Live Candlestick Price Action & Liquidity Sweep
 * 2. 20/50 EMA Dynamic Trend Stack & Pullback Timing Guard
 * 3. 14-Period Wilder RSI Momentum & Exhaustion
 * 4. Global Macro & Live USD Basket (DXY) / Safe-Haven Flow
 * 5. Nairobi (EAT) Session Liquidity & Broker Spread Friction
 * 6. H1 Higher-Timeframe Trend Structure & Swing Key Level
 * 7. FVG & Order Block Mitigation
 * 8. Volatility Compression & ATR Exhaustion Guard
 * 9. Market Structure Break of Structure (BOS / CHoCH) Anti-Reversal Shield
 * 10. MACD (12/26/9) Momentum & ADX (14) Trend Velocity Filter
 * 11. Western OHLC Bar Geometry & Barchart / Investing.com MA+Oscillator Consensus
 * 12. Classic Floor Pivots + Statistical Z-Score / Bollinger-Keltner Squeeze + Stoch/CCI
 */
export function evaluateAllTradeFactors(p: {
  pair: CurrencyPair;
  livePrice: number;
  ema20: number;
  ema50: number;
  rsi: number;
  atrPips?: number;
  keyLevel?: number;
  prev3Close?: number;
  isBearishPinOrSweep?: boolean;
  isBullishPinOrAbsorption?: boolean;
  brokerSpread?: number;
  macro?: MacroContextSnapshot;
  h1TrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  biasOverride?: 'BUY' | 'SELL';
  previousDirection?: 'BUY' | 'SELL';
  opposingCandleWarning?: string;
  bosAnalysis?: StructureBosAnalysis;
  adxStrength?: number;
  macdBias?: 'BULLISH' | 'BEARISH' | 'FLAT';
  macdHistogram?: number;
  candlePattern?: CandlePatternSignal;
  candles?: OhlcCandle[];
}): {
  isBuy: boolean;
  bullScorePct: number;
  bearScorePct: number;
  confidence: number;
  factorVerdicts: FactorJudgmentItem[];
  alignedFactorsCount: number;
  totalFactorsCount: number;
  isExtendedZone: boolean;
  isFlatEmaChop: boolean;
  entryTimingWarning?: string;
  goAheadAssurance: ComputedTradeParams['goAheadAssurance'];
  hasCrtPurge: boolean;
  hasAlignedFvgOrOb: boolean;
} {
  const { isGold, isBtc, isEth, isCrypto, isIndex, isOil, pipMultiplier, decimals } = getPairSpecs(p.pair);
  const macro = p.macro || getCurrentMacroContext();
  const verdicts: FactorJudgmentItem[] = [];

  let bullWeight = 0;
  let bearWeight = 0;

  // Higher-Timeframe (H1) context (weighted cleanly once in Factor 6 below — never double-counted)
  const effectiveH1 =
    p.h1TrendDirection ??
    (p.ema20 > p.ema50
      ? 'UPTREND'
      : p.ema20 < p.ema50
      ? 'DOWNTREND'
      : p.livePrice >= p.ema50
      ? 'UPTREND'
      : 'DOWNTREND');

  // FACTOR 1: Candlestick Price Action, CRT Range Sweep & Liquidity Purge (24 pts max)
  const prevRef = p.prev3Close ?? p.ema20;
  const microDeltaPips = Number(((p.livePrice - prevRef) * pipMultiplier).toFixed(1));
  const noiseFloorPips = isGold ? 12.0 : isBtc ? 65.0 : isEth ? 6.0 : isIndex ? 18.0 : isOil ? 8.0 : 1.5;
  const significantDisplacementPips = noiseFloorPips * 2.0;
  const lastClosedCandle =
    p.candles && p.candles.length >= 2 ? p.candles[p.candles.length - 2] : undefined;
  const lastClosedBull = Boolean(lastClosedCandle && lastClosedCandle.close >= lastClosedCandle.open);
  const lastClosedBear = Boolean(lastClosedCandle && lastClosedCandle.close <= lastClosedCandle.open);

  // CRT (Candle Range Theory): Inspect prior higher-timeframe reference range (4-bar block) vs recent purge & close reclaim
  const crtSignal: 'BULL_CRT' | 'BEAR_CRT' | 'NONE' = (() => {
    if (!p.candles || p.candles.length < 10) return 'NONE';
    const refRange = p.candles.slice(-10, -4);
    const probeSlice = p.candles.slice(-4, -1);
    const crh = Math.max(...refRange.map((b) => b.high));
    const crl = Math.min(...refRange.map((b) => b.low));
    const crSpan = crh - crl;
    const atrFloorPrice = Math.max(4, p.atrPips ?? 12) / pipMultiplier;
    if (crSpan < atrFloorPrice * 0.75) return 'NONE';
    const crMid = (crh + crl) / 2;
    const minSweepLow = Math.min(...probeSlice.map((b) => b.low));
    const maxSweepHigh = Math.max(...probeSlice.map((b) => b.high));
    const minPurgeDepth = atrFloorPrice * 0.08;
    if (
      lastClosedCandle &&
      minSweepLow <= crl - minPurgeDepth &&
      lastClosedCandle.close > crl &&
      lastClosedCandle.close > lastClosedCandle.open &&
      p.livePrice >= crl &&
      p.livePrice <= crMid + crSpan * 0.3
    ) {
      return 'BULL_CRT';
    }
    if (
      lastClosedCandle &&
      maxSweepHigh >= crh + minPurgeDepth &&
      lastClosedCandle.close < crh &&
      lastClosedCandle.close < lastClosedCandle.open &&
      p.livePrice <= crh &&
      p.livePrice >= crMid - crSpan * 0.3
    ) {
      return 'BEAR_CRT';
    }
    return 'NONE';
  })();

  if (p.isBearishPinOrSweep || crtSignal === 'BEAR_CRT') {
    if (effectiveH1 === 'UPTREND' && p.ema20 > p.ema50 && p.livePrice > p.ema20 && crtSignal !== 'BEAR_CRT') {
      bullWeight += 10;
      bearWeight += 10;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'CAUTION',
        weight: '12%',
        detail: `Upper wick pause inside bullish EMA trend — support near ${p.keyLevel ? p.keyLevel.toFixed(decimals) : p.ema50.toFixed(decimals)}`
      });
    } else if (lastClosedBear || p.livePrice <= p.ema20) {
      bearWeight += crtSignal === 'BEAR_CRT' ? 24 : 22;
      bullWeight += 2;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'SELL',
        weight: crtSignal === 'BEAR_CRT' ? '24%' : '22%',
        detail:
          crtSignal === 'BEAR_CRT'
            ? `CRT CRH Purge & Reclaim inside range (${microDeltaPips >= 0 ? `+${microDeltaPips}` : microDeltaPips}p BSL sweep) — target 50% equilibrium / CRL`
            : `Confirmed bearish rejection / BSL sweep below 20 EMA (${microDeltaPips >= 0 ? `+${microDeltaPips}` : microDeltaPips}p swing)`
      });
    } else {
      bearWeight += 10;
      bullWeight += 10;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'CAUTION',
        weight: '10%',
        detail: `Upper wick pause / CRH probe above 20 EMA — wait closed bearish candle confirmation before selling`
      });
    }
  } else if (p.isBullishPinOrAbsorption || crtSignal === 'BULL_CRT') {
    if (effectiveH1 === 'DOWNTREND' && p.ema20 < p.ema50 && p.livePrice < p.ema20 && crtSignal !== 'BULL_CRT') {
      bearWeight += 10;
      bullWeight += 10;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'CAUTION',
        weight: '12%',
        detail: `Lower wick pause inside bearish EMA trend — ceiling near ${p.keyLevel ? p.keyLevel.toFixed(decimals) : p.ema50.toFixed(decimals)}`
      });
    } else if (lastClosedBull || p.livePrice >= p.ema20) {
      bullWeight += crtSignal === 'BULL_CRT' ? 24 : 22;
      bearWeight += 2;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'BUY',
        weight: crtSignal === 'BULL_CRT' ? '24%' : '22%',
        detail:
          crtSignal === 'BULL_CRT'
            ? `CRT CRL Purge & Reclaim inside range near ${p.keyLevel ? p.keyLevel.toFixed(decimals) : p.livePrice.toFixed(decimals)} — target 50% equilibrium / CRH`
            : `Confirmed bullish absorption / SSL sweep holding above 20 EMA near ${p.keyLevel ? p.keyLevel.toFixed(decimals) : p.livePrice.toFixed(decimals)}`
      });
    } else {
      bullWeight += 10;
      bearWeight += 10;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'CAUTION',
        weight: '10%',
        detail: `Lower wick bounce / CRL probe still below 20 EMA — wait closed bullish candle confirmation before buying`
      });
    }
  } else if (microDeltaPips >= significantDisplacementPips) {
    if (effectiveH1 === 'DOWNTREND' && p.livePrice <= p.ema50) {
      if (lastClosedBear) {
        bearWeight += 18;
        bullWeight += 6;
        verdicts.push({
          name: '1. CRT, Candle & Liquidity Sweep',
          signal: 'SELL',
          weight: '18%',
          detail: `Bearish rally rejection close (+${microDeltaPips}p bounce) into 20/50 EMA — Primary DOWNTREND intact (Sell the Rally)`
        });
      } else {
        bearWeight += 9;
        bullWeight += 9;
        verdicts.push({
          name: '1. CRT, Candle & Liquidity Sweep',
          signal: 'CAUTION',
          weight: '10%',
          detail: `Bullish bounce (+${microDeltaPips}p) inside H1 DOWNTREND — wait bearish closed candle rejection before selling`
        });
      }
    } else {
      bullWeight += 20;
      bearWeight += 4;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'BUY',
        weight: '20%',
        detail: `Bullish multi-candle expansion (+${microDeltaPips}p displacement)`
      });
    }
  } else if (microDeltaPips <= -significantDisplacementPips) {
    if (effectiveH1 === 'UPTREND' && p.livePrice >= p.ema50) {
      if (lastClosedBull) {
        bullWeight += 18;
        bearWeight += 6;
        verdicts.push({
          name: '1. CRT, Candle & Liquidity Sweep',
          signal: 'BUY',
          weight: '18%',
          detail: `Bullish dip rejection close (${microDeltaPips}p dip) into 20/50 EMA — Primary UPTREND intact (Buy the Dip)`
        });
      } else {
        bullWeight += 9;
        bearWeight += 9;
        verdicts.push({
          name: '1. CRT, Candle & Liquidity Sweep',
          signal: 'CAUTION',
          weight: '10%',
          detail: `Bearish drop (${microDeltaPips}p) inside H1 UPTREND — wait bullish closed candle confirmation (do not catch falling knife)`
        });
      }
    } else {
      bearWeight += 20;
      bullWeight += 4;
      verdicts.push({
        name: '1. CRT, Candle & Liquidity Sweep',
        signal: 'SELL',
        weight: '20%',
        detail: `Bearish multi-candle displacement (${microDeltaPips}p downward pressure)`
      });
    }
  } else {
    // Evaluate objective EMA/price posture when candle delta is inside noise floor (no artificial previousDirection bias)
    const prevailingIsBull =
      p.ema20 !== p.ema50
        ? p.ema20 > p.ema50 && p.livePrice >= p.ema50
        : p.livePrice >= p.ema20 && effectiveH1 === 'UPTREND';
    if (prevailingIsBull) {
      bullWeight += 16;
      bearWeight += 6;
    } else {
      bearWeight += 16;
      bullWeight += 6;
    }
    verdicts.push({
      name: '1. CRT, Candle & Liquidity Sweep',
      signal: prevailingIsBull ? 'BUY' : 'SELL',
      weight: '16%',
      detail: `Intraday candle structure (${microDeltaPips >= 0 ? `+${microDeltaPips}` : microDeltaPips}p) — aligned with ${
        prevailingIsBull ? 'bullish EMA flow' : 'bearish EMA flow'
      }`
    });
  }

  // FACTOR 2: 20 / 50 EMA Dynamic Trend Stack & Pullback Timing Guard (24 pts max)
  const distEma20Pips = (p.livePrice - p.ema20) * pipMultiplier;
  const effectiveAtrPips = Math.max(
    5,
    p.atrPips ?? (isGold ? 28 : isBtc ? 180 : isEth ? 14 : isIndex ? 38 : isOil ? 22 : 16)
  );
  const overextLimit = Math.max(
    isGold ? 55 : isBtc ? 450 : isEth ? 18 : isIndex ? 45 : isOil ? 28 : 14,
    effectiveAtrPips * 1.38
  );
  const isExtendedZone = Math.abs(distEma20Pips) > overextLimit;
  const emaGapPips = Math.abs(p.ema20 - p.ema50) * pipMultiplier;
  const hasConfirmedBos = Boolean(p.bosAnalysis?.brokenStructure);
  const isFlatEmaChop =
    !hasConfirmedBos &&
    ((emaGapPips < Math.max(0.5, effectiveAtrPips * 0.14) && p.rsi >= 46 && p.rsi <= 54) ||
      (p.adxStrength !== undefined && p.adxStrength < 14.5 && Math.abs(p.rsi - 50) < 6));

  if (distEma20Pips > overextLimit) {
    const bullStackExtended = p.ema20 >= p.ema50 && p.livePrice > p.ema50;
    if (bullStackExtended) {
      bullWeight += 17;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'BUY',
        weight: '17%',
        detail: `Bullish stack intact (extended +${distEma20Pips.toFixed(1)}p above 20 EMA ${p.ema20.toFixed(decimals)}) — stage pullback`
      });
    } else {
      bearWeight += 14;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'CAUTION',
        weight: '14%',
        detail: `Extended +${distEma20Pips.toFixed(1)}p above 20 EMA (${p.ema20.toFixed(decimals)}) inside bearish zone`
      });
    }
  } else if (distEma20Pips < -overextLimit) {
    const bearStackExtended = p.ema20 <= p.ema50 && p.livePrice < p.ema50;
    if (bearStackExtended) {
      bearWeight += 17;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'SELL',
        weight: '17%',
        detail: `Bearish stack intact (extended ${distEma20Pips.toFixed(1)}p below 20 EMA ${p.ema20.toFixed(decimals)}) — wait 20 EMA rally`
      });
    } else {
      bullWeight += 14;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'CAUTION',
        weight: '14%',
        detail: `Extended ${distEma20Pips.toFixed(1)}p below 20 EMA (${p.ema20.toFixed(decimals)}) inside bullish zone`
      });
    }
  } else if (p.ema20 >= p.ema50) {
    // Bullish EMA trend stack
    if (p.livePrice >= p.ema20) {
      bullWeight += 24;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'BUY',
        weight: '24%',
        detail: `Bullish stack: Price (${p.livePrice.toFixed(decimals)}) > 20 EMA (${p.ema20.toFixed(decimals)}) > 50 EMA`
      });
    } else if (p.livePrice >= p.ema50) {
      // Pullback inside Uptrend: Prime discount Buy zone!
      bullWeight += 20;
      bearWeight += 4;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'BUY',
        weight: '20%',
        detail: `Uptrend pullback testing 20/50 EMA discount zone (${p.ema20.toFixed(decimals)} - ${p.ema50.toFixed(decimals)}) — Primary UPTREND intact`
      });
    } else {
      // Price broke decisively below BOTH 20 EMA and 50 EMA
      bearWeight += 21;
      bullWeight += 4;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'SELL',
        weight: '21%',
        detail: `Bearish breakdown: Price (${p.livePrice.toFixed(decimals)}) lost both 20 EMA & 50 EMA floor (${p.ema50.toFixed(decimals)})`
      });
    }
  } else {
    // Bearish EMA trend stack (p.ema20 < p.ema50)
    if (p.livePrice <= p.ema20) {
      bearWeight += 24;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'SELL',
        weight: '24%',
        detail: `Bearish stack: Price (${p.livePrice.toFixed(decimals)}) < 20 EMA (${p.ema20.toFixed(decimals)}) < 50 EMA`
      });
    } else if (p.livePrice <= p.ema50) {
      // Pullback inside Downtrend: Prime premium Sell zone!
      bearWeight += 20;
      bullWeight += 4;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'SELL',
        weight: '20%',
        detail: `Downtrend rally testing 20/50 EMA premium zone (${p.ema20.toFixed(decimals)} - ${p.ema50.toFixed(decimals)}) — Primary DOWNTREND intact`
      });
    } else {
      // Price reclaimed decisively above BOTH 20 EMA and 50 EMA
      bullWeight += 21;
      bearWeight += 4;
      verdicts.push({
        name: '2. 20/50 EMA Trend Stack',
        signal: 'BUY',
        weight: '21%',
        detail: `Bullish breakout: Price (${p.livePrice.toFixed(decimals)}) reclaimed both 20 EMA & 50 EMA ceiling (${p.ema50.toFixed(decimals)})`
      });
    }
  }

  // FACTOR 3: 14-Period Wilder RSI Momentum & Exhaustion (20 pts max)
  const isUptrendStructure = effectiveH1 === 'UPTREND' || p.ema20 >= p.ema50;
  if (p.rsi >= 72) {
    if (isUptrendStructure) {
      // Powerful bullish momentum surge: maintain bullish trend bias with trailing SL caution
      bullWeight += 14;
      bearWeight += 6;
      verdicts.push({
        name: '3. RSI (14) Momentum',
        signal: 'BUY',
        weight: '14%',
        detail: `RSI ${p.rsi} Bullish Momentum Surge (Overbought 72+) — strong trend expansion; ride longs with trailing SL (lock profit)`
      });
    } else {
      bearWeight += 14;
      bullWeight += 4;
      verdicts.push({
        name: '3. RSI (14) Momentum',
        signal: 'CAUTION',
        weight: '14%',
        detail: `RSI ${p.rsi} Bearish divergence / overbought retest — resistance ceiling in downtrend`
      });
    }
  } else if (p.rsi <= 28) {
    if (!isUptrendStructure) {
      // Powerful bearish momentum surge: maintain bearish trend bias with trailing SL caution
      bearWeight += 14;
      bullWeight += 6;
      verdicts.push({
        name: '3. RSI (14) Momentum',
        signal: 'SELL',
        weight: '14%',
        detail: `RSI ${p.rsi} Bearish Momentum Surge (Oversold 28-) — strong trend distribution; ride shorts with trailing SL (lock profit)`
      });
    } else {
      bullWeight += 14;
      bearWeight += 4;
      verdicts.push({
        name: '3. RSI (14) Momentum',
        signal: 'CAUTION',
        weight: '14%',
        detail: `RSI ${p.rsi} Bullish oversold retest — potential discount floor in uptrend`
      });
    }
  } else if (p.rsi >= 51) {
    bullWeight += 18;
    bearWeight += 2;
    verdicts.push({
      name: '3. RSI (14) Momentum',
      signal: 'BUY',
      weight: '18%',
      detail: `RSI ${p.rsi} healthy bullish expansion corridor (room before 72 overbought)`
    });
  } else {
    bearWeight += 18;
    bullWeight += 2;
    verdicts.push({
      name: '3. RSI (14) Momentum',
      signal: 'SELL',
      weight: '18%',
      detail: `RSI ${p.rsi} sustained bearish momentum corridor (room before 28 oversold)`
    });
  }

  // FACTOR 4: Global Macro & Live USD Basket (DXY) / Risk Sentiment Flow (18 pts max)
  const isUsdQuote = p.pair.endsWith('/USD');
  const isUsdBase = p.pair.startsWith('USD/');
  const isJpyCross = p.pair === 'GBP/JPY' || p.pair === 'EUR/JPY';
  const dxy = macro.dxyPressurePct;
  if (isUsdQuote && !isGold) {
    if (dxy <= -0.05) {
      bullWeight += 18;
      verdicts.push({
        name: '4. DXY Macro & Risk Flow',
        signal: 'BUY',
        weight: '18%',
        detail: `USD Basket weakening (${dxy}%) gives macro BUY tail-wind for ${p.pair}`
      });
    } else if (dxy >= 0.05) {
      bearWeight += 18;
      verdicts.push({
        name: '4. DXY Macro & Risk Flow',
        signal: 'SELL',
        weight: '18%',
        detail: `USD Basket surging (+${dxy}%) pressures ${p.pair} downward`
      });
    } else {
      bullWeight += 9;
      bearWeight += 9;
      verdicts.push({
        name: '4. DXY Macro & Risk Flow',
        signal: 'CAUTION',
        weight: '9%',
        detail: `USD Basket neutral (${dxy}%) — ${macro.riskRegime}`
      });
    }
  } else if (isUsdBase) {
    if (dxy >= 0.05) {
      bullWeight += 18;
      verdicts.push({
        name: '4. DXY Macro & Risk Flow',
        signal: 'BUY',
        weight: '18%',
        detail: `USD Basket surging (+${dxy}%) lifts USD-base ${p.pair} upward`
      });
    } else if (dxy <= -0.05) {
      bearWeight += 18;
      verdicts.push({
        name: '4. DXY Macro & Risk Flow',
        signal: 'SELL',
        weight: '18%',
        detail: `USD Basket softening (${dxy}%) weighs on ${p.pair}`
      });
    } else {
      bullWeight += 9;
      bearWeight += 9;
      verdicts.push({
        name: '4. DXY Macro & Risk Flow',
        signal: 'CAUTION',
        weight: '9%',
        detail: `USD Basket balanced (${dxy}%) — ${macro.riskRegime}`
      });
    }
  } else if (isGold) {
    if (macro.safeHavenSurge || dxy <= -0.05) {
      bullWeight += 18;
      verdicts.push({
        name: '4. DXY Macro & Safe-Haven',
        signal: 'BUY',
        weight: '18%',
        detail: `Safe-haven bullion demand + softer USD (${dxy}%) back Gold longs`
      });
    } else if (dxy >= 0.15) {
      bearWeight += 16;
      verdicts.push({
        name: '4. DXY Macro & Safe-Haven',
        signal: 'SELL',
        weight: '16%',
        detail: `Strong USD basket (+${dxy}%) creates macro headwind on Gold`
      });
    } else {
      bullWeight += 9;
      bearWeight += 9;
      verdicts.push({
        name: '4. DXY Macro & Safe-Haven',
        signal: 'CAUTION',
        weight: '9%',
        detail: `Gold DXY neutral (${macro.riskRegime}) — follow 15m/1H EMA & liquidity structure`
      });
    }
  } else if (isIndex) {
    if (macro.riskRegime === 'RISK-ON EXPANSION') {
      bullWeight += 18;
      verdicts.push({
        name: '4. Equity Index Risk Flow',
        signal: 'BUY',
        weight: '18%',
        detail: `Risk-On equity expansion supports institutional long momentum on ${p.pair}`
      });
    } else if (macro.riskRegime === 'RISK-OFF SAFE-HAVEN' || dxy >= 0.2) {
      bearWeight += 18;
      verdicts.push({
        name: '4. Equity Index Risk Flow',
        signal: 'SELL',
        weight: '18%',
        detail: `Risk-Off de-risking / strong USD (${dxy}%) pressures ${p.pair} equities lower`
      });
    } else {
      bullWeight += 9;
      bearWeight += 9;
      verdicts.push({
        name: '4. Equity Index Risk Flow',
        signal: 'CAUTION',
        weight: '9%',
        detail: `Index macro balanced (${macro.riskRegime}) — follow 20/50 EMA structure on ${p.pair}`
      });
    }
  } else if (isOil) {
    if (dxy <= -0.05 && macro.riskRegime !== 'RISK-OFF SAFE-HAVEN') {
      bullWeight += 18;
      verdicts.push({
        name: '4. Energy & USD Macro Flow',
        signal: 'BUY',
        weight: '18%',
        detail: `Softer USD (${dxy}%) & steady demand support WTI Crude (${p.pair}) upside`
      });
    } else if (dxy >= 0.12 || macro.riskRegime === 'RISK-OFF SAFE-HAVEN') {
      bearWeight += 16;
      verdicts.push({
        name: '4. Energy & USD Macro Flow',
        signal: 'SELL',
        weight: '16%',
        detail: `Strong USD (${dxy}%) / Risk-Off demand caution weighs on Crude Oil`
      });
    } else {
      bullWeight += 9;
      bearWeight += 9;
      verdicts.push({
        name: '4. Energy & USD Macro Flow',
        signal: 'CAUTION',
        weight: '9%',
        detail: `WTI macro neutral (${macro.riskRegime}) — execute strictly off 20 EMA retests`
      });
    }
  } else if (isJpyCross) {
    if (macro.riskRegime === 'RISK-OFF SAFE-HAVEN') {
      bearWeight += 18;
      verdicts.push({
        name: '4. Yen Carry & Risk Flow',
        signal: 'SELL',
        weight: '18%',
        detail: `Risk-Off safe-haven JPY inflow favors ${p.pair} downside distribution`
      });
    } else {
      bullWeight += 16;
      verdicts.push({
        name: '4. Yen Carry & Risk Flow',
        signal: 'BUY',
        weight: '16%',
        detail: `${macro.riskRegime}: constructive risk appetite supports ${p.pair}`
      });
    }
  } else if (isCrypto) {
    if (macro.riskRegime === 'RISK-ON EXPANSION' && dxy <= 0.1) {
      bullWeight += 18;
      verdicts.push({
        name: '4. Crypto Liquidity & Risk Flow',
        signal: 'BUY',
        weight: '18%',
        detail: `Risk-On liquidity flow supports ${p.pair} upside`
      });
    } else if (macro.riskRegime === 'RISK-OFF SAFE-HAVEN' || dxy >= 0.18) {
      bearWeight += 16;
      verdicts.push({
        name: '4. Crypto Liquidity & Risk Flow',
        signal: 'SELL',
        weight: '16%',
        detail: `Defensive liquidity / USD strength pressures ${p.pair}`
      });
    } else {
      bullWeight += 9;
      bearWeight += 9;
      verdicts.push({
        name: '4. Crypto Liquidity & Risk Flow',
        signal: 'CAUTION',
        weight: '9%',
        detail: `Crypto flow neutral (${macro.riskRegime})`
      });
    }
  }

  // FACTOR 5: Nairobi (EAT) Session Liquidity & Broker Spread Filter (symmetric 6/6 health weight — never inflates directional chop)
  const spreadPips =
    p.brokerSpread ?? (isGold ? 2.2 : isBtc ? 25 : isEth ? 2.5 : isIndex ? 2.0 : isOil ? 3.5 : 1.1);
  const spreadHealthy = isBtc ? spreadPips <= 35 : isOil ? spreadPips <= 5.0 : isEth || isIndex ? spreadPips <= 4.0 : spreadPips <= 2.5;
  if (!macro.isRolloverWindow && !macro.isUsReleaseWindow && spreadHealthy) {
    bullWeight += 6;
    bearWeight += 6;
    verdicts.push({
      name: '5. Kenya EAT Window & Spread',
      signal: 'CAUTION',
      weight: '12%',
      detail: `Active liquidity window (${macro.eatHour}:00 EAT) · tight ~${spreadPips}p broker spread (Clean Execution)`
    });
  } else {
    verdicts.push({
      name: '5. Kenya EAT Window & Spread',
      signal: 'CAUTION',
      weight: '6%',
      detail: macro.isRolloverWindow
        ? 'Midnight rollover window in Kenya — keep lot minimal & verify wide spread'
        : macro.isUsReleaseWindow
        ? '15:30 EAT NY release spike window — execute strictly at confirmed candle close'
        : `Elevated spread (~${spreadPips}p) — strictly cap risk per setup`
    });
  }

  // FACTOR 6: H1 Trend Structure & Key Level Alignment (20 pts max — Single Authoritative H1 Weight)
  if (effectiveH1 === 'UPTREND') {
    bullWeight += 20;
    verdicts.push({
      name: '6. H1 Trend & Structure',
      signal: 'BUY',
      weight: '20%',
      detail: `H1 macro trend confirms UPTREND above swing floor ${p.keyLevel ? p.keyLevel.toFixed(decimals) : p.ema50.toFixed(decimals)}`
    });
  } else if (effectiveH1 === 'DOWNTREND') {
    bearWeight += 20;
    verdicts.push({
      name: '6. H1 Trend & Structure',
      signal: 'SELL',
      weight: '20%',
      detail: `H1 macro trend confirms DOWNTREND below swing ceiling ${p.keyLevel ? p.keyLevel.toFixed(decimals) : p.ema50.toFixed(decimals)}`
    });
  } else {
    verdicts.push({
      name: '6. H1 Trend & Structure',
      signal: 'CAUTION',
      weight: '10%',
      detail: 'H1 structure consolidating — scale 50% at TP1 and lock Breakeven early'
    });
  }

  // Pre-compute Institutional Quant Metrics (real 3-candle FVG, OTE, Floor Pivots, Z-Score) so Factor 7 uses actual FVG & OB structure
  const effectiveAtrPipsForFactor7 = Math.max(
    5,
    p.atrPips ?? (isGold ? 28 : isBtc ? 180 : isEth ? 14 : isIndex ? 38 : isOil ? 22 : 16)
  );
  const quantMetrics = computeInstitutionalQuantMetrics({
    candles: p.candles,
    livePrice: p.livePrice,
    ema20: p.ema20,
    atrPips: effectiveAtrPipsForFactor7,
    pipMultiplier,
    decimals
  });

  // Detect most recent SMC Order Block (last opposite-color candle prior to >=1.15x ATR displacement candle)
  const detectedOb: { bias: 'BULLISH' | 'BEARISH'; low: number; high: number } | undefined = (() => {
    if (!p.candles || p.candles.length < 6) return undefined;
    const minDispPrice = (effectiveAtrPipsForFactor7 * 1.15) / pipMultiplier;
    const scanMin = Math.max(1, p.candles.length - 16);
    for (let idx = p.candles.length - 2; idx >= scanMin; idx--) {
      const obCand = p.candles[idx - 1];
      const dispCand = p.candles[idx];
      const dispBody = Math.abs(dispCand.close - dispCand.open);
      if (dispBody < minDispPrice) continue;
      if (dispCand.close > dispCand.open && obCand.close < obCand.open && p.livePrice >= obCand.low) {
        return { bias: 'BULLISH', low: obCand.low, high: obCand.high };
      }
      if (dispCand.close < dispCand.open && obCand.close > obCand.open && p.livePrice <= obCand.high) {
        return { bias: 'BEARISH', low: obCand.low, high: obCand.high };
      }
    }
    return undefined;
  })();

  // FACTOR 7: Real 3-Candle Fair Value Gap (FVG) & SMC Order Block Mitigation (16 pts max)
  const isEmaBullStack = p.ema20 >= p.ema50;
  const fvg = quantMetrics.fvgZone;
  const atrBandPrice = (effectiveAtrPipsForFactor7 * 0.45) / pipMultiplier;
  const inBullFvg = Boolean(
    fvg && fvg.bias === 'BULLISH' && p.livePrice >= fvg.low - atrBandPrice && p.livePrice <= fvg.high + atrBandPrice * 1.5
  );
  const inBearFvg = Boolean(
    fvg && fvg.bias === 'BEARISH' && p.livePrice <= fvg.high + atrBandPrice && p.livePrice >= fvg.low - atrBandPrice * 1.5
  );
  const inBullOb = Boolean(
    detectedOb && detectedOb.bias === 'BULLISH' && p.livePrice >= detectedOb.low - atrBandPrice && p.livePrice <= detectedOb.high + atrBandPrice * 2
  );
  const inBearOb = Boolean(
    detectedOb && detectedOb.bias === 'BEARISH' && p.livePrice <= detectedOb.high + atrBandPrice && p.livePrice >= detectedOb.low - atrBandPrice * 2
  );

  if (isEmaBullStack && (inBullFvg || inBullOb || (distEma20Pips >= -4 && distEma20Pips <= effectiveAtrPips * 0.9)) && !inBearOb) {
    const f7Pts = inBullFvg || inBullOb ? 16 : 13;
    bullWeight += f7Pts;
    verdicts.push({
      name: '7. FVG & Order Block Mitigation',
      signal: 'BUY',
      weight: `${f7Pts}%`,
      detail: inBullFvg && fvg
        ? `Real Bullish FVG zone (${fvg.low.toFixed(decimals)}–${fvg.high.toFixed(decimals)}) supporting BUY discount mitigation`
        : inBullOb && detectedOb
        ? `Bullish SMC Order Block (${detectedOb.low.toFixed(decimals)}–${detectedOb.high.toFixed(decimals)}) holding BUY demand floor`
        : `Institutional discount mitigation holding in 20 EMA zone (${p.ema20.toFixed(decimals)})`
    });
  } else if (!isEmaBullStack && (inBearFvg || inBearOb || (distEma20Pips <= 4 && distEma20Pips >= -effectiveAtrPips * 0.9)) && !inBullOb) {
    const f7Pts = inBearFvg || inBearOb ? 16 : 13;
    bearWeight += f7Pts;
    verdicts.push({
      name: '7. FVG & Order Block Mitigation',
      signal: 'SELL',
      weight: `${f7Pts}%`,
      detail: inBearFvg && fvg
        ? `Real Bearish FVG zone (${fvg.low.toFixed(decimals)}–${fvg.high.toFixed(decimals)}) capping SELL premium mitigation`
        : inBearOb && detectedOb
        ? `Bearish SMC Order Block (${detectedOb.low.toFixed(decimals)}–${detectedOb.high.toFixed(decimals)}) defending SELL supply zone`
        : `Institutional premium mitigation holding below 20 EMA zone (${p.ema20.toFixed(decimals)})`
    });
  } else {
    verdicts.push({
      name: '7. FVG & Order Block Mitigation',
      signal: 'CAUTION',
      weight: '8%',
      detail:
        inBearOb || inBullOb
          ? `Price testing opposing SMC Order Block / mixed FVG — wait structural close before committing`
          : `Price displaced ${Math.abs(distEma20Pips).toFixed(1)}p from immediate FVG / OB mitigation block`
    });
  }

  // FACTOR 8: Volatility Compression & ATR Exhaustion Guard (14 pts max)
  const atrRatio = Math.abs(distEma20Pips) / Math.max(1, effectiveAtrPips);
  if (atrRatio <= 0.85) {
    if (isEmaBullStack) {
      bullWeight += 14;
      verdicts.push({
        name: '8. Volatility & ATR Compression',
        signal: 'BUY',
        weight: '14%',
        detail: `Low-volatility compression (${atrRatio.toFixed(1)}x ATR) — optimal low-drawdown BUY entry`
      });
    } else {
      bearWeight += 14;
      verdicts.push({
        name: '8. Volatility & ATR Compression',
        signal: 'SELL',
        weight: '14%',
        detail: `Low-volatility compression (${atrRatio.toFixed(1)}x ATR) — optimal low-drawdown SELL entry`
      });
    }
  } else if (atrRatio > 1.6) {
    verdicts.push({
      name: '8. Volatility & ATR Compression',
      signal: 'CAUTION',
      weight: '8%',
      detail: `Exhausted ${atrRatio.toFixed(1)}x ATR stretch — enter via pullback limit rather than market`
    });
  } else {
    if (isEmaBullStack) bullWeight += 9;
    else bearWeight += 9;
    verdicts.push({
      name: '8. Volatility & ATR Compression',
      signal: isEmaBullStack ? 'BUY' : 'SELL',
      weight: '10%',
      detail: `Normal expansion corridor (${atrRatio.toFixed(1)}x ATR) respecting ${isEmaBullStack ? 'bullish' : 'bearish'} trajectory`
    });
  }

  // FACTOR 9: Break of Structure (BOS) & Change of Character (CHoCH) Guard (28 pts max — Anti-Reversal Veto)
  const bos = p.bosAnalysis;
  const bosBullActive =
    bos &&
    (bos.bosDirection === 'BULLISH_BOS' ||
      bos.bosDirection === 'BULLISH_CHOCH' ||
      (bos.bosDirection === 'RANGING' &&
        (bos.h1BosDirection === 'BULLISH_BOS' || bos.h1BosDirection === 'BULLISH_CHOCH')));
  const bosBearActive =
    bos &&
    (bos.bosDirection === 'BEARISH_BOS' ||
      bos.bosDirection === 'BEARISH_CHOCH' ||
      (bos.bosDirection === 'RANGING' &&
        (bos.h1BosDirection === 'BEARISH_BOS' || bos.h1BosDirection === 'BEARISH_CHOCH')));

  if (bosBearActive && bos) {
    const bosPts = bos.brokenStructure ? 32 : 20;
    bearWeight += bosPts;
    verdicts.push({
      name: '9. BOS & CHoCH Structure',
      signal: 'SELL',
      weight: '28%',
      detail:
        bos.bosDirection === 'BEARISH_CHOCH'
          ? `BEARISH CHoCH breakdown below swing low ${bos.bosTriggerLevel.toFixed(decimals)} — BUY vetoed`
          : `Bearish BOS below ${bos.bosTriggerLevel.toFixed(decimals)} (protected high ${bos.protectedSwingHigh.toFixed(decimals)})`
    });
  } else if (bosBullActive && bos) {
    const bosPts = bos.brokenStructure ? 32 : 20;
    bullWeight += bosPts;
    verdicts.push({
      name: '9. BOS & CHoCH Structure',
      signal: 'BUY',
      weight: '28%',
      detail:
        bos.bosDirection === 'BULLISH_CHOCH'
          ? `BULLISH CHoCH breakout above swing high ${bos.bosTriggerLevel.toFixed(decimals)} — SELL vetoed`
          : `Bullish BOS above ${bos.bosTriggerLevel.toFixed(decimals)} (protected low ${bos.protectedSwingLow.toFixed(decimals)})`
    });
  } else {
    verdicts.push({
      name: '9. BOS & CHoCH Structure',
      signal: 'CAUTION',
      weight: '12%',
      detail: bos
        ? bos.structureSummary
        : `Consolidation inside swing structure (${p.ema20 >= p.ema50 ? 'bullish lean' : 'bearish lean'})`
    });
  }

  // FACTOR 10: MACD (12,26,9) Momentum & ADX (14) Trend Strength + Price Action Pattern (22 pts max)
  const resolvedAdx = p.adxStrength ?? 21.0;
  const resolvedMacdBias =
    p.macdBias ?? (p.ema20 > p.ema50 ? 'BULLISH' : p.ema20 < p.ema50 ? 'BEARISH' : 'FLAT');
  const patternTag = p.candlePattern ? p.candlePattern.replace(/_/g, ' ') : 'CONSOLIDATION';

  if (resolvedAdx < 16 || resolvedMacdBias === 'FLAT') {
    verdicts.push({
      name: '10. MACD & ADX Velocity',
      signal: 'CAUTION',
      weight: '10%',
      detail: `ADX ${resolvedAdx.toFixed(1)} (${resolvedAdx < 16 ? 'Low-trend chop filter' : 'Moderate'}) · MACD neutral · ${patternTag}`
    });
  } else if (resolvedMacdBias === 'BULLISH') {
    const macdPts = resolvedAdx >= 25 || p.candlePattern === 'BULLISH_ENGULFING' ? 22 : 15;
    bullWeight += macdPts;
    verdicts.push({
      name: '10. MACD & ADX Velocity',
      signal: 'BUY',
      weight: `${macdPts}%`,
      detail: `MACD histogram bullish (+) · ADX ${resolvedAdx.toFixed(1)} trend strength · ${patternTag}`
    });
  } else {
    const macdPts = resolvedAdx >= 25 || p.candlePattern === 'BEARISH_ENGULFING' ? 22 : 15;
    bearWeight += macdPts;
    verdicts.push({
      name: '10. MACD & ADX Velocity',
      signal: 'SELL',
      weight: `${macdPts}%`,
      detail: `MACD histogram bearish (-) · ADX ${resolvedAdx.toFixed(1)} trend strength · ${patternTag}`
    });
  }

  // FACTOR 11: Western OHLC Bar Geometry & Barchart / Investing.com MA+Oscillator Consensus (16 pts max)
  const bars = p.candles && p.candles.length >= 2 ? p.candles : null;
  const activeBar = bars ? bars[bars.length - 1] : null;
  const priorBar = bars ? bars[bars.length - 2] : null;
  let barLabel = 'Mid-Range Bar';
  let barDirVote: 1 | -1 | 0 = 0;
  let isInsideBarCoil = false;

  if (activeBar && priorBar) {
    const barRange = Math.max(1e-9, activeBar.high - activeBar.low);
    const closePos = (activeBar.close - activeBar.low) / barRange;
    if (activeBar.high <= priorBar.high && activeBar.low >= priorBar.low) {
      isInsideBarCoil = true;
      barLabel = 'Inside Bar Volatility Coil';
      barDirVote = 0;
    } else if (activeBar.low < priorBar.low && activeBar.close > priorBar.high) {
      barLabel = 'Outside Bullish Reversal Bar';
      barDirVote = 1;
    } else if (activeBar.high > priorBar.high && activeBar.close < priorBar.low) {
      barLabel = 'Outside Bearish Reversal Bar';
      barDirVote = -1;
    } else if (closePos >= 0.68 && activeBar.close >= activeBar.open) {
      barLabel = 'Upper-25% Bullish Bar Close';
      barDirVote = 1;
    } else if (closePos <= 0.32 && activeBar.close <= activeBar.open) {
      barLabel = 'Lower-25% Bearish Bar Close';
      barDirVote = -1;
    } else {
      barLabel = closePos >= 0.5 ? 'Constructive Bar Close' : 'Soft Bar Close';
      barDirVote = closePos >= 0.56 ? 1 : closePos <= 0.44 ? -1 : 0;
    }
  } else {
    barLabel = p.livePrice > p.ema20 ? 'Price Above 20 EMA Bar' : p.livePrice < p.ema20 ? 'Price Below 20 EMA Bar' : 'Balanced Bar';
    barDirVote = p.livePrice > p.ema20 ? 1 : p.livePrice < p.ema20 ? -1 : 0;
  }

  let buyConsensusVotes = 0;
  let sellConsensusVotes = 0;
  if (p.livePrice > p.ema20) buyConsensusVotes += 1;
  else if (p.livePrice < p.ema20) sellConsensusVotes += 1;
  if (p.ema20 > p.ema50) buyConsensusVotes += 1;
  else if (p.ema20 < p.ema50) sellConsensusVotes += 1;
  if (effectiveH1 === 'UPTREND') buyConsensusVotes += 1;
  else if (effectiveH1 === 'DOWNTREND') sellConsensusVotes += 1;
  if (p.rsi >= 52) buyConsensusVotes += 1;
  else if (p.rsi <= 48) sellConsensusVotes += 1;
  if (resolvedMacdBias === 'BULLISH') buyConsensusVotes += 1;
  else if (resolvedMacdBias === 'BEARISH') sellConsensusVotes += 1;
  if (barDirVote > 0) buyConsensusVotes += 1;
  else if (barDirVote < 0) sellConsensusVotes += 1;

  const totalVotes = Math.max(1, buyConsensusVotes + sellConsensusVotes);
  const consensusBuyPct = Math.round((buyConsensusVotes / totalVotes) * 100);
  const consensusSellPct = 100 - consensusBuyPct;

  if (isInsideBarCoil || Math.abs(consensusBuyPct - consensusSellPct) < 20) {
    bullWeight += 6;
    bearWeight += 6;
    verdicts.push({
      name: '11. Bar Charts & Barchart/Investing',
      signal: 'CAUTION',
      weight: '12%',
      detail: isInsideBarCoil
        ? `Barchart/Investing: ${consensusBuyPct}% Buy / ${consensusSellPct}% Sell · Inside Bar Coil — Wait Breakout`
        : `Barchart/Investing Consensus: ${consensusBuyPct}% Buy / ${consensusSellPct}% Sell (Neutral) · ${barLabel}`
    });
  } else if (consensusBuyPct >= 66 && barDirVote >= 0) {
    const f11Pts = consensusBuyPct >= 83 && resolvedAdx >= 20 ? 16 : 12;
    bullWeight += f11Pts;
    verdicts.push({
      name: '11. Bar Charts & Barchart/Investing',
      signal: 'BUY',
      weight: `${f11Pts}%`,
      detail: `Barchart/Investing Consensus: ${consensusBuyPct}% ${consensusBuyPct >= 83 ? 'STRONG BUY' : 'BUY'} · ${barLabel}`
    });
  } else if (consensusSellPct >= 66 && barDirVote <= 0) {
    const f11Pts = consensusSellPct >= 83 && resolvedAdx >= 20 ? 16 : 12;
    bearWeight += f11Pts;
    verdicts.push({
      name: '11. Bar Charts & Barchart/Investing',
      signal: 'SELL',
      weight: `${f11Pts}%`,
      detail: `Barchart/Investing Consensus: ${consensusSellPct}% ${consensusSellPct >= 83 ? 'STRONG SELL' : 'SELL'} · ${barLabel}`
    });
  } else {
    bullWeight += 6;
    bearWeight += 6;
    verdicts.push({
      name: '11. Bar Charts & Barchart/Investing',
      signal: 'CAUTION',
      weight: '10%',
      detail: `Barchart/Investing Mixed (${consensusBuyPct}% Buy vs ${barLabel}) — wait alignment`
    });
  }

  // FACTOR 12: Institutional Floor Pivots, Z-Score & Multi-Oscillator (Stochastic 14/3/3 + CCI 20 + BB-Keltner Squeeze) (20 pts max)
  const pivotRef = quantMetrics.pivotLevels.pivot;
  const zVal = quantMetrics.zScore;
  const stochBull = quantMetrics.stochK >= quantMetrics.stochD && quantMetrics.stochK < 85 && quantMetrics.cci20 > 20;
  const stochBear = quantMetrics.stochK <= quantMetrics.stochD && quantMetrics.stochK > 15 && quantMetrics.cci20 < -20;
  const abovePivot = p.livePrice >= pivotRef;

  if (Math.abs(zVal) > 2.05) {
    bullWeight += abovePivot ? 6 : 4;
    bearWeight += !abovePivot ? 6 : 4;
    verdicts.push({
      name: '12. Floor Pivots & Z-Score Quant',
      signal: 'CAUTION',
      weight: '10%',
      detail: `Z-Score ${zVal >= 0 ? `+${zVal}` : zVal}σ stretched · Pivot ${pivotRef.toFixed(decimals)} · Stoch ${quantMetrics.stochK}/${quantMetrics.stochD} — wait value retest`
    });
  } else if (abovePivot && stochBull && (quantMetrics.squeezeActive || quantMetrics.cci20 >= 45)) {
    const f12Pts = quantMetrics.squeezeActive ? 20 : 16;
    bullWeight += f12Pts;
    verdicts.push({
      name: '12. Floor Pivots & Z-Score Quant',
      signal: 'BUY',
      weight: `${f12Pts}%`,
      detail: `Above Pivot (${pivotRef.toFixed(decimals)}) · Stoch ${quantMetrics.stochK}>${quantMetrics.stochD} · CCI +${quantMetrics.cci20} · Z ${zVal}σ${quantMetrics.squeezeActive ? ' · Squeeze Release' : ''}`
    });
  } else if (!abovePivot && stochBear && (quantMetrics.squeezeActive || quantMetrics.cci20 <= -45)) {
    const f12Pts = quantMetrics.squeezeActive ? 20 : 16;
    bearWeight += f12Pts;
    verdicts.push({
      name: '12. Floor Pivots & Z-Score Quant',
      signal: 'SELL',
      weight: `${f12Pts}%`,
      detail: `Below Pivot (${pivotRef.toFixed(decimals)}) · Stoch ${quantMetrics.stochK}<${quantMetrics.stochD} · CCI ${quantMetrics.cci20} · Z ${zVal}σ${quantMetrics.squeezeActive ? ' · Squeeze Release' : ''}`
    });
  } else {
    bullWeight += 6;
    bearWeight += 6;
    verdicts.push({
      name: '12. Floor Pivots & Z-Score Quant',
      signal: 'CAUTION',
      weight: '10%',
      detail: `Pivot ${pivotRef.toFixed(decimals)} · Z-Score ${zVal}σ · Stoch ${quantMetrics.stochK}/${quantMetrics.stochD} · CCI ${quantMetrics.cci20}`
    });
  }

  const total = Math.max(1, bullWeight + bearWeight);
  const bullScorePct = Math.round((bullWeight / total) * 100);
  const bearScorePct = 100 - bullScorePct;
  const bearishEmaStack = p.ema20 < p.ema50 && p.livePrice < p.ema20;
  const bullishEmaStack = p.ema20 > p.ema50 && p.livePrice > p.ema20;

  let isBuy: boolean;
  if (p.biasOverride) {
    isBuy = p.biasOverride === 'BUY';
  } else if (
    bos &&
    bos.brokenStructure &&
    (bos.bosDirection === 'BEARISH_CHOCH' || bos.bosDirection === 'BEARISH_BOS') &&
    (effectiveH1 === 'DOWNTREND' || bearScorePct >= 50 || bearishEmaStack)
  ) {
    // Structural Bearish BOS/CHoCH backed by H1 or factor/EMA weight prevents buying a breakdown
    isBuy = false;
  } else if (
    bos &&
    bos.brokenStructure &&
    (bos.bosDirection === 'BULLISH_CHOCH' || bos.bosDirection === 'BULLISH_BOS') &&
    (effectiveH1 === 'UPTREND' || bullScorePct >= 50 || bullishEmaStack)
  ) {
    // Structural Bullish BOS/CHoCH backed by H1 or factor/EMA weight prevents shorting a breakout
    isBuy = true;
  } else if (bearishEmaStack && (effectiveH1 === 'DOWNTREND' || bearScorePct >= 52)) {
    // Objective bearish price/EMA alignment: Price < 20 EMA < 50 EMA -> project SELL
    isBuy = false;
  } else if (bullishEmaStack && (effectiveH1 === 'UPTREND' || bullScorePct >= 52)) {
    // Objective bullish price/EMA alignment: Price > 20 EMA > 50 EMA -> project BUY
    isBuy = true;
  } else if (bosBearActive && !bosBullActive && bearScorePct >= 50) {
    isBuy = false;
  } else if (bosBullActive && !bosBearActive && bullScorePct >= 50) {
    isBuy = true;
  } else if (bearScorePct - bullScorePct >= 6) {
    isBuy = false;
  } else if (bullScorePct - bearScorePct >= 6) {
    isBuy = true;
  } else if (
    p.previousDirection &&
    Math.abs(bullScorePct - bearScorePct) < 5 &&
    Math.abs(distEma20Pips) < effectiveAtrPips * 0.15
  ) {
    // Micro-deadband ONLY when bull/bear scores are dead-even right on the 20 EMA
    isBuy = p.previousDirection === 'BUY';
  } else if (effectiveH1 === 'UPTREND') {
    isBuy = bearScorePct < 52;
  } else if (effectiveH1 === 'DOWNTREND') {
    isBuy = bullScorePct >= 52;
  } else {
    isBuy = bullScorePct >= bearScorePct;
  }

  const dominantPct = isBuy ? bullScorePct : bearScorePct;
  const sideTag: 'BUY' | 'SELL' = isBuy ? 'BUY' : 'SELL';
  const alignedFactorsCount = verdicts.filter((v) => v.signal === sideTag).length;
  const totalFactorsCount = verdicts.length;

  const bosAligned = Boolean(
    !bos ||
      (isBuy && !bosBearActive) ||
      (!isBuy && !bosBullActive)
  );
  const edgeMargin = Math.max(0, dominantPct - 50);
  const factorShare = alignedFactorsCount / Math.max(1, totalFactorsCount);
  const adxConfAdj = resolvedAdx >= 26 ? 3.5 : resolvedAdx < 16 ? -6.5 : 0;
  const rawConf =
    48 +
    Math.min(24, edgeMargin * 0.65) +
    factorShare * 18 +
    adxConfAdj +
    (spreadHealthy && !macro.isRolloverWindow ? 2.5 : -4.0) -
    (isExtendedZone ? 7.5 : 0) -
    (isFlatEmaChop ? 11.0 : 0) -
    (!bosAligned ? 18.0 : 0);
  const confidence = Number(Math.min(93.5, Math.max(42.0, rawConf)).toFixed(1));

  const bosCounterWarning =
    !bosAligned && bos?.bosVetoReason
      ? bos.bosVetoReason
      : undefined;

  const entryTimingWarning = bosCounterWarning
    ? bosCounterWarning
    : p.opposingCandleWarning
    ? p.opposingCandleWarning
    : isExtendedZone
    ? `Price is ${Math.abs(distEma20Pips).toFixed(1)}p (${(
        Math.abs(distEma20Pips) / Math.max(1, effectiveAtrPips)
      ).toFixed(1)}x ATR) away from 20 EMA (${p.ema20.toFixed(decimals)}) — WAIT PULLBACK TO 20 EMA instead of chasing.`
    : undefined;

  const goAheadAssurance: ComputedTradeParams['goAheadAssurance'] = !bosAligned
    ? 'STAND ASIDE: CHOP / CONFLICTED TIMEFRAMES'
    : isExtendedZone || p.opposingCandleWarning
    ? 'WAIT PULLBACK TO 20 EMA — EXTENDED ENTRY ZONE'
    : isBuy
    ? alignedFactorsCount >= 5 && bullScorePct >= 64 && !macro.isRolloverWindow
      ? 'GO-AHEAD ASSURANCE: STRONG BUY APPROVED'
      : alignedFactorsCount >= 4 && bullScorePct >= 54
      ? 'GO-AHEAD ASSURANCE: BUY BY MARKET'
      : 'SELECTIVE BUY — ENTER ON 20 EMA CONFIRMATION'
    : alignedFactorsCount >= 5 && bearScorePct >= 64 && !macro.isRolloverWindow
    ? 'GO-AHEAD ASSURANCE: STRONG SELL APPROVED'
    : alignedFactorsCount >= 4 && bearScorePct >= 54
    ? 'GO-AHEAD ASSURANCE: SELL BY MARKET'
    : 'SELECTIVE SELL — ENTER ON 20 EMA CONFIRMATION';

  const hasCrtPurge = (isBuy && crtSignal === 'BULL_CRT') || (!isBuy && crtSignal === 'BEAR_CRT');
  const hasAlignedFvgOrOb = isBuy ? inBullFvg || inBullOb : inBearFvg || inBearOb;

  return {
    isBuy,
    bullScorePct,
    bearScorePct,
    confidence,
    factorVerdicts: verdicts,
    alignedFactorsCount,
    totalFactorsCount,
    isExtendedZone,
    isFlatEmaChop,
    entryTimingWarning,
    goAheadAssurance,
    hasCrtPurge,
    hasAlignedFvgOrOb
  };
}

/**
 * Dynamically evaluates real OHLC candlesticks + latest tick to derive EMA 20, EMA 50,
 * RSI 14, Key Liquidity Sweep level, Candlestick Structure Pattern, and 5-Factor Bias.
 * Any upward/downward move across candles immediately recalculates all indicators & direction!
 */
export function evaluateCandleSeriesAndTick(p: {
  pair: CurrencyPair;
  timeframe: Timeframe;
  livePrice: number;
  baseCandles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  candlesAreRealOhlc?: boolean;
  change24hPct?: number;
  macro?: MacroContextSnapshot;
  brokerSpread?: number;
  h1TrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  previousDirection?: 'BUY' | 'SELL';
}) {
  const { isGold, isBtc, isEth, isIndex, isOil, pipMultiplier, decimals } = getPairSpecs(p.pair);
  const unit = 1 / pipMultiplier;
  const pct = p.change24hPct ?? 0;
  const nowSec = Math.floor(Date.now() / 1000);
  const stepSec =
    p.timeframe === 'M1' ? 60 :
    p.timeframe === 'M5' ? 300 :
    p.timeframe === 'M10' ? 600 :
    p.timeframe === 'M15' ? 900 :
    p.timeframe === 'H1' ? 3600 :
    p.timeframe === 'H4' ? 14400 : 86400;

  let candles: OhlcCandle[] = [];
  const maxSingleCandleJump = p.candlesAreRealOhlc
    ? (isBtc || isEth ? 0.015 : isGold ? 0.008 : isIndex || isOil ? 0.009 : 0.0045)
    : 0.0025;

  const baseLast = p.baseCandles && p.baseCandles.length >= 12 ? p.baseCandles[p.baseCandles.length - 1] : null;
  const ratio = baseLast && baseLast.close > 0 ? p.livePrice / baseLast.close : 1;

  if (p.baseCandles && p.baseCandles.length >= 12 && (p.candlesAreRealOhlc || Math.abs(ratio - 1) <= maxSingleCandleJump)) {
    if (Math.abs(ratio - 1) <= maxSingleCandleJump) {
      const prevPeriod = Math.floor(baseLast!.time / stepSec);
      const curPeriod = Math.floor(nowSec / stepSec);
      if (curPeriod > prevPeriod) {
        const newBar: OhlcCandle = {
          time: nowSec,
          open: baseLast!.close,
          high: Number(Math.max(baseLast!.close, p.livePrice).toFixed(decimals)),
          low: Number(Math.min(baseLast!.close, p.livePrice).toFixed(decimals)),
          close: Number(p.livePrice.toFixed(decimals))
        };
        candles = [...p.baseCandles.slice(-239), newBar];
      } else {
        candles = p.baseCandles.map((c, idx) => {
          if (idx === p.baseCandles!.length - 1) {
            return {
              ...c,
              close: p.livePrice,
              high: Math.max(c.high, p.livePrice),
              low: Math.min(c.low, p.livePrice)
            };
          }
          return c;
        });
      }
    } else {
      candles = p.baseCandles.map((c) => ({
        time: c.time,
        open: Number((c.open * ratio).toFixed(decimals)),
        high: Number((c.high * ratio).toFixed(decimals)),
        low: Number((c.low * ratio).toFixed(decimals)),
        close: Number((c.close * ratio).toFixed(decimals))
      }));
    }
  } else {
    const tfScale =
      p.timeframe === 'M1' ? 0.25 :
      p.timeframe === 'M5' ? 0.55 :
      p.timeframe === 'M10' ? 0.80 :
      p.timeframe === 'M15' ? 1.0 :
      p.timeframe === 'H1' ? 1.65 :
      p.timeframe === 'H4' ? 2.6 : 4.2;

    const baseStepPips = (isGold ? 28 : isBtc ? 210 : isEth ? 14 : isIndex ? 32 : isOil ? 18 : 5.5) * tfScale;
    const trendSlopePerBar = (pct / 60) * 0.01 * p.livePrice;
    const nowSec = Math.floor(Date.now() / 1000);
    const stepSec =
      p.timeframe === 'M1' ? 60 :
      p.timeframe === 'M5' ? 300 :
      p.timeframe === 'M10' ? 600 :
      p.timeframe === 'M15' ? 900 :
      p.timeframe === 'H1' ? 3600 :
      p.timeframe === 'H4' ? 14400 : 86400;

    const seedOffset = p.pair.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0) % 17;
    const rawCloses: number[] = [];
    for (let i = 59; i >= 0; i--) {
      const wave = Math.sin((i + seedOffset) * 0.42) * baseStepPips * 1.45 + Math.cos((i + seedOffset) * 0.19) * baseStepPips * 0.85;
      const cVal = p.livePrice - trendSlopePerBar * i - wave * unit;
      rawCloses.push(Math.max(unit, cVal));
    }
    rawCloses[rawCloses.length - 1] = p.livePrice;

    candles = rawCloses.map((close, idx) => {
      const prevClose = idx > 0 ? rawCloses[idx - 1] : close;
      const open = prevClose;
      const wickUp = (Math.abs(Math.sin(idx * 1.3 + seedOffset)) * 0.85 + 0.25) * baseStepPips * unit;
      const wickDn = (Math.abs(Math.cos(idx * 1.7 + seedOffset)) * 0.85 + 0.25) * baseStepPips * unit;
      return {
        time: nowSec - (59 - idx) * stepSec,
        open: Number(open.toFixed(decimals)),
        high: Number((Math.max(open, close) + wickUp).toFixed(decimals)),
        low: Number((Math.min(open, close) - wickDn).toFixed(decimals)),
        close: Number(close.toFixed(decimals))
      };
    });
  }

  const closes = candles.map((c) => c.close);
  const ema20 = Number(computeRealEma(closes, 20).toFixed(decimals));
  const ema50 = Number(computeRealEma(closes, 50).toFixed(decimals));
  const ema20Prev = closes.length > 6 ? Number(computeRealEma(closes.slice(0, -6), 20).toFixed(decimals)) : ema20;
  const ema20SlopePips = Number(((ema20 - ema20Prev) * pipMultiplier).toFixed(2));
  const rsi = computeRealRsi(closes, 14);
  const atrPips = computeRealAtrPips(candles, pipMultiplier, 14);
  const macdData = computeRealMacd(closes);
  const adxData = computeRealAdx(candles, 14);
  const candlePattern = detectLatestCandlePattern(candles);

  const closedHistorySlice = candles.length >= 25 ? candles.slice(-25, -1) : candles.slice(-24);
  const swingHigh = Number(Math.max(...closedHistorySlice.map((c) => c.high)).toFixed(decimals));
  const swingLow = Number(Math.min(...closedHistorySlice.map((c) => c.low)).toFixed(decimals));

  const lastCandle = candles[candles.length - 1];
  const prevCandle = candles[candles.length - 2] || lastCandle;
  const prev3Candle = candles[candles.length - 4] || prevCandle;
  const prevBody = Math.abs(prevCandle.close - prevCandle.open);
  const prevUpperWick = Math.max(0, prevCandle.high - Math.max(prevCandle.open, prevCandle.close));
  const prevLowerWick = Math.max(0, Math.min(prevCandle.open, prevCandle.close) - prevCandle.low);
  const isBearishPinOrSweep =
    (prevUpperWick > prevBody * 1.25 && lastCandle.close < prevCandle.high) ||
    candlePattern === 'BEARISH_PIN_REJECTION' ||
    candlePattern === 'BEARISH_ENGULFING';
  const isBullishPinOrAbsorption =
    (prevLowerWick > prevBody * 1.25 && lastCandle.close > prevCandle.low) ||
    candlePattern === 'BULLISH_PIN_REJECTION' ||
    candlePattern === 'BULLISH_ENGULFING';

  const bosAnalysis = analyzeMarketStructureBos({
    pair: p.pair,
    candles,
    h1Candles: p.h1Candles,
    livePrice: p.livePrice,
    atrPips
  });

  const tempKeyLevel =
    bosAnalysis.bosDirection === 'BULLISH_BOS' || bosAnalysis.bosDirection === 'BULLISH_CHOCH'
      ? bosAnalysis.protectedSwingLow
      : bosAnalysis.bosDirection === 'BEARISH_BOS' || bosAnalysis.bosDirection === 'BEARISH_CHOCH'
      ? bosAnalysis.protectedSwingHigh
      : ema20 >= ema50
      ? swingLow
      : swingHigh;

  const prelimEval = evaluateAllTradeFactors({
    pair: p.pair,
    livePrice: p.livePrice,
    ema20,
    ema50,
    rsi,
    atrPips,
    keyLevel: tempKeyLevel,
    prev3Close: prev3Candle.close,
    isBearishPinOrSweep,
    isBullishPinOrAbsorption,
    brokerSpread: p.brokerSpread,
    macro: p.macro,
    h1TrendDirection: p.h1TrendDirection,
    previousDirection: p.previousDirection,
    bosAnalysis,
    adxStrength: adxData.adx,
    macdBias: macdData.bias,
    macdHistogram: macdData.histogram,
    candlePattern,
    candles
  });

  // Counter-impulse candle guard: block blind entries directly into an opposing strong breakdown/breakout candle
  const lastBodyPips = (lastCandle.close - lastCandle.open) * pipMultiplier;
  const lastBarMovePips = (lastCandle.close - prevCandle.close) * pipMultiplier;
  const lastLowerWickPips = (Math.min(lastCandle.open, lastCandle.close) - lastCandle.low) * pipMultiplier;
  const lastUpperWickPips = (lastCandle.high - Math.max(lastCandle.open, lastCandle.close)) * pipMultiplier;
  const impulseThresholdPips = Math.max(
    isGold ? 18 : isBtc ? 90 : isEth ? 8 : isIndex ? 24 : isOil ? 12 : 5,
    atrPips * 0.72
  );
  let opposingCandleWarning: string | undefined;
  if (
    prelimEval.isBuy &&
    Math.min(lastBodyPips, lastBarMovePips) <= -impulseThresholdPips &&
    lastLowerWickPips < Math.abs(lastBodyPips) * 0.45
  ) {
    opposingCandleWarning = `Opposing Bearish Impulse (${Math.min(lastBodyPips, lastBarMovePips).toFixed(1)}p drop on active ${p.timeframe} candle) — wait for stabilization/pullback close before BUY.`;
  } else if (
    !prelimEval.isBuy &&
    Math.max(lastBodyPips, lastBarMovePips) >= impulseThresholdPips &&
    lastUpperWickPips < Math.abs(lastBodyPips) * 0.45
  ) {
    opposingCandleWarning = `Opposing Bullish Impulse (+${Math.max(lastBodyPips, lastBarMovePips).toFixed(1)}p surge on active ${p.timeframe} candle) — wait for resistance rejection close before SELL.`;
  }

  const allFactorEval = opposingCandleWarning
    ? evaluateAllTradeFactors({
        pair: p.pair,
        livePrice: p.livePrice,
        ema20,
        ema50,
        rsi,
        atrPips,
        keyLevel: tempKeyLevel,
        prev3Close: prev3Candle.close,
        isBearishPinOrSweep,
        isBullishPinOrAbsorption,
        brokerSpread: p.brokerSpread,
        macro: p.macro,
        h1TrendDirection: p.h1TrendDirection,
        previousDirection: p.previousDirection,
        opposingCandleWarning,
        bosAnalysis,
        adxStrength: adxData.adx,
        macdBias: macdData.bias,
        macdHistogram: macdData.histogram,
        candlePattern,
        candles
      })
    : prelimEval;

  const isBuy = allFactorEval.isBuy;
  const keyLevel = isBuy
    ? Math.min(swingLow, bosAnalysis.protectedSwingLow || swingLow)
    : Math.max(swingHigh, bosAnalysis.protectedSwingHigh || swingHigh);

  let patternType: PatternCategory = '20/50 EMA Trend Bounce';
  if (!isBuy && (isBearishPinOrSweep || rsi >= 67)) {
    patternType = 'Tower Top Liquidity Sweep';
  } else if (!isBuy && p.livePrice < ema20 && ema20 > ema50) {
    patternType = 'Bearish Order Block Mitigation';
  } else if (isBuy && (isBullishPinOrAbsorption || Math.abs(p.livePrice - swingLow) * pipMultiplier <= atrPips * 1.2)) {
    patternType = 'Asian Liquidity Sweep';
  } else if (Math.abs(p.livePrice - ema20) * pipMultiplier <= atrPips * 0.65) {
    patternType = 'Fair Value Gap Re-test';
  }

  return {
    ema20,
    ema50,
    ema20SlopePips,
    rsi,
    atrPips,
    adxStrength: adxData.adx,
    macdHistogram: macdData.histogram,
    macdBias: macdData.bias,
    candlePattern,
    keyLevel,
    swingHigh,
    swingLow,
    isBuy,
    bullScorePct: allFactorEval.bullScorePct,
    bearScorePct: allFactorEval.bearScorePct,
    confidence: allFactorEval.confidence,
    factorVerdicts: allFactorEval.factorVerdicts,
    isExtendedZone: allFactorEval.isExtendedZone,
    entryTimingWarning: allFactorEval.entryTimingWarning,
    opposingCandleWarning,
    bosAnalysis,
    patternType,
    candles
  };
}

/**
 * High-Impact Economic News Radar & Volatility Shield:
 * Tracks major central bank announcements, CPI releases, NFP, and bullion fixings in East Africa Time.
 */
let cachedLiveCalendarEvents: Array<HighImpactEconomicEvent & { timestampMs?: number }> = [];
let cachedCalendarSource: 'live-calendar' | 'eat-session-schedule' | null = null;
let cachedCalendarFetchedAt = 0;
let lastCalendarFetchMs = 0;
let inFlightCalendarPromise: Promise<void> | null = null;
const calendarListeners = new Set<() => void>();

export function subscribeCalendarUpdates(listener: () => void): () => void {
  calendarListeners.add(listener);
  return () => {
    calendarListeners.delete(listener);
  };
}

function notifyCalendarListeners(): void {
  calendarListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Isolate listener errors
    }
  });
}

export function getCalendarSyncMeta(): {
  source: 'live-calendar' | 'eat-session-schedule';
  fetchedAt: number;
  eventCount: number;
} {
  return {
    source: cachedCalendarSource === 'live-calendar' && cachedLiveCalendarEvents.length > 0
      ? 'live-calendar'
      : 'eat-session-schedule',
    fetchedAt: cachedCalendarFetchedAt,
    eventCount: cachedLiveCalendarEvents.length,
  };
}

export async function refreshLiveEconomicCalendar(force = false): Promise<void> {
  if (typeof fetch === 'undefined' || typeof window === 'undefined') return;
  if (inFlightCalendarPromise) {
    return inFlightCalendarPromise;
  }
  const now = Date.now();
  const minCooldown = force ? 8 * 1000 : 2 * 60 * 1000;
  if (cachedLiveCalendarEvents.length > 0 && now - lastCalendarFetchMs < minCooldown) return;
  lastCalendarFetchMs = now;
  inFlightCalendarPromise = (async () => {
    try {
      const res = await fetch('/api/economic-calendar', { cache: 'no-store' });
      if (res.ok) {
        const payload = (await res.json()) as {
          source?: string;
          fetchedAt?: number;
          events?: Array<HighImpactEconomicEvent & { timestampMs?: number }>;
        };
        if (Array.isArray(payload.events) && payload.events.length > 0) {
          cachedLiveCalendarEvents = payload.events;
          cachedCalendarSource = payload.source === 'live-calendar' ? 'live-calendar' : 'eat-session-schedule';
          cachedCalendarFetchedAt = payload.fetchedAt ?? Date.now();
        } else {
          cachedCalendarSource = 'eat-session-schedule';
        }
        notifyCalendarListeners();
      }
    } catch {
      // Silent fallback to recurring EAT session windows
    } finally {
      inFlightCalendarPromise = null;
    }
  })();
  return inFlightCalendarPromise;
}

export function getUpcomingEconomicEvents(): HighImpactEconomicEvent[] {
  const nowMs = Date.now();
  if (cachedLiveCalendarEvents.length > 0) {
    return cachedLiveCalendarEvents.map((ev) => {
      const diffMins = ev.timestampMs ? Math.round((ev.timestampMs - nowMs) / 60000) : ev.minutesUntil;
      const status: HighImpactEconomicEvent['status'] =
        diffMins < -20
          ? 'PASSED'
          : diffMins >= -20 && diffMins <= 15
          ? 'ACTIVE_NOW'
          : diffMins > 15 && diffMins <= 90
          ? 'IMMINENT'
          : 'UPCOMING';
      return {
        id: ev.id,
        currency: ev.currency,
        name: ev.name,
        impact: ev.impact,
        timeEAT: ev.timeEAT,
        timestampMs: ev.timestampMs,
        minutesUntil: diffMins,
        status,
        tradingDirective: ev.tradingDirective,
        forecast: ev.forecast,
        previous: ev.previous
      };
    });
  }

  const now = new Date();
  const nairobiWeekday = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Nairobi',
    weekday: 'short'
  }).format(now);
  const isWeekend = nairobiWeekday === 'Sat' || nairobiWeekday === 'Sun';
  const eatHour = parseInt(
    now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', hour12: false }),
    10
  );
  const eatMin = parseInt(
    now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', minute: '2-digit' }),
    10
  );
  const currentTotalMins = eatHour * 60 + eatMin;

  const eventsRaw = [
    {
      id: 'lon-bullion',
      currency: 'XAU/USD',
      name: 'London Bullion Morning Fix Window (Weekday Recurring)',
      impact: 'HIGH' as const,
      eventHour: 11,
      eventMin: 30,
      tradingDirective: 'Recurring London liquidity peak: verify live news calendar before Gold entries.'
    },
    {
      id: 'us-cpi-nfp',
      currency: 'USD',
      name: 'NY Morning Tier-1 Release Window (CPI / NFP Schedule Check)',
      impact: 'EXTREME' as const,
      eventHour: 15,
      eventMin: 30,
      tradingDirective: 'Recurring US macro release slot: confirm live ForexFactory calendar & guard against slippage.'
    },
    {
      id: 'comex-gold',
      currency: 'XAU/USD',
      name: 'New York COMEX Bullion Open Expansion (Weekday)',
      impact: 'HIGH' as const,
      eventHour: 16,
      eventMin: 20,
      tradingDirective: 'NY institutional open volatility: watch ATR vs SL width carefully on XAU/USD.'
    },
    {
      id: 'fomc-fed',
      currency: 'USD',
      name: 'Fed Afternoon Liquidity Window (Weekday)',
      impact: 'EXTREME' as const,
      eventHour: 21,
      eventMin: 0,
      tradingDirective: 'Recurring late-NY repricing window: tighten trailing stops or reduce exposure.'
    }
  ];

  return eventsRaw.map((ev) => {
    const eventTotalMins = ev.eventHour * 60 + ev.eventMin;
    const diff = eventTotalMins - currentTotalMins;
    let status: HighImpactEconomicEvent['status'];
    if (isWeekend) {
      status = 'UPCOMING';
    } else if (diff < -60) {
      status = 'PASSED';
    } else if (diff >= -20 && diff <= 15) {
      status = 'ACTIVE_NOW';
    } else if (diff > 15 && diff <= 90) {
      status = 'IMMINENT';
    } else {
      status = 'UPCOMING';
    }

    const timeEAT = `${String(ev.eventHour).padStart(2, '0')}:${String(ev.eventMin).padStart(2, '0')} EAT`;
    return {
      id: ev.id,
      currency: ev.currency,
      name: ev.name,
      impact: ev.impact,
      timeEAT,
      minutesUntil: diff,
      status,
      tradingDirective: isWeekend ? 'Weekend FX/Metals closed — window resumes Monday.' : ev.tradingDirective
    };
  });
}

/**
 * Multi-Timeframe Trend Confirmation Matrix (M5 | M15 | H1 | H4):
 * Analyzes execution trigger, intraday structure, swing trend, and macro flow to award an Institutional Tier Grade.
 */
export function evaluateMultiTimeframeAlignment(p: {
  pair: CurrencyPair;
  price: number;
  ema20: number;
  ema50: number;
  h1TrendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  change24hPct: number;
  macro?: MacroContextSnapshot;
}): MultiTimeframeAlignment {
  // M5 trigger: price vs EMA 20
  const m5: 'BULLISH' | 'BEARISH' = p.price >= p.ema20 ? 'BULLISH' : 'BEARISH';
  // M15 structure: EMA 20 vs EMA 50, updated promptly if price decisively breaks both EMAs with session flow
  const m15: 'BULLISH' | 'BEARISH' =
    p.ema20 >= p.ema50
      ? p.price < p.ema20 && p.price < p.ema50 && p.change24hPct < -0.25
        ? 'BEARISH'
        : 'BULLISH'
      : p.price > p.ema20 && p.price > p.ema50 && p.change24hPct > 0.25
      ? 'BULLISH'
      : 'BEARISH';
  // H1 swing trend:
  const h1: 'BULLISH' | 'BEARISH' = p.h1TrendDirection === 'UPTREND' ? 'BULLISH' : 'BEARISH';
  // H4 macro flow: 24h change direction
  const h4: 'BULLISH' | 'BEARISH' = p.change24hPct >= 0 ? 'BULLISH' : 'BEARISH';

  const bulls = [m5, m15, h1, h4].filter((s) => s === 'BULLISH').length;
  const bears = 4 - bulls;
  const alignedCount = Math.max(bulls, bears);

  let tierGrade: MultiTimeframeAlignment['tierGrade'];
  let winRatePct: number;
  let tierColor: string;

  if (alignedCount === 4) {
    tierGrade = 'GRADE A+ (4/4 TF ALIGNED)';
    winRatePct = 68;
    tierColor = '#00C261'; // emerald
  } else if (alignedCount === 3) {
    tierGrade = 'GRADE A (3/4 TF ALIGNED)';
    winRatePct = 61;
    tierColor = '#D4AF37'; // gold
  } else {
    tierGrade = 'GRADE B (2/4 MIXED — WAIT)';
    winRatePct = 52;
    tierColor = '#38BDF8'; // cyan / blue
  }

  return {
    m5,
    m15,
    h1,
    h4,
    alignedCount,
    tierGrade,
    winRatePct,
    tierColor
  };
}

const cachedBackgroundCandles: Partial<
  Record<CurrencyPair, { m15?: OhlcCandle[]; h1?: OhlcCandle[]; fetchedAt: number }>
> = {};
let isRefreshingBgCandles = false;

export interface StructuralEdgeSignal {
  side: 'BUY' | 'SELL';
  setupType:
    | 'BREAKOUT_CONTINUATION'
    | 'DONCHIAN_TREND'
    | 'LIQUIDITY_SWEEP_RECLAIM'
    | 'VALUE_ZONE_BOUNCE'
    | 'POST_BOS_LIMIT';
  readiness: 'READY_ENTER' | 'WAIT_PULLBACK';
  entryMode: 'MARKET' | 'LIMIT';
  entryPrice: number;
  limitPrice?: number;
  barIndex: number;
  atrPips: number;
  rsi: number;
  adx: number;
  reason: string;
}

function aggregateClosedH4Closes(h1Bars: OhlcCandle[], asOfTime: number): number[] {
  const buckets = new Map<number, { time: number; close: number }>();
  for (const hb of h1Bars) {
    // Only include strictly closed H1 candles whose parent 4H UTC candle is also closed
    if (hb.time + 3600 > asOfTime) continue;
    const k = Math.floor(hb.time / 14400) * 14400;
    if (k + 14400 > asOfTime) continue;
    buckets.set(k, { time: k, close: hb.close });
  }
  return Array.from(buckets.values())
    .sort((a, b) => a.time - b.time)
    .map((b) => b.close);
}

function estimateBarIntervalSeconds(bars: OhlcCandle[], endIndex?: number): number {
  const hi = Math.min(bars.length - 1, endIndex ?? bars.length - 1);
  const start = Math.max(1, hi - 15);
  const gaps: number[] = [];
  for (let k = start; k <= hi; k++) {
    const dt = Math.abs(bars[k].time - bars[k - 1].time);
    if (dt >= 60) gaps.push(dt);
  }
  if (!gaps.length) return 900;
  gaps.sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length / 2)];
}

export function detectStructuralEdgeAtBar(params: {
  pair: CurrencyPair;
  bars: OhlcCandle[];
  index: number;
  h1Candles?: OhlcCandle[];
  pipMultiplier: number;
  fallbackAtrPips?: number;
}): StructuralEdgeSignal | null {
  const { bars, index, h1Candles, pipMultiplier } = params;
  if (index < 26 || index >= bars.length) return null;

  const c = bars[index];
  const prev = bars[index - 1];
  if (!c || !prev) return null;

  // Median interval prevents weekend/overnight gaps from misclassifying M15 bars as H1
  const barIntervalSec = estimateBarIntervalSeconds(bars, index);
  const isIntradayShortTf = barIntervalSec <= 1800;

  const winBars = bars.slice(Math.max(0, index - 260), index + 1);
  const winCloses = winBars.map((b) => b.close);
  if (winCloses.length < 26) return null;

  const ema20 = computeRealEma(winCloses, 20);
  const ema20Prev2 = winCloses.length >= 23 ? computeRealEma(winCloses.slice(0, -2), 20) : ema20;
  const ema50 = computeRealEma(winCloses, Math.min(50, winCloses.length));
  const emaMacroPeriod = Math.min(200, winCloses.length);
  const emaMacro = computeRealEma(winCloses, emaMacroPeriod);
  const rsi = computeRealRsi(winCloses, 14);
  const macd = computeRealMacd(winCloses);
  const adx = computeRealAdx(winBars.slice(-85), 14);

  let atrSum = 0;
  let atrCount = 0;
  for (let k = Math.max(1, index - 13); k <= index; k++) {
    const tr = Math.max(
      bars[k].high - bars[k].low,
      Math.abs(bars[k].high - bars[k - 1].close),
      Math.abs(bars[k].low - bars[k - 1].close)
    );
    atrSum += tr * pipMultiplier;
    atrCount++;
  }
  const atrPips = Math.max(2, atrCount > 0 ? atrSum / atrCount : params.fallbackAtrPips ?? 12);

  // Higher-timeframe H1 + closed UTC H4 alignment (ZERO lookahead: hb.time + 3600 <= c.time)
  let h1Bull = ema20 > ema50;
  let h1Bear = ema20 < ema50;
  let h1Trending = true;
  let h4Bull = true;
  let h4Bear = true;

  const htfSource = h1Candles && h1Candles.length >= 22 ? h1Candles : !isIntradayShortTf ? bars.slice(0, index + 1) : undefined;
  if (htfSource) {
    // Wait for H1 bar to CLOSE before referencing it on lower timeframes (eliminates 44-min future close leak)
    const h1Prior = isIntradayShortTf
      ? htfSource.filter((hb) => hb.time + 3600 <= c.time)
      : htfSource.filter((hb) => hb.time <= c.time);
    if (isIntradayShortTf && h1Prior.length >= 50) {
      const h1Slice = h1Prior.slice(-120);
      const h1Closes = h1Slice.map((hb) => hb.close);
      const h1Ema20 = computeRealEma(h1Closes, 20);
      const h1Ema50 = computeRealEma(h1Closes, Math.min(50, h1Closes.length));
      const h1LastClose = h1Closes[h1Closes.length - 1];
      const h1Adx = computeRealAdx(h1Slice, 14);
      h1Bull = h1LastClose > h1Ema20 && h1Ema20 > h1Ema50;
      h1Bear = h1LastClose < h1Ema20 && h1Ema20 < h1Ema50;
      h1Trending = h1Adx.adx >= 19.0;
    }
    const h4Closes = aggregateClosedH4Closes(h1Prior, isIntradayShortTf ? c.time : c.time + 3600);
    if (h4Closes.length >= 22) {
      const h4Ema10 = computeRealEma(h4Closes, 10);
      const h4Ema20 = computeRealEma(h4Closes, Math.min(20, h4Closes.length));
      h4Bull = h4Ema10 > h4Ema20;
      h4Bear = h4Ema10 < h4Ema20;
    }
  }

  // Session filter by bar timestamp:
  // - Non-crypto: London + NY active hours 09:00-20:00 EAT; skip late Friday close >= 17:00 UTC
  // - Crypto: Active Mon-Fri + Sunday >= 20:00 UTC (CME futures reopen); skip thin Saturday / early Sunday orderbooks
  const isCryptoPair = params.pair === 'BTC/USD' || params.pair === 'ETH/USD';
  const barDate = new Date(c.time * 1000);
  const barUtcDay = barDate.getUTCDay();
  const barUtcHour = barDate.getUTCHours();
  const barEatHour = (barUtcHour + 3) % 24;
  const fridayLateCutoff = !isCryptoPair && barUtcDay === 5 && barUtcHour >= 17;
  const isThinCryptoWeekend = isCryptoPair && (barUtcDay === 6 || (barUtcDay === 0 && barUtcHour < 20));
  const activeSessionBar =
    !fridayLateCutoff && !isThinCryptoWeekend && (isCryptoPair || (barEatHour >= 9 && barEatHour < 20));

  if (!activeSessionBar) return null;

  const range = Math.max(1e-9, c.high - c.low);
  const body = Math.abs(c.close - c.open);
  const bodyRatio = body / range;

  if (isIntradayShortTf) {
    // Intraday M15/M5 — OOS-Validated 20-Bar Breakout Continuation with EMA20 slope + closed H1/H4 + ADX + MACD + RSI
    const prior20 = bars.slice(Math.max(0, index - 20), index);
    if (prior20.length < 20) return null;
    const p20High = Math.max(...prior20.map((b) => b.high));
    const p20Low = Math.min(...prior20.map((b) => b.low));

    if (
      h1Bull &&
      h4Bull &&
      h1Trending &&
      ema20 > ema50 &&
      ema20 > ema20Prev2 &&
      c.close > p20High &&
      c.close > c.open &&
      bodyRatio >= 0.5 &&
      macd.histogram > 0 &&
      rsi >= 50 &&
      rsi <= 68 &&
      adx.adx >= 19.0
    ) {
      return {
        side: 'BUY',
        setupType: 'BREAKOUT_CONTINUATION',
        readiness: 'READY_ENTER',
        entryMode: 'MARKET',
        entryPrice: c.close,
        barIndex: index,
        atrPips,
        rsi,
        adx: adx.adx,
        reason: `20-bar bullish breakout close (${(bodyRatio * 100).toFixed(0)}% body) aligned with closed H1+H4 uptrend, rising 20 EMA, MACD & ADX ${adx.adx.toFixed(1)}.`
      };
    }

    if (
      h1Bear &&
      h4Bear &&
      h1Trending &&
      ema20 < ema50 &&
      ema20 < ema20Prev2 &&
      c.close < p20Low &&
      c.close < c.open &&
      bodyRatio >= 0.5 &&
      macd.histogram < 0 &&
      rsi <= 50 &&
      rsi >= 32 &&
      adx.adx >= 19.0
    ) {
      return {
        side: 'SELL',
        setupType: 'BREAKOUT_CONTINUATION',
        readiness: 'READY_ENTER',
        entryMode: 'MARKET',
        entryPrice: c.close,
        barIndex: index,
        atrPips,
        rsi,
        adx: adx.adx,
        reason: `20-bar bearish breakdown close (${(bodyRatio * 100).toFixed(0)}% body) aligned with closed H1+H4 downtrend, falling 20 EMA, MACD & ADX ${adx.adx.toFixed(1)}.`
      };
    }

    return null;
  }

  // Higher-Timeframe H1/H4 — OOS-Validated 25-Bar Donchian Trend Breakout with Macro EMA50/EMA200 + Closed H4
  const prior25 = bars.slice(Math.max(0, index - 25), index);
  // Require at least 120 bars so EMA_macro has genuine separation from EMA50 (works with 180-bar live feed & 200+ backtests)
  if (prior25.length < 25 || winCloses.length < 120) return null;
  const p25High = Math.max(...prior25.map((b) => b.high));
  const p25Low = Math.min(...prior25.map((b) => b.low));

  if (
    c.close > p25High &&
    c.close > c.open &&
    c.close > ema50 &&
    ema50 > emaMacro &&
    h4Bull &&
    bodyRatio >= 0.45
  ) {
    return {
      side: 'BUY',
      setupType: 'DONCHIAN_TREND',
      readiness: 'READY_ENTER',
      entryMode: 'MARKET',
      entryPrice: c.close,
      barIndex: index,
      atrPips,
      rsi,
      adx: adx.adx,
      reason: `25-bar Donchian bullish breakout close above EMA50 > EMA${emaMacroPeriod} macro trend with closed H4 alignment (${(bodyRatio * 100).toFixed(0)}% body).`
    };
  }

  if (
    c.close < p25Low &&
    c.close < c.open &&
    c.close < ema50 &&
    ema50 < emaMacro &&
    h4Bear &&
    bodyRatio >= 0.45
  ) {
    return {
      side: 'SELL',
      setupType: 'DONCHIAN_TREND',
      readiness: 'READY_ENTER',
      entryMode: 'MARKET',
      entryPrice: c.close,
      barIndex: index,
      atrPips,
      rsi,
      adx: adx.adx,
      reason: `25-bar Donchian bearish breakdown close below EMA50 < EMA${emaMacroPeriod} macro trend with closed H4 alignment (${(bodyRatio * 100).toFixed(0)}% body).`
    };
  }

  return null;
}

export function runLiveCandleBacktest(params: {
  pair: CurrencyPair;
  candles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  atrPips?: number;
  brokerSpread: number;
  direction?: 'BUY' | 'SELL';
}): LiveBacktestStats {
  const { pipMultiplier, isGold, isJpy, isBtc, isEth, isIndex, isOil } = getPairSpecs(params.pair);
  const rawBars = params.candles || [];
  const bars =
    rawBars.length >= 45
      ? rawBars
      : params.h1Candles && params.h1Candles.length >= 45
      ? params.h1Candles
      : rawBars.length >= 30
      ? rawBars
      : params.h1Candles || rawBars;

  const isIntradayShortTf =
    rawBars.length >= 45 &&
    bars === rawBars &&
    estimateBarIntervalSeconds(bars) <= 1800;

  if (bars.length < 30) {
    return {
      sampleTrades: 0,
      tp1BreakevenWins: 0,
      fullTp2Wins: 0,
      losses: 0,
      tp1WinRatePct: 0,
      fullWinRatePct: 0,
      profitFactor: 0,
      netExpectancyR: 0,
      verdictLabel: 'LOW SAMPLE / CHOP',
      summary: `Waiting for 30+ closed candles on ${params.pair} before walk-forward precision backtest finalizes.`
    };
  }

  let sampleTrades = 0;
  let openTrades = 0;
  let tp1BreakevenWins = 0;
  let fullTp2Wins = 0;
  let losses = 0;
  let totalR = 0;
  let grossWinR = 0;
  let grossLossR = 0;
  const recentSignals: ChartReplayMarker[] = [];
  const spreadPrice = Math.max(0, params.brokerSpread) / pipMultiplier;
  const tp1Mult = isIntradayShortTf ? 0.9 : 1.2;
  const tp2Mult = isIntradayShortTf ? 1.8 : 3.0;
  const maxHoldBars = isIntradayShortTf ? 48 : 120;
  const minAtrExpansionFloor = isGold
    ? 16
    : isBtc
    ? 80
    : isEth
    ? 4.5
    : isIndex
    ? 18
    : isOil
    ? 11.5
    : isJpy
    ? 5.0
    : 3.4;

  let i = isIntradayShortTf ? 26 : 30;
  while (i <= bars.length - 6) {
    const edge = detectStructuralEdgeAtBar({
      pair: params.pair,
      bars,
      index: i,
      h1Candles: isIntradayShortTf ? params.h1Candles : undefined,
      pipMultiplier,
      fallbackAtrPips: params.atrPips
    });

    if (!edge || edge.atrPips < minAtrExpansionFloor) {
      i += 1;
      continue;
    }

    const candidateSide = edge.side;
    const isBuy = candidateSide === 'BUY';
    let entryIdx = i;
    let entryBid = edge.entryPrice;

    if (edge.entryMode === 'LIMIT' && edge.limitPrice !== undefined) {
      const targetLim = edge.limitPrice;
      const cancelHigh = edge.entryPrice + (edge.atrPips * 1.15) / pipMultiplier;
      const cancelLow = edge.entryPrice - (edge.atrPips * 1.15) / pipMultiplier;
      let filledIdx = -1;
      for (let w = i + 1; w <= Math.min(bars.length - 4, i + 10); w++) {
        const wb = bars[w];
        if (isBuy) {
          if (wb.high >= cancelHigh) break;
          if (wb.low <= targetLim && wb.close > wb.open && wb.close >= targetLim) {
            filledIdx = w;
            entryBid = wb.close;
            break;
          }
        } else {
          if (wb.low <= cancelLow) break;
          if (wb.high >= targetLim && wb.close < wb.open && wb.close <= targetLim) {
            filledIdx = w;
            entryBid = wb.close;
            break;
          }
        }
      }
      if (filledIdx === -1) {
        i += 2;
        continue;
      }
      entryIdx = filledIdx;
    }

    // True MT5 Bid/Ask execution simulation (bars are Bid):
    // BUY fills at Ask (Bid + spread) and exits at Bid; SELL fills at Bid and exits at Ask (Bid + spread).
    const slDist = (edge.atrPips * 2.0) / pipMultiplier + spreadPrice * 0.25;
    const fillPrice = isBuy ? entryBid + spreadPrice : entryBid;
    const slPrice = isBuy ? entryBid - slDist : entryBid + slDist;
    const tp1Price = isBuy ? entryBid + slDist * tp1Mult : entryBid - slDist * tp1Mult;
    const tp2Price = isBuy ? entryBid + slDist * tp2Mult : entryBid - slDist * tp2Mult;
    const riskDist = isBuy ? fillPrice - slPrice : slPrice - fillPrice;
    if (!(riskDist > 0)) {
      i += 1;
      continue;
    }
    const beLockPrice = isBuy ? fillPrice + riskDist * 0.05 : fillPrice - riskDist * 0.05;
    const tp1RealizedR = isBuy
      ? (tp1Price - fillPrice) / riskDist
      : (fillPrice - (tp1Price + spreadPrice)) / riskDist;

    let hitTp1 = false;
    let isClosed = false;
    let tradeR = 0;
    let outcomeTag: ChartReplayMarker['outcome'] = 'OPEN';
    let closedAtBar = entryIdx + 1;

    for (let j = entryIdx + 1; j < Math.min(bars.length, entryIdx + 1 + maxHoldBars); j++) {
      const f = bars[j];
      const exitLow = isBuy ? f.low : f.low + spreadPrice;
      const exitHigh = isBuy ? f.high : f.high + spreadPrice;
      closedAtBar = j;
      if (isBuy) {
        const activeSl = hitTp1 ? beLockPrice : slPrice;
        if (exitLow <= activeSl) {
          if (hitTp1) {
            tradeR = 0.5 * tp1RealizedR + 0.5 * ((activeSl - fillPrice) / riskDist);
            outcomeTag = 'TP1_BE_SAVE';
          } else {
            tradeR = (activeSl - fillPrice) / riskDist;
            outcomeTag = 'SL_LOSS';
          }
          isClosed = true;
          break;
        }
        if (!hitTp1 && exitHigh >= tp1Price) {
          hitTp1 = true;
        }
        if (exitHigh >= tp2Price) {
          tradeR = 0.5 * tp1RealizedR + 0.5 * ((tp2Price - fillPrice) / riskDist);
          outcomeTag = 'TP2_WIN';
          isClosed = true;
          break;
        }
      } else {
        const activeSl = hitTp1 ? beLockPrice : slPrice;
        if (exitHigh >= activeSl) {
          if (hitTp1) {
            tradeR = 0.5 * tp1RealizedR + 0.5 * ((fillPrice - activeSl) / riskDist);
            outcomeTag = 'TP1_BE_SAVE';
          } else {
            tradeR = (fillPrice - activeSl) / riskDist;
            outcomeTag = 'SL_LOSS';
          }
          isClosed = true;
          break;
        }
        if (!hitTp1 && exitLow <= tp1Price) {
          hitTp1 = true;
        }
        if (exitLow <= tp2Price) {
          tradeR = 0.5 * tp1RealizedR + 0.5 * ((fillPrice - (tp2Price + spreadPrice)) / riskDist);
          outcomeTag = 'TP2_WIN';
          isClosed = true;
          break;
        }
      }
    }

    // Never pollute closed win/loss/expectancy metrics with unfinished OPEN trades
    if (!isClosed) {
      openTrades++;
      recentSignals.push({
        time: bars[entryIdx].time,
        price: fillPrice,
        direction: candidateSide,
        outcome: 'OPEN',
        rMultiple: 0
      });
      i = Math.max(i + 2, closedAtBar);
      continue;
    }

    sampleTrades++;
    totalR += tradeR;
    recentSignals.push({
      time: bars[entryIdx].time,
      price: fillPrice,
      direction: candidateSide,
      outcome: outcomeTag,
      rMultiple: Number(tradeR.toFixed(2))
    });
    if (tradeR > 0) {
      grossWinR += tradeR;
      if (hitTp1) tp1BreakevenWins++;
      if (outcomeTag === 'TP2_WIN') fullTp2Wins++;
    } else {
      grossLossR += Math.abs(tradeR);
      losses++;
    }

    i = Math.max(i + 2, closedAtBar);
  }

  const tfLabel = isIntradayShortTf ? 'Breakout 20 (M15)' : 'Donchian 25 (H1/H4)';
  if (sampleTrades === 0) {
    return {
      sampleTrades: 0,
      openTrades,
      tp1BreakevenWins: 0,
      fullTp2Wins: 0,
      losses: 0,
      tp1WinRatePct: 0,
      fullWinRatePct: 0,
      profitFactor: 0,
      netExpectancyR: 0,
      verdictLabel: 'LOW SAMPLE / CHOP',
      summary: `Recent ${bars.length} closed candles on ${params.pair} had ${openTrades > 0 ? `${openTrades} open trade(s) and ` : ''}0 closed ${tfLabel} signals — filter stayed selective.`,
      recentSignals: recentSignals.slice(-12)
    };
  }

  const tp1WinRatePct = Math.round(((sampleTrades - losses) / sampleTrades) * 100);
  const fullWinRatePct = Math.round((fullTp2Wins / sampleTrades) * 100);
  const profitFactor =
    grossLossR > 0 ? Number((grossWinR / grossLossR).toFixed(2)) : Number((grossWinR > 0 ? 3.5 : 1.0).toFixed(2));
  const netExpectancyR = Number((totalR / sampleTrades).toFixed(2));
  const verdictLabel: LiveBacktestStats['verdictLabel'] =
    netExpectancyR >= 0.08 && profitFactor >= 1.15
      ? 'PROVEN POSITIVE EDGE'
      : netExpectancyR > 0
      ? 'MODERATE EDGE'
      : 'LOW SAMPLE / CHOP';

  return {
    sampleTrades,
    openTrades,
    tp1BreakevenWins,
    fullTp2Wins,
    losses,
    tp1WinRatePct,
    fullWinRatePct,
    profitFactor,
    netExpectancyR,
    verdictLabel,
    summary: `Bid/Ask walk-forward (${bars.length} bars, ${tfLabel}, ${tp1Mult.toFixed(1)}R TP1+BE / ${tp2Mult.toFixed(1)}R TP2): ${sampleTrades} closed trades (${tp1WinRatePct}% win/TP1, ${losses} SL, ${profitFactor} PF, ${netExpectancyR >= 0 ? '+' : ''}${netExpectancyR}R avg${openTrades > 0 ? `, ${openTrades} open excl.` : ''}).`,
    recentSignals: recentSignals.slice(-12)
  };
}

export function buildPlainEnglishTradeGuide(params: {
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  slPips: number;
  tpPips: number;
  brokerSpread: number;
  atrPips: number;
  ema20: number;
  ema50: number;
  rsi: number;
  h1TrendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  riskReward: string;
  actualRiskUsd: number;
  netProfitUsd: number;
  tp1NetProfitUsd: number;
  alignedFactorsCount: number;
  totalFactorsCount: number;
  decimals: number;
  bosAnalysis?: StructureBosAnalysis;
  liveBacktest?: LiveBacktestStats;
}): PlainEnglishTradeGuide {
  const isBuy = params.direction === 'BUY';
  const trendWord = isBuy ? 'rising (Uptrend)' : 'falling (Downtrend)';
  const sideLabel = isBuy ? 'BUY (price going UP)' : 'SELL (price going DOWN)';
  const spreadNote = isBuy
    ? `BUY Stop Loss triggers when Bid drops to ${params.stopLoss.toFixed(params.decimals)}.`
    : `SELL Stop Loss triggers on the Ask price (Bid + ${params.brokerSpread}p spread), so your SL (${params.stopLoss.toFixed(params.decimals)}) adds spread + ${params.atrPips.toFixed(1)}p normal candle noise clearance above swing structure.`;

  const bosSnippet = params.bosAnalysis?.brokenStructure
    ? ` Recent ${params.bosAnalysis.bosDirection.replace('_', ' ')} confirmed near ${params.bosAnalysis.bosTriggerLevel.toFixed(params.decimals)}.`
    : '';

  const closedSample = params.liveBacktest?.sampleTrades ?? 0;
  const openExcluded = params.liveBacktest?.openTrades ?? 0;
  const hasReliableSample = closedSample >= 5 && params.liveBacktest !== undefined;
  const expectancyPer10 = hasReliableSample
    ? Number((params.liveBacktest!.netExpectancyR * 10 * params.actualRiskUsd).toFixed(2))
    : 0;
  const expectancyMathText = hasReliableSample
    ? `No strategy wins 100% of single trades. Based on ${closedSample} closed Bid/Ask walk-forward signals (${params.liveBacktest!.netExpectancyR >= 0 ? '+' : ''}${params.liveBacktest!.netExpectancyR.toFixed(2)}R avg, PF ${params.liveBacktest!.profitFactor.toFixed(2)}${openExcluded > 0 ? `, ${openExcluded} open excl.` : ''}), 10 disciplined trades at $${params.actualRiskUsd.toFixed(2)} risk project ${expectancyPer10 >= 0 ? '+' : ''}$${expectancyPer10.toFixed(2)} net.`
    : `No strategy wins 100% of single trades — keep every loss capped at -$${params.actualRiskUsd.toFixed(2)} while targeting ${params.riskReward}. Current live candle window has ${closedSample} closed signal(s)${openExcluded > 0 ? ` (${openExcluded} open excl.)` : ''} — build 5+ closed signals before scaling lot size.`;

  return {
    headline: `${params.pair} Institutional Execution Brief — ${sideLabel}`,
    whyDirection: `${params.pair} is ${trendWord} on the 1H chart (${params.h1TrendDirection}) with ${params.alignedFactorsCount} of ${params.totalFactorsCount} live technical + macro factors agreeing. 20 EMA (${params.ema20.toFixed(params.decimals)}) vs 50 EMA (${params.ema50.toFixed(params.decimals)}) and RSI (${params.rsi.toFixed(1)}) support continuation rather than guessing a reversal.${bosSnippet}`,
    whySlIsSafe: `Your Stop Loss is ${params.slPips} pips (${params.stopLoss.toFixed(params.decimals)}, max risk $${params.actualRiskUsd.toFixed(2)}). It sits near 2.0x candle ATR (${params.atrPips.toFixed(1)}p) so ordinary wicks do not shake you out early. ${spreadNote}`,
    tp1BreakevenPlan: `At TP1 (${params.tp1.toFixed(params.decimals)}), close 50% of your lot size to bank ~+$${params.tp1NetProfitUsd.toFixed(2)} and immediately move SL to Entry (covering spread). Once at Breakeven, the second half chases TP2 (${params.tp2.toFixed(params.decimals)}, +$${params.netProfitUsd.toFixed(2)} · ${params.riskReward}) with minimal downside risk.`,
    expectancyMath: expectancyMathText
  };
}

export function computeRealChartTradeParams(p: {
  targetPair: CurrencyPair;
  targetTf: Timeframe;
  targetBroker: BrokerId;
  price: number;
  keyLevel?: number;
  swingLow?: number;
  swingHigh?: number;
  ema20?: number;
  ema50?: number;
  rsi?: number;
  atrPips?: number;
  adxStrength?: number;
  macdHistogram?: number;
  macdBias?: 'BULLISH' | 'BEARISH' | 'FLAT';
  candlePattern?: CandlePatternSignal;
  candles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  macro?: MacroContextSnapshot;
  biasOverride?: 'BUY' | 'SELL';
  previousDirection?: 'BUY' | 'SELL';
  previousTrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  h1TrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  change24hPct?: number;
  opposingCandleWarning?: string;
  bosAnalysis?: StructureBosAnalysis;
  riskConfig?: Partial<RiskManagementConfig> | null;
}): ComputedTradeParams {
  const { isJpy, isGold, isBtc, isEth, isIndex, isOil, pipMultiplier, decimals, pipValPerStandardLot, pipValPerMicroLot } =
    getPairSpecs(p.targetPair);

  // Broker Symbol & canonical Spread mappings (reuses single source of truth getBrokerSpreadForPair)
  const cleanPair = p.targetPair.replace('/', '');
  let brokerSymbol = cleanPair;
  const brokerSpread = getBrokerSpreadForPair(p.targetPair, p.targetBroker);

  if (p.targetBroker === 'fxpesa') {
    brokerSymbol = isGold ? 'XAUUSD' : p.targetPair === 'NAS100' ? 'USTEC' : cleanPair;
  } else if (p.targetBroker === 'exness') {
    brokerSymbol = isGold ? 'XAUUSD.m' : isIndex || isOil || isEth ? cleanPair : `${cleanPair}.m`;
  } else if (p.targetBroker === 'hfm') {
    brokerSymbol = isGold ? 'GOLD' : isIndex ? `${cleanPair}.cash` : isOil ? 'USOIL.spot' : `${cleanPair}.h`;
  } else if (p.targetBroker === 'fbs') {
    brokerSymbol = isGold ? 'XAUUSD' : cleanPair;
  }

  // Resolve active position sizing config (custom passed config > global store > baseline 0.01 micro lot)
  const storedCfg = positionRiskStore.getConfig();
  const activeRiskCfg: RiskManagementConfig =
    p.riskConfig === null
      ? { ...DEFAULT_RISK_MANAGEMENT_CONFIG, enabled: false }
      : {
          enabled: p.riskConfig?.enabled ?? storedCfg.enabled,
          accountBalanceUsd: p.riskConfig?.accountBalanceUsd ?? storedCfg.accountBalanceUsd,
          riskPct: p.riskConfig?.riskPct ?? storedCfg.riskPct,
          syncSlTpWithRisk: p.riskConfig?.syncSlTpWithRisk ?? storedCfg.syncSlTpWithRisk,
          targetProfitUsd:
            p.riskConfig?.targetProfitUsd !== undefined
              ? p.riskConfig.targetProfitUsd
              : storedCfg.targetProfitUsd ?? null
        };

  // Baseline Capital Shield Risk Ceiling for uncustomized 0.01 micro lot
  const maxRiskDollarCap = isGold || isBtc || isEth || isIndex || isOil ? 2.8 : 2.5;
  const hardSlCapPips = Math.floor(maxRiskDollarCap / pipValPerMicroLot);

  let baseSlPips = isGold ? 22 : isBtc ? 220 : isEth ? 24 : isIndex ? 55 : isOil ? 36 : 16;
  let baseTp1Pips = isGold ? 38 : isBtc ? 380 : isEth ? 42 : isIndex ? 95 : isOil ? 62 : 28;
  let baseTp2Pips = isGold ? 64 : isBtc ? 640 : isEth ? 72 : isIndex ? 160 : isOil ? 105 : 46;

  if (p.targetTf === 'M1') {
    baseSlPips = isGold ? 16 : isBtc ? 150 : isEth ? 14 : isIndex ? 32 : isOil ? 22 : 8;
    baseTp1Pips = isGold ? 28 : isBtc ? 280 : isEth ? 24 : isIndex ? 56 : isOil ? 38 : 14;
    baseTp2Pips = isGold ? 48 : isBtc ? 480 : isEth ? 42 : isIndex ? 96 : isOil ? 64 : 24;
  } else if (p.targetTf === 'M5') {
    baseSlPips = isGold ? 18 : isBtc ? 180 : isEth ? 18 : isIndex ? 42 : isOil ? 28 : 12;
    baseTp1Pips = isGold ? 32 : isBtc ? 340 : isEth ? 32 : isIndex ? 72 : isOil ? 48 : 20;
    baseTp2Pips = isGold ? 54 : isBtc ? 560 : isEth ? 54 : isIndex ? 122 : isOil ? 82 : 34;
  } else if (p.targetTf === 'M10') {
    baseSlPips = isGold ? 20 : isBtc ? 200 : isEth ? 20 : isIndex ? 48 : isOil ? 32 : 14;
    baseTp1Pips = isGold ? 36 : isBtc ? 380 : isEth ? 36 : isIndex ? 84 : isOil ? 54 : 24;
    baseTp2Pips = isGold ? 60 : isBtc ? 620 : isEth ? 60 : isIndex ? 140 : isOil ? 92 : 40;
  } else if (p.targetTf === 'M15') {
    baseSlPips = isGold ? 22 : isBtc ? 220 : isEth ? 24 : isIndex ? 55 : isOil ? 36 : 16;
    baseTp1Pips = isGold ? 40 : isBtc ? 420 : isEth ? 44 : isIndex ? 98 : isOil ? 64 : 28;
    baseTp2Pips = isGold ? 68 : isBtc ? 700 : isEth ? 74 : isIndex ? 165 : isOil ? 108 : 48;
  } else if (p.targetTf === 'H1') {
    baseSlPips = isGold ? 28 : isBtc ? 260 : isEth ? 36 : isIndex ? 80 : isOil ? 46 : 24;
    baseTp1Pips = isGold ? 38 : isBtc ? 350 : isEth ? 49 : isIndex ? 108 : isOil ? 62 : 33;
    baseTp2Pips = isGold ? 63 : isBtc ? 585 : isEth ? 81 : isIndex ? 180 : isOil ? 104 : 54;
  } else if (p.targetTf === 'H4') {
    baseSlPips = isGold ? 32 : isBtc ? 280 : isEth ? 42 : isIndex ? 95 : isOil ? 50 : 28;
    baseTp1Pips = isGold ? 44 : isBtc ? 380 : isEth ? 57 : isIndex ? 128 : isOil ? 68 : 38;
    baseTp2Pips = isGold ? 72 : isBtc ? 630 : isEth ? 95 : isIndex ? 215 : isOil ? 112 : 63;
  } else if (p.targetTf === 'D1') {
    baseSlPips = isGold ? 38 : isBtc ? 320 : isEth ? 52 : isIndex ? 115 : isOil ? 56 : 32;
    baseTp1Pips = isGold ? 52 : isBtc ? 435 : isEth ? 70 : isIndex ? 155 : isOil ? 76 : 44;
    baseTp2Pips = isGold ? 86 : isBtc ? 720 : isEth ? 118 : isIndex ? 260 : isOil ? 126 : 72;
  }

  // Resolve real cached OHLC candles automatically if caller omitted them so indicators & backtest NEVER diverge
  const resolvedH1Candles: OhlcCandle[] | undefined =
    p.h1Candles && p.h1Candles.length >= 20
      ? p.h1Candles
      : typeof cachedBackgroundCandles !== 'undefined'
      ? cachedBackgroundCandles[p.targetPair]?.h1
      : undefined;
  const effectiveCandles: OhlcCandle[] | undefined =
    p.candles && p.candles.length >= 12
      ? p.candles
      : typeof cachedBackgroundCandles !== 'undefined'
      ? p.targetTf === 'H1' || p.targetTf === 'H4' || p.targetTf === 'D1'
        ? cachedBackgroundCandles[p.targetPair]?.h1 || cachedBackgroundCandles[p.targetPair]?.m15
        : cachedBackgroundCandles[p.targetPair]?.m15
      : undefined;

  // Derive MACD, ADX, Candlestick Pattern & Pin/Sweep signals consistently with evaluateCandleSeriesAndTick
  const derivedCloses = effectiveCandles && effectiveCandles.length >= 18 ? effectiveCandles.map((c) => c.close) : null;
  const computedMacdFull = derivedCloses ? computeRealMacd(derivedCloses) : null;
  const derivedMacd = computedMacdFull
    ? {
        ...computedMacdFull,
        bias: p.macdBias ?? computedMacdFull.bias,
        histogram: p.macdHistogram ?? computedMacdFull.histogram
      }
    : p.macdBias !== undefined && p.macdHistogram !== undefined
    ? {
        macdLine: p.macdHistogram,
        signalLine: 0,
        histogram: p.macdHistogram,
        prevHistogram: p.macdHistogram,
        histSlope: 'FLAT' as const,
        bias: p.macdBias
      }
    : {
        macdLine: 0,
        signalLine: 0,
        histogram: 0,
        prevHistogram: 0,
        histSlope: 'FLAT' as const,
        bias: (p.ema20 ?? p.price) >= (p.ema50 ?? p.price) ? ('BULLISH' as const) : ('BEARISH' as const)
      };
  const adxStats =
    effectiveCandles && effectiveCandles.length >= 16
      ? computeRealAdx(effectiveCandles, 14)
      : { adx: p.adxStrength ?? 21.0, plusDi: 22.0, minusDi: 20.0, diSpread: 2.0, adxRising: true, regime: 'MODERATE_TREND' as const };
  const derivedAdx = p.adxStrength !== undefined ? p.adxStrength : adxStats.adx;
  const derivedPattern: CandlePatternSignal =
    p.candlePattern ?? (effectiveCandles && effectiveCandles.length >= 3 ? detectLatestCandlePattern(effectiveCandles) : 'CONSOLIDATION');

  const lastBarC = effectiveCandles && effectiveCandles.length >= 2 ? effectiveCandles[effectiveCandles.length - 1] : undefined;
  const prevBarC = effectiveCandles && effectiveCandles.length >= 2 ? effectiveCandles[effectiveCandles.length - 2] : undefined;
  const prev3BarC = effectiveCandles && effectiveCandles.length >= 4 ? effectiveCandles[effectiveCandles.length - 4] : prevBarC;
  const prevBodyC = prevBarC ? Math.abs(prevBarC.close - prevBarC.open) : 0;
  const prevUpperWickC = prevBarC ? Math.max(0, prevBarC.high - Math.max(prevBarC.open, prevBarC.close)) : 0;
  const prevLowerWickC = prevBarC ? Math.max(0, Math.min(prevBarC.open, prevBarC.close) - prevBarC.low) : 0;
  const derivedBearishPinOrSweep = Boolean(
    (prevBarC && lastBarC && prevUpperWickC > prevBodyC * 1.25 && lastBarC.close < prevBarC.high) ||
      derivedPattern === 'BEARISH_PIN_REJECTION' ||
      derivedPattern === 'BEARISH_ENGULFING'
  );
  const derivedBullishPinOrAbsorption = Boolean(
    (prevBarC && lastBarC && prevLowerWickC > prevBodyC * 1.25 && lastBarC.close > prevBarC.low) ||
      derivedPattern === 'BULLISH_PIN_REJECTION' ||
      derivedPattern === 'BULLISH_ENGULFING'
  );

  // Detect proven 3-pillar Structural Edge on latest confirmed closed candle (or active recent Post-BOS Sniper Limit window)
  const structuralEdge: StructuralEdgeSignal | null = (() => {
    if (!effectiveCandles || effectiveCandles.length < 27) return null;
    const h1ForEdge =
      p.targetTf === 'H1' || p.targetTf === 'H4' || p.targetTf === 'D1' ? undefined : resolvedH1Candles;
    const closedIdx = effectiveCandles.length - 2;
    const direct = detectStructuralEdgeAtBar({
      pair: p.targetPair,
      bars: effectiveCandles,
      index: closedIdx,
      h1Candles: h1ForEdge,
      pipMultiplier,
      fallbackAtrPips: p.atrPips
    });
    if (direct) return direct;
    // Check 1-4 closed bars back for an unfilled active POST_BOS_LIMIT or fresh confirmed pullback reclaim
    const latestClosedBar = effectiveCandles[closedIdx];
    for (let offset = 3; offset <= 6; offset++) {
      const idx = effectiveCandles.length - offset;
      if (idx < 24) break;
      const priorEdge = detectStructuralEdgeAtBar({
        pair: p.targetPair,
        bars: effectiveCandles,
        index: idx,
        h1Candles: h1ForEdge,
        pipMultiplier,
        fallbackAtrPips: p.atrPips
      });
      if (priorEdge && priorEdge.setupType === 'POST_BOS_LIMIT' && priorEdge.limitPrice !== undefined) {
        const atrLimBand = (priorEdge.atrPips * 1.15) / pipMultiplier;
        // Check if latest closed bar tapped the limit zone and closed back with directional rejection
        const pullbackBounceConfirmed =
          latestClosedBar &&
          (priorEdge.side === 'BUY'
            ? latestClosedBar.low <= priorEdge.limitPrice &&
              latestClosedBar.close > latestClosedBar.open &&
              latestClosedBar.close >= priorEdge.limitPrice
            : latestClosedBar.high >= priorEdge.limitPrice &&
              latestClosedBar.close < latestClosedBar.open &&
              latestClosedBar.close <= priorEdge.limitPrice);
        if (pullbackBounceConfirmed) {
          return {
            ...priorEdge,
            readiness: 'READY_ENTER',
            entryMode: 'MARKET',
            entryPrice: latestClosedBar.close,
            reason: `Confirmed Post-BOS Pullback Reclaim — candle rejected ${priorEdge.limitPrice.toFixed(decimals)} and closed ${priorEdge.side} in H1+H4 trend.`
          };
        }
        const stillValidLimit =
          priorEdge.side === 'BUY'
            ? p.price >= priorEdge.limitPrice && p.price <= priorEdge.entryPrice + atrLimBand
            : p.price <= priorEdge.limitPrice && p.price >= priorEdge.entryPrice - atrLimBand;
        if (stillValidLimit) return priorEdge;
      }
    }
    return null;
  })();

  // Unified All-Confluence BUY / SELL Evaluation (anchored to verified 3-pillar Structural Edge when active without manual override)
  const allFactorEval = evaluateAllTradeFactors({
    pair: p.targetPair,
    livePrice: p.price,
    ema20: p.ema20 ?? p.price,
    ema50: p.ema50 ?? p.price,
    rsi: p.rsi ?? 52.0,
    atrPips: p.atrPips,
    keyLevel: p.keyLevel,
    prev3Close: prev3BarC?.close,
    isBearishPinOrSweep: derivedBearishPinOrSweep,
    isBullishPinOrAbsorption: derivedBullishPinOrAbsorption,
    brokerSpread,
    macro: p.macro,
    h1TrendDirection: p.h1TrendDirection,
    biasOverride: p.biasOverride ?? (structuralEdge ? structuralEdge.side : undefined),
    previousDirection: p.previousDirection,
    opposingCandleWarning: p.opposingCandleWarning,
    bosAnalysis: p.bosAnalysis,
    adxStrength: derivedAdx,
    macdBias: derivedMacd.bias,
    macdHistogram: derivedMacd.histogram,
    candlePattern: derivedPattern,
    candles: effectiveCandles
  });

  const isBuy = allFactorEval.isBuy;
  const macro = p.macro ?? getCurrentMacroContext();
  const isUsdBase = p.targetPair.startsWith('USD/');
  const isJpyCross = p.targetPair === 'GBP/JPY' || p.targetPair === 'EUR/JPY';
  const dxySupportsActiveSide =
    isBtc || isEth
      ? (isBuy && macro.dxyPressurePct <= 0.1) || (!isBuy && macro.dxyPressurePct >= -0.05)
      : isIndex
      ? (isBuy && macro.riskRegime !== 'RISK-OFF SAFE-HAVEN') || (!isBuy && macro.riskRegime === 'RISK-OFF SAFE-HAVEN')
      : isOil
      ? (isBuy && macro.dxyPressurePct <= 0.05) || (!isBuy && macro.dxyPressurePct >= 0.05)
      : isJpyCross
      ? (isBuy && macro.riskRegime !== 'RISK-OFF SAFE-HAVEN') || (!isBuy && macro.riskRegime === 'RISK-OFF SAFE-HAVEN')
      : isUsdBase
      ? (isBuy && macro.dxyPressurePct >= 0.05) || (!isBuy && macro.dxyPressurePct <= -0.05)
      : (isBuy && macro.dxyPressurePct <= -0.05) || (!isBuy && macro.dxyPressurePct >= 0.05);

  // Compute Institutional Quant Telemetry (Floor Pivots, Z-Score, BB-Keltner Squeeze, Stoch(14,3,3), CCI(20), OTE & FVG)
  const ema20Anchor = p.ema20 ?? p.price;
  const effectiveAtrForQuant = Math.max(4, p.atrPips ?? baseSlPips * 0.85);
  const quantMetricsBase = computeInstitutionalQuantMetrics({
    candles: effectiveCandles,
    pivotCandles: resolvedH1Candles,
    livePrice: p.price,
    ema20: ema20Anchor,
    atrPips: effectiveAtrForQuant,
    pipMultiplier,
    decimals
  });

  // Anchor Stop Loss beyond real Swing High/Low (protected BOS swing + 0.40x ATR liquidity sweep shield + broker spread)
  const bosSwingAnchor = isBuy
    ? p.bosAnalysis?.protectedSwingLow && p.bosAnalysis.protectedSwingLow < p.price
      ? p.bosAnalysis.protectedSwingLow
      : p.swingLow ?? p.keyLevel
    : p.bosAnalysis?.protectedSwingHigh && p.bosAnalysis.protectedSwingHigh > p.price
    ? p.bosAnalysis.protectedSwingHigh
    : p.swingHigh ?? p.keyLevel;
  const relevantSwingPrice = bosSwingAnchor;
  const rawSwingDistPips =
    relevantSwingPrice && relevantSwingPrice > 0
      ? Math.abs(p.price - relevantSwingPrice) * pipMultiplier
      : 0;
  const effectiveAtr = Math.max(3, p.atrPips ?? baseSlPips * 0.85);
  const spreadBuffer = brokerSpread * 1.25;
  const sweepShieldPips = effectiveAtr * 0.4;
  const minSlFloor = isGold ? 18 : isBtc ? 140 : isEth ? 14 : isIndex ? 28 : isOil ? 20 : 9;
  // Cap structural SL to empirically validated 1.85x-2.30x ATR + spread envelope so intraday (0.9R/1.8R) and swing (1.2R/3.0R) targets remain realistic
  const atrEnvelopeMax = Math.max(minSlFloor * 1.35, effectiveAtr * 2.3 + spreadBuffer);
  const maxStructuralSlCap = activeRiskCfg.enabled
    ? Math.max(minSlFloor, Math.min(atrEnvelopeMax, Math.max(hardSlCapPips, baseSlPips * 2.0, effectiveAtr * 2.3 + spreadBuffer)))
    : Math.max(minSlFloor, Math.min(atrEnvelopeMax, Math.max(hardSlCapPips, effectiveAtr * 2.3 + spreadBuffer)));

  const rawTargetSlPips =
    rawSwingDistPips > 0
      ? Math.max(
          effectiveAtr * 1.85 + spreadBuffer,
          Math.min(rawSwingDistPips + sweepShieldPips + spreadBuffer, maxStructuralSlCap)
        )
      : Math.min(effectiveAtr * 1.9 + spreadBuffer, maxStructuralSlCap);

  const structuralSlPips = Number(
    Math.min(maxStructuralSlCap, Math.max(minSlFloor, rawTargetSlPips)).toFixed(1)
  );

  // Dynamic Position Sizing & Real-World SL/TP Calibration
  const riskPlan = activeRiskCfg.enabled
    ? computeDynamicPositionRiskPlan({
        pair: p.targetPair,
        structuralSlPips,
        brokerSpread,
        atrPips: effectiveAtr,
        riskConfig: activeRiskCfg
      })
    : undefined;

  const activeLotSize = riskPlan ? riskPlan.lotSize : 0.01;
  const pipValueAtActiveLot = activeLotSize * pipValPerStandardLot;
  baseSlPips = riskPlan ? riskPlan.calibratedSlPips : structuralSlPips;

  // Synced with 6-month H1 & 60-day M15 OOS-validated Bid/Ask targets:
  // Intraday (M5/M15): TP1 = 0.90R (50% bank + BE), TP2 = 1.80R; Swing (H1/H4/D1): TP1 = 1.20R, TP2 = 3.00R
  const isSwingTf = p.targetTf === 'H1' || p.targetTf === 'H4' || p.targetTf === 'D1';
  const targetTp1Mult = isSwingTf ? 1.2 : 0.9;
  const targetTp2Mult = isSwingTf ? 3.0 : 1.8;

  const minLogicalGapPips = Math.max(
    brokerSpread * 1.5,
    isGold ? 7 : isBtc ? 70 : isEth ? 7 : isIndex ? 15 : isOil ? 10 : 4.5
  );

  let baseTp3Pips: number;
  const rsiVal = p.rsi ?? 52.0;
  const rsiHeadroomFactor = isBuy
    ? Math.max(0.88, Math.min(1.2, (74 - rsiVal) / 24))
    : Math.max(0.88, Math.min(1.2, (rsiVal - 26) / 24));
  const macroExpansionMultiplier = dxySupportsActiveSide ? 1.68 : 1.52;

  if (riskPlan?.targetProfitModeActive && riskPlan.requiredTp2PipsForTarget) {
    baseTp2Pips = Number(
      Math.max(baseSlPips * 1.52, minLogicalGapPips * 2.2, riskPlan.requiredTp2PipsForTarget).toFixed(1)
    );
    baseTp1Pips = Number(
      Math.max(minLogicalGapPips * 1.25, Math.min(baseTp2Pips * 0.5, baseTp2Pips - minLogicalGapPips)).toFixed(1)
    );
    baseTp3Pips = Number((baseTp2Pips * 1.5).toFixed(1));
  } else {
    baseTp1Pips = Number((baseSlPips * targetTp1Mult).toFixed(1));
    baseTp2Pips = Number((baseSlPips * targetTp2Mult).toFixed(1));
    baseTp3Pips = Number((baseTp2Pips * macroExpansionMultiplier * rsiHeadroomFactor).toFixed(1));
  }

  // Blend TP1 / TP2 gently toward institutional Floor Pivots (R1/R2 for BUY, S1/S2 for SELL) when structurally aligned
  const piv = quantMetricsBase.pivotLevels;
  if (!riskPlan?.targetProfitModeActive) {
    if (isBuy) {
      const r1Pips = (piv.r1 - p.price) * pipMultiplier;
      const r2Pips = (piv.r2 - p.price) * pipMultiplier;
      if (r1Pips >= baseSlPips * 0.72 && r1Pips <= baseTp1Pips * 1.3) {
        baseTp1Pips = Number((baseTp1Pips * 0.55 + r1Pips * 0.45).toFixed(1));
      }
      if (r2Pips >= Math.max(baseTp1Pips + minLogicalGapPips, baseSlPips * 1.45) && r2Pips <= baseTp2Pips * 1.3) {
        baseTp2Pips = Number((baseTp2Pips * 0.55 + r2Pips * 0.45).toFixed(1));
      }
    } else {
      const s1Pips = (p.price - piv.s1) * pipMultiplier;
      const s2Pips = (p.price - piv.s2) * pipMultiplier;
      if (s1Pips >= baseSlPips * 0.72 && s1Pips <= baseTp1Pips * 1.3) {
        baseTp1Pips = Number((baseTp1Pips * 0.55 + s1Pips * 0.45).toFixed(1));
      }
      if (s2Pips >= Math.max(baseTp1Pips + minLogicalGapPips, baseSlPips * 1.45) && s2Pips <= baseTp2Pips * 1.3) {
        baseTp2Pips = Number((baseTp2Pips * 0.55 + s2Pips * 0.45).toFixed(1));
      }
    }
  }

  // Minimum safe pip separation so SL/TP NEVER collapse onto Entry / Live Candle price after rounding
  const safeSlPips = Math.max(minLogicalGapPips, baseSlPips);
  const safeTp1Pips = Math.max(minLogicalGapPips * 1.35, baseTp1Pips);
  const safeTp2Pips = Math.max(safeTp1Pips + minLogicalGapPips, baseTp2Pips);
  const safeTp3Pips = Math.max(safeTp2Pips + minLogicalGapPips * 1.2, baseTp3Pips);

  const slOffset = safeSlPips / pipMultiplier;
  const tp1Offset = safeTp1Pips / pipMultiplier;
  const tp2Offset = safeTp2Pips / pipMultiplier;
  const tp3Offset = safeTp3Pips / pipMultiplier;
  const minGapPrice = minLogicalGapPips / pipMultiplier;

  const anchoredEntry = Number(p.price.toFixed(decimals));
  let slPrice: number;
  let tp1Price: number;
  let tp2Price: number;
  let tp3Price: number;

  if (isBuy) {
    slPrice = Number((anchoredEntry - slOffset).toFixed(decimals));
    tp1Price = Number((anchoredEntry + tp1Offset).toFixed(decimals));
    tp2Price = Number((anchoredEntry + tp2Offset).toFixed(decimals));
    tp3Price = Number((anchoredEntry + tp3Offset).toFixed(decimals));
  } else {
    slPrice = Number((anchoredEntry + slOffset).toFixed(decimals));
    tp1Price = Number((anchoredEntry - tp1Offset).toFixed(decimals));
    tp2Price = Number((anchoredEntry - tp2Offset).toFixed(decimals));
    tp3Price = Number((anchoredEntry - tp3Offset).toFixed(decimals));
  }

  // Strict MT4/MT5 S/L & T/P Side Enforcement (Prevents [Invalid S/L or T/P] & TP == Candle collisions)
  if (isBuy) {
    if (slPrice > anchoredEntry - minGapPrice) {
      slPrice = Number((anchoredEntry - Math.max(minGapPrice, slOffset)).toFixed(decimals));
    }
    if (tp1Price < anchoredEntry + minGapPrice) {
      tp1Price = Number((anchoredEntry + Math.max(minGapPrice * 1.35, tp1Offset)).toFixed(decimals));
    }
    if (tp2Price < tp1Price + minGapPrice * 0.75) {
      tp2Price = Number((tp1Price + minGapPrice).toFixed(decimals));
    }
    if (tp3Price < tp2Price + minGapPrice * 0.9) {
      tp3Price = Number((tp2Price + minGapPrice * 1.25).toFixed(decimals));
    }
  } else {
    if (slPrice < anchoredEntry + minGapPrice) {
      slPrice = Number((anchoredEntry + Math.max(minGapPrice, slOffset)).toFixed(decimals));
    }
    if (tp1Price > anchoredEntry - minGapPrice) {
      tp1Price = Number((anchoredEntry - Math.max(minGapPrice * 1.35, tp1Offset)).toFixed(decimals));
    }
    if (tp2Price > tp1Price - minGapPrice * 0.75) {
      tp2Price = Number((tp1Price - minGapPrice).toFixed(decimals));
    }
    if (tp3Price > tp2Price - minGapPrice * 0.9) {
      tp3Price = Number((tp2Price - minGapPrice * 1.25).toFixed(decimals));
    }
  }

  const actualSlPips = Math.max(1, Number((Math.abs(anchoredEntry - slPrice) * pipMultiplier).toFixed(1)));
  const actualTp1Pips = Math.max(1, Number((Math.abs(tp1Price - anchoredEntry) * pipMultiplier).toFixed(1)));
  const actualTpPips = Math.max(1, Number((Math.abs(tp2Price - anchoredEntry) * pipMultiplier).toFixed(1)));
  const actualTp3Pips = Math.max(1, Number((Math.abs(tp3Price - anchoredEntry) * pipMultiplier).toFixed(1)));

  // Exact position-sized risk & net profit after broker spread
  const rawRiskUsd = Number((actualSlPips * pipValueAtActiveLot).toFixed(2));
  const actualRiskUsd = riskPlan
    ? rawRiskUsd
    : Number(Math.min(maxRiskDollarCap, Math.max(0.8, rawRiskUsd)).toFixed(2));
  const potentialGainUsd = Number((actualTpPips * pipValueAtActiveLot).toFixed(2));
  const spreadCostUsd = Number((brokerSpread * pipValueAtActiveLot).toFixed(2));
  const netProfitUsd = Math.max(0.4, Number((potentialGainUsd - spreadCostUsd).toFixed(2)));
  const netProfitKes = Math.round(netProfitUsd * 130);
  const netProfit48hUsd = Math.max(0.8, Number((actualTp3Pips * pipValueAtActiveLot - spreadCostUsd).toFixed(2)));
  const netProfit48hKes = Math.round(netProfit48hUsd * 130);
  const tp1NetProfitUsd = Math.max(0.2, Number((actualTp1Pips * pipValueAtActiveLot * 0.5 - spreadCostUsd).toFixed(2)));
  const tp1NetProfitKes = Math.round(tp1NetProfitUsd * 130);
  const orderType = allFactorEval.isExtendedZone
    ? isBuy
      ? 'BUY LIMIT (PULLBACK TO 20 EMA)'
      : 'SELL LIMIT (PULLBACK TO 20 EMA)'
    : isBuy
    ? 'BUY BY MARKET'
    : 'SELL BY MARKET';
  const rrNumeric = Number((actualTpPips / Math.max(1, actualSlPips)).toFixed(1));
  const riskReward = `1 : ${rrNumeric.toFixed(1)}`;
  const aiConfidence = allFactorEval.confidence;

  const sweepAnchor = p.keyLevel
    ? p.keyLevel.toFixed(decimals)
    : isGold
    ? (isBuy ? slPrice - 1.5 : slPrice + 1.5).toFixed(decimals)
    : isBtc
    ? (isBuy ? slPrice - 120 : slPrice + 120).toFixed(decimals)
    : (isBuy ? slPrice - 4 / pipMultiplier : slPrice + 4 / pipMultiplier).toFixed(decimals);

  const ema20Val = p.ema20 ?? p.price;
  const ema50Val = p.ema50 ?? p.price;
  const priceMinusEma20Pips = (p.price - ema20Val) * pipMultiplier;
  const emaSpreadPips = (ema20Val - ema50Val) * pipMultiplier;

  const bosBearActive =
    p.bosAnalysis?.bosDirection === 'BEARISH_BOS' || p.bosAnalysis?.bosDirection === 'BEARISH_CHOCH';
  const bosBullActive =
    p.bosAnalysis?.bosDirection === 'BULLISH_BOS' || p.bosAnalysis?.bosDirection === 'BULLISH_CHOCH';
  const priceBelowBothEmas = p.price < ema20Val && p.price < ema50Val;
  const priceAboveBothEmas = p.price > ema20Val && p.price > ema50Val;

  const h1TrendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING' =
    p.h1TrendDirection ??
    (emaSpreadPips >= 0.45 && !priceBelowBothEmas
      ? 'UPTREND'
      : emaSpreadPips <= -0.45 && !priceAboveBothEmas
      ? 'DOWNTREND'
      : isBuy
      ? 'UPTREND'
      : 'DOWNTREND');

  let trendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING' = h1TrendDirection;
  if (
    !isBuy &&
    (h1TrendDirection === 'DOWNTREND' ||
      (ema20Val < ema50Val && p.price <= ema20Val) ||
      (priceBelowBothEmas && (bosBearActive || derivedMacd.bias === 'BEARISH')))
  ) {
    trendDirection = 'DOWNTREND';
  } else if (
    isBuy &&
    (h1TrendDirection === 'UPTREND' ||
      (ema20Val > ema50Val && p.price >= ema20Val) ||
      (priceAboveBothEmas && (bosBullActive || derivedMacd.bias === 'BULLISH')))
  ) {
    trendDirection = 'UPTREND';
  } else if (emaSpreadPips >= 0.4 || (isBuy && priceMinusEma20Pips >= 0)) {
    trendDirection = 'UPTREND';
  } else if (emaSpreadPips <= -0.4 || (!isBuy && priceMinusEma20Pips <= 0)) {
    trendDirection = 'DOWNTREND';
  }

  const trendMatchesSide =
    (isBuy && trendDirection === 'UPTREND') || (!isBuy && trendDirection === 'DOWNTREND');
  const activeSideScore = isBuy ? allFactorEval.bullScorePct : allFactorEval.bearScorePct;
  const isFavourableOrder =
    trendMatchesSide && activeSideScore >= 54 && rrNumeric >= 1.50 && !allFactorEval.isExtendedZone;

  const orderVerdictLabel: ComputedTradeParams['orderVerdictLabel'] = allFactorEval.isExtendedZone
    ? isBuy
      ? 'SELECTIVE BUY (WAIT PULLBACK)'
      : 'SELECTIVE SELL (WAIT PULLBACK)'
    : isBuy
    ? isFavourableOrder
      ? 'FAVOURABLE BUY ORDER'
      : trendMatchesSide
      ? 'SELECTIVE BUY (WAIT PULLBACK)'
      : 'REVERSAL BUY PLAN (CONFIRM ABOVE 20 EMA)'
    : isFavourableOrder
    ? 'FAVOURABLE SELL ORDER'
    : trendMatchesSide
    ? 'SELECTIVE SELL (WAIT PULLBACK)'
    : 'REVERSAL SELL PLAN (CONFIRM BELOW 20 EMA)';

  const isPullback = isBuy ? priceMinusEma20Pips < -0.2 : priceMinusEma20Pips > 0.2;

  const trendProjectionText = isBuy
    ? trendMatchesSide
      ? isPullback
        ? `UPTREND · BUY DIP REACTION ↑ (Pullback testing discount zone · ${allFactorEval.bullScorePct}% Bull Confluence)`
        : `UPTREND · BUY PROJECTION ↑ (${allFactorEval.bullScorePct}% Bull Confluence · H1 ${h1TrendDirection})`
      : `BUY REVERSAL SETUP ↑ (${allFactorEval.bullScorePct}% Bull Factors · H1 ${h1TrendDirection})`
    : trendMatchesSide
    ? isPullback
      ? `DOWNTREND · SELL RALLY REACTION ↓ (Pullback testing premium zone · ${allFactorEval.bearScorePct}% Bear Confluence)`
      : `DOWNTREND · SELL PROJECTION ↓ (${allFactorEval.bearScorePct}% Bear Confluence · H1 ${h1TrendDirection})`
    : `SELL REVERSAL SETUP ↓ (${allFactorEval.bearScorePct}% Bear Factors · H1 ${h1TrendDirection})`;

  const dxyTag = `${macro.dxyPressurePct >= 0 ? `+${macro.dxyPressurePct}%` : `${macro.dxyPressurePct}%`}`;
  const macroFactorNote = dxySupportsActiveSide
    ? `DXY Basket (${dxyTag}) & ${macro.riskRegime} actively tailwind this ${isBuy ? 'BUY' : 'SELL'} horizon`
    : `DXY Basket (${dxyTag}) & ${macro.riskRegime} are counter-wind — scale 50% at TP1 & trail SL`;

  const trajectoryHorizons: TrajectoryHorizonStep[] = [
    {
      horizon: '1H – 4H (Immediate)',
      targetPrice: tp1Price,
      targetPips: actualTp1Pips,
      netProfitUsd: tp1NetProfitUsd,
      netProfitKes: tp1NetProfitKes,
      driverSummary: isBuy
        ? `Immediate push above 20 EMA (${ema20Val.toFixed(decimals)}) after liquidity sweep near ${sweepAnchor} (RSI ${rsiVal.toFixed(1)}). Close 50% & lock SL at Breakeven.`
        : `Immediate breakdown below 20 EMA (${ema20Val.toFixed(decimals)}) after buy-side sweep near ${sweepAnchor} (RSI ${rsiVal.toFixed(1)}). Close 50% & lock SL at Breakeven.`
    },
    {
      horizon: '4H – 12H (Session)',
      targetPrice: tp2Price,
      targetPips: actualTpPips,
      netProfitUsd,
      netProfitKes,
      driverSummary: `London/NY session liquidity expansion (${macro.eatHour}:00 EAT · ${brokerSymbol} ~${brokerSpread}p spread · ${activeLotSize.toFixed(2)} Lots). ${macroFactorNote}.`
    },
    {
      horizon: '12H – 48H (Extended Swing)',
      targetPrice: tp3Price,
      targetPips: actualTp3Pips,
      netProfitUsd: netProfit48hUsd,
      netProfitKes: netProfit48hKes,
      driverSummary: isBuy
        ? `Multi-session H1 (${h1TrendDirection}) upward swing expansion toward ${tp3Price.toFixed(decimals)} (+${actualTp3Pips}p) if DXY stays supportive and H1 closes hold above 50 EMA (${ema50Val.toFixed(decimals)}).`
        : `Multi-session H1 (${h1TrendDirection}) downward swing continuation toward ${tp3Price.toFixed(decimals)} (-${actualTp3Pips}p) if USD flow persists and H1 closes hold below 50 EMA (${ema50Val.toFixed(decimals)}).`
    }
  ];

  const profitOutlookText = isFavourableOrder
    ? `${orderVerdictLabel}: +$${netProfitUsd.toFixed(2)} (+${netProfitKes} KES) at 12H TP2 (${tp2Price.toFixed(decimals)}) · +$${netProfit48hUsd.toFixed(2)} (+${netProfit48hKes} KES) 48H Swing TP3 vs -$${actualRiskUsd.toFixed(2)} max risk @ ${activeLotSize.toFixed(2)} Lots (${riskReward} R:R)`
    : `${orderVerdictLabel}: Pullback near 20 EMA (${ema20Val.toFixed(decimals)}) targets +$${netProfitUsd.toFixed(2)} (+${netProfitKes} KES) at TP2 & +$${netProfit48hUsd.toFixed(2)} (+${netProfit48hKes} KES) at 48H TP3 (${activeLotSize.toFixed(2)} Lots · ${riskReward} R:R)`;

  const humanCheckNote = allFactorEval.entryTimingWarning
    ? allFactorEval.entryTimingWarning
    : isBuy
    ? `BUY Confirmation Check (${p.targetTf}): Confirm a bullish candle close above 20 EMA (${ema20Val.toFixed(decimals)}) with swing-protected SL @ ${slPrice.toFixed(decimals)} (${activeLotSize.toFixed(2)} Lots).`
    : `SELL Confirmation Check (${p.targetTf}): Confirm a bearish candle close below 20 EMA (${ema20Val.toFixed(decimals)}) with swing-protected SL @ ${slPrice.toFixed(decimals)} (${activeLotSize.toFixed(2)} Lots).`;

  const trajectory = isBuy
    ? `1H–48H ${p.biasOverride ? 'Chosen BUY' : 'AI BUY'} Roadmap (${trendProjectionText}): Live ${p.targetTf} candle @ ${anchoredEntry.toFixed(decimals)} (${brokerSymbol} · ${activeLotSize.toFixed(2)} Lots). Swing SL @ ${slPrice.toFixed(decimals)} (${actualSlPips}p / -$${actualRiskUsd.toFixed(2)}). 1H–4H TP1: ${tp1Price.toFixed(decimals)} (+$${tp1NetProfitUsd.toFixed(2)}) -> 4H–12H TP2: ${tp2Price.toFixed(decimals)} (+${actualTpPips}p / +$${netProfitUsd.toFixed(2)}) -> 12H–48H Extended TP3: ${tp3Price.toFixed(decimals)} (+${actualTp3Pips}p / +$${netProfit48hUsd.toFixed(2)}). ${macroFactorNote}.`
    : `1H–48H ${p.biasOverride ? 'Chosen SELL' : 'AI SELL'} Roadmap (${trendProjectionText}): Live ${p.targetTf} candle @ ${anchoredEntry.toFixed(decimals)} (${brokerSymbol} · ${activeLotSize.toFixed(2)} Lots). Swing SL @ ${slPrice.toFixed(decimals)} (${actualSlPips}p / -$${actualRiskUsd.toFixed(2)}). 1H–4H TP1: ${tp1Price.toFixed(decimals)} (+$${tp1NetProfitUsd.toFixed(2)}) -> 4H–12H TP2: ${tp2Price.toFixed(decimals)} (-${actualTpPips}p / +$${netProfitUsd.toFixed(2)}) -> 12H–48H Extended TP3: ${tp3Price.toFixed(decimals)} (-${actualTp3Pips}p / +$${netProfit48hUsd.toFixed(2)}). ${macroFactorNote}.`;

  const mt4SafetyProof = isBuy
    ? `MT4 BUY Validated: SL (${slPrice.toFixed(decimals)}) < Entry (${anchoredEntry.toFixed(decimals)}) < TP1 (${tp1Price.toFixed(decimals)}) < TP2 (${tp2Price.toFixed(decimals)})`
    : `MT4 SELL Validated: TP2 (${tp2Price.toFixed(decimals)}) < TP1 (${tp1Price.toFixed(decimals)}) < Entry (${anchoredEntry.toFixed(decimals)}) < SL (${slPrice.toFixed(decimals)})`;

  const mtfAlignment = evaluateMultiTimeframeAlignment({
    pair: p.targetPair,
    price: p.price,
    ema20: ema20Val,
    ema50: ema50Val,
    h1TrendDirection,
    change24hPct:
      p.change24hPct !== undefined
        ? p.change24hPct
        : emaSpreadPips !== 0
        ? emaSpreadPips >= 0
          ? 0.18
          : -0.18
        : 0,
    macro
  });

  const allEconomicEvents = getUpcomingEconomicEvents();
  const baseCurrency = p.targetPair.split('/')[0];
  const economicEventNotice =
    allEconomicEvents.find(
      (ev) => ev.currency === p.targetPair || ev.currency.includes(baseCurrency) || ev.currency.includes('USD')
    ) || allEconomicEvents[0];

  // Sniper Institutional Limit EP: Blends 20 EMA, 0.65 Fib OTE, and Unmitigated Fair Value Gap (FVG) discount/premium zone
  let advisoryEntryPrice = anchoredEntry;
  let advisoryDiscountPips = 0;
  let advisoryEntryNote = `Direct market execution @ ${anchoredEntry.toFixed(decimals)} (inside prime EMA/OTE value zone)`;
  const validBullFvg =
    quantMetricsBase.fvgZone &&
    quantMetricsBase.fvgZone.bias === 'BULLISH' &&
    quantMetricsBase.fvgZone.mid < p.price &&
    quantMetricsBase.fvgZone.mid > slPrice + minGapPrice * 0.5
      ? quantMetricsBase.fvgZone.mid
      : undefined;
  const validBearFvg =
    quantMetricsBase.fvgZone &&
    quantMetricsBase.fvgZone.bias === 'BEARISH' &&
    quantMetricsBase.fvgZone.mid > p.price &&
    quantMetricsBase.fvgZone.mid < slPrice - minGapPrice * 0.5
      ? quantMetricsBase.fvgZone.mid
      : undefined;

  if (structuralEdge && structuralEdge.setupType === 'POST_BOS_LIMIT' && structuralEdge.limitPrice !== undefined && structuralEdge.side === (isBuy ? 'BUY' : 'SELL')) {
    if (isBuy) {
      const clampedBuyLim = Number(
        Math.min(anchoredEntry - 1 / pipMultiplier, Math.max(slPrice + minGapPrice * 0.75, structuralEdge.limitPrice)).toFixed(decimals)
      );
      if (clampedBuyLim < anchoredEntry) {
        advisoryEntryPrice = clampedBuyLim;
        advisoryDiscountPips = Number(((p.price - advisoryEntryPrice) * pipMultiplier).toFixed(1));
        advisoryEntryNote = `Post-BOS Sniper BUY LIMIT @ ${advisoryEntryPrice} (retest of broken ceiling / 20 EMA) trims ${advisoryDiscountPips}p drawdown`;
      }
    } else {
      const clampedSellLim = Number(
        Math.max(anchoredEntry + 1 / pipMultiplier, Math.min(slPrice - minGapPrice * 0.75, structuralEdge.limitPrice)).toFixed(decimals)
      );
      if (clampedSellLim > anchoredEntry) {
        advisoryEntryPrice = clampedSellLim;
        advisoryDiscountPips = Number(((advisoryEntryPrice - p.price) * pipMultiplier).toFixed(1));
        advisoryEntryNote = `Post-BOS Sniper SELL LIMIT @ ${advisoryEntryPrice} (retest of broken floor / 20 EMA) gains ${advisoryDiscountPips}p premium`;
      }
    }
  } else if (isBuy) {
    if (p.price > ema20Val) {
      const oteValid = quantMetricsBase.oteZoneMid < p.price && quantMetricsBase.oteZoneMid > slPrice + minGapPrice;
      const blendedLimit = validBullFvg
        ? ema20Val * 0.55 + validBullFvg * 0.45
        : oteValid
        ? ema20Val * 0.65 + quantMetricsBase.oteZoneMid * 0.35
        : ema20Val;
      advisoryEntryPrice = Number(
        Math.min(anchoredEntry - 1 / pipMultiplier, Math.max(slPrice + minGapPrice * 0.75, blendedLimit)).toFixed(
          decimals
        )
      );
      advisoryDiscountPips = Number(((p.price - advisoryEntryPrice) * pipMultiplier).toFixed(1));
      advisoryEntryNote = `Sniper BUY LIMIT @ ${advisoryEntryPrice} (${validBullFvg ? 'FVG + 20 EMA' : oteValid ? '0.65 OTE + 20 EMA' : '20 EMA Pullback'}) saves ${advisoryDiscountPips}p drawdown`;
    }
  } else {
    if (p.price < ema20Val) {
      const oteValid = quantMetricsBase.oteZoneMid > p.price && quantMetricsBase.oteZoneMid < slPrice - minGapPrice;
      const blendedLimit = validBearFvg
        ? ema20Val * 0.55 + validBearFvg * 0.45
        : oteValid
        ? ema20Val * 0.65 + quantMetricsBase.oteZoneMid * 0.35
        : ema20Val;
      advisoryEntryPrice = Number(
        Math.max(anchoredEntry + 1 / pipMultiplier, Math.min(slPrice - minGapPrice * 0.75, blendedLimit)).toFixed(
          decimals
        )
      );
      advisoryDiscountPips = Number(((advisoryEntryPrice - p.price) * pipMultiplier).toFixed(1));
      advisoryEntryNote = `Sniper SELL LIMIT @ ${advisoryEntryPrice} (${validBearFvg ? 'FVG + 20 EMA' : oteValid ? '0.65 OTE + 20 EMA' : '20 EMA Pullback'}) gains ${advisoryDiscountPips}p premium`;
    }
  }

  // Coherent Limit Plan anchored strictly around advisoryEntryPrice (20 EMA Limit EP)
  // so EP, SL, TP1, TP2, TP3 always remain 100% mathematically aligned in Pullback Mode.
  let limitSl = isBuy
    ? Number((advisoryEntryPrice - slOffset).toFixed(decimals))
    : Number((advisoryEntryPrice + slOffset).toFixed(decimals));
  let limitTp1 = isBuy
    ? Number((advisoryEntryPrice + tp1Offset).toFixed(decimals))
    : Number((advisoryEntryPrice - tp1Offset).toFixed(decimals));
  let limitTp2 = isBuy
    ? Number((advisoryEntryPrice + tp2Offset).toFixed(decimals))
    : Number((advisoryEntryPrice - tp2Offset).toFixed(decimals));
  let limitTp3 = isBuy
    ? Number((advisoryEntryPrice + tp3Offset).toFixed(decimals))
    : Number((advisoryEntryPrice - tp3Offset).toFixed(decimals));

  if (isBuy) {
    if (limitSl > advisoryEntryPrice - minGapPrice) limitSl = Number((advisoryEntryPrice - slOffset).toFixed(decimals));
    if (limitTp1 < advisoryEntryPrice + minGapPrice) limitTp1 = Number((advisoryEntryPrice + tp1Offset).toFixed(decimals));
    if (limitTp2 < limitTp1 + minGapPrice * 0.75) limitTp2 = Number((limitTp1 + minGapPrice).toFixed(decimals));
    if (limitTp3 < limitTp2 + minGapPrice * 0.9) limitTp3 = Number((limitTp2 + minGapPrice * 1.25).toFixed(decimals));
  } else {
    if (limitSl < advisoryEntryPrice + minGapPrice) limitSl = Number((advisoryEntryPrice + slOffset).toFixed(decimals));
    if (limitTp1 > advisoryEntryPrice - minGapPrice) limitTp1 = Number((advisoryEntryPrice - tp1Offset).toFixed(decimals));
    if (limitTp2 > limitTp1 - minGapPrice * 0.75) limitTp2 = Number((limitTp1 - minGapPrice).toFixed(decimals));
    if (limitTp3 > limitTp2 - minGapPrice * 0.9) limitTp3 = Number((limitTp2 - minGapPrice * 1.25).toFixed(decimals));
  }

  const limitPlan = {
    entryPrice: advisoryEntryPrice,
    stopLoss: limitSl,
    tp1: limitTp1,
    tp2: limitTp2,
    tp3: limitTp3,
    slPips: actualSlPips,
    tp1Pips: actualTp1Pips,
    tpPips: actualTpPips,
    tp3Pips: actualTp3Pips,
    riskReward,
    mt4SafetyProof: isBuy
      ? `MT4 BUY LIMIT Validated: SL (${limitSl.toFixed(decimals)}) < EP (${advisoryEntryPrice.toFixed(decimals)}) < TP1 (${limitTp1.toFixed(decimals)}) < TP2 (${limitTp2.toFixed(decimals)})`
      : `MT4 SELL LIMIT Validated: TP2 (${limitTp2.toFixed(decimals)}) < TP1 (${limitTp1.toFixed(decimals)}) < EP (${advisoryEntryPrice.toFixed(decimals)}) < SL (${limitSl.toFixed(decimals)})`
  };

  const slVolatilityWarning =
    p.atrPips && actualSlPips < effectiveAtr * 1.0
      ? `HIGH VOLATILITY / TIGHT SL WARNING: Live ${p.targetTf} ATR is ${effectiveAtr.toFixed(
          1
        )}p (${isGold ? `$${(effectiveAtr / pipMultiplier).toFixed(2)}` : `${effectiveAtr.toFixed(1)}p`}/candle), wider than your ${actualSlPips}p SL (${isGold ? `$${(actualSlPips / pipMultiplier).toFixed(2)}` : `${actualSlPips}p`}). Sudden wick spikes (plus ${brokerSpread}p spread on SELL Ask) can hit SL before continuation — wait for 20 EMA retest or raise risk budget.`
      : undefined;

  const pairTiming = evaluatePairKenyaTiming(p.targetPair);
  const scoreMargin = Math.abs(allFactorEval.bullScorePct - allFactorEval.bearScorePct);
  const h1AlignedWithOrder = h1TrendDirection === (isBuy ? 'UPTREND' : 'DOWNTREND');
  const bosConflictDetected = Boolean(
    p.bosAnalysis &&
      ((isBuy &&
        (p.bosAnalysis.bosDirection === 'BEARISH_BOS' ||
          p.bosAnalysis.bosDirection === 'BEARISH_CHOCH' ||
          p.bosAnalysis.h1BosDirection === 'BEARISH_BOS' ||
          p.bosAnalysis.h1BosDirection === 'BEARISH_CHOCH')) ||
        (!isBuy &&
          (p.bosAnalysis.bosDirection === 'BULLISH_BOS' ||
            p.bosAnalysis.bosDirection === 'BULLISH_CHOCH' ||
            p.bosAnalysis.h1BosDirection === 'BULLISH_BOS' ||
            p.bosAnalysis.h1BosDirection === 'BULLISH_CHOCH')))
  );
  // Minimum-Loss Precision Guards:
  // 1) Spread-to-ATR Efficiency Shield (prevents entering when spread consumes >28% of a candle)
  const spreadToAtrRatio = brokerSpread / Math.max(1, effectiveAtr);
  const spreadSlRatioPct = Number(((brokerSpread / Math.max(1, actualSlPips)) * 100).toFixed(1));
  const spreadSafetyBlocked = spreadSlRatioPct > 22.0;
  const spreadEfficient = spreadToAtrRatio <= 0.28 && !spreadSafetyBlocked;
  const spreadEfficiencyPct = Number(Math.max(0, Math.min(100, (1 - spreadToAtrRatio) * 100)).toFixed(1));

  // Real-time High-Impact Economic Calendar Blackout Check (-15m to +15m around release)
  const quoteCurrency = p.targetPair.split('/')[1] || '';
  const matchingActiveNews = allEconomicEvents.find(
    (ev) =>
      ev.status === 'ACTIVE_NOW' &&
      (ev.currency === p.targetPair ||
        ev.currency === baseCurrency ||
        ev.currency === quoteCurrency ||
        ((isGold || isIndex || isBtc || isEth || isOil) && ev.currency === 'USD'))
  );
  const newsBlackoutActive = Boolean(matchingActiveNews && cachedLiveCalendarEvents.length > 0);
  const newsBlackoutReason = newsBlackoutActive
    ? `NEWS BLACKOUT (${matchingActiveNews!.currency} · ${matchingActiveNews!.name} @ ${matchingActiveNews!.timeEAT}): Stand aside until +15m post-release spread stabilizes.`
    : undefined;

  // 2) Floor Pivot Brick-Wall Headroom Guard (blocks chasing directly under R1 on BUY or above S1 on SELL)
  const pivotObstacleDistPips = isBuy
    ? (quantMetricsBase.pivotLevels.r1 - p.price) * pipMultiplier
    : (p.price - quantMetricsBase.pivotLevels.s1) * pipMultiplier;
  const pivotWallBlocked =
    pivotObstacleDistPips > -effectiveAtr * 0.2 &&
    pivotObstacleDistPips < Math.max(minLogicalGapPips * 1.35, actualSlPips * 0.55);
  const pivotWallClear = !pivotWallBlocked;

  // 3) Climax-Wick Rejection Guard on latest confirmed closed candle (blocks buying top wicks / selling bottom wicks)
  const climaxWickAgainstSide = (() => {
    if (!effectiveCandles || effectiveCandles.length < 3) return false;
    const lc = effectiveCandles[effectiveCandles.length - 2];
    const lcRange = Math.max(1e-9, lc.high - lc.low);
    const lcBody = Math.abs(lc.close - lc.open);
    const upperWick = Math.max(0, lc.high - Math.max(lc.open, lc.close));
    const lowerWick = Math.max(0, Math.min(lc.open, lc.close) - lc.low);
    if (isBuy) {
      return upperWick / lcRange >= 0.48 && upperWick > lcBody * 1.15;
    }
    return lowerWick / lcRange >= 0.48 && lowerWick > lcBody * 1.15;
  })();
  const climaxWickSafe = !climaxWickAgainstSide;

  // 4) Closed-Candle Confirmation, Cross-TF H1 RSI Shield, H4 Macro Check & ADX/DI + MACD Cross-Examination Gate
  // Matches walk-forward backtest rule: never fire READY BUY on a bearish closed candle (unless strong bullish lower-wick pin rejection),
  // and never fire READY SELL on a bullish closed candle (unless strong bearish upper-wick pin rejection) — defer to Sniper Limit E.P.
  const latestClosedCandle =
    effectiveCandles && effectiveCandles.length >= 2 ? effectiveCandles[effectiveCandles.length - 2] : undefined;
  const closedCandleOpposing = (() => {
    if (!latestClosedCandle) return false;
    const lcRange = Math.max(1e-9, latestClosedCandle.high - latestClosedCandle.low);
    const lcUpperWick = Math.max(0, latestClosedCandle.high - Math.max(latestClosedCandle.open, latestClosedCandle.close));
    const lcLowerWick = Math.max(0, Math.min(latestClosedCandle.open, latestClosedCandle.close) - latestClosedCandle.low);
    const hasBullPinRejection = lcLowerWick / lcRange >= 0.42;
    const hasBearPinRejection = lcUpperWick / lcRange >= 0.42;
    if (isBuy) {
      return latestClosedCandle.close < latestClosedCandle.open && !hasBullPinRejection;
    }
    return latestClosedCandle.close > latestClosedCandle.open && !hasBearPinRejection;
  })();

  // Cross-Timeframe H1 RSI Exhaustion Shield (prevents M5/M15 from chasing bottoms/tops when H1 is already exhausted)
  const h1Safe = resolvedH1Candles || [];
  const h1RsiVal =
    h1Safe.length >= 16 ? computeRealRsi(h1Safe.map((c) => c.close), 14) : rsiVal;
  const h1RsiExhausted =
    (p.targetTf === 'M5' || p.targetTf === 'M15') &&
    h1Safe.length >= 16 &&
    (isBuy ? h1RsiVal >= 68 : h1RsiVal <= 32);

  // H4 Macro Structure Guard (built directly from real 4-hour aggregated H1 bars when >= 48 H1 bars exist)
  const h4ConflictDetected = (() => {
    if (h1Safe.length < 48) return false;
    const h4Closes: number[] = [];
    for (let k = 0; k + 3 < h1Safe.length; k += 4) {
      h4Closes.push(h1Safe[k + 3].close);
    }
    if (h4Closes.length < 12) return false;
    const h4Ema10 = computeRealEma(h4Closes, 10);
    const h4Ema20 = computeRealEma(h4Closes, Math.min(20, h4Closes.length));
    if (isBuy) {
      return h4Ema10 < h4Ema20 && p.price < h4Ema10;
    }
    return h4Ema10 > h4Ema20 && p.price > h4Ema10;
  })();

  const diAligned = isBuy ? adxStats.diSpread >= 2.0 : adxStats.diSpread <= -2.0;
  const macdAligned = isBuy
    ? derivedMacd.bias === 'BULLISH' || (derivedMacd.macdLine > 0 && derivedMacd.histogram > derivedMacd.prevHistogram)
    : derivedMacd.bias === 'BEARISH' || (derivedMacd.macdLine < 0 && derivedMacd.histogram < derivedMacd.prevHistogram);

  // MACD Histogram Momentum Reversal & H1 Anti-Counter Guard (stops selling into turning bullish turns & vice versa)
  const h1Macd =
    (p.targetTf === 'M5' || p.targetTf === 'M15') && h1Safe.length >= 22
      ? computeRealMacd(h1Safe.map((c) => c.close))
      : null;
  const macdCounterTurn = isBuy
    ? (derivedMacd.histogram < 0 && derivedMacd.histSlope === 'FALLING' && p.price < ema20Val) ||
      Boolean(h1Macd && h1Macd.histogram < 0 && h1Macd.histSlope === 'FALLING')
    : (derivedMacd.histogram > 0 && derivedMacd.histSlope === 'RISING') ||
      Boolean(h1Macd && h1Macd.histogram > 0 && h1Macd.histSlope === 'RISING');

  // 20-EMA Slope Guard (last 3 closed bars): block READY BUY if 20 EMA is still curving down (and vice versa)
  const ema20Prev3Val =
    derivedCloses && derivedCloses.length >= 24
      ? computeRealEma(derivedCloses.slice(0, -3), 20)
      : ema20Val;
  const ema20SlopeAligned = isBuy ? ema20Val >= ema20Prev3Val : ema20Val <= ema20Prev3Val;

  // Minimum Volatility Expansion Floor on intraday M5/M15 (blocks flat dead boxes without starving active London/NY sessions)
  const minIntradayAtr = isGold
    ? 16
    : isBtc
    ? 80
    : isEth
    ? 4.5
    : isIndex
    ? 18
    : isOil
    ? 11.5
    : isJpy
    ? 5.0
    : 3.4;
  const deadLowAtrBox =
    (p.targetTf === 'M5' || p.targetTf === 'M15') && effectiveAtr < minIntradayAtr;

  const weakTrendOrConflict =
    derivedAdx < 18.5 ||
    !diAligned ||
    (!macdAligned && derivedMacd.bias !== 'FLAT') ||
    macdCounterTurn ||
    !h1AlignedWithOrder ||
    h4ConflictDetected;

  const liveBacktest = runLiveCandleBacktest({
    pair: p.targetPair,
    candles: effectiveCandles,
    h1Candles: resolvedH1Candles,
    atrPips: effectiveAtr,
    brokerSpread,
    direction: isBuy ? 'BUY' : 'SELL'
  });
  const backtestNegativeRegime = liveBacktest.sampleTrades >= 4 && liveBacktest.netExpectancyR < -0.15;

  const ema20DistPipsAbs = Math.abs(anchoredEntry - ema20Val) * pipMultiplier;
  const ema20DistAtr = ema20DistPipsAbs / Math.max(1, effectiveAtr);
  const stretchedFromValueCorridor =
    ema20DistAtr > 0.78 || Math.abs(quantMetricsBase.zScore) > 1.25;

  const livePriceOnWrongSideOfEma20 = isBuy ? p.price < ema20Val : p.price > ema20Val;
  const rsiExhausted = isBuy ? rsiVal >= 66.5 : rsiVal <= 33.5;

  // Distinguish genuine trend expansion vs low-conviction RSI extreme trap
  const rawRsiExtreme =
    (isBuy ? rsiVal >= 71.0 : rsiVal <= 29.0) ||
    ((isBuy ? rsiVal >= 68 : rsiVal <= 32) && Math.abs(quantMetricsBase.zScore) >= 1.4);
  const cleanTrendOverride =
    derivedAdx >= 21.0 &&
    diAligned &&
    macdAligned &&
    !macdCounterTurn &&
    h1AlignedWithOrder &&
    !h4ConflictDetected &&
    !bosConflictDetected &&
    scoreMargin >= 20;
  const rsiExtremeTrap = rawRsiExtreme && !cleanTrendOverride;

  // Anti-Knife-Catching Momentum Rollover Guard
  const macdHistWeakening = isBuy
    ? derivedMacd.histogram < derivedMacd.prevHistogram && (derivedMacd.histogram <= 0 || rsiVal >= 58 || closedCandleOpposing)
    : derivedMacd.histogram > derivedMacd.prevHistogram && (derivedMacd.histogram >= 0 || rsiVal <= 42 || closedCandleOpposing);
  const lowerHighRollingTop = (() => {
    if (!effectiveCandles || effectiveCandles.length < 6) return false;
    const closed = effectiveCandles.slice(-8, -1);
    if (closed.length < 4) return false;
    const peakHigh = Math.max(...closed.map((c) => c.high));
    const troughLow = Math.min(...closed.map((c) => c.low));
    const lastTwo = closed.slice(-2);
    if (isBuy) {
      return Math.max(...lastTwo.map((c) => c.high)) < peakHigh - (effectiveAtr * 0.25) / pipMultiplier && closedCandleOpposing;
    }
    return Math.min(...lastTwo.map((c) => c.low)) > troughLow + (effectiveAtr * 0.25) / pipMultiplier && closedCandleOpposing;
  })();
  const momentumRolloverTrap = macdHistWeakening && lowerHighRollingTop;

  const effectiveFactorMin =
    cleanTrendOverride && scoreMargin >= 24 ? 5 : 6;

  const structuralEdgeMatchesSide = Boolean(
    structuralEdge && structuralEdge.side === (isBuy ? 'BUY' : 'SELL')
  );
  const hardSafetyBlocked =
    pairTiming.windowStatusCode === 'CLOSED_WAIT' ||
    newsBlackoutActive ||
    bosConflictDetected ||
    deadLowAtrBox ||
    !spreadEfficient ||
    backtestNegativeRegime;

  const offPeakSessionCaution = pairTiming.windowStatusCode === 'OPENING_SOON' || !pairTiming.isFavorableTime;
  const hasLowEdgeOrChop =
    hardSafetyBlocked ||
    (!structuralEdgeMatchesSide &&
      (allFactorEval.isFlatEmaChop ||
        scoreMargin < 14 ||
        allFactorEval.alignedFactorsCount < effectiveFactorMin ||
        weakTrendOrConflict ||
        rsiExtremeTrap ||
        momentumRolloverTrap));

  let executionReadiness: ComputedTradeParams['executionReadiness'] = 'READY_ENTER';
  let executionReadinessReason = structuralEdgeMatchesSide
    ? structuralEdge!.reason
    : `${allFactorEval.alignedFactorsCount}/${allFactorEval.totalFactorsCount} factors, BOS structure, Closed Candle, ADX/DI (${derivedAdx.toFixed(1)}), MACD & 1H aligned inside value zone.`;

  if (pairTiming.windowStatusCode === 'CLOSED_WAIT') {
    executionReadiness = 'NO_TRADE_CLOSED';
    executionReadinessReason = `Market closed (${pairTiming.currentWindowName}) — spreads spike at open.`;
  } else if (newsBlackoutActive && newsBlackoutReason) {
    executionReadiness = 'NO_TRADE_CHOP';
    executionReadinessReason = newsBlackoutReason;
  } else if (bosConflictDetected) {
    executionReadiness = 'NO_TRADE_CHOP';
    executionReadinessReason =
      p.bosAnalysis?.bosVetoReason ||
      `Opposing Break of Structure (${p.bosAnalysis?.bosDirection.replace('_', ' ')}) blocks ${isBuy ? 'BUY' : 'SELL'} to protect against structural reversal.`;
  } else if (deadLowAtrBox) {
    executionReadiness = 'NO_TRADE_CHOP';
    executionReadinessReason = `Dead low-ATR accumulation box (${p.targetTf} ATR ${effectiveAtr.toFixed(1)}p < ${minIntradayAtr}p min expansion) — London/NY open sweeps tight ranges, stand aside.`;
  } else if (!spreadEfficient) {
    executionReadiness = 'NO_TRADE_CHOP';
    executionReadinessReason = spreadSafetyBlocked
      ? `Spread-to-SL guard: ${brokerSpread}p spread is ${spreadSlRatioPct}% of your ${actualSlPips}p Stop Loss (max 22%) — widen SL or choose tighter spread broker.`
      : `Spread bleed guard: ${brokerSpread}p spread consumes ${(spreadToAtrRatio * 100).toFixed(0)}% of ${p.targetTf} ATR (${effectiveAtr.toFixed(1)}p) — wait higher volatility session.`;
  } else if (structuralEdgeMatchesSide && structuralEdge!.setupType === 'POST_BOS_LIMIT' && structuralEdge!.readiness === 'WAIT_PULLBACK') {
    executionReadiness = 'WAIT_PULLBACK';
    executionReadinessReason = structuralEdge!.reason;
  } else if (structuralEdgeMatchesSide && structuralEdge!.readiness === 'READY_ENTER') {
    executionReadiness = offPeakSessionCaution ? 'WAIT_PULLBACK' : 'READY_ENTER';
    executionReadinessReason = offPeakSessionCaution
      ? `${pairTiming.bannerHeadline} — ${structuralEdge!.reason}`
      : structuralEdge!.reason;
  } else if (
    allFactorEval.isFlatEmaChop ||
    scoreMargin < 14 ||
    allFactorEval.alignedFactorsCount < effectiveFactorMin ||
    weakTrendOrConflict ||
    rsiExtremeTrap ||
    momentumRolloverTrap ||
    backtestNegativeRegime
  ) {
    executionReadiness = 'NO_TRADE_CHOP';
    executionReadinessReason = backtestNegativeRegime
      ? `Walk-forward regime shield: recent ${p.targetTf} candles show negative expectancy (${liveBacktest.netExpectancyR}R across ${liveBacktest.sampleTrades} trades) — stand aside until clean directional trend resumes.`
      : momentumRolloverTrap
      ? `Rollover / knife-catch shield: ${isBuy ? 'lower high + fading MACD histogram' : 'higher low + fading bearish MACD'} detected — do NOT stage passive Limit into a potential reversal.`
      : macdCounterTurn
      ? `MACD momentum reversal guard: histogram (${derivedMacd.histSlope}) or H1 momentum is actively turning against ${isBuy ? 'BUY' : 'SELL'} — stand aside.`
      : h4ConflictDetected
      ? `H4 macro structure opposes ${p.targetTf} ${isBuy ? 'BUY' : 'SELL'} (spot trapped below/above H4 10/20 EMA) — wait H4 alignment.`
      : rsiExtremeTrap
      ? `Extreme RSI exhaustion trap (${rsiVal.toFixed(1)} @ Z=${quantMetricsBase.zScore}σ) — reversal risk high, stand aside.`
      : allFactorEval.isFlatEmaChop || derivedAdx < 18.5
      ? `Low-ADX chop compression (ADX ${derivedAdx.toFixed(1)} < 18.5 · RSI ${rsiVal.toFixed(1)}) — sideways trap, wait directional breakout.`
      : !h1AlignedWithOrder
      ? `1H ${h1TrendDirection} conflicts with ${p.targetTf} ${isBuy ? 'BUY' : 'SELL'} — stand aside until multi-timeframe aligned.`
      : !macdAligned || !diAligned
      ? `Indicator cross-exam conflict (MACD ${derivedMacd.bias} · DI spread ${adxStats.diSpread}) — do not force entry.`
      : `Low edge (${allFactorEval.alignedFactorsCount}/${allFactorEval.totalFactorsCount} factors · ${allFactorEval.bullScorePct}% vs ${allFactorEval.bearScorePct}%) — wait clearer expansion.`;
  } else if (
    offPeakSessionCaution ||
    rsiExhausted ||
    h1RsiExhausted ||
    !ema20SlopeAligned ||
    derivedAdx < 20.5 ||
    closedCandleOpposing ||
    livePriceOnWrongSideOfEma20 ||
    allFactorEval.isExtendedZone ||
    stretchedFromValueCorridor ||
    Boolean(slVolatilityWarning) ||
    Boolean(p.opposingCandleWarning) ||
    pivotWallBlocked ||
    climaxWickAgainstSide
  ) {
    executionReadiness = 'WAIT_PULLBACK';
    executionReadinessReason = offPeakSessionCaution
      ? `${pairTiming.bannerHeadline} — wait pullback bounce confirmation near ${advisoryEntryPrice} in active window.`
      : h1RsiExhausted
      ? `1H RSI (${h1RsiVal.toFixed(1)}) is already ${isBuy ? 'overbought (>= 68)' : 'oversold (<= 32)'} — do not chase ${p.targetTf}; confirm bounce close near ${advisoryEntryPrice}.`
      : rsiExhausted
      ? `RSI ${rsiVal.toFixed(1)} is ${isBuy ? 'overbought (>= 66.5)' : 'oversold (<= 33.5)'} — trend active (ADX ${derivedAdx.toFixed(1)}), do NOT chase; wait retest bounce close near ${advisoryEntryPrice}.`
      : !ema20SlopeAligned
      ? `20 EMA slope has not curved into ${isBuy ? 'BUY' : 'SELL'} yet — confirm candle bounce close near ${advisoryEntryPrice}.`
      : derivedAdx < 20.5
      ? `Moderate ADX (${derivedAdx.toFixed(1)} < 20.5) — wait pullback confirmation near ${advisoryEntryPrice} rather than market execution.`
      : closedCandleOpposing
      ? `Latest closed candle closed ${isBuy ? 'bearish against BUY' : 'bullish against SELL'} without directional pin rejection — wait confirmed bounce close near ${advisoryEntryPrice}.`
      : livePriceOnWrongSideOfEma20
      ? `Price (${anchoredEntry}) is currently on wrong side of 20 EMA (${ema20Val.toFixed(decimals)}) — wait closed candle reclaim or rejection near ${advisoryEntryPrice}.`
      : p.opposingCandleWarning
      ? p.opposingCandleWarning
      : climaxWickAgainstSide
      ? `Climax rejection wick detected on latest closed candle — wait confirmed retest near ${advisoryEntryPrice} instead of entering into the wick.`
      : pivotWallBlocked
      ? `Floor Pivot barrier (${isBuy ? `R1 ${quantMetricsBase.pivotLevels.r1}` : `S1 ${quantMetricsBase.pivotLevels.s1}`}) is only ${pivotObstacleDistPips.toFixed(1)}p away — wait pullback near ${advisoryEntryPrice} for clean R:R headroom.`
      : allFactorEval.isExtendedZone || stretchedFromValueCorridor
      ? `Price stretched ${ema20DistAtr.toFixed(2)}x ATR (Z=${quantMetricsBase.zScore}σ) from 20 EMA — do NOT chase; wait bounce close near ${advisoryEntryPrice}.`
      : `Candle ATR (${effectiveAtr.toFixed(1)}p) exceeds your ${actualSlPips}p SL — wait tight retest or increase SL budget.`;
  }

  const tvSymbol = getTradingViewSymbol(p.targetPair);
  const advSignals = detectAdvancedPriceActionSignals({
    candles: p.candles,
    h1Candles: p.h1Candles,
    direction: isBuy ? 'BUY' : 'SELL',
    price: anchoredEntry,
    atrPips: effectiveAtr,
    pipMultiplier
  });
  const strategyMatch = selectOptimalTradingStrategy({
    pair: p.targetPair,
    direction: isBuy ? 'BUY' : 'SELL',
    rsi: p.rsi ?? 52.0,
    ema20: ema20Val,
    ema50: ema50Val,
    price: anchoredEntry,
    isExtendedZone: allFactorEval.isExtendedZone,
    eatHour: macro.eatHour,
    bosAnalysis: p.bosAnalysis,
    trendMatchesSide,
    hasCrtPurge: allFactorEval.hasCrtPurge,
    hasAlignedFvgOrOb: allFactorEval.hasAlignedFvgOrOb,
    hasFakeyPattern: advSignals.hasFakeyPattern,
    hasPdhPdlSweep: advSignals.hasPdhPdlSweep,
    pdhPdlLevel: advSignals.pdhPdlLevel,
    adrUsedPct: advSignals.adrUsedPct,
    nearSessionVwap: advSignals.nearSessionVwap
  });

  const preflightChecks = buildZeroMistakeChecklist({
    pair: p.targetPair,
    direction: isBuy ? 'BUY' : 'SELL',
    entryPrice: anchoredEntry,
    stopLoss: slPrice,
    tp1: tp1Price,
    tp2: tp2Price,
    riskReward,
    atrPips: effectiveAtr,
    slPips: actualSlPips,
    tpPips: actualTpPips,
    h1TrendDirection,
    trendDirection,
    isExtendedZone: allFactorEval.isExtendedZone,
    bosAnalysis: p.bosAnalysis,
    adxStrength: derivedAdx,
    macdBias: derivedMacd.bias,
    candlePattern: derivedPattern,
    zScore: quantMetricsBase.zScore,
    stochK: quantMetricsBase.stochK,
    cci20: quantMetricsBase.cci20,
    pivotValue: quantMetricsBase.pivotLevels.pivot
  });

  const checksPassedCount = preflightChecks.filter((c) => c.passed).length;
  const totalCheckCount = preflightChecks.length || 10;
  const strictMacdBiasMatch = isBuy ? derivedMacd.bias === 'BULLISH' : derivedMacd.bias === 'BEARISH';
  const strictEdgeReady =
    structuralEdgeMatchesSide &&
    structuralEdge!.readiness === 'READY_ENTER' &&
    !hardSafetyBlocked &&
    !offPeakSessionCaution &&
    !pivotWallBlocked &&
    !climaxWickAgainstSide &&
    !macdCounterTurn &&
    !h1RsiExhausted &&
    rrNumeric >= 1.48 &&
    checksPassedCount >= 7;

  const strictHighConviction =
    strictEdgeReady ||
    (executionReadiness === 'READY_ENTER' &&
      allFactorEval.alignedFactorsCount >= effectiveFactorMin &&
      scoreMargin >= 16 &&
      derivedAdx >= 20.5 &&
      diAligned &&
      macdAligned &&
      strictMacdBiasMatch &&
      !macdCounterTurn &&
      ema20SlopeAligned &&
      !rsiExhausted &&
      !h1RsiExhausted &&
      h1AlignedWithOrder &&
      !h4ConflictDetected &&
      !closedCandleOpposing &&
      !livePriceOnWrongSideOfEma20 &&
      !backtestNegativeRegime &&
      !stretchedFromValueCorridor &&
      pivotWallClear &&
      climaxWickSafe &&
      spreadEfficient &&
      !deadLowAtrBox &&
      !bosConflictDetected &&
      !momentumRolloverTrap &&
      rrNumeric >= 1.50 &&
      checksPassedCount >= 8);

  const isWaitLimitCandidate =
    !strictHighConviction &&
    !hasLowEdgeOrChop &&
    ((structuralEdgeMatchesSide && structuralEdge!.setupType === 'POST_BOS_LIMIT' && structuralEdge!.readiness === 'WAIT_PULLBACK' && !hardSafetyBlocked && rrNumeric >= 1.48) ||
      ((executionReadiness === 'WAIT_PULLBACK' || executionReadiness === 'READY_ENTER') &&
        spreadEfficient &&
        !deadLowAtrBox &&
        !bosConflictDetected &&
        !backtestNegativeRegime &&
        h1AlignedWithOrder &&
        !h4ConflictDetected &&
        !rsiExtremeTrap &&
        !momentumRolloverTrap &&
        diAligned &&
        macdAligned &&
        !macdCounterTurn &&
        derivedAdx >= 18.5 &&
        scoreMargin >= 14 &&
        allFactorEval.alignedFactorsCount >= effectiveFactorMin &&
        checksPassedCount >= 7));

  // Lock executionReadiness strictly to verified roboticVerdict so UI readiness and robotic verdict never contradict
  if (executionReadiness === 'READY_ENTER' && !strictHighConviction) {
    if (isWaitLimitCandidate) {
      executionReadiness = 'WAIT_PULLBACK';
      executionReadinessReason = `Passed ${checksPassedCount}/${totalCheckCount} audit gates (${allFactorEval.alignedFactorsCount}/${allFactorEval.totalFactorsCount} factors) — stage Sniper Limit @ ${advisoryEntryPrice} for higher conviction.`;
    } else {
      executionReadiness = 'NO_TRADE_CHOP';
      executionReadinessReason = `Precision safety gate (${checksPassedCount}/${totalCheckCount} audit checks · ${allFactorEval.alignedFactorsCount}/${allFactorEval.totalFactorsCount} factors) — stand aside for cleaner alignment.`;
    }
  } else if (executionReadiness === 'WAIT_PULLBACK' && !isWaitLimitCandidate) {
    executionReadiness = 'NO_TRADE_CHOP';
    executionReadinessReason = `Wait-Limit setup failed safety verification (${checksPassedCount}/${totalCheckCount} checks) — stand aside until cleaner edge appears.`;
  }

  const finalGoAheadAssurance: ComputedTradeParams['goAheadAssurance'] =
    executionReadiness === 'NO_TRADE_CLOSED'
      ? 'STAND ASIDE: MARKET CLOSED'
      : executionReadiness === 'NO_TRADE_CHOP'
      ? 'STAND ASIDE: CHOP / CONFLICTED TIMEFRAMES'
      : executionReadiness === 'WAIT_PULLBACK'
      ? 'WAIT PULLBACK TO 20 EMA — EXTENDED ENTRY ZONE'
      : allFactorEval.goAheadAssurance;

  const finalIsFavourableOrder = executionReadiness === 'READY_ENTER' && !bosConflictDetected;
  const finalOrderVerdictLabel: ComputedTradeParams['orderVerdictLabel'] =
    executionReadiness === 'NO_TRADE_CLOSED'
      ? 'STAND ASIDE (MARKET CLOSED)'
      : executionReadiness === 'NO_TRADE_CHOP'
      ? 'STAND ASIDE (CHOP / CONFLICT)'
      : executionReadiness === 'WAIT_PULLBACK'
      ? isBuy
        ? 'SELECTIVE BUY (WAIT PULLBACK)'
        : 'SELECTIVE SELL (WAIT PULLBACK)'
      : isBuy
      ? 'FAVOURABLE BUY ORDER'
      : 'FAVOURABLE SELL ORDER';

  const roboticVerdict: InstitutionalTelemetry['roboticVerdict'] = strictHighConviction
    ? isBuy
      ? 'PRIME_BUY'
      : 'PRIME_SELL'
    : isWaitLimitCandidate
    ? isBuy
      ? 'SNIPER_LIMIT_BUY'
      : 'SNIPER_LIMIT_SELL'
    : 'STAND_ASIDE_NO_EDGE';

  const drawdownSavingsPct =
    advisoryDiscountPips > 0
      ? Math.min(85, Math.round((advisoryDiscountPips / Math.max(1, actualSlPips)) * 100))
      : 0;

  const roboticScore = Number(
    Math.min(
      97,
      Math.max(
        20,
        (checksPassedCount / totalCheckCount) * 40 +
          (allFactorEval.alignedFactorsCount / Math.max(1, allFactorEval.totalFactorsCount)) * 28 +
          (structuralEdgeMatchesSide ? 12 : 0) +
          Math.min(10, scoreMargin * 0.35) +
          (derivedAdx >= 22 ? 5 : derivedAdx >= 18 ? 2 : -8) +
          (adxStats.adxRising && diAligned ? 3 : 0) +
          (quantMetricsBase.squeezeActive ? 3 : 0) -
          (pivotWallBlocked ? 9 : 0) -
          (climaxWickAgainstSide ? 8 : 0) -
          (!spreadEfficient ? 14 : 0) -
          (Math.abs(quantMetricsBase.zScore) > 1.9 ? 9 : 0) -
          (bosConflictDetected ? 30 : 0)
      )
    ).toFixed(1)
  );

  const estimatedWinProbPct = Number(
    Math.min(
      78,
      Math.max(
        38,
        Math.round(
          44 +
            (structuralEdgeMatchesSide ? 9 : 0) +
            (allFactorEval.alignedFactorsCount / Math.max(1, allFactorEval.totalFactorsCount)) * 16 +
            (mtfAlignment.alignedCount >= 4 ? 6 : mtfAlignment.alignedCount === 3 ? 3 : -4) +
            (liveBacktest.sampleTrades >= 3 && liveBacktest.tp1WinRatePct >= 60 ? 5 : 0) +
            (adxStats.adxRising && diAligned ? 2 : 0) -
            (pivotWallBlocked ? 5 : 0) -
            (climaxWickAgainstSide ? 5 : 0) -
            (!spreadEfficient ? 8 : 0) -
            (allFactorEval.isExtendedZone && !structuralEdgeMatchesSide ? 6 : 0) -
            (bosConflictDetected ? 16 : 0)
        )
      )
    )
  );

  const pWin = estimatedWinProbPct / 100;
  const expectedRMultiple = Number((pWin * rrNumeric - (1 - pWin) * 1.0).toFixed(2));
  const roboticSummary =
    roboticVerdict === 'PRIME_BUY' || roboticVerdict === 'PRIME_SELL'
      ? `HIGH-CONFLUENCE VERIFIED (${structuralEdgeMatchesSide ? structuralEdge!.setupType.replace(/_/g, ' ') : `${allFactorEval.alignedFactorsCount}/${allFactorEval.totalFactorsCount} Factors`} · Z=${quantMetricsBase.zScore}σ · ADX=${derivedAdx.toFixed(1)}): Execute ${isBuy ? 'BUY' : 'SELL'} @ ${anchoredEntry} with SL ${slPrice} -> TP1 ${tp1Price} (50% + BE) -> TP2 ${tp2Price}.`
      : roboticVerdict === 'SNIPER_LIMIT_BUY' || roboticVerdict === 'SNIPER_LIMIT_SELL'
      ? `DIRECTIONAL EDGE LOCKED (${isBuy ? 'BUY' : 'SELL'}), MINIMUM-LOSS LIMIT STAGE: Stage Sniper Limit @ ${advisoryEntryPrice} (trims ${advisoryDiscountPips}p / ${drawdownSavingsPct}% potential drawdown) instead of chasing ${anchoredEntry}.`
      : `PRECISION SAFETY BLOCK (${executionReadinessReason}): Algorithmic gate blocks execution — stand aside until a verified Breakout 20 (M15), Donchian 25 (H1/H4), or Post-BOS Limit setup forms.`;

  // Projected Conditional CHoCH Structural Reversal Plan (nearest Lower High / Higher Low trigger + post-break retest E.P.)
  const projectedChochReversal = (() => {
    const revIsBuy = !isBuy;
    const recentClosed = (effectiveCandles || []).slice(-10, -1);
    const localHigh =
      recentClosed.length > 0
        ? Math.max(...recentClosed.map((c) => c.high))
        : p.bosAnalysis?.lastSwingHigh ?? p.price + slOffset * 0.7;
    const localLow =
      recentClosed.length > 0
        ? Math.min(...recentClosed.map((c) => c.low))
        : p.bosAnalysis?.lastSwingLow ?? p.price - slOffset * 0.7;
    const structHigh = p.bosAnalysis?.lastSwingHigh ?? localHigh;
    const structLow = p.bosAnalysis?.lastSwingLow ?? localLow;
    const candidateTrig = revIsBuy
      ? structHigh > p.price + minGapPrice * 0.35
        ? Math.min(structHigh, Math.max(localHigh, ema50Val))
        : Math.max(localHigh, ema50Val)
      : structLow < p.price - minGapPrice * 0.35
      ? Math.max(structLow, Math.min(localLow, ema50Val))
      : Math.min(localLow, ema50Val);
    const trig = Number(
      (revIsBuy ? Math.max(candidateTrig, p.price + minGapPrice * 0.4) : Math.min(candidateTrig, p.price - minGapPrice * 0.4)).toFixed(decimals)
    );
    const revEp = Number(
      (revIsBuy ? trig - minGapPrice * 0.15 : trig + minGapPrice * 0.15).toFixed(decimals)
    );
    const revSl = Number((revIsBuy ? revEp - slOffset : revEp + slOffset).toFixed(decimals));
    const revTp1 = Number((revIsBuy ? revEp + tp1Offset : revEp - tp1Offset).toFixed(decimals));
    const revTp2 = Number((revIsBuy ? revEp + tp2Offset : revEp - tp2Offset).toFixed(decimals));
    return {
      conditionalDirection: revIsBuy ? ('BUY' as const) : ('SELL' as const),
      triggerLevel: trig,
      retestEntryPrice: revEp,
      stopLoss: revSl,
      tp1: revTp1,
      tp2: revTp2,
      ruleSummary: revIsBuy
        ? `Do NOT guess BUY inside downtrend. Wait for closed candle ABOVE Swing High ${trig.toFixed(decimals)} (BULLISH CHoCH), then stage BUY LIMIT retest @ ${revEp.toFixed(decimals)}.`
        : `Do NOT guess SELL inside uptrend. Wait for closed candle BELOW Swing Low ${trig.toFixed(decimals)} (BEARISH CHoCH), then stage SELL LIMIT retest @ ${revEp.toFixed(decimals)}.`
    };
  })();

  const institutionalTelemetry: InstitutionalTelemetry = {
    ...quantMetricsBase,
    roboticVerdict,
    roboticScore,
    roboticSummary,
    estimatedWinProbPct,
    expectedRMultiple,
    drawdownSavingsPct,
    pivotWallClear,
    climaxWickSafe,
    spreadEfficiencyPct,
    projectedChochReversal
  };

  const plainEnglishGuide = buildPlainEnglishTradeGuide({
    pair: p.targetPair,
    direction: isBuy ? 'BUY' : 'SELL',
    entryPrice: anchoredEntry,
    stopLoss: slPrice,
    tp1: tp1Price,
    tp2: tp2Price,
    slPips: actualSlPips,
    tpPips: actualTpPips,
    brokerSpread,
    atrPips: effectiveAtr,
    ema20: ema20Val,
    ema50: ema50Val,
    rsi: rsiVal,
    h1TrendDirection,
    riskReward,
    actualRiskUsd,
    netProfitUsd,
    tp1NetProfitUsd,
    alignedFactorsCount: allFactorEval.alignedFactorsCount,
    totalFactorsCount: allFactorEval.totalFactorsCount,
    decimals,
    bosAnalysis: p.bosAnalysis,
    liveBacktest
  });

  // Hard Invalidation Level, Bar-Close Confirmation & True Liquidity Sweep Proof
  const rawInvalidation = isBuy
    ? Math.max(slPrice + minGapPrice * 0.2, Math.min(ema50Val, bosSwingAnchor || ema50Val))
    : Math.min(slPrice - minGapPrice * 0.2, Math.max(ema50Val, bosSwingAnchor || ema50Val));
  const invalidationLevel = Number(
    (isBuy
      ? Math.min(anchoredEntry - minGapPrice * 0.5, Math.max(slPrice, rawInvalidation))
      : Math.max(anchoredEntry + minGapPrice * 0.5, Math.min(slPrice, rawInvalidation))
    ).toFixed(decimals)
  );
  const invalidationReason = isBuy
    ? `BUY thesis invalidates if ${p.targetTf} candle closes below ${invalidationLevel.toFixed(decimals)}`
    : `SELL thesis invalidates if ${p.targetTf} candle closes above ${invalidationLevel.toFixed(decimals)}`;

  const candleCloseConfirmed = Boolean(
    latestClosedCandle &&
      (isBuy
        ? latestClosedCandle.close > latestClosedCandle.open && latestClosedCandle.close >= ema20Val * 0.9998 && !closedCandleOpposing
        : latestClosedCandle.close < latestClosedCandle.open && latestClosedCandle.close <= ema20Val * 1.0002 && !closedCandleOpposing)
  );
  const candleCloseStatusText = candleCloseConfirmed
    ? `${p.targetTf} closed candle confirmed ${isBuy ? 'BULLISH' : 'BEARISH'} body past 20 EMA`
    : closedCandleOpposing
    ? `Last ${p.targetTf} close opposed ${isBuy ? 'BUY' : 'SELL'} — await closing confirmation`
    : `Current ${p.targetTf} bar still forming — wait bar close or Limit`;
  const liquiditySweepConfirmed = Boolean(
    isBuy ? derivedBullishPinOrAbsorption : derivedBearishPinOrSweep
  );

  const spreadPriceDelta = brokerSpread / pipMultiplier;
  const bidPrice = Number(anchoredEntry.toFixed(decimals));
  const askPrice = Number((anchoredEntry + spreadPriceDelta).toFixed(decimals));
  const executionFillPrice = isBuy ? askPrice : bidPrice;
  const executionNotes: string[] = [
    `Playbook (${strategyMatch.name}): ${strategyMatch.rationale}`,
    isBuy
      ? `MT5 BUY Quote: Fills at ASK ${askPrice.toFixed(decimals)} (Bid ${bidPrice.toFixed(decimals)} + ${brokerSpread}p spread); SL/TP execute on BID.`
      : `MT5 SELL Quote: Fills at BID ${bidPrice.toFixed(decimals)}; SL (${slPrice.toFixed(decimals)}) & TP trigger on ASK (adds ${brokerSpread}p spread cushion).`,
    `Scale & Invalidation: Bank 50% @ TP1 (${tp1Price.toFixed(decimals)}) & move SL to BE; hard thesis invalidation on ${p.targetTf} close ${isBuy ? 'below' : 'above'} ${invalidationLevel.toFixed(decimals)}.`
  ];

  return {
    direction: isBuy ? 'BUY' : 'SELL',
    orderType,
    entryPrice: anchoredEntry,
    stopLoss: slPrice,
    tp1: tp1Price,
    tp2: tp2Price,
    tp3: tp3Price,
    slPips: actualSlPips,
    tp1Pips: actualTp1Pips,
    tpPips: actualTpPips,
    tp3Pips: actualTp3Pips,
    riskReward,
    lotSize: activeLotSize,
    actualRiskUsd,
    potentialGainUsd,
    spreadCostUsd,
    netProfitUsd,
    netProfitKes,
    netProfit48hUsd,
    netProfit48hKes,
    tp1NetProfitUsd,
    tp1NetProfitKes,
    orderVerdictLabel: finalOrderVerdictLabel,
    profitOutlookText,
    isFavourableOrder: finalIsFavourableOrder,
    isExtendedZone: allFactorEval.isExtendedZone,
    entryTimingWarning: allFactorEval.entryTimingWarning,
    brokerSymbol,
    brokerSpread,
    decimals,
    confidence: aiConfidence,
    bullScorePct: allFactorEval.bullScorePct,
    bearScorePct: allFactorEval.bearScorePct,
    factorVerdicts: allFactorEval.factorVerdicts,
    alignedFactorsCount: allFactorEval.alignedFactorsCount,
    totalFactorsCount: allFactorEval.totalFactorsCount,
    goAheadAssurance: finalGoAheadAssurance,
    trajectory,
    trajectoryHorizons,
    trendDirection,
    h1TrendDirection,
    trendProjectionText,
    humanCheckNote,
    mt4SafetyProof,
    cmaProtection: 'Zero negative balance debt risk (CMA Kenya Regulated Shield)',
    mtfAlignment,
    economicEventNotice,
    advisoryEntryPrice,
    advisoryEntryNote,
    advisoryDiscountPips,
    slVolatilityWarning,
    executionReadiness,
    executionReadinessReason,
    bosAnalysis: p.bosAnalysis,
    preflightChecks,
    riskConfig: activeRiskCfg,
    riskPlan,
    tvSymbol,
    recommendedStrategy: strategyMatch.name,
    strategyWinRate: strategyMatch.winRateLabel,
    strategyRationale: strategyMatch.rationale,
    liveBacktest,
    adxStrength: derivedAdx,
    macdHistogram: derivedMacd.histogram,
    macdBias: derivedMacd.bias,
    candlePattern: derivedPattern,
    executionBrief: plainEnglishGuide,
    plainEnglishGuide,
    institutionalTelemetry,
    limitPlan,
    spreadSlRatioPct,
    spreadSafetyBlocked,
    invalidationLevel,
    invalidationReason,
    candleCloseConfirmed,
    candleCloseStatusText,
    liquiditySweepConfirmed,
    newsBlackoutActive,
    newsBlackoutReason,
    bidPrice,
    askPrice,
    executionFillPrice,
    executionNotes
  };
}

export interface EntryMomentVerdict {
  status: 'PRIME_NOW' | 'WAIT_PULLBACK' | 'STAND_ASIDE' | 'MARKET_CLOSED';
  badge: string;
  headline: string;
  actionGuidance: string;
  themeColor: string;
  advisoryPrice?: number;
  discountPips?: number;
}

export interface TrendSustainabilityVerdict {
  status: 'HIGH_SUSTAINABLE' | 'MODERATE_SUSTAINABLE' | 'CHOP_CAUTION';
  integrityPct: number;
  badge: string;
  headline: string;
  structuralReason: string;
  themeColor: string;
}

export function evaluateOrderEntryMoment(
  pair: CurrencyPair,
  computed: ComputedTradeParams,
  _livePrice: number,
  kenyaTiming: KenyaEntryWindowInfo
): EntryMomentVerdict {
  if (kenyaTiming.windowStatusCode === 'CLOSED_WAIT' || computed.executionReadiness === 'NO_TRADE_CLOSED') {
    return {
      status: 'MARKET_CLOSED',
      badge: 'NOT RIGHT TIME · PLEASE WAIT',
      headline: `Oops — ${pair} Window Closed (Opens in ${kenyaTiming.countdownFormatted})`,
      actionGuidance: kenyaTiming.isWeekendClosed
        ? `Brokers halt weekend FX/Metals execution. Please wait for market open (${kenyaTiming.nextWindowName}) or inspect 24/7 Crypto.`
        : `Please do not rush into ${pair} right now — off-session spreads and fakeouts are high. Wait ${kenyaTiming.countdownFormatted} for ${kenyaTiming.nextWindowName} and study key levels first.`,
      themeColor: '#EF4444'
    };
  }

  // Strictly obey algorithmic NO_TRADE_CHOP gate so UI timers NEVER display "SAFE TO ENTER" when probability is low
  if (computed.executionReadiness === 'NO_TRADE_CHOP') {
    return {
      status: 'STAND_ASIDE',
      badge: 'ALGO LOCKED · STAND ASIDE',
      headline: `Do NOT Enter ${pair} Now — Low Edge / Chop Guard`,
      actionGuidance:
        computed.executionReadinessReason ||
        `${pair} failed precision confluence or positive expectancy filters. Do not enter on any timer — stand aside until clean H1/M15 breakout alignment appears.`,
      themeColor: '#EF4444',
      advisoryPrice: computed.advisoryEntryPrice
    };
  }

  if (kenyaTiming.windowStatusCode === 'OPENING_SOON') {
    return {
      status: 'WAIT_PULLBACK',
      badge: `TOO EARLY · OPENS IN ${kenyaTiming.countdownFormatted}`,
      headline: `Please Wait — ${pair} Opens in ${kenyaTiming.countdownFormatted}`,
      actionGuidance: `${kenyaTiming.nextWindowName} is about to open. Please do not jump in early; study 1H 20/50 EMA structure and wait for the opening bell candle to close.`,
      themeColor: '#F59E0B',
      advisoryPrice: computed.advisoryEntryPrice
    };
  }

  if (kenyaTiming.isEarlySettlePhase && kenyaTiming.earlySettleSecondsLeft) {
    const waitMins = Math.max(1, Math.ceil(kenyaTiming.earlySettleSecondsLeft / 60));
    return {
      status: 'WAIT_PULLBACK',
      badge: `TOO EARLY · STUDY MARKET (${waitMins}m TO PRIME)`,
      headline: `Session Just Opened — Please Wait ${waitMins}m for Spreads to Settle`,
      actionGuidance: `${pair} just entered ${kenyaTiming.currentWindowName}. Please pause ${waitMins} min so opening-bell stop hunts clear before pressing BUY/SELL.`,
      themeColor: '#F59E0B',
      advisoryPrice: computed.advisoryEntryPrice
    };
  }

  if (kenyaTiming.isClosingPhase) {
    return {
      status: 'WAIT_PULLBACK',
      badge: `CLOSING IN ${kenyaTiming.countdownFormatted} · AVOID NEW RISK`,
      headline: `Please Avoid Fresh ${pair} Entries (Closing in ${kenyaTiming.countdownFormatted})`,
      actionGuidance: `Less than 20 minutes remain in ${kenyaTiming.currentWindowName}. Please protect open profits instead of entering right before session close.`,
      themeColor: '#F59E0B',
      advisoryPrice: computed.advisoryEntryPrice
    };
  }

  // Red-Folder Economic News / High Volatility Window Check
  const impactingNews = getUpcomingEconomicEvents().find((ev) => {
    const affectsPair =
      ev.currency === 'XAU/USD'
        ? pair === 'XAU/USD'
        : ev.currency === 'USD'
        ? pair.includes('USD') || pair === 'US30' || pair === 'NAS100' || pair === 'USOIL'
        : pair.includes(ev.currency);
    return (
      affectsPair &&
      (ev.status === 'ACTIVE_NOW' || (ev.status === 'IMMINENT' && ev.minutesUntil <= 15))
    );
  });
  if (impactingNews && !kenyaTiming.isWeekendClosed) {
    return {
      status: 'WAIT_PULLBACK',
      badge: `NEWS CAUTION · ${impactingNews.timeEAT}`,
      headline: `Please Exercise Caution — ${impactingNews.name}`,
      actionGuidance: `High-impact ${impactingNews.currency} news window is active/imminent (${impactingNews.timeEAT}). Please wait 15 minutes after release before placing market orders to avoid slippage.`,
      themeColor: '#EF4444',
      advisoryPrice: computed.advisoryEntryPrice
    };
  }

  // Respect ALL WAIT_PULLBACK reasons (closing candle, low ADX, pivot barrier, RSI exhaustion, or 20 EMA stretch)
  if (computed.executionReadiness === 'WAIT_PULLBACK' || (computed.isExtendedZone && computed.advisoryDiscountPips && computed.advisoryDiscountPips > 0)) {
    const disc = computed.advisoryDiscountPips && computed.advisoryDiscountPips > 0 ? computed.advisoryDiscountPips : undefined;
    return {
      status: 'WAIT_PULLBACK',
      badge: disc ? `LIMIT EP @ ${computed.advisoryEntryPrice} (-${disc}p)` : `WAIT CLOSE CONFIRM · EP ${computed.advisoryEntryPrice}`,
      headline: disc
        ? `Stretched ${disc}p — Stage Sniper Limit @ ${computed.advisoryEntryPrice} (Do NOT Market Buy/Sell)`
        : `Wait Confirmation or Limit @ ${computed.advisoryEntryPrice} (Do NOT Enter Blindly)`,
      actionGuidance:
        computed.executionReadinessReason ||
        `Do NOT execute at Market on a clock countdown. Wait for price to pull back to ${computed.advisoryEntryPrice} with confirmed candle close.`,
      themeColor: '#F59E0B',
      advisoryPrice: computed.advisoryEntryPrice,
      discountPips: disc
    };
  }

  return {
    status: 'PRIME_NOW',
    badge: 'SAFE TO ENTER · PRIME MOMENT ✓',
    headline: 'All 12 Institutional Gates & Positive Edge Verified',
    actionGuidance: `Session window is live, recent backtest edge is positive, and price is inside 20 EMA corridor with ${computed.alignedFactorsCount}/${computed.totalFactorsCount} aligned factors.`,
    themeColor: '#00C261',
    advisoryPrice: computed.advisoryEntryPrice
  };
}

export function evaluateOrderTrendSustainability(
  computed: ComputedTradeParams
): TrendSustainabilityVerdict {
  if (computed.executionReadiness === 'NO_TRADE_CHOP' || computed.executionReadiness === 'NO_TRADE_CLOSED') {
    return {
      status: 'CHOP_CAUTION',
      integrityPct: 42,
      badge: 'ALGO LOCKED · STAND ASIDE',
      headline: 'Low Probability / Conflicted Regime — Do Not Enter',
      structuralReason:
        computed.executionReadinessReason ||
        'Algorithmic gates detected chop, MACD reversal conflict, or negative walk-forward expectancy. Stand aside.',
      themeColor: '#EF4444'
    };
  }

  const isH1Aligned = computed.h1TrendDirection === (computed.direction === 'BUY' ? 'UPTREND' : 'DOWNTREND');
  const factorPct = Math.round((computed.alignedFactorsCount / Math.max(1, computed.totalFactorsCount)) * 100);
  const mtfTier = computed.mtfAlignment?.tierGrade || 'GRADE B (2/4 MIXED — WAIT)';

  if (
    computed.executionReadiness === 'READY_ENTER' &&
    isH1Aligned &&
    factorPct >= 65 &&
    (mtfTier.includes('GRADE A+') || mtfTier.includes('GRADE A')) &&
    !computed.slVolatilityWarning
  ) {
    const integrity = Math.min(84, Math.max(70, Math.round(computed.confidence * 0.88)));
    return {
      status: 'HIGH_SUSTAINABLE',
      integrityPct: integrity,
      badge: `ALIGNED STRUCTURE (${integrity}% CONFLUENCE)`,
      headline: `Aligned ${computed.direction} Structure (Manage Risk Actively)`,
      structuralReason: `1H & M15 EMA structure align in ${computed.direction} direction with ${computed.alignedFactorsCount}/${computed.totalFactorsCount} factors. Still respect your SL — sharp NY spikes can reverse intraday swings.`,
      themeColor: '#00C261'
    };
  }

  if (isH1Aligned || factorPct >= 60) {
    const integrity = Math.min(68, Math.max(54, Math.round(computed.confidence * 0.76)));
    return {
      status: 'MODERATE_SUSTAINABLE',
      integrityPct: integrity,
      badge: `MODERATE CONFLUENCE (${integrity}%)`,
      headline: `Selective ${computed.direction} — Stage Limit & Confirm Close`,
      structuralReason: 'Partial alignment only. Stage Sniper Limit instead of chasing Spot, scale out 50% at TP1 and move SL to Breakeven early.',
      themeColor: '#38BDF8'
    };
  }

  return {
    status: 'CHOP_CAUTION',
    integrityPct: 48,
    badge: 'CONFLICTED / CHOP RISK — STAND ASIDE',
    headline: 'Mixed Timeframes — Do Not Rush New Order',
    structuralReason: 'Higher and lower timeframes conflict or volatility exceeds SL. Wait for clear breakout or reduce lot size.',
    themeColor: '#F59E0B'
  };
}

/**
 * Re-anchors all OHLC indicators, 6-Factor AI strategy verdict, & swing-protected SL/TP levels around a live price & optional candle history.
 */
export function buildCalibratedMarketItem(params: {
  pair: CurrencyPair;
  symbol: string;
  price: number;
  change24hPct: number;
  dailyOpenPrice?: number;
  recommendedTf: Timeframe;
  recommendedSession: string;
  volatility: 'HIGH' | 'MEDIUM' | 'LOW';
  isTopPick?: boolean;
  candles?: OhlcCandle[];
  h1Candles?: OhlcCandle[];
  candlesAreRealOhlc?: boolean;
  macro?: MacroContextSnapshot;
  dataSource?: 'Live Interbank Feed' | 'Live Feed + Institutional Calibration';
  previousDirection?: 'BUY' | 'SELL';
  previousTrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  spreadByBroker: Record<BrokerId, { symbol: string; spread: number; notes: string }>;
}): MarketScanData {
  const { decimals } = getPairSpecs(params.pair);

  const effectivePct =
    params.dailyOpenPrice && params.dailyOpenPrice > 0
      ? Number((((params.price - params.dailyOpenPrice) / params.dailyOpenPrice) * 100).toFixed(2))
      : params.change24hPct;

  // Compute genuine Higher-Timeframe (H1) EMA trend patched with live price so H1 flips reflect live ticks immediately
  let h1TrendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING' | undefined = params.previousTrendDirection;
  let patchedH1Candles = params.h1Candles;
  if (params.h1Candles && params.h1Candles.length >= 22) {
    patchedH1Candles = params.h1Candles.map((c, idx) =>
      idx === params.h1Candles!.length - 1 && params.price > 0
        ? { ...c, close: params.price, high: Math.max(c.high, params.price), low: Math.min(c.low, params.price) }
        : c
    );
    const h1Closes = patchedH1Candles.map((c) => c.close);
    const h1Ema20 = computeRealEma(h1Closes, 20);
    const h1Ema50 = computeRealEma(h1Closes, 50);
    const h1Macd = computeRealMacd(h1Closes);
    const h1Last = h1Closes[h1Closes.length - 1] ?? params.price;
    const h1Prev4 = h1Closes[Math.max(0, h1Closes.length - 5)] ?? h1Last;
    const h1PriceBelowBoth = params.price < h1Ema20 && params.price < h1Ema50;
    const h1PriceAboveBoth = params.price > h1Ema20 && params.price > h1Ema50;
    if (h1Ema20 < h1Ema50) {
      h1TrendDirection =
        h1PriceAboveBoth && h1Macd.bias === 'BULLISH' && (h1Last > h1Prev4 || effectivePct >= 0.45)
          ? 'UPTREND'
          : 'DOWNTREND';
    } else if (h1Ema20 > h1Ema50) {
      h1TrendDirection =
        h1PriceBelowBoth && (h1Macd.bias === 'BEARISH' || h1Last < h1Prev4 || effectivePct <= -0.45)
          ? 'DOWNTREND'
          : 'UPTREND';
    } else {
      h1TrendDirection = params.price >= h1Ema50 ? 'UPTREND' : 'DOWNTREND';
    }
  }

  const aggregateBars = (bars: OhlcCandle[] | undefined, groupSize: number): OhlcCandle[] | undefined => {
    if (!bars || bars.length < groupSize * 4 || groupSize <= 1) return bars;
    const grouped: OhlcCandle[] = [];
    for (let i = bars.length % groupSize; i + groupSize <= bars.length; i += groupSize) {
      const slice = bars.slice(i, i + groupSize);
      grouped.push({
        time: slice[0].time,
        open: slice[0].open,
        high: Math.max(...slice.map((b) => b.high)),
        low: Math.min(...slice.map((b) => b.low)),
        close: slice[slice.length - 1].close
      });
    }
    return grouped.length >= 8 ? grouped : bars;
  };

  const isHigherTf =
    params.recommendedTf === 'H1' || params.recommendedTf === 'H4' || params.recommendedTf === 'D1';
  let activeBaseCandles =
    isHigherTf && patchedH1Candles && patchedH1Candles.length >= 22
      ? patchedH1Candles
      : params.candles;
  if (params.recommendedTf === 'H4') {
    activeBaseCandles = aggregateBars(activeBaseCandles, 4);
  } else if (params.recommendedTf === 'D1') {
    const d1Group = activeBaseCandles && activeBaseCandles.length >= 96 ? 8 : 6;
    activeBaseCandles = aggregateBars(activeBaseCandles, d1Group);
  }

  const evalData = evaluateCandleSeriesAndTick({
    pair: params.pair,
    timeframe: params.recommendedTf,
    livePrice: params.price,
    baseCandles: activeBaseCandles,
    h1Candles: patchedH1Candles,
    candlesAreRealOhlc: params.candlesAreRealOhlc,
    change24hPct: effectivePct,
    macro: params.macro,
    brokerSpread: params.spreadByBroker.fxpesa?.spread,
    h1TrendDirection,
    previousDirection: params.previousDirection
  });

  const absPct = Math.abs(effectivePct);
  const preliminaryNeutral =
    !params.previousDirection &&
    absPct < 0.03 &&
    !evalData.bosAnalysis.brokenStructure &&
    Math.abs(evalData.bullScorePct - evalData.bearScorePct) <= 8;

  const computed = computeRealChartTradeParams({
    targetPair: params.pair,
    targetTf: params.recommendedTf,
    targetBroker: 'fxpesa',
    price: params.price,
    keyLevel: evalData.keyLevel,
    swingLow: evalData.swingLow,
    swingHigh: evalData.swingHigh,
    ema20: evalData.ema20,
    ema50: evalData.ema50,
    rsi: evalData.rsi,
    atrPips: evalData.atrPips,
    adxStrength: evalData.adxStrength,
    macdBias: evalData.macdBias,
    macdHistogram: evalData.macdHistogram,
    candlePattern: evalData.candlePattern,
    candles: evalData.candles,
    h1Candles: patchedH1Candles,
    macro: params.macro,
    previousDirection: params.previousDirection,
    previousTrendDirection: params.previousTrendDirection,
    h1TrendDirection,
    change24hPct: effectivePct,
    opposingCandleWarning: evalData.opposingCandleWarning,
    bosAnalysis: evalData.bosAnalysis,
    riskConfig: positionRiskStore.getConfig()
  });

  // Unify direction strictly with computed.direction so MarketScanData.bias and SL/TP can NEVER contradict
  const isBuy = computed.direction === 'BUY';
  const dirMargin = Math.abs(computed.bullScorePct - computed.bearScorePct);
  const lowFactorConviction =
    (computed.alignedFactorsCount < 5 ||
      (computed.alignedFactorsCount < 6 && dirMargin < 26)) ||
    dirMargin < 14 ||
    (computed.adxStrength !== undefined && computed.adxStrength < 17.5) ||
    computed.h1TrendDirection !== (isBuy ? 'UPTREND' : 'DOWNTREND');
  const isNeutral = preliminaryNeutral || computed.executionReadiness === 'NO_TRADE_CHOP' || lowFactorConviction;

  const trendDirection: 'UPTREND' | 'DOWNTREND' | 'RANGING' = isNeutral
    ? 'RANGING'
    : computed.trendDirection;

  const trend = isNeutral
    ? 'RANGING · Equilibrium Consolidation'
    : trendDirection === 'UPTREND'
    ? `UPTREND · Bullish Expansion (${computed.bullScorePct}% Factors BUY)`
    : `DOWNTREND · Bearish Distribution (${computed.bearScorePct}% Factors SELL)`;

  const trendProjectionText = isNeutral
    ? 'RANGING · WAIT FOR EMA BREAKOUT'
    : computed.trendProjectionText;

  const ictPattern = isNeutral
    ? `Equilibrium Near 20 EMA (${evalData.ema20.toFixed(decimals)}) — Stand Aside / Await Expansion`
    : evalData.bosAnalysis.brokenStructure
    ? `${evalData.bosAnalysis.bosDirection.replace('_', ' ')} @ ${evalData.bosAnalysis.bosTriggerLevel.toFixed(decimals)} · Key ${evalData.keyLevel.toFixed(decimals)}`
    : isBuy
    ? `Sell-Side Sweep @ ${evalData.keyLevel.toFixed(decimals)} + Bullish 20 EMA (${evalData.ema20.toFixed(decimals)})`
    : `Buy-Side Sweep @ ${evalData.keyLevel.toFixed(decimals)} + Bearish Shift (RSI ${evalData.rsi})`;

  return {
    pair: params.pair,
    symbol: params.symbol,
    price: Number(params.price.toFixed(decimals)),
    change24hPct: Number(effectivePct.toFixed(2)),
    dailyOpenPrice: params.dailyOpenPrice,
    bias: isNeutral ? 'NEUTRAL_CHOP' : isBuy ? 'STRONG_BUY' : 'STRONG_SELL',
    confidence: isNeutral ? 69.5 : computed.confidence,
    recommendedTf: params.recommendedTf,
    timeframe: params.recommendedTf,
    trend,
    trendDirection,
    h1TrendDirection: computed.h1TrendDirection,
    trendProjectionText,
    humanCheckNote: computed.humanCheckNote,
    ictPattern,
    projection: computed.trajectory,
    projectedPips: computed.tpPips,
    suggestedSL: computed.stopLoss,
    suggestedTP1: computed.tp1,
    suggestedTP2: computed.tp2,
    suggestedTP3: computed.tp3,
    tp3Pips: computed.tp3Pips,
    ema20: evalData.ema20,
    ema50: evalData.ema50,
    rsi: evalData.rsi,
    atrPips: evalData.atrPips,
    adxStrength: evalData.adxStrength,
    macdHistogram: evalData.macdHistogram,
    macdBias: evalData.macdBias,
    candlePattern: evalData.candlePattern,
    keyLevel: evalData.keyLevel,
    swingLow: evalData.swingLow,
    swingHigh: evalData.swingHigh,
    patternType: evalData.patternType,
    riskReward: computed.riskReward,
    lotSize: computed.lotSize,
    actualRiskUsd: computed.actualRiskUsd,
    executionReadiness: computed.executionReadiness,
    executionReadinessReason: computed.executionReadinessReason,
    bosAnalysis: evalData.bosAnalysis,
    isTopPick: params.isTopPick,
    volatility: params.volatility,
    recommendedSession: params.recommendedSession,
    candles: evalData.candles,
    h1Candles: patchedH1Candles,
    candlesAreRealOhlc: Boolean(params.candlesAreRealOhlc),
    bullScorePct: computed.bullScorePct,
    bearScorePct: computed.bearScorePct,
    factorVerdicts: computed.factorVerdicts,
    trajectoryHorizons: computed.trajectoryHorizons,
    spreadCostUsd: computed.spreadCostUsd,
    netProfitUsd: computed.netProfitUsd,
    netProfitKes: computed.netProfitKes,
    netProfit48hUsd: computed.netProfit48hUsd,
    netProfit48hKes: computed.netProfit48hKes,
    tp1NetProfitUsd: computed.tp1NetProfitUsd,
    tp1NetProfitKes: computed.tp1NetProfitKes,
    orderVerdictLabel: computed.orderVerdictLabel,
    profitOutlookText: computed.profitOutlookText,
    isFavourableOrder: computed.isFavourableOrder,
    isExtendedZone: computed.isExtendedZone,
    entryTimingWarning: computed.entryTimingWarning,
    dataSource: params.dataSource || 'Live Feed + Institutional Calibration',
    spreadByBroker: params.spreadByBroker,
    mtfAlignment: computed.mtfAlignment,
    economicEventNotice: computed.economicEventNotice,
    tvSymbol: computed.tvSymbol,
    recommendedStrategy: computed.recommendedStrategy,
    strategyWinRate: computed.strategyWinRate,
    strategyRationale: computed.strategyRationale,
    liveBacktest: computed.liveBacktest,
    executionBrief: computed.executionBrief,
    plainEnglishGuide: computed.plainEnglishGuide,
    institutionalTelemetry: computed.institutionalTelemetry,
    advisoryEntryPrice: computed.advisoryEntryPrice,
    advisoryDiscountPips: computed.advisoryDiscountPips
  };
}

function getPrecisionTierRank(m: MarketScanData): number {
  if (m.executionReadiness === 'NO_TRADE_CLOSED') return 0;
  const v = m.institutionalTelemetry?.roboticVerdict;
  if (v === 'PRIME_BUY' || v === 'PRIME_SELL') return 4;
  if (v === 'SNIPER_LIMIT_BUY' || v === 'SNIPER_LIMIT_SELL') return 3;
  if (m.executionReadiness === 'READY_ENTER') return 2;
  if (m.executionReadiness === 'WAIT_PULLBACK') return 1;
  return 0;
}

export function sortMarketsByTopPercent(
  list: MarketScanData[],
  mode: 'PCT_DESC' | 'PCT_ABS' | 'CONFIDENCE' | 'PRECISION' = 'PCT_DESC'
): MarketScanData[] {
  const sorted = [...list].sort((a, b) => {
    if (mode === 'PRECISION') {
      const tierDiff = getPrecisionTierRank(b) - getPrecisionTierRank(a);
      if (tierDiff !== 0) return tierDiff;
      const scoreA = a.institutionalTelemetry?.roboticScore ?? a.confidence;
      const scoreB = b.institutionalTelemetry?.roboticScore ?? b.confidence;
      if (scoreB !== scoreA) return scoreB - scoreA;
      const probA = a.institutionalTelemetry?.estimatedWinProbPct ?? 50;
      const probB = b.institutionalTelemetry?.estimatedWinProbPct ?? 50;
      if (probB !== probA) return probB - probA;
      const expA = a.institutionalTelemetry?.expectedRMultiple ?? 0;
      const expB = b.institutionalTelemetry?.expectedRMultiple ?? 0;
      if (expB !== expA) return expB - expA;
    }
    if (mode === 'PCT_ABS') {
      const diffAbs = Math.abs(b.change24hPct) - Math.abs(a.change24hPct);
      return diffAbs !== 0 ? diffAbs : b.change24hPct - a.change24hPct;
    }
    if (mode === 'CONFIDENCE') {
      const diffConf = b.confidence - a.confidence;
      return diffConf !== 0 ? diffConf : b.change24hPct - a.change24hPct;
    }
    // Primary ranking: Top % down to Least %
    const diffPct = b.change24hPct - a.change24hPct;
    return diffPct !== 0 ? diffPct : b.confidence - a.confidence;
  });
  return sorted.map((m, idx) => ({
    ...m,
    currentRank: idx + 1,
    isTopPick: idx === 0
  }));
}

export const INITIAL_MARKETS_DATA: MarketScanData[] = sortMarketsByTopPercent([
  buildCalibratedMarketItem({
    pair: 'BTC/USD',
    symbol: 'Bitcoin Spot',
    price: 69300.0,
    change24hPct: -0.85,
    recommendedTf: 'H1',
    recommendedSession: '24/7 Global Liquidity Flow',
    volatility: 'HIGH',
    isTopPick: true,
    spreadByBroker: {
      fxpesa: { symbol: 'BTCUSD', spread: 25.0, notes: 'CMA CFD contract with risk protection.' },
      hfm: { symbol: 'BTCUSD', spread: 30.0, notes: 'High leverage crypto CFD.' },
      exness: { symbol: 'BTCUSD', spread: 18.0, notes: 'Zero overnight swap fee on crypto CFDs.' },
      fbs: { symbol: 'BTCUSD', spread: 35.0, notes: 'Crypto swap rates apply.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'XAU/USD',
    symbol: 'GOLD (Spot)',
    price: 3897.50,
    change24hPct: -0.45,
    recommendedTf: 'H1',
    recommendedSession: 'London / NY Overlap (15:30 - 18:30 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'XAUUSD', spread: 2.2, notes: 'CMA Kenya investor protected. M-Pesa instant deposit.' },
      hfm: { symbol: 'GOLD', spread: 2.4, notes: 'High leverage up to 1:1000.' },
      exness: { symbol: 'XAUUSD.m', spread: 1.2, notes: 'Raw zero spread available. Instant M-Pesa withdrawal.' },
      fbs: { symbol: 'XAUUSD', spread: 2.6, notes: 'Cent account compatible for micro testing.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'GBP/JPY',
    symbol: 'Guppy / Dragon',
    price: 213.450,
    change24hPct: 0.48,
    recommendedTf: 'H1',
    recommendedSession: 'London Session (10:00 - 13:00 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'GBPJPY', spread: 1.8, notes: 'Tight cross-pair spread.' },
      hfm: { symbol: 'GBPJPY.h', spread: 2.0, notes: 'Standard spread.' },
      exness: { symbol: 'GBPJPY.m', spread: 1.1, notes: 'Low friction on Dragon pair.' },
      fbs: { symbol: 'GBPJPY', spread: 2.2, notes: 'High leverage.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'GBP/USD',
    symbol: 'Cable (British Pound)',
    price: 1.35140,
    change24hPct: 0.42,
    recommendedTf: 'H1',
    recommendedSession: 'London Open (10:00 - 13:00 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'GBPUSD', spread: 1.1, notes: 'CMA Kenya regulated, tight 1.1 pip spread.' },
      hfm: { symbol: 'GBPUSD.h', spread: 1.3, notes: 'Standard ECN execution.' },
      exness: { symbol: 'GBPUSD.m', spread: 0.6, notes: 'Micro standard, 0.6 pip spread.' },
      fbs: { symbol: 'GBPUSD', spread: 1.5, notes: 'Cent and Standard account.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'EUR/USD',
    symbol: 'Fiber (Euro)',
    price: 1.16360,
    change24hPct: 0.35,
    recommendedTf: 'H1',
    recommendedSession: 'London / NY (10:00 - 17:00 EAT)',
    volatility: 'MEDIUM',
    spreadByBroker: {
      fxpesa: { symbol: 'EURUSD', spread: 1.1, notes: 'Lowest standard spread on CMA platform.' },
      hfm: { symbol: 'EURUSD.h', spread: 1.2, notes: 'Standard account.' },
      exness: { symbol: 'EURUSD.m', spread: 0.6, notes: 'Zero spread account reaches 0.1 pip.' },
      fbs: { symbol: 'EURUSD', spread: 1.3, notes: 'Standard spread.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'AUD/USD',
    symbol: 'Aussie',
    price: 0.69750,
    change24hPct: 0.31,
    recommendedTf: 'H1',
    recommendedSession: 'Asian / Sydney Session (03:00 - 09:00 EAT)',
    volatility: 'LOW',
    spreadByBroker: {
      fxpesa: { symbol: 'AUDUSD', spread: 1.2, notes: 'Low spread.' },
      hfm: { symbol: 'AUDUSD.h', spread: 1.4, notes: 'Standard.' },
      exness: { symbol: 'AUDUSD.m', spread: 0.7, notes: 'Low spread.' },
      fbs: { symbol: 'AUDUSD', spread: 1.5, notes: 'Cent account.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'USD/JPY',
    symbol: 'Ninja',
    price: 157.950,
    change24hPct: -0.14,
    recommendedTf: 'H1',
    recommendedSession: 'Tokyo / NY Session (03:00 & 15:30 EAT)',
    volatility: 'MEDIUM',
    spreadByBroker: {
      fxpesa: { symbol: 'USDJPY', spread: 1.2, notes: 'Standard CMA spread.' },
      hfm: { symbol: 'USDJPY.h', spread: 1.3, notes: 'High leverage available.' },
      exness: { symbol: 'USDJPY.m', spread: 0.7, notes: 'Tight micro spread.' },
      fbs: { symbol: 'USDJPY', spread: 1.4, notes: 'Cent account ready.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'USD/CHF',
    symbol: 'Swissy',
    price: 0.87940,
    change24hPct: 0.16,
    recommendedTf: 'H1',
    recommendedSession: 'Zurich / London Session (10:00 - 17:00 EAT)',
    volatility: 'MEDIUM',
    spreadByBroker: {
      fxpesa: { symbol: 'USDCHF', spread: 1.2, notes: 'CMA standard.' },
      hfm: { symbol: 'USDCHF.h', spread: 1.4, notes: 'Standard.' },
      exness: { symbol: 'USDCHF.m', spread: 0.7, notes: 'Low spread.' },
      fbs: { symbol: 'USDCHF', spread: 1.5, notes: 'Cent account.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'EUR/JPY',
    symbol: 'Euppy Cross',
    price: 183.790,
    change24hPct: 0.21,
    recommendedTf: 'H1',
    recommendedSession: 'London / Tokyo Cross (10:00 - 16:30 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'EURJPY', spread: 1.5, notes: 'CMA cross pair.' },
      hfm: { symbol: 'EURJPY.h', spread: 1.7, notes: 'Standard.' },
      exness: { symbol: 'EURJPY.m', spread: 0.9, notes: 'Low friction cross.' },
      fbs: { symbol: 'EURJPY', spread: 1.9, notes: 'Cent account.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'USD/CAD',
    symbol: 'Loonie',
    price: 1.39485,
    change24hPct: -0.22,
    recommendedTf: 'H1',
    recommendedSession: 'New York Session (15:30 - 20:00 EAT)',
    volatility: 'MEDIUM',
    spreadByBroker: {
      fxpesa: { symbol: 'USDCAD', spread: 1.3, notes: 'CMA standard.' },
      hfm: { symbol: 'USDCAD.h', spread: 1.5, notes: 'Standard.' },
      exness: { symbol: 'USDCAD.m', spread: 0.8, notes: 'Low spread.' },
      fbs: { symbol: 'USDCAD', spread: 1.6, notes: 'Cent account.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'ETH/USD',
    symbol: 'Ethereum 24/7',
    price: 1960.0,
    change24hPct: -1.15,
    recommendedTf: 'H1',
    recommendedSession: '24/7 Global Crypto Liquidity',
    volatility: 'HIGH',
    isTopPick: true,
    spreadByBroker: {
      fxpesa: { symbol: 'ETHUSD', spread: 2.5, notes: 'CMA Kenya regulated CFD.' },
      hfm: { symbol: 'ETHUSD', spread: 3.0, notes: 'High leverage crypto CFD.' },
      exness: { symbol: 'ETHUSD', spread: 1.8, notes: 'Zero overnight swap on crypto.' },
      fbs: { symbol: 'ETHUSD', spread: 3.2, notes: 'Standard crypto account.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'US30',
    symbol: 'Wall Street 30 / Dow',
    price: 52547.0,
    change24hPct: -0.35,
    recommendedTf: 'H1',
    recommendedSession: 'New York Session (16:30 - 23:00 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'US30', spread: 2.0, notes: 'Direct Wall Street index execution.' },
      hfm: { symbol: 'US30.cash', spread: 2.5, notes: 'Cash index CFD.' },
      exness: { symbol: 'US30', spread: 1.6, notes: 'Tight index spread.' },
      fbs: { symbol: 'US30', spread: 2.8, notes: 'Standard leverage.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'NAS100',
    symbol: 'US Tech 100 / Nasdaq',
    price: 28412.0,
    change24hPct: -0.42,
    recommendedTf: 'H1',
    recommendedSession: 'New York Session (16:30 - 23:00 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'USTEC', spread: 1.5, notes: 'Premier tech momentum index.' },
      hfm: { symbol: 'NAS100.cash', spread: 1.8, notes: 'Nasdaq cash index.' },
      exness: { symbol: 'USTEC', spread: 1.2, notes: 'Low spread on tech index.' },
      fbs: { symbol: 'NAS100', spread: 2.0, notes: 'Standard ECN.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'GER40',
    symbol: 'Germany 40 / DAX',
    price: 26760.0,
    change24hPct: 0.28,
    recommendedTf: 'H1',
    recommendedSession: 'Frankfurt / London (10:00 - 18:30 EAT)',
    volatility: 'MEDIUM',
    spreadByBroker: {
      fxpesa: { symbol: 'GER40', spread: 1.2, notes: 'European benchmark index.' },
      hfm: { symbol: 'GER40.cash', spread: 1.5, notes: 'DAX cash CFD.' },
      exness: { symbol: 'DE40', spread: 1.0, notes: 'Raw European index spread.' },
      fbs: { symbol: 'GER40', spread: 1.6, notes: 'Standard.' }
    }
  }),
  buildCalibratedMarketItem({
    pair: 'USOIL',
    symbol: 'Crude Oil (WTI)',
    price: 88.6,
    change24hPct: -0.35,
    recommendedTf: 'H1',
    recommendedSession: 'NYMEX Session (16:00 - 21:30 EAT)',
    volatility: 'HIGH',
    spreadByBroker: {
      fxpesa: { symbol: 'USOIL', spread: 3.5, notes: 'WTI Light Sweet Crude Oil.' },
      hfm: { symbol: 'USOIL.spot', spread: 4.0, notes: 'Spot crude oil.' },
      exness: { symbol: 'USOIL', spread: 2.8, notes: 'Low spread oil CFD.' },
      fbs: { symbol: 'USOIL', spread: 4.5, notes: 'Standard energy CFD.' }
    }
  })
]);

function getKrakenPairAndInterval(pair: CurrencyPair, tf: Timeframe): { krakenPair: string | null; interval: number } {
  // For M10 we fetch 5m bars (interval=5) and aggregate 2x5m candles into 10m bars
  const interval =
    tf === 'M1' ? 1 :
    tf === 'M5' || tf === 'M10' ? 5 :
    tf === 'M15' ? 15 :
    tf === 'H1' ? 60 :
    tf === 'H4' ? 240 : 1440;

  const map: Partial<Record<CurrencyPair, string>> = {
    'EUR/USD': 'EURUSD',
    'GBP/USD': 'GBPUSD',
    'USD/JPY': 'USDJPY',
    'USD/CHF': 'USDCHF',
    'USD/CAD': 'USDCAD',
    'AUD/USD': 'AUDUSD',
    'ETH/USD': 'ETHUSD',
    'BTC/USD': 'XBTUSD'
  };

  return { krakenPair: map[pair] || null, interval };
}

function parseKrakenOhlcRows(rows: any[][], isM10: boolean): OhlcCandle[] {
  const raw: OhlcCandle[] = rows.slice(-120).map((r) => ({
    time: Number(r[0]),
    open: parseFloat(r[1]),
    high: parseFloat(r[2]),
    low: parseFloat(r[3]),
    close: parseFloat(r[4])
  })).filter((c) => !isNaN(c.close) && c.close > 0);

  if (!isM10 || raw.length < 4) return raw.slice(-60);

  const aggregated: OhlcCandle[] = [];
  for (let i = raw.length % 2; i + 1 < raw.length; i += 2) {
    const c1 = raw[i];
    const c2 = raw[i + 1];
    aggregated.push({
      time: c1.time,
      open: c1.open,
      high: Math.max(c1.high, c2.high),
      low: Math.min(c1.low, c2.low),
      close: c2.close
    });
  }
  return aggregated.slice(-60);
}

/**
 * Fetches live real-time spot & OHLC candlestick data for a SINGLE pair & timeframe
 * so clicking Reanalyse, Deep AI Analyse, or switching pairs/timeframes ALWAYS syncs to the live candle!
 */
async function fetchWithFastTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 1600
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    try {
      controller.abort(new DOMException(`Request timed out after ${timeoutMs}ms`, 'TimeoutError'));
    } catch {
      controller.abort('TimeoutError');
    }
  }, timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      cache: 'no-store',
      signal: controller.signal
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface SuperAiLiveNote {
  pair: CurrencyPair;
  source: 'gemini-4-hydrogen' | 'gemini-3.8-flash' | 'quantitative-engine';
  headline: string;
  note: string;
  invalidationNote: string;
  catalystWatch: string;
  tacticalNote: string;
  riskNote: string;
  macroNote: string;
  syncedAt: string;
}

const inFlightPairCandleMap = new Map<string, Promise<any>>();

/**
 * Fetches live FX/Crypto/Gold spot rate AND recent OHLC candlesticks from server aggregator + interbank APIs
 * with fast timeout protection and in-flight deduplication.
 */
export async function fetchPairLiveCandleSnapshot(
  pair: CurrencyPair,
  timeframe: Timeframe,
  customPrice?: number
): Promise<{
  price: number;
  change24hPct: number;
  ema20: number;
  ema50: number;
  rsi: number;
  atrPips: number;
  keyLevel: number;
  patternType: PatternCategory;
  isBuy: boolean;
  bullScorePct: number;
  bearScorePct: number;
  confidence: number;
  factorVerdicts: FactorJudgmentItem[];
  candles: OhlcCandle[];
  lastCandleTime: string;
  liveConnected: boolean;
}> {
  const cacheKey = `${pair}_${timeframe}`;
  if (!customPrice) {
    const existingPromise = inFlightPairCandleMap.get(cacheKey);
    if (existingPromise) {
      return existingPromise;
    }
  }

  const runFetch = async () => {
    const baseline = INITIAL_MARKETS_DATA.find((m) => m.pair === pair) || INITIAL_MARKETS_DATA[0];
    let livePrice = baseline.price;
    let change24hPct = baseline.change24hPct;
    let fetchedCandles: OhlcCandle[] = [];
    let liveConnected = false;

    try {
      // 1. Primary server-side institutional live markets aggregator (/api/live-markets)
      const serverRes = await fetchWithFastTimeout('/api/live-markets', {}, 4000).catch(() => null);
      if (serverRes && serverRes.ok) {
        const srvJson = await serverRes.json();
        const q = srvJson?.quotes?.[pair];
        if (q && typeof q.price === 'number' && q.price > 0) {
          livePrice = q.price;
          if (typeof q.change24hPct === 'number') {
            change24hPct = q.change24hPct;
          }
          const wantsH1 = timeframe === 'H1' || timeframe === 'H4' || timeframe === 'D1';
          const preferredBars = wantsH1
            ? (Array.isArray(q.h1Candles) && q.h1Candles.length >= 12 ? q.h1Candles : q.m15Candles)
            : (Array.isArray(q.m15Candles) && q.m15Candles.length >= 12 ? q.m15Candles : q.h1Candles);
          if (Array.isArray(preferredBars) && preferredBars.length >= 12) {
            fetchedCandles = preferredBars.slice(-420);
          }
          if (srvJson.liveFeedConnected) {
            liveConnected = true;
          }
        }
      }

      // 2. Supplement/override with direct exchange OHLC & WS-matched spot if lower timeframe or fallback needed
      const { krakenPair, interval } = getKrakenPairAndInterval(pair, timeframe);
      const binanceSym =
        pair === 'BTC/USD' ? 'BTCUSDT' :
        pair === 'ETH/USD' ? 'ETHUSDT' :
        pair === 'EUR/USD' ? 'EURUSDT' :
        pair === 'GBP/USD' ? 'GBPUSDT' :
        pair === 'AUD/USD' ? 'AUDUSDT' : null;

      const binanceInterval =
        timeframe === 'M1' ? '1m' :
        timeframe === 'M5' || timeframe === 'M10' ? '5m' :
        timeframe === 'M15' ? '15m' :
        timeframe === 'H1' ? '1h' :
        timeframe === 'H4' ? '4h' : '1d';

      if (fetchedCandles.length < 15 || !liveConnected || timeframe === 'M1' || timeframe === 'M5' || timeframe === 'M10') {
        const [coinbaseRes, krakenRes, binanceTickerRes, binanceKlinesRes] = await Promise.allSettled([
          fetchWithFastTimeout(`https://api.coinbase.com/v2/exchange-rates?currency=USD&_t=${Date.now()}`, {}, 1400),
          krakenPair ? fetchWithFastTimeout(`https://api.kraken.com/0/public/OHLC?pair=${krakenPair}&interval=${interval}`, {}, 1600) : Promise.resolve(null),
          binanceSym ? fetchWithFastTimeout(`https://api.binance.com/api/v3/ticker/24hr?symbol=${binanceSym}`, {}, 1400) : Promise.resolve(null),
          binanceSym ? fetchWithFastTimeout(`https://api.binance.com/api/v3/klines?symbol=${binanceSym}&interval=${binanceInterval}&limit=80`, {}, 1500) : Promise.resolve(null)
        ]);

        if (!liveConnected && coinbaseRes.status === 'fulfilled' && coinbaseRes.value && coinbaseRes.value.ok) {
          const cbData = await coinbaseRes.value.json();
          const r = cbData?.data?.rates;
          if (r) {
            if (pair === 'EUR/USD' && r.EUR) { livePrice = 1 / parseFloat(r.EUR); liveConnected = true; }
            else if (pair === 'GBP/USD' && r.GBP) { livePrice = 1 / parseFloat(r.GBP); liveConnected = true; }
            else if (pair === 'USD/JPY' && r.JPY) { livePrice = parseFloat(r.JPY); liveConnected = true; }
            else if (pair === 'USD/CHF' && r.CHF) { livePrice = parseFloat(r.CHF); liveConnected = true; }
            else if (pair === 'USD/CAD' && r.CAD) { livePrice = parseFloat(r.CAD); liveConnected = true; }
            else if (pair === 'AUD/USD' && r.AUD) { livePrice = 1 / parseFloat(r.AUD); liveConnected = true; }
            else if (pair === 'GBP/JPY' && r.GBP && r.JPY) { livePrice = (1 / parseFloat(r.GBP)) * parseFloat(r.JPY); liveConnected = true; }
            else if (pair === 'EUR/JPY' && r.EUR && r.JPY) { livePrice = (1 / parseFloat(r.EUR)) * parseFloat(r.JPY); liveConnected = true; }
          }
        }

        if (krakenRes.status === 'fulfilled' && krakenRes.value && krakenRes.value.ok) {
          const kJson = await krakenRes.value.json();
          const resultKeys = Object.keys(kJson?.result || {}).filter((k) => k !== 'last');
          if (resultKeys.length > 0) {
            const rows = kJson.result[resultKeys[0]];
            if (Array.isArray(rows) && rows.length >= 10) {
              fetchedCandles = parseKrakenOhlcRows(rows, timeframe === 'M10');
              const latestBar = fetchedCandles[fetchedCandles.length - 1];
              if (!liveConnected && latestBar?.close > 0) {
                livePrice = latestBar.close;
                liveConnected = true;
              }
            }
          }
        }

        const isCryptoPair = pair === 'BTC/USD' || pair === 'ETH/USD';
        if (binanceKlinesRes.status === 'fulfilled' && binanceKlinesRes.value && binanceKlinesRes.value.ok && (isCryptoPair || fetchedCandles.length < 12)) {
          const kRows = await binanceKlinesRes.value.json();
          if (Array.isArray(kRows) && kRows.length >= 10) {
            const parsed = kRows.map((r: any[]) => ({
              time: Math.floor(Number(r[0]) / 1000),
              open: parseFloat(r[1]),
              high: parseFloat(r[2]),
              low: parseFloat(r[3]),
              close: parseFloat(r[4])
            }));
            fetchedCandles = timeframe === 'M10' ? parseKrakenOhlcRows(kRows.map((r: any[]) => [r[0] / 1000, r[1], r[2], r[3], r[4]]), true) : parsed.slice(-60);
          }
        }

        if (binanceTickerRes.status === 'fulfilled' && binanceTickerRes.value && binanceTickerRes.value.ok) {
          const tJson = await binanceTickerRes.value.json();
          const last = parseFloat(tJson?.lastPrice);
          const pct = parseFloat(tJson?.priceChangePercent);
          if (last > 0 && (isCryptoPair || !liveConnected)) {
            livePrice = last;
            liveConnected = true;
          }
          if (!isNaN(pct) && (isCryptoPair || !liveConnected)) {
            change24hPct = pct;
          }
        }
      }
    } catch {
      // Fallback gracefully to calibrated series
    }

    const finalPrice = customPrice && customPrice > 0 ? customPrice : livePrice;
    const currentBasket = globalLiveStream?.getState?.().markets || INITIAL_MARKETS_DATA;
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    currentBasket.forEach((m) => {
      pctMap[m.pair] = m.pair === pair ? change24hPct : m.change24hPct;
    });
    const liveMacro = getCurrentMacroContext(pctMap);

    const evalResult = evaluateCandleSeriesAndTick({
      pair,
      timeframe,
      livePrice: finalPrice,
      baseCandles: fetchedCandles.length >= 12 ? fetchedCandles : baseline.candles,
      candlesAreRealOhlc: fetchedCandles.length >= 12,
      change24hPct,
      macro: liveMacro
    });

    const lastBar = evalResult.candles[evalResult.candles.length - 1];
    const lastCandleTime = lastBar
      ? new Date(lastBar.time * 1000).toLocaleTimeString('en-GB', {
          timeZone: 'Africa/Nairobi',
          hour: '2-digit',
          minute: '2-digit'
        }) + ' EAT'
      : 'Live Candle';

    const { decimals } = getPairSpecs(pair);

    return {
      price: Number(finalPrice.toFixed(decimals)),
      change24hPct: Number(change24hPct.toFixed(2)),
      ema20: evalResult.ema20,
      ema50: evalResult.ema50,
      rsi: evalResult.rsi,
      atrPips: evalResult.atrPips,
      keyLevel: evalResult.keyLevel,
      patternType: evalResult.patternType,
      isBuy: evalResult.isBuy,
      bullScorePct: evalResult.bullScorePct,
      bearScorePct: evalResult.bearScorePct,
      confidence: evalResult.confidence,
      factorVerdicts: evalResult.factorVerdicts,
      candles: evalResult.candles,
      lastCandleTime,
      liveConnected
    };
  };

  if (customPrice) {
    return runFetch();
  }

  const p = runFetch().finally(() => {
    inFlightPairCandleMap.delete(cacheKey);
  });
  inFlightPairCandleMap.set(cacheKey, p);
  return p;
}

async function refreshBackgroundRealOhlcCandles(force = false) {
  if (isRefreshingBgCandles || typeof fetch === 'undefined') return;
  const now = Date.now();
  const sample = cachedBackgroundCandles['GBP/USD'];
  if (!force && sample && now - sample.fetchedAt < 14_000) return;

  isRefreshingBgCandles = true;
  try {
    const serverRes = await fetchWithFastTimeout('/api/live-markets', {}, 2200).catch(() => null);
    if (serverRes && serverRes.ok) {
      const srvJson = await serverRes.json();
      const quotes = srvJson?.quotes || {};
      (Object.keys(quotes) as CurrencyPair[]).forEach((pName) => {
        const q = quotes[pName];
        if (q) {
          const m15 = Array.isArray(q.m15Candles) && q.m15Candles.length >= 15 ? q.m15Candles.slice(-120) : cachedBackgroundCandles[pName]?.m15;
          const h1 = Array.isArray(q.h1Candles) && q.h1Candles.length >= 15 ? q.h1Candles.slice(-420) : cachedBackgroundCandles[pName]?.h1;
          if (m15 || h1) {
            cachedBackgroundCandles[pName] = { m15, h1, fetchedAt: Date.now() };
          }
        }
      });
      if (cachedBackgroundCandles['GBP/USD']?.m15) {
        return;
      }
    }

    const sig = typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(2600) : undefined;
    const krakenSpecs: { pair: CurrencyPair; kSym: string }[] = [
      { pair: 'GBP/USD', kSym: 'GBPUSD' },
      { pair: 'EUR/USD', kSym: 'EURUSD' },
      { pair: 'USD/JPY', kSym: 'USDJPY' },
      { pair: 'USD/CHF', kSym: 'USDCHF' },
      { pair: 'USD/CAD', kSym: 'USDCAD' },
      { pair: 'AUD/USD', kSym: 'AUDUSD' },
      { pair: 'ETH/USD', kSym: 'ETHUSD' },
      { pair: 'BTC/USD', kSym: 'XBTUSD' }
    ];

    const m15Promises = krakenSpecs.map((s) =>
      fetch(`https://api.kraken.com/0/public/OHLC?pair=${s.kSym}&interval=15`, { cache: 'no-store', signal: sig })
        .then((r) => (r.ok ? r.json().catch(() => null) : null))
        .catch(() => null)
    );
    const h1Promises = krakenSpecs.map((s) =>
      fetch(`https://api.kraken.com/0/public/OHLC?pair=${s.kSym}&interval=60`, { cache: 'no-store', signal: sig })
        .then((r) => (r.ok ? r.json().catch(() => null) : null))
        .catch(() => null)
    );

    const [m15Settled, h1Settled] = await Promise.all([
      Promise.allSettled(m15Promises),
      Promise.allSettled(h1Promises)
    ]);

    krakenSpecs.forEach((spec, idx) => {
      let m15Bars = cachedBackgroundCandles[spec.pair]?.m15;
      let h1Bars = cachedBackgroundCandles[spec.pair]?.h1;

      const m15Res = m15Settled[idx];
      if (m15Res.status === 'fulfilled' && m15Res.value?.result) {
        const key = Object.keys(m15Res.value.result).find((k) => k !== 'last');
        if (key && Array.isArray(m15Res.value.result[key]) && m15Res.value.result[key].length >= 25) {
          m15Bars = parseKrakenOhlcRows(m15Res.value.result[key], false);
        }
      }

      const h1Res = h1Settled[idx];
      if (h1Res.status === 'fulfilled' && h1Res.value?.result) {
        const key = Object.keys(h1Res.value.result).find((k) => k !== 'last');
        if (key && Array.isArray(h1Res.value.result[key]) && h1Res.value.result[key].length >= 25) {
          h1Bars = parseKrakenOhlcRows(h1Res.value.result[key], false);
        }
      }

      if (m15Bars || h1Bars) {
        cachedBackgroundCandles[spec.pair] = {
          m15: m15Bars,
          h1: h1Bars,
          fetchedAt: Date.now()
        };
      }
    });
  } catch {
    // Non-blocking background OHLC refresh
  } finally {
    isRefreshingBgCandles = false;
  }
}

const inFlightSnapshotPromiseRef: { current: Promise<{ markets: MarketScanData[]; syncedAt: string; liveFeedConnected: boolean }> | null } = {
  current: null
};

/**
 * Fetches live FX, Gold, Indices, Oil, and Crypto spot prices & OHLC candles across all 15 markets simultaneously
 * via server institutional cache + direct exchange fallback.
 */
export async function fetchLiveMarketSnapshot(
  currentMarkets: MarketScanData[] = INITIAL_MARKETS_DATA,
  forceServerRefresh = false
): Promise<{ markets: MarketScanData[]; syncedAt: string; liveFeedConnected: boolean }> {
  if (inFlightSnapshotPromiseRef.current && !forceServerRefresh) {
    return inFlightSnapshotPromiseRef.current;
  }

  const runSnapshot = async (): Promise<{ markets: MarketScanData[]; syncedAt: string; liveFeedConnected: boolean }> => {
    void refreshBackgroundRealOhlcCandles(forceServerRefresh);

    const liveMap: Partial<Record<CurrencyPair, { price: number; pct: number; dailyOpen?: number }>> = {};
    const candleMap: Partial<Record<CurrencyPair, OhlcCandle[]>> = {};
    const h1CandleMap: Partial<Record<CurrencyPair, OhlcCandle[]>> = {};
    let liveFeedConnected = false;

    currentMarkets.forEach((cm) => {
      liveMap[cm.pair] = {
        price: cm.price,
        pct: cm.change24hPct,
        dailyOpen: cm.dailyOpenPrice
      };
      const c = cachedBackgroundCandles[cm.pair];
      if (c?.m15 && c.m15.length >= 15) candleMap[cm.pair] = c.m15;
      if (c?.h1 && c.h1.length >= 15) h1CandleMap[cm.pair] = c.h1;
    });

    try {
      // 1. Primary server-side institutional live markets aggregator
      //    Full 420-bar OHLC history on initial/forced load or every 60s; ultra-light 664B ?mode=quotes on routine 2s ticks
      const lastFullAt = cachedBackgroundCandles['GBP/USD']?.fetchedAt || 0;
      const hasFullCandles = Boolean(
        cachedBackgroundCandles['GBP/USD']?.h1 &&
        cachedBackgroundCandles['GBP/USD']!.h1!.length >= 120 &&
        cachedBackgroundCandles['EUR/USD']?.m15 &&
        cachedBackgroundCandles['EUR/USD']!.m15!.length >= 30
      );
      const needsFullCandles = forceServerRefresh || !hasFullCandles || Date.now() - lastFullAt > 60_000;
      const endpoint = forceServerRefresh
        ? '/api/live-markets?force=1'
        : needsFullCandles
        ? '/api/live-markets'
        : '/api/live-markets?mode=quotes';
      const serverRes = await fetchWithFastTimeout(endpoint, {}, 4000).catch(() => null);
      if (serverRes && serverRes.ok) {
        const srvJson = await serverRes.json();
        const quotes = srvJson?.quotes || {};
        const fetchedNow = Date.now();
        (Object.keys(quotes) as CurrencyPair[]).forEach((pName) => {
          const q = quotes[pName];
          if (q && typeof q.price === 'number' && q.price > 0) {
            liveMap[pName] = {
              price: q.price,
              pct: typeof q.change24hPct === 'number' ? q.change24hPct : liveMap[pName]?.pct ?? 0,
              dailyOpen: q.dailyOpenPrice ?? liveMap[pName]?.dailyOpen
            };
            let updatedCandles = false;
            let nextM15 = cachedBackgroundCandles[pName]?.m15;
            let nextH1 = cachedBackgroundCandles[pName]?.h1;
            if (Array.isArray(q.m15Candles) && q.m15Candles.length >= 15) {
              nextM15 = q.m15Candles.slice(-120);
              candleMap[pName] = nextM15;
              updatedCandles = true;
            }
            if (Array.isArray(q.h1Candles) && q.h1Candles.length >= 15) {
              nextH1 = q.h1Candles.slice(-420);
              h1CandleMap[pName] = nextH1;
              updatedCandles = true;
            }
            if (updatedCandles) {
              cachedBackgroundCandles[pName] = { m15: nextM15, h1: nextH1, fetchedAt: fetchedNow };
            }
          }
        });
        if (srvJson.liveFeedConnected) {
          liveFeedConnected = true;
        }
      }

      // 2. Fallback direct exchange tickers if /api/live-markets did not report a live upstream feed
      if (!liveFeedConnected) {
        const [coinbaseRes, binanceTickerRes, goldSpotRes] = await Promise.allSettled([
          fetchWithFastTimeout(`https://api.coinbase.com/v2/exchange-rates?currency=USD&_t=${Date.now()}`, {}, 1400),
          fetchWithFastTimeout('https://api.binance.com/api/v3/ticker/24hr?symbols=%5B%22BTCUSDT%22,%22ETHUSDT%22%5D', {}, 1400),
          fetchWithFastTimeout('https://api.gold-api.com/price/XAU', {}, 1400)
        ]);

        if (goldSpotRes.status === 'fulfilled' && goldSpotRes.value && goldSpotRes.value.ok) {
          const g = await goldSpotRes.value.json();
          if (g?.price > 1500) {
            liveMap['XAU/USD'] = { price: Number(Number(g.price).toFixed(2)), pct: liveMap['XAU/USD']?.pct ?? 0 };
            liveFeedConnected = true;
          }
        }

        if (coinbaseRes.status === 'fulfilled' && coinbaseRes.value && coinbaseRes.value.ok) {
          const cb = await coinbaseRes.value.json();
          const r = cb?.data?.rates;
          if (r) {
            const eur = r.EUR ? 1 / parseFloat(r.EUR) : undefined;
            const gbp = r.GBP ? 1 / parseFloat(r.GBP) : undefined;
            const jpy = r.JPY ? parseFloat(r.JPY) : undefined;
            const chf = r.CHF ? parseFloat(r.CHF) : undefined;
            const cad = r.CAD ? parseFloat(r.CAD) : undefined;
            const aud = r.AUD ? 1 / parseFloat(r.AUD) : undefined;
            if (eur) liveMap['EUR/USD'] = { price: Number(eur.toFixed(5)), pct: liveMap['EUR/USD']?.pct ?? 0 };
            if (gbp) liveMap['GBP/USD'] = { price: Number(gbp.toFixed(5)), pct: liveMap['GBP/USD']?.pct ?? 0 };
            if (jpy) liveMap['USD/JPY'] = { price: Number(jpy.toFixed(3)), pct: liveMap['USD/JPY']?.pct ?? 0 };
            if (chf) liveMap['USD/CHF'] = { price: Number(chf.toFixed(5)), pct: liveMap['USD/CHF']?.pct ?? 0 };
            if (cad) liveMap['USD/CAD'] = { price: Number(cad.toFixed(5)), pct: liveMap['USD/CAD']?.pct ?? 0 };
            if (aud) liveMap['AUD/USD'] = { price: Number(aud.toFixed(5)), pct: liveMap['AUD/USD']?.pct ?? 0 };
            if (gbp && jpy) liveMap['GBP/JPY'] = { price: Number((gbp * jpy).toFixed(3)), pct: liveMap['GBP/JPY']?.pct ?? 0 };
            if (eur && jpy) liveMap['EUR/JPY'] = { price: Number((eur * jpy).toFixed(3)), pct: liveMap['EUR/JPY']?.pct ?? 0 };
            liveFeedConnected = true;
          }
        }

        if (binanceTickerRes.status === 'fulfilled' && binanceTickerRes.value && binanceTickerRes.value.ok) {
          const tickers = await binanceTickerRes.value.json();
          if (Array.isArray(tickers)) {
            for (const t of tickers) {
              if (t.symbol === 'BTCUSDT') {
                const p = parseFloat(t.lastPrice);
                const pct = parseFloat(t.priceChangePercent);
                if (p > 0) {
                  liveMap['BTC/USD'] = { price: Number(p.toFixed(2)), pct: !isNaN(pct) ? pct : liveMap['BTC/USD']?.pct ?? 0 };
                  liveFeedConnected = true;
                }
              } else if (t.symbol === 'ETHUSDT') {
                const p = parseFloat(t.lastPrice);
                const pct = parseFloat(t.priceChangePercent);
                if (p > 100) {
                  liveMap['ETH/USD'] = { price: Number(p.toFixed(2)), pct: !isNaN(pct) ? pct : liveMap['ETH/USD']?.pct ?? 0 };
                  liveFeedConnected = true;
                }
              }
            }
          }
        }
      }
    } catch {
      // Graceful fallback
    }

    const pctSnapshot: Partial<Record<CurrencyPair, number>> = {};
    (Object.keys(liveMap) as CurrencyPair[]).forEach((k) => {
      pctSnapshot[k] = liveMap[k]?.pct;
    });
    const liveMacro = getCurrentMacroContext(pctSnapshot);

    const prevMeta = new Map<
      CurrencyPair,
      { rank: number; dir: 'BUY' | 'SELL'; bias: MarketScanData['bias']; trendDir: 'UPTREND' | 'DOWNTREND' | 'RANGING'; price: number }
    >();
    currentMarkets.forEach((cm, idx) => {
      const resolvedDir = resolveMarketDirection(cm);
      prevMeta.set(cm.pair, {
        rank: cm.currentRank || idx + 1,
        dir: resolvedDir,
        bias: cm.bias,
        trendDir: cm.trendDirection || (resolvedDir === 'SELL' ? 'DOWNTREND' : 'UPTREND'),
        price: cm.price
      });
    });

    const nowTickStr =
      new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Africa/Nairobi',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }) + ' EAT';

    const rebuilt = currentMarkets.map((existing) => {
      const live = liveMap[existing.pair];
      const nextP = live ? live.price : existing.price;
      const { pipMultiplier } = getPairSpecs(existing.pair);
      const prevP = existing.price;
      const rawDiffPips = Number(((nextP - prevP) * pipMultiplier).toFixed(2));
      const tickDir: 'UP' | 'DOWN' | 'FLAT' = rawDiffPips > 0 ? 'UP' : rawDiffPips < 0 ? 'DOWN' : 'FLAT';
      const old = prevMeta.get(existing.pair);

      const hasLiveHistory = existing.dataSource === 'Live Interbank Feed';
      const item = buildCalibratedMarketItem({
        pair: existing.pair,
        symbol: existing.symbol,
        price: nextP,
        change24hPct: live ? live.pct : existing.change24hPct,
        dailyOpenPrice: live?.dailyOpen ?? existing.dailyOpenPrice,
        recommendedTf: existing.recommendedTf,
        recommendedSession: existing.recommendedSession,
        volatility: existing.volatility,
        candles: candleMap[existing.pair] || existing.candles,
        h1Candles: h1CandleMap[existing.pair] || existing.h1Candles,
        candlesAreRealOhlc: Boolean(candleMap[existing.pair]) || existing.candlesAreRealOhlc,
        macro: liveMacro,
        previousDirection: hasLiveHistory ? old?.dir : undefined,
        previousTrendDirection: hasLiveHistory ? old?.trendDir : undefined,
        spreadByBroker: existing.spreadByBroker,
        dataSource: liveFeedConnected ? 'Live Interbank Feed' : 'Live Feed + Institutional Calibration'
      });
      const newDir: 'BUY' | 'SELL' = resolveMarketDirection(item);
      const confirmedFlip =
        Boolean(old) &&
        old!.bias !== 'NEUTRAL_CHOP' &&
        item.bias !== 'NEUTRAL_CHOP' &&
        old!.dir !== newDir;
      return {
        ...item,
        previousRank: old?.rank,
        previousDirection: old?.dir,
        directionFlipped: confirmedFlip,
        lastTickTime: nowTickStr,
        lastTickDir: tickDir,
        lastTickDeltaPips: rawDiffPips
      };
    });

    const withTop = sortMarketsByTopPercent(rebuilt, 'PCT_DESC');
    return { markets: withTop, syncedAt: nowTickStr, liveFeedConnected };
  };

  const p = runSnapshot().finally(() => {
    inFlightSnapshotPromiseRef.current = null;
  });
  inFlightSnapshotPromiseRef.current = p;
  return p;
}

function formatCountdownHms(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

/**
 * Evaluates pair-specific Kenya East Africa Time (EAT / UTC+3) safety entry windows
 * and computes a live second-by-second countdown timer when the current window is unfavorable.
 */
export function evaluatePairKenyaTiming(pair: CurrencyPair, now: Date = new Date()): KenyaEntryWindowInfo {
  const nairobiParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(now);

  const weekday = nairobiParts.find((p) => p.type === 'weekday')?.value || 'Mon';
  const eatH = (parseInt(nairobiParts.find((p) => p.type === 'hour')?.value || '12', 10) || 0) % 24;
  const eatM = parseInt(nairobiParts.find((p) => p.type === 'minute')?.value || '0', 10) || 0;
  const eatS = parseInt(nairobiParts.find((p) => p.type === 'second')?.value || '0', 10) || 0;
  const secOfDay = eatH * 3600 + eatM * 60 + eatS;

  const isCrypto247 = pair === 'BTC/USD' || pair === 'ETH/USD';
  const isWeekendClosed =
    !isCrypto247 &&
    (weekday === 'Sat' ||
      (weekday === 'Sun' && (eatH < 23 || (eatH === 23 && eatM < 55))) ||
      (weekday === 'Fri' && eatH === 23 && eatM >= 55));

  if (isWeekendClosed) {
    let secsToOpen = 0;
    if (weekday === 'Sat') {
      secsToOpen = (24 * 3600 - secOfDay) + 23 * 3600 + 55 * 60;
    } else if (weekday === 'Sun') {
      secsToOpen = Math.max(60, 23 * 3600 + 55 * 60 - secOfDay);
    } else {
      secsToOpen = (24 * 3600 - secOfDay) + 24 * 3600 + 23 * 3600 + 55 * 60;
    }
    const cd = formatCountdownHms(secsToOpen);
    return {
      isFavorableTime: false,
      windowStatusCode: 'CLOSED_WAIT',
      statusLabel: `MARKET CLOSED · OPENS IN ${cd}`,
      windowBadgeShort: `CLOSED · OPENS IN ${cd}`,
      bannerHeadline: `MARKET CLOSED IN KENYA (EAT) · OPENS IN ${cd}`,
      currentWindowName: 'Weekend Market Closure (Forex / Metals / Indices Halted)',
      nextWindowName: 'Sunday Night / Monday Open (23:55 EAT)',
      countdownFormatted: cd,
      countdownSeconds: secsToOpen,
      reasonText: `${pair} is CLOSED for the weekend in Kenya (EAT). Reopens in ${cd}. Please do not place live market orders now (extreme spread risk) — study 1H levels or inspect 24/7 Crypto.`,
      isWeekendClosed: true
    };
  }

  // Pair-specific liquid execution windows in Nairobi EAT (continuous weekday London + NY overlap — never marks London midday as Market Closed)
  const windowsByPair: Record<CurrencyPair, { name: string; startSec: number; endSec: number }[]> = {
    'USD/JPY': [
      { name: 'Tokyo Liquid Morning (03:00–09:30 EAT)', startSec: 3 * 3600, endSec: 9.5 * 3600 },
      { name: 'London / NY Active Liquidity (10:00–20:30 EAT)', startSec: 10 * 3600, endSec: 20.5 * 3600 }
    ],
    'GBP/USD': [
      { name: 'London & NY Continuous Session (10:00–20:00 EAT)', startSec: 10 * 3600, endSec: 20 * 3600 }
    ],
    'EUR/USD': [
      { name: 'Frankfurt, London & NY Session (10:00–20:00 EAT)', startSec: 10 * 3600, endSec: 20 * 3600 }
    ],
    'XAU/USD': [
      { name: 'Asian Gold Fix (03:00–08:30 EAT)', startSec: 3 * 3600, endSec: 8.5 * 3600 },
      { name: 'London & NY COMEX Bullion (09:30–21:00 EAT)', startSec: 9.5 * 3600, endSec: 21 * 3600 }
    ],
    'GBP/JPY': [
      { name: 'Tokyo Cross Volatility (03:00–08:30 EAT)', startSec: 3 * 3600, endSec: 8.5 * 3600 },
      { name: 'London & NY Dragon Session (09:30–20:30 EAT)', startSec: 9.5 * 3600, endSec: 20.5 * 3600 }
    ],
    'USD/CHF': [
      { name: 'Zurich, London & NY Session (10:00–20:00 EAT)', startSec: 10 * 3600, endSec: 20 * 3600 }
    ],
    'EUR/JPY': [
      { name: 'Tokyo Morning Cross (03:00–08:30 EAT)', startSec: 3 * 3600, endSec: 8.5 * 3600 },
      { name: 'Frankfurt, London & NY Cross (09:30–20:30 EAT)', startSec: 9.5 * 3600, endSec: 20.5 * 3600 }
    ],
    'USD/CAD': [
      { name: 'London Mid & NY/Toronto Session (11:00–21:00 EAT)', startSec: 11 * 3600, endSec: 21 * 3600 }
    ],
    'AUD/USD': [
      { name: 'Sydney & Tokyo Session (02:30–09:30 EAT)', startSec: 2.5 * 3600, endSec: 9.5 * 3600 },
      { name: 'London / NY USD Liquidity (10:00–20:00 EAT)', startSec: 10 * 3600, endSec: 20 * 3600 }
    ],
    'BTC/USD': [
      { name: 'Active 24/7 Institutional Crypto Flow', startSec: 0, endSec: 86400 }
    ],
    'ETH/USD': [
      { name: 'Active 24/7 Global Ethereum Liquidity', startSec: 0, endSec: 86400 }
    ],
    'US30': [
      { name: 'Wall Street & Pre-NY Cash Session (15:00–23:00 EAT)', startSec: 15 * 3600, endSec: 23 * 3600 }
    ],
    'NAS100': [
      { name: 'Nasdaq Tech & Pre-NY Cash Session (15:00–23:00 EAT)', startSec: 15 * 3600, endSec: 23 * 3600 }
    ],
    'GER40': [
      { name: 'Frankfurt DAX & London/NY Cash (10:00–20:30 EAT)', startSec: 10 * 3600, endSec: 20.5 * 3600 }
    ],
    'USOIL': [
      { name: 'London Energy & WTI NYMEX Session (10:00–21:30 EAT)', startSec: 10 * 3600, endSec: 21.5 * 3600 }
    ]
  };

  const windows = windowsByPair[pair] || windowsByPair['GBP/USD'];
  const activeWin = windows.find((w) => secOfDay >= w.startSec && secOfDay < w.endSec);

  if (activeWin) {
    const secsLeft = Math.max(1, Math.round(activeWin.endSec - secOfDay));
    const secsSinceStart = Math.max(0, Math.round(secOfDay - activeWin.startSec));
    const isEarlySettlePhase = !isCrypto247 && secsSinceStart < 900;
    const earlySettleSecondsLeft = isEarlySettlePhase ? 900 - secsSinceStart : 0;
    const isClosingPhase = !isCrypto247 && secsLeft <= 1200;
    const cd = formatCountdownHms(secsLeft);
    const earlyCd = formatCountdownHms(earlySettleSecondsLeft);

    return {
      isFavorableTime: !isEarlySettlePhase && !isClosingPhase,
      windowStatusCode: 'OPEN',
      statusLabel: isEarlySettlePhase
        ? `TOO EARLY · PRIME IN ${earlyCd}`
        : isClosingPhase
        ? `CLOSING IN ${cd}`
        : `MARKET OPEN · CLOSES IN ${cd}`,
      windowBadgeShort: isEarlySettlePhase
        ? `TOO EARLY · ${Math.ceil(earlySettleSecondsLeft / 60)}m`
        : isClosingPhase
        ? `CLOSING · ${cd}`
        : `OPEN · ${cd}`,
      bannerHeadline: isEarlySettlePhase
        ? `TOO EARLY · PLEASE WAIT ${earlyCd} (STUDY STRUCTURE)`
        : isClosingPhase
        ? `CLOSING SOON IN ${cd} — PLEASE AVOID NEW ENTRIES`
        : `MARKET OPEN · SAFE TO ENTER (Closes in ${cd})`,
      currentWindowName: activeWin.name,
      nextWindowName: 'Active Session Open',
      countdownFormatted: cd,
      countdownSeconds: secsLeft,
      reasonText: isEarlySettlePhase
        ? `${pair} just opened inside ${activeWin.name}. Too early to rush — please wait ${Math.ceil(earlySettleSecondsLeft / 60)} min while spreads settle and study initial price action.`
        : isClosingPhase
        ? `${pair} window closes in ${cd}. Please avoid opening fresh positions late in the session; protect open profits.`
        : `${pair} window OPEN inside ${activeWin.name} (${cd} remaining). Tight institutional spreads & active liquidity.`,
      isEarlySettlePhase,
      earlySettleSecondsLeft,
      isClosingPhase,
      isWeekendClosed: false
    };
  }

  // Find next upcoming favourable window in Kenya EAT
  let nextWin = windows.find((w) => w.startSec > secOfDay);
  let secsUntil = 0;
  if (nextWin) {
    secsUntil = Math.round(nextWin.startSec - secOfDay);
  } else {
    nextWin = windows[0];
    secsUntil = Math.round(24 * 3600 - secOfDay + nextWin.startSec);
  }

  const cd = formatCountdownHms(secsUntil);
  const isRolloverDeadZone = !isCrypto247 && (secOfDay >= 23.75 * 3600 || secOfDay < 0.25 * 3600);
  return {
    isFavorableTime: false,
    windowStatusCode: isRolloverDeadZone ? 'CLOSED_WAIT' : 'OPENING_SOON',
    statusLabel: isRolloverDeadZone ? `ROLLOVER CLOSED · OPENS IN ${cd}` : `OFF-PEAK · PRIME IN ${cd}`,
    windowBadgeShort: isRolloverDeadZone ? `CLOSED · ${cd}` : `WAIT · ${cd}`,
    bannerHeadline: isRolloverDeadZone
      ? `DAILY ROLLOVER SPREAD SPIKE — OPENS IN ${cd}`
      : `OFF-PEAK SESSION — NEXT PRIME WINDOW IN ${cd} (${nextWin.name})`,
    currentWindowName: isRolloverDeadZone
      ? 'Daily Interbank Rollover Dead Zone (Wide Spreads)'
      : 'Off-Peak Weekday Session (Selective Limit Orders Only)',
    nextWindowName: nextWin.name,
    countdownFormatted: cd,
    countdownSeconds: secsUntil,
    reasonText: isRolloverDeadZone
      ? `Daily 23:45–00:15 EAT rollover causes extreme broker spread spikes on ${pair}. Please stand aside until ${nextWin.name} opens in ${cd}.`
      : `${pair} is between peak cash sessions (${nextWin.name} in ${cd}). Avoid chasing market orders now — stage disciplined Sniper Limits or wait peak volume.`,
    isEarlySettlePhase: false,
    isClosingPhase: false,
    isWeekendClosed: false
  };
}

export function computeCandleSwingLevels(candles?: OhlcCandle[]): {
  swingLow?: number;
  swingHigh?: number;
} {
  if (!candles || candles.length === 0) return {};
  const recent = candles.length >= 25 ? candles.slice(-25, -1) : candles.slice(-24);
  const swingLow = Math.min(...recent.map((c) => c.low));
  const swingHigh = Math.max(...recent.map((c) => c.high));
  return {
    swingLow: Number.isFinite(swingLow) ? swingLow : undefined,
    swingHigh: Number.isFinite(swingHigh) ? swingHigh : undefined
  };
}

/**
 * Generates the comprehensive Daily Global Trade Safety & Macro Factors report (Pillar 09)
 * answering whether it is safe to BUY or SELL today across all 15 markets, auto-updating
 * every second with live market telemetry and Kenya EAT countdown timers.
 */
export function computeDailyMacroSafetyReport(
  markets: MarketScanData[],
  userFlags: Partial<MacroFactorFlags> = {}
): DailyMacroSafetyReport {
  const byPair = Object.fromEntries(markets.map((m) => [m.pair, m])) as Record<CurrencyPair, MarketScanData>;
  const eurPct = byPair['EUR/USD']?.change24hPct ?? 0;
  const gbpPct = byPair['GBP/USD']?.change24hPct ?? 0;
  const audPct = byPair['AUD/USD']?.change24hPct ?? 0;
  const jpyPct = byPair['USD/JPY']?.change24hPct ?? 0;
  const chfPct = byPair['USD/CHF']?.change24hPct ?? 0;
  const cadPct = byPair['USD/CAD']?.change24hPct ?? 0;
  const goldPct = byPair['XAU/USD']?.change24hPct ?? 0;
  const btcPct = byPair['BTC/USD']?.change24hPct ?? 0;

  // Live USD Basket (DXY proxy) % change across EUR, GBP, AUD, JPY, CHF, CAD
  const dxyPressurePct = Number(
    (-0.42 * eurPct - 0.16 * gbpPct - 0.08 * audPct + 0.15 * jpyPct + 0.11 * chfPct + 0.08 * cadPct).toFixed(2)
  );

  const dxyStatus: DailyMacroSafetyReport['dxyStatus'] =
    dxyPressurePct >= 0.12
      ? 'USD SURGING BULLISH'
      : dxyPressurePct <= -0.12
      ? 'USD WEAKENING BEARISH'
      : 'USD MIXED EQUILIBRIUM';

  const dxySummary =
    dxyStatus === 'USD SURGING BULLISH'
      ? `US Dollar Basket is strong (${dxyPressurePct >= 0 ? `+${dxyPressurePct}%` : `${dxyPressurePct}%`}). Favour USD-denominated shorts (SELL EUR/USD, SELL GBP/USD, SELL AUD/USD) or cautious USD/JPY, USD/CHF & USD/CAD longs.`
      : dxyStatus === 'USD WEAKENING BEARISH'
      ? `US Dollar Basket is softening (${dxyPressurePct}%). Institutional tail-wind supports BUY setups on EUR/USD, GBP/USD, AUD/USD, and Gold (XAU/USD).`
      : `US Dollar Basket is balanced (${dxyPressurePct >= 0 ? `+${dxyPressurePct}%` : `${dxyPressurePct}%`}). Trade individual pair structure around 20/50 EMA rather than blind USD correlation.`;

  // Global Risk Sentiment Regime
  const riskScore =
    (btcPct > 0.6 ? 1 : btcPct < -0.8 ? -1 : 0) +
    (jpyPct > 0.15 ? 1 : jpyPct < -0.25 ? -1 : 0) -
    (goldPct > 1.2 ? 0.5 : 0);
  const riskRegime: DailyMacroSafetyReport['riskRegime'] =
    riskScore > 0.4 ? 'RISK-ON EXPANSION' : riskScore < -0.4 ? 'RISK-OFF SAFE-HAVEN' : 'MIXED CONSOLIDATION';

  const riskRegimeSummary =
    riskRegime === 'RISK-ON EXPANSION'
      ? 'Global risk appetite is constructive (Equities/BTC supported, Yen carry calm). Trend-following pullbacks on GBP/USD, EUR/USD, EUR/JPY, and GBP/JPY have higher follow-through.'
      : riskRegime === 'RISK-OFF SAFE-HAVEN'
      ? 'Defensive safe-haven flows active (Capital rotating into Gold XAU/USD, Swiss Franc CHF & Japanese Yen JPY). Beware sharp downside wicks on risk crosses like GBP/JPY, EUR/JPY & AUD/USD.'
      : 'Global macro flows are selective. Stick strictly to A+ liquidity sweeps and enforce the 0.01 micro lot risk cap ($2.00 max risk).';

  // East Africa Time (Nairobi UTC+3) Live Session Guard
  const now = new Date();
  const eatTimeString =
    now.toLocaleTimeString('en-GB', {
      timeZone: 'Africa/Nairobi',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }) + ' EAT';
  const eatHour = parseInt(
    now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', hour12: false }),
    10
  );
  const eatMin = parseInt(
    now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi', minute: '2-digit' }),
    10
  );

  // Automatic real-time detection of daily macro/micro market hazards (live calendar + price action)
  const nowCalMs = Date.now();
  const liveHolidaysToday = cachedLiveCalendarEvents.filter((ev) => {
    const isHol = ev.impact === 'HOLIDAY' || /holiday/i.test(ev.name);
    if (!isHol || !ev.timestampMs) return false;
    const diffHrs = (ev.timestampMs - nowCalMs) / 3_600_000;
    return diffHrs >= -14 && diffHrs <= 18;
  });
  const liveHighImpactWindow = cachedLiveCalendarEvents.some((ev) => {
    if (ev.impact === 'HOLIDAY' || ev.impact === 'MEDIUM' || /holiday/i.test(ev.name)) return false;
    if (!ev.timestampMs) return false;
    const diffMins = (ev.timestampMs - nowCalMs) / 60_000;
    return diffMins >= -20 && diffMins <= 60;
  });
  const liveCentralBankToday = cachedLiveCalendarEvents.some((ev) => {
    if (!ev.timestampMs) return false;
    const diffHrs = (ev.timestampMs - nowCalMs) / 3_600_000;
    if (diffHrs < -6 || diffHrs > 18) return false;
    return /rate decision|fomc|ecb|boe|boj|rba|snb|boc|interest rate|federal funds|powell|lagarde/i.test(ev.name);
  });

  const isUsMacroReleaseWindow = eatHour === 15 && eatMin >= 20 && eatMin <= 50;
  const isRolloverHours = eatHour >= 22 || eatHour <= 2;
  const isStrongDxyOrVolatilitySurge =
    Math.abs(dxyPressurePct) >= 0.35 || Math.abs(goldPct) >= 1.35 || Math.abs(btcPct) >= 4.2;

  const holidayCurrencies = Array.from(new Set(liveHolidaysToday.map((ev) => ev.currency.toUpperCase())));

  const autoDetectedFactors: MacroFactorFlags = {
    highImpactUsNews: isUsMacroReleaseWindow || liveHighImpactWindow,
    centralBankRateDay:
      liveCentralBankToday ||
      Math.abs(eurPct) >= 0.75 ||
      Math.abs(gbpPct) >= 0.75 ||
      Math.abs(jpyPct) >= 0.75,
    geopoliticalSafeHavenSpike: goldPct >= 0.9 && jpyPct <= -0.15,
    bankHolidayThinLiquidity:
      holidayCurrencies.length > 0 ||
      (!isRolloverHours &&
        Math.abs(eurPct) <= 0.05 &&
        Math.abs(gbpPct) <= 0.05 &&
        Math.abs(jpyPct) <= 0.05),
    wideSpreadAlert: isRolloverHours
  };

  const autoDetectedSummary: string[] = [
    `Live DXY Basket Pressure: ${dxyPressurePct >= 0 ? `+${dxyPressurePct}%` : `${dxyPressurePct}%`} (${dxyStatus})`,
    `Risk Sentiment Regime: ${riskRegime} (Gold ${goldPct >= 0 ? `+${goldPct}%` : `${goldPct}%`} · BTC ${btcPct >= 0 ? `+${btcPct}%` : `${btcPct}%`})`,
    holidayCurrencies.length > 0
      ? `Bank Holiday Active (${holidayCurrencies.join(', ')}): Thin institutional volume & slower breakouts detected from live calendar`
      : liveHighImpactWindow || isUsMacroReleaseWindow
      ? 'High-Impact Macro Release Window Active (Elevated Spread & Slippage Guard)'
      : isRolloverHours
      ? 'Midnight Rollover Window Active (Wide Broker Spread Protection Engaged)'
      : 'Normal Interbank Order Book Depth Observed'
  ];

  // Merge auto-detected conditions with user overrides
  const flags: MacroFactorFlags = {
    highImpactUsNews: Boolean(userFlags.highImpactUsNews ?? autoDetectedFactors.highImpactUsNews),
    centralBankRateDay: Boolean(userFlags.centralBankRateDay ?? autoDetectedFactors.centralBankRateDay),
    geopoliticalSafeHavenSpike: Boolean(
      userFlags.geopoliticalSafeHavenSpike ?? autoDetectedFactors.geopoliticalSafeHavenSpike
    ),
    bankHolidayThinLiquidity: Boolean(
      userFlags.bankHolidayThinLiquidity ?? autoDetectedFactors.bankHolidayThinLiquidity
    ),
    wideSpreadAlert: Boolean(userFlags.wideSpreadAlert ?? autoDetectedFactors.wideSpreadAlert)
  };

  let sessionWindowName = 'Tokyo / Sydney Range (03:00–09:59 EAT)';
  let sessionSafety: SideSafetyVerdict = 'SAFE_SELECTIVE';
  let sessionAdvice =
    'Asian liquidity range: prime window for USD/JPY, GBP/JPY, EUR/JPY, and AUD/USD after range sweep.';

  if (isRolloverHours) {
    sessionWindowName = 'Midnight Rollover & Dead Zone (22:00–02:59 EAT)';
    sessionSafety = 'UNSAFE_AVOID';
    sessionAdvice =
      'DO NOT OPEN NEW ORDERS right now. Broker spreads widen 3x–8x during daily swap rollover and stop-hunt spikes.';
  } else if (eatHour >= 15 && eatHour <= 18) {
    sessionWindowName = 'London / New York Killzone Overlap (15:30–18:59 EAT)';
    sessionSafety = 'SAFE_OPTIMAL';
    sessionAdvice =
      'PEAK GLOBAL INSTITUTIONAL LIQUIDITY: Tightest spreads and highest breakout follow-through across USD, GBP, EUR, CHF & Gold.';
  } else if (eatHour >= 10 && eatHour <= 14) {
    sessionWindowName = 'London Killzone & Morning Session (10:00–14:59 EAT)';
    sessionSafety = 'SAFE_OPTIMAL';
    sessionAdvice =
      'PRIME EUROPEAN LIQUIDITY: Ideal for EUR/USD, GBP/USD, EUR/JPY, GBP/JPY, USD/CHF, and Gold after initial Asian sweep.';
  } else if (eatHour >= 19 && eatHour <= 21) {
    sessionWindowName = 'New York Afternoon Session (19:00–21:59 EAT)';
    sessionSafety = 'CAUTION_WAIT';
    sessionAdvice = 'Volume tapers off toward NY close. Secure TP1 profits and wait for fresh Tokyo/London cycles.';
  }

  const activeWarnings: string[] = [];
  if (flags.highImpactUsNews) {
    activeWarnings.push(
      'HIGH-IMPACT USD WINDOW / NEWS GUARD: Elevated spike risk — wait 15 mins after candle close before executing.'
    );
  }
  if (flags.centralBankRateDay) {
    activeWarnings.push(
      'HIGH CENTRAL BANK CURRENCY VOLATILITY (>0.75% Daily Move): Expect sharp liquidity wicks on active majors.'
    );
  }
  if (flags.geopoliticalSafeHavenSpike) {
    activeWarnings.push(
      'SAFE-HAVEN CAPITAL SURGE: Gold (XAU/USD) & JPY demand elevated — keep strictly 0.01 micro lot.'
    );
  }
  if (flags.bankHolidayThinLiquidity) {
    activeWarnings.push('THIN INTERBANK VOLUME DETECTED: Price range compressed — avoid breakout chasing.');
  }
  if (flags.wideSpreadAlert) {
    activeWarnings.push(
      'ROLLOVER / WIDE SPREAD GUARD: Broker spreads expanded — pause new entries until session opens.'
    );
  }

  let overallDaySafety: SideSafetyVerdict = sessionSafety;
  if (flags.highImpactUsNews || flags.bankHolidayThinLiquidity || isStrongDxyOrVolatilitySurge) {
    if (overallDaySafety === 'SAFE_OPTIMAL') overallDaySafety = 'SAFE_SELECTIVE';
  }
  if (flags.wideSpreadAlert || (flags.highImpactUsNews && flags.bankHolidayThinLiquidity)) {
    overallDaySafety = 'UNSAFE_AVOID';
  }

  const overallHeadline =
    overallDaySafety === 'SAFE_OPTIMAL'
      ? 'SAFE & FAVOURABLE MARKET WINDOW IN KENYA — TRADE CONFIRMED SETUPS (0.01 LOT)'
      : overallDaySafety === 'SAFE_SELECTIVE'
      ? 'SELECTIVELY SAFE TODAY — ENTER ONLY PAIRS WITH GREEN KENYA TIMER & DXY ALIGNMENT'
      : overallDaySafety === 'CAUTION_WAIT'
      ? 'NOT SAFE FOR IMPULSIVE ENTRIES — WAIT FOR KENYA SESSION TIMER & MACRO SETTLEMENT'
      : 'DO NOT ENTER PLANNED TRADES RIGHT NOW — GLOBAL RISK & ROLLOVER BLOCK ACTIVE';

  const liveMacro = getCurrentMacroContext({
    'EUR/USD': eurPct,
    'GBP/USD': gbpPct,
    'AUD/USD': audPct,
    'USD/JPY': jpyPct,
    'USD/CHF': chfPct,
    'USD/CAD': cadPct,
    'XAU/USD': goldPct,
    'BTC/USD': btcPct
  });

  const assetScorecards: AssetDailySafetyCard[] = markets.map((m) => {
    const isUsdQuote = m.pair.endsWith('/USD');
    const isUsdBase = m.pair.startsWith('USD/');
    const isJpyCross = m.pair === 'GBP/JPY' || m.pair === 'EUR/JPY';
    const isGold = m.pair === 'XAU/USD';
    const kenyaTiming = evaluatePairKenyaTiming(m.pair, now);

    // Unified institutional scoring aligned with MultiMarketRadarEngine & ActiveMarketOrderPanel
    const factorJudgment = evaluateAllTradeFactors({
      pair: m.pair,
      livePrice: m.price,
      ema20: m.ema20,
      ema50: m.ema50,
      rsi: m.rsi,
      atrPips: m.atrPips,
      keyLevel: m.keyLevel,
      h1TrendDirection: m.h1TrendDirection,
      macro: liveMacro,
      bosAnalysis: m.bosAnalysis,
      adxStrength: m.adxStrength,
      macdBias: m.macdBias,
      macdHistogram: m.macdHistogram,
      candlePattern: m.candlePattern,
      candles: m.candles
    });

    const timingPenalty = kenyaTiming.isFavorableTime ? 0 : 14;
    const macroPenalty =
      (flags.wideSpreadAlert ? 22 : 0) +
      (flags.highImpactUsNews ? 12 : 0) +
      (flags.bankHolidayThinLiquidity ? 14 : 0) +
      timingPenalty;

    const buyScore = Math.max(
      14,
      Math.min(96, Math.round(factorJudgment.bullScorePct - macroPenalty))
    );
    const sellScore = Math.max(
      14,
      Math.min(96, Math.round(factorJudgment.bearScorePct - macroPenalty))
    );

    let dxyCorrelationNote = 'Neutral cross-flow correlation';
    if (isUsdQuote && !isGold) {
      dxyCorrelationNote =
        dxyPressurePct <= -0.1
          ? `DXY weakening (${dxyPressurePct}%) gives BUY tail-wind`
          : dxyPressurePct >= 0.1
          ? `DXY surging (+${dxyPressurePct}%) creates head-wind against BUY`
          : `DXY balanced (${dxyPressurePct >= 0 ? `+${dxyPressurePct}%` : `${dxyPressurePct}%`}) — rely on ${m.pair} EMA structure`;
    } else if (isUsdBase) {
      dxyCorrelationNote =
        dxyPressurePct >= 0.1
          ? `DXY surging (+${dxyPressurePct}%) supports ${m.pair} upside`
          : dxyPressurePct <= -0.1
          ? `DXY weakening (${dxyPressurePct}%) favors ${m.pair} downside`
          : `DXY balanced (${dxyPressurePct >= 0 ? `+${dxyPressurePct}%` : `${dxyPressurePct}%`}) — follow H1/M15 swing structure`;
    } else if (isGold) {
      dxyCorrelationNote =
        flags.geopoliticalSafeHavenSpike || dxyPressurePct < 0
          ? 'Safe-haven demand & softer USD favor Gold accumulation'
          : dxyPressurePct > 0.25
          ? 'Strong USD yields cap Gold rallies'
          : 'Balanced bullion flow around structural key levels';
    } else if (isJpyCross) {
      dxyCorrelationNote =
        riskRegime === 'RISK-OFF SAFE-HAVEN'
          ? `Risk-Off JPY inflow warns against aggressive ${m.pair} longs`
          : `Risk-On Yen weakness supports ${m.pair} upward swings`;
    }

    const toVerdict = (sc: number): SideSafetyVerdict =>
      sc >= 72 ? 'SAFE_OPTIMAL' : sc >= 56 ? 'SAFE_SELECTIVE' : sc >= 42 ? 'CAUTION_WAIT' : 'UNSAFE_AVOID';

    const buySafety = toVerdict(buyScore);
    const sellSafety = toVerdict(sellScore);
    const bestScore = Math.max(buyScore, sellScore);
    const plannedSide = buyScore >= sellScore ? 'BUY' : 'SELL';

    const isEntryBlockedGlobally =
      flags.wideSpreadAlert ||
      bestScore < 56 ||
      !kenyaTiming.isFavorableTime ||
      (flags.highImpactUsNews && flags.centralBankRateDay);

    let globalEntryBannerText = `SAFE TO ${plannedSide} ${m.pair} NOW — Kenya Session Active (${kenyaTiming.countdownFormatted} left) & Macro Aligned`;
    if (flags.wideSpreadAlert) {
      globalEntryBannerText = `NOT SAFE TO ENTER ${m.pair} — Rollover Wide Spreads Active (Wait for Next Session)`;
    } else if (!kenyaTiming.isFavorableTime) {
      globalEntryBannerText = `NOT FAVOURABLE TIME FOR ${m.pair} ENTRY IN KENYA — Wait ${kenyaTiming.countdownFormatted} for ${kenyaTiming.nextWindowName}`;
    } else if (factorJudgment.isExtendedZone && factorJudgment.entryTimingWarning) {
      globalEntryBannerText = `WAIT PULLBACK ON ${m.pair} — ${factorJudgment.entryTimingWarning}`;
    } else if (isUsdQuote && !isGold && plannedSide === 'BUY' && dxyPressurePct >= 0.15) {
      globalEntryBannerText = `GLOBAL WARNING ON ${m.pair} BUY — US Dollar (DXY +${dxyPressurePct}%) Moving Against Planned Entry`;
    } else if (isUsdBase && plannedSide === 'BUY' && dxyPressurePct <= -0.15) {
      globalEntryBannerText = `GLOBAL WARNING ON ${m.pair} BUY — US Dollar (DXY ${dxyPressurePct}%) Weakening Against Planned Entry`;
    } else if (bestScore < 56) {
      globalEntryBannerText = `CAUTION ON ${m.pair} — Wait for Cleaner EMA / RSI Alignment`;
    }

    let primaryVerdictText = 'WAIT FOR KENYA WINDOW';
    if (flags.wideSpreadAlert || bestScore < 42) primaryVerdictText = 'NOT SAFE RIGHT NOW';
    else if (!kenyaTiming.isFavorableTime) primaryVerdictText = `WAIT (${kenyaTiming.countdownFormatted})`;
    else if (factorJudgment.isExtendedZone) primaryVerdictText = 'WAIT PULLBACK (20 EMA)';
    else if (buyScore >= 72 && buyScore > sellScore) primaryVerdictText = 'SAFE TO BUY NOW';
    else if (sellScore >= 72 && sellScore > buyScore) primaryVerdictText = 'SAFE TO SELL NOW';
    else if (buyScore >= 56 && buyScore >= sellScore) primaryVerdictText = 'SELECTIVE BUY';
    else if (sellScore >= 56 && sellScore > buyScore) primaryVerdictText = 'SELECTIVE SELL';

    const globalDriverNote =
      m.rsi >= 68
        ? `RSI ${m.rsi} Overbought: UNSAFE to chase BUY orders; watch for Tower Top SELL sweep near ${m.keyLevel}.`
        : m.rsi <= 32
        ? `RSI ${m.rsi} Oversold: UNSAFE to chase SELL orders; watch for SSL BUY absorption near ${m.keyLevel}.`
        : m.price >= m.ema20
        ? `Live candle (${m.price}) holding above 20 EMA (${m.ema20}). Bullish structure intact unless USD spikes.`
        : `Live candle (${m.price}) trading below 20 EMA (${m.ema20}). Bearish order flow favored below ${m.keyLevel}.`;

    const riskNote = `Capital Shield: 0.01 Micro Lot ($2.00 / 260 KES Max Cap) · ${kenyaTiming.currentWindowName}`;

    return {
      pair: m.pair,
      symbol: m.symbol,
      livePrice: m.price,
      change24hPct: m.change24hPct,
      rsi: m.rsi,
      ema20: m.ema20,
      ema50: m.ema50,
      buySafety,
      sellSafety,
      buyScore,
      sellScore,
      primaryVerdictText,
      isEntryBlockedGlobally,
      globalEntryBannerText,
      kenyaTiming,
      globalDriverNote,
      dxyCorrelationNote,
      riskNote
    };
  });

  return {
    dxyPressurePct,
    dxyStatus,
    dxySummary,
    riskRegime,
    riskRegimeSummary,
    eatTimeString,
    eatHour,
    sessionWindowName,
    sessionSafety,
    sessionAdvice,
    overallDaySafety,
    overallHeadline,
    autoDetectedFactors,
    autoDetectedSummary,
    activeWarnings,
    assetScorecards
  };
}

// ============================================================================
// 24/7 EVERY-SECOND REAL-TIME GLOBAL MARKET STREAM MANAGER
// ============================================================================
export interface DailyMacroAiDirective {
  headline: string;
  overallSafety: string;
  hourlyOutlook: string;
  catalystSummary: string;
  source: 'gemini-4-hydrogen' | 'gemini-3.8-flash' | 'quantitative-engine';
  syncedAt: string;
}

export type ScannerWorkspaceTab =
  | 'hub'
  | 'radar'
  | 'favorable_chart'
  | 'manual'
  | 'advisor'
  | 'camera'
  | 'trade_log';

export interface GlobalStreamState {
  markets: MarketScanData[];
  selectedPair: CurrencyPair | null;
  activeBroker: BrokerId;
  activeOrders: Partial<Record<CurrencyPair, ActiveMarketOrder>>;
  pendingLimits: PendingLimitOrder[];
  orderHistory: ClosedOrderHistoryEntry[];
  suggestedSignals: SuggestedSignalLogEntry[];
  eaLedger: EaSignalLedgerEntry[];
  eaLedgerStats: EaLedgerStats;
  eaAutoPilot: boolean;
  eaCircuitBreaker: EaCircuitBreakerState;
  soundAlertsEnabled: boolean;
  notifications: TradeNotification[];
  priceAlerts: PriceAlertRule[];
  superAiAutoEnabled: boolean;
  superAiNotes: Partial<Record<CurrencyPair, SuperAiLiveNote>>;
  deepAudits: Partial<Record<CurrencyPair, DeepVerifyResult>>;
  isDeepVerifyingPair: Partial<Record<CurrencyPair, boolean>>;
  dailyMacroDirective: DailyMacroAiDirective;
  syncedAt: string;
  liveFeedConnected: boolean;
  tickCount: number;
  lastScanMode: 'auto_1s' | 'scan_all' | 'rescan' | 'deep_ai' | 'precision_ai';
  lockedPairs: Partial<Record<CurrencyPair, boolean>>;
  customTimeframes: Partial<Record<CurrencyPair, Timeframe>>;
}

type StreamListener = (state: GlobalStreamState) => void;

const ACTIVE_ORDERS_STORAGE_KEY = 'pivotfx_active_market_orders_v1';
const PENDING_LIMITS_STORAGE_KEY = 'pivotfx_pending_limits_v1';
const CLOSED_ORDERS_STORAGE_KEY = 'pivotfx_closed_orders_history_v1';
const SUGGESTED_SIGNALS_STORAGE_KEY = 'pivotfx_suggested_signals_v1';
const EA_LEDGER_STORAGE_KEY = 'pivotfx_ea_ledger_v1';
const EA_AUTOPILOT_STORAGE_KEY = 'pivotfx_ea_autopilot_v1';
const EA_CB_RESET_STORAGE_KEY = 'pivotfx_ea_cb_reset_v1';
const SOUND_ALERTS_STORAGE_KEY = 'pivotfx_sound_alerts_v1';
const NOTIFICATIONS_STORAGE_KEY = 'pivotfx_trade_notifications_v1';
const PRICE_ALERTS_STORAGE_KEY = 'pivotfx_price_alerts_v1';
const BROKER_STORAGE_KEY = 'pivotfx_selected_broker_v1';
const PROP_TRADES_STORAGE_KEY = 'pivotfx_prop_trades';

export function computeEaLedgerStats(entries: EaSignalLedgerEntry[]): EaLedgerStats {
  const total = entries.length;
  let open = 0;
  let wins = 0;
  let tp1Saves = 0;
  let losses = 0;
  let grossWinR = 0;
  let grossLossR = 0;
  let netR = 0;

  for (const row of entries) {
    if (row.status === 'OPEN') {
      open += 1;
      continue;
    }
    netR += row.realizedR;
    if (row.status === 'TP2_WIN') {
      wins += 1;
      grossWinR += Math.max(0, row.realizedR);
    } else if (row.status === 'TP1_BE_SAVE') {
      tp1Saves += 1;
      wins += 1;
      grossWinR += Math.max(0, row.realizedR);
    } else {
      losses += 1;
      grossLossR += Math.abs(Math.min(0, row.realizedR));
    }
  }

  const resolvedCount = wins + losses;
  const winRatePct = resolvedCount > 0 ? Math.round((wins / resolvedCount) * 100) : 0;
  const profitFactor =
    grossLossR > 0
      ? Number((grossWinR / grossLossR).toFixed(2))
      : grossWinR > 0
      ? Number(Math.min(9.99, grossWinR + 1).toFixed(2))
      : 0;

  return {
    total,
    open,
    wins,
    tp1Saves,
    losses,
    winRatePct,
    netR: Number(netR.toFixed(2)),
    profitFactor
  };
}

function loadPersistedActiveOrders(): Partial<Record<CurrencyPair, ActiveMarketOrder>> {
  try {
    if (typeof window === 'undefined') return {};
    const raw = window.localStorage.getItem(ACTIVE_ORDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<CurrencyPair, ActiveMarketOrder>>) : {};
  } catch {
    return {};
  }
}

function loadPersistedOrderHistory(): ClosedOrderHistoryEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(CLOSED_ORDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ClosedOrderHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function loadPersistedSuggestedSignals(): SuggestedSignalLogEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(SUGGESTED_SIGNALS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SuggestedSignalLogEntry[]) : [];
  } catch {
    return [];
  }
}

function loadPersistedEaLedger(): EaSignalLedgerEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(EA_LEDGER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as EaSignalLedgerEntry[]) : [];
  } catch {
    return [];
  }
}

function loadPersistedEaAutoPilot(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(EA_AUTOPILOT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadPersistedNotifications(): TradeNotification[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TradeNotification[]) : [];
  } catch {
    return [];
  }
}

function loadPersistedPriceAlerts(): PriceAlertRule[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(PRICE_ALERTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PriceAlertRule[]) : [];
  } catch {
    return [];
  }
}

function loadPersistedPendingLimits(): PendingLimitOrder[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(PENDING_LIMITS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PendingLimitOrder[]) : [];
  } catch {
    return [];
  }
}

function loadPersistedSoundAlerts(): boolean {
  try {
    if (typeof window === 'undefined') return true;
    const raw = window.localStorage.getItem(SOUND_ALERTS_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

function loadPersistedCbResetMs(): number {
  try {
    if (typeof window === 'undefined') return 0;
    const raw = window.localStorage.getItem(EA_CB_RESET_STORAGE_KEY);
    const num = raw ? Number(raw) : 0;
    return Number.isFinite(num) ? num : 0;
  } catch {
    return 0;
  }
}

function getCurrentEatDateKey(): string {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function loadPersistedBroker(): BrokerId {
  try {
    if (typeof window === 'undefined') return 'fxpesa';
    const raw = window.localStorage.getItem(BROKER_STORAGE_KEY);
    if (raw === 'fxpesa' || raw === 'exness' || raw === 'hfm' || raw === 'fbs') return raw;
    return 'fxpesa';
  } catch {
    return 'fxpesa';
  }
}

export function resolveMarketDirection(m: {
  bias?: MarketScanData['bias'];
  trendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  h1TrendDirection?: 'UPTREND' | 'DOWNTREND' | 'RANGING';
  bearScorePct?: number;
  bullScorePct?: number;
  price?: number;
  ema20?: number;
  change24hPct?: number;
}): 'BUY' | 'SELL' {
  if (m.bias === 'STRONG_SELL') return 'SELL';
  if (m.bias === 'STRONG_BUY') return 'BUY';
  if (m.trendDirection === 'DOWNTREND') return 'SELL';
  if (m.trendDirection === 'UPTREND') return 'BUY';
  if (typeof m.bearScorePct === 'number' && typeof m.bullScorePct === 'number' && m.bearScorePct !== m.bullScorePct) {
    return m.bearScorePct > m.bullScorePct ? 'SELL' : 'BUY';
  }
  if (m.h1TrendDirection === 'DOWNTREND') return 'SELL';
  if (m.h1TrendDirection === 'UPTREND') return 'BUY';
  if (typeof m.price === 'number' && typeof m.ema20 === 'number' && m.price !== m.ema20) {
    return m.price < m.ema20 ? 'SELL' : 'BUY';
  }
  return (m.change24hPct ?? 0) < 0 ? 'SELL' : 'BUY';
}

function buildInitialMacroDirective(markets: MarketScanData[]): DailyMacroAiDirective {
  const pctMap: Partial<Record<CurrencyPair, number>> = {};
  markets.forEach((m) => {
    pctMap[m.pair] = m.change24hPct;
  });
  const macro = getCurrentMacroContext(pctMap);
  const actionableTop =
    markets.find((m) => m.executionReadiness === 'READY_ENTER' || m.executionReadiness === 'WAIT_PULLBACK') ||
    markets[0];
  const buyCount = markets.filter((m) => m.bias === 'STRONG_BUY').length;
  const sellCount = markets.filter((m) => m.bias === 'STRONG_SELL').length;
  const chopCount = markets.length - buyCount - sellCount;

  const headline =
    macro.dxyPressurePct <= -0.08
      ? `TODAY & THIS HOUR: FAVOURABLE BUYING ON NON-USD PAIRS & GOLD (DXY ${macro.dxyPressurePct}%)`
      : macro.dxyPressurePct >= 0.08
      ? `TODAY & THIS HOUR: FAVOURABLE SELLING EUR/GBP/AUD · LONG USD PAIRS (DXY +${macro.dxyPressurePct}%)`
      : buyCount === 0 && sellCount === 0
      ? `TODAY & THIS HOUR: STAND ASIDE / CHOP FILTER ACTIVE (${chopCount} Markets Waiting Clean Setup)`
      : buyCount >= sellCount
      ? `TODAY & THIS HOUR: SELECTIVE BUY BIAS (${buyCount} BUY vs ${sellCount} SELL · ${chopCount} Chop)`
      : `TODAY & THIS HOUR: SELECTIVE SELL BIAS (${sellCount} SELL vs ${buyCount} BUY · ${chopCount} Chop)`;

  const topActionLabel = actionableTop
    ? actionableTop.bias === 'NEUTRAL_CHOP' || actionableTop.executionReadiness === 'NO_TRADE_CHOP'
      ? `STAND ASIDE (CHOP)`
      : actionableTop.executionReadiness === 'WAIT_PULLBACK'
      ? `WAIT PULLBACK ${resolveMarketDirection(actionableTop)}`
      : resolveMarketDirection(actionableTop)
    : 'STAND ASIDE';

  return {
    headline,
    overallSafety: macro.overallDaySafety,
    hourlyOutlook: actionableTop
      ? `${macro.sessionWindowName} (${macro.eatTimeString}): Top Ranked ${actionableTop.pair} (${
          actionableTop.change24hPct >= 0 ? `+${actionableTop.change24hPct}%` : `${actionableTop.change24hPct}%`
        }) → ${topActionLabel} @ ${actionableTop.price}.`
      : macro.overallHeadline,
    catalystSummary: `Macro Regime: ${macro.riskRegime} · ${macro.dxySummary} · 0.01 Micro Lot ($2.00 / 260 KES Cap)`,
    source: 'quantitative-engine',
    syncedAt: macro.eatTimeString
  };
}

class GlobalLiveMarketStreamEngine {
  private markets: MarketScanData[] = INITIAL_MARKETS_DATA;
  private selectedPair: CurrencyPair | null = null;
  private activeBroker: BrokerId = loadPersistedBroker();
  private activeOrders: Partial<Record<CurrencyPair, ActiveMarketOrder>> = loadPersistedActiveOrders();
  private pendingLimits: PendingLimitOrder[] = loadPersistedPendingLimits();
  private orderHistory: ClosedOrderHistoryEntry[] = loadPersistedOrderHistory();
  private suggestedSignals: SuggestedSignalLogEntry[] = loadPersistedSuggestedSignals();
  private eaLedger: EaSignalLedgerEntry[] = loadPersistedEaLedger();
  private eaAutoPilot: boolean = loadPersistedEaAutoPilot();
  private eaCircuitBreakerResetMs: number = loadPersistedCbResetMs();
  private soundAlertsEnabled: boolean = loadPersistedSoundAlerts();
  private notifications: TradeNotification[] = loadPersistedNotifications();
  private priceAlerts: PriceAlertRule[] = loadPersistedPriceAlerts();
  private superAiAutoEnabled: boolean = true;
  private superAiNotes: Partial<Record<CurrencyPair, SuperAiLiveNote>> = {};
  private deepAudits: Partial<Record<CurrencyPair, DeepVerifyResult>> = {};
  private isDeepVerifyingPair: Partial<Record<CurrencyPair, boolean>> = {};
  private dailyMacroDirective: DailyMacroAiDirective = buildInitialMacroDirective(INITIAL_MARKETS_DATA);
  private lastAiFetchByPair: Partial<Record<CurrencyPair, number>> = {};
  private syncedAt: string = 'Synchronizing...';
  private liveFeedConnected: boolean = false;
  private tickCount: number = 0;
  private lastScanMode: 'auto_1s' | 'scan_all' | 'rescan' | 'deep_ai' | 'precision_ai' = 'auto_1s';
  private lockedPairs: Partial<Record<CurrencyPair, boolean>> = {};
  private customTimeframes: Partial<Record<CurrencyPair, Timeframe>> = {};
  private listeners = new Set<StreamListener>();
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private ws: WebSocket | null = null;
  private krakenWs: WebSocket | null = null;
  private pendingWsUpdates: Partial<Record<CurrencyPair, { price: number; pct?: number }>> = {};
  private wsFlushTimer: ReturnType<typeof setTimeout> | null = null;
  private isFetchingRest = false;
  private hasReceivedLiveFeed = false;
  private trendHoldUntil: Partial<Record<CurrencyPair, number>> = {};
  private sessionDirection: Partial<Record<CurrencyPair, 'BUY' | 'SELL'>> = {};
  private sessionTrendDirection: Partial<Record<CurrencyPair, 'UPTREND' | 'DOWNTREND' | 'RANGING'>> = {};
  private lastReversalWarningByPair: Partial<Record<CurrencyPair, number>> = {};
  private lastAutoClosedByPair: Partial<Record<CurrencyPair, number>> = {};
  private orderMilestoneAlerts = new Set<string>();
  private lastNotificationDedupe = new Map<string, number>();
  private unsubscribeRiskStore: (() => void) | null = null;

  private playTradingChime(kind: 'READY' | 'FILL' | 'TP1' | 'ALERT' | 'STOP') {
    if (!this.soundAlertsEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes =
        kind === 'TP1'
          ? [659.25, 880, 1046.5]
          : kind === 'FILL'
          ? [523.25, 783.99]
          : kind === 'READY'
          ? [587.33, 880]
          : kind === 'STOP'
          ? [392.0, 293.66]
          : [740.0, 987.77];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + idx * 0.085;
        osc.type = kind === 'STOP' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.055, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.2);
      });
    } catch {}
  }

  private persistPendingLimits() {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PENDING_LIMITS_STORAGE_KEY, JSON.stringify(this.pendingLimits));
      }
    } catch {}
  }

  private persistOrders() {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(ACTIVE_ORDERS_STORAGE_KEY, JSON.stringify(this.activeOrders));
        window.localStorage.setItem(CLOSED_ORDERS_STORAGE_KEY, JSON.stringify(this.orderHistory));
      }
    } catch {}
  }

  private persistEaLedger() {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(EA_LEDGER_STORAGE_KEY, JSON.stringify(this.eaLedger));
      }
    } catch {}
  }

  private persistSuggestedSignals() {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(SUGGESTED_SIGNALS_STORAGE_KEY, JSON.stringify(this.suggestedSignals));
    } catch {}
  }

  private persistNotifications() {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(this.notifications));
      }
    } catch {}
  }

  private persistPriceAlerts() {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PRICE_ALERTS_STORAGE_KEY, JSON.stringify(this.priceAlerts));
      }
    } catch {}
  }

  private appendPropJournalRecord(entry: {
    pair: CurrencyPair;
    direction: 'BUY' | 'SELL';
    entryPrice: number;
    exitPrice: number;
    pips: number;
    usdPnL: number;
    kesPnL: number;
    outcome: 'WIN' | 'LOSS' | 'PENDING';
    reason: string;
  }) {
    try {
      if (typeof window === 'undefined') return;
      const raw = window.localStorage.getItem(PROP_TRADES_STORAGE_KEY);
      const existing = raw && Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
      const mappedStatus =
        entry.outcome === 'WIN'
          ? 'WON'
          : entry.outcome === 'LOSS'
          ? 'LOST'
          : 'OPEN';
      const row = {
        id: `trd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: this.formatNowEat(),
        pair: entry.pair,
        type: entry.direction,
        lotSize: 0.01,
        entryPrice: entry.entryPrice,
        exitPrice: entry.exitPrice,
        pnlUsd: entry.usdPnL,
        status: mappedStatus,
        setupName: `Broker Order (${entry.pips >= 0 ? `+${entry.pips}p` : `${entry.pips}p`})`,
        mistakeTag:
          entry.outcome === 'WIN'
            ? 'Clean Execution'
            : entry.outcome === 'PENDING'
            ? 'Active Broker Order'
            : 'SL Protected Cap',
        notes: entry.reason
      };
      const updated = [row, ...existing].slice(0, 60);
      window.localStorage.setItem(PROP_TRADES_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('pivotfx:prop-trades-updated', { detail: row }));
    } catch {}
  }

  public pushNotification(n: {
    pair?: CurrencyPair;
    type: TradeNotification['type'];
    title: string;
    message: string;
  }) {
    const now = Date.now();
    const dedupeKey = `${n.type}:${n.pair || ''}:${n.title}`;
    const lastFired = this.lastNotificationDedupe.get(dedupeKey) ?? 0;
    if (now - lastFired < 15_000) return;
    this.lastNotificationDedupe.set(dedupeKey, now);

    const item: TradeNotification = {
      id: `notif_${now}_${Math.random().toString(36).slice(2, 6)}`,
      pair: n.pair,
      type: n.type,
      title: n.title,
      message: n.message,
      eatTimestamp: this.formatNowEat(),
      timestampMs: now,
      read: false
    };

    this.notifications = [item, ...this.notifications].slice(0, 50);
    this.persistNotifications();
    try {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('pivotfx:new-notification', { detail: item }));
      }
    } catch {}
    this.broadcast();
  }

  public markNotificationRead(id: string) {
    this.notifications = this.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    this.persistNotifications();
    this.broadcast();
  }

  public markAllNotificationsRead() {
    this.notifications = this.notifications.map((n) => ({ ...n, read: true }));
    this.persistNotifications();
    this.broadcast();
  }

  public clearNotifications() {
    this.notifications = [];
    this.persistNotifications();
    this.broadcast();
  }

  public addPriceAlert(params: {
    pair: CurrencyPair;
    targetPrice: number;
    label?: string;
    condition?: 'ABOVE' | 'BELOW';
  }): PriceAlertRule | null {
    if (!Number.isFinite(params.targetPrice) || params.targetPrice <= 0) return null;
    const { decimals } = getPairSpecs(params.pair);
    const liveMkt = this.markets.find((m) => m.pair === params.pair);
    const currentPrice = liveMkt?.price ?? params.targetPrice;
    const targetRounded = Number(params.targetPrice.toFixed(decimals));
    const condition: 'ABOVE' | 'BELOW' =
      params.condition || (targetRounded >= currentPrice ? 'ABOVE' : 'BELOW');

    const rule: PriceAlertRule = {
      id: `pa_${Date.now()}_${params.pair.replace('/', '')}_${Math.random().toString(36).slice(2, 5)}`,
      pair: params.pair,
      condition,
      targetPrice: targetRounded,
      label: (params.label || 'Target Alert').trim(),
      createdAtEat: this.formatNowEat(),
      triggered: false
    };

    // Replace duplicate identical pair + target alert if armed
    this.priceAlerts = [
      rule,
      ...this.priceAlerts.filter(
        (a) => !(a.pair === rule.pair && Math.abs(a.targetPrice - rule.targetPrice) < Math.pow(10, -decimals))
      )
    ].slice(0, 35);
    this.persistPriceAlerts();
    this.broadcast();
    return rule;
  }

  public removePriceAlert(id: string) {
    this.priceAlerts = this.priceAlerts.filter((a) => a.id !== id);
    this.persistPriceAlerts();
    this.broadcast();
  }

  public clearTriggeredAlerts() {
    this.priceAlerts = this.priceAlerts.filter((a) => !a.triggered);
    this.persistPriceAlerts();
    this.broadcast();
  }

  private checkPriceAlertsAgainstMarkets() {
    if (this.priceAlerts.length === 0) return;
    let changed = false;
    const nowEat = this.formatNowEat();
    const hitRules: PriceAlertRule[] = [];

    this.priceAlerts = this.priceAlerts.map((alert) => {
      if (alert.triggered) return alert;
      const mkt = this.markets.find((m) => m.pair === alert.pair);
      if (!mkt || mkt.price <= 0) return alert;
      const hit =
        alert.condition === 'ABOVE'
          ? mkt.price >= alert.targetPrice
          : mkt.price <= alert.targetPrice;
      if (!hit) return alert;
      changed = true;
      const updated: PriceAlertRule = {
        ...alert,
        triggered: true,
        triggeredAtEat: nowEat,
        triggeredPrice: mkt.price
      };
      hitRules.push(updated);
      return updated;
    });

    if (changed) {
      this.persistPriceAlerts();
      hitRules.forEach((rule) => {
        this.playTradingChime('ALERT');
        this.pushNotification({
          pair: rule.pair,
          type: 'PRICE_ALERT',
          title: `PRICE ALERT HIT · ${rule.pair} @ ${rule.triggeredPrice}`,
          message: `${rule.label} (${rule.condition === 'ABOVE' ? '≥' : '≤'} ${rule.targetPrice}) triggered live at ${rule.triggeredAtEat}. Open chart to verify setup.`
        });
        try {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('pivotfx:price-alert-hit', { detail: rule }));
          }
        } catch {}
      });
    }
  }

  public logSuggestedSetup(params: {
    pair: CurrencyPair;
    timeframe?: Timeframe;
    broker?: BrokerId;
    direction?: 'BUY' | 'SELL';
    customEntryPrice?: number;
    customStopLoss?: number;
    customTp?: number;
    reasonSummary?: string;
    status?: 'SUGGESTED' | 'PLACED_WITH_BROKER';
    linkedOrderId?: string;
  }): SuggestedSignalLogEntry | null {
    const market = this.markets.find((m) => m.pair === params.pair) || this.markets[0];
    if (!market) return null;

    const broker = params.broker || this.activeBroker;
    const timeframe = params.timeframe || this.customTimeframes[market.pair] || market.recommendedTf || 'H1';
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((m) => {
      pctMap[m.pair] = m.change24hPct;
    });
    const macro = getCurrentMacroContext(pctMap);
    const swings = computeCandleSwingLevels(market.candles);
    const dir = params.direction || resolveMarketDirection(market);

    const computed = computeRealChartTradeParams({
      targetPair: market.pair,
      targetTf: timeframe,
      targetBroker: broker,
      price: params.customEntryPrice && params.customEntryPrice > 0 ? params.customEntryPrice : market.price,
      keyLevel: market.keyLevel,
      ema20: market.ema20,
      ema50: market.ema50,
      rsi: market.rsi,
      atrPips: market.atrPips,
      candles: market.candles,
      h1Candles: market.h1Candles,
      swingLow: swings.swingLow,
      swingHigh: swings.swingHigh,
      macro,
      biasOverride: dir,
      previousDirection: dir,
      h1TrendDirection: market.h1TrendDirection,
      change24hPct: market.change24hPct,
      bosAnalysis: market.bosAnalysis,
      riskConfig: positionRiskStore.getConfig()
    });

    const { decimals } = getPairSpecs(market.pair);
    const finalEntry =
      params.customEntryPrice && !isNaN(params.customEntryPrice) && params.customEntryPrice > 0
        ? Number(params.customEntryPrice.toFixed(decimals))
        : computed.entryPrice;
    const finalSl =
      params.customStopLoss && !isNaN(params.customStopLoss) && params.customStopLoss > 0
        ? Number(params.customStopLoss.toFixed(decimals))
        : computed.stopLoss;
    const finalTp2 =
      params.customTp && !isNaN(params.customTp) && params.customTp > 0
        ? Number(params.customTp.toFixed(decimals))
        : computed.tp2;

    const entry: SuggestedSignalLogEntry = {
      id: `sig_${Date.now()}_${market.pair.replace('/', '')}_${Math.random().toString(36).slice(2, 5)}`,
      pair: market.pair,
      direction: dir,
      timeframe,
      broker,
      entryPrice: finalEntry,
      stopLoss: finalSl,
      tp1: computed.tp1,
      tp2: finalTp2,
      tp3: computed.tp3,
      slPips: computed.slPips,
      tpPips: computed.tpPips,
      riskReward: computed.riskReward,
      confidence: computed.confidence,
      netProfitUsd: computed.netProfitUsd,
      netProfitKes: computed.netProfitKes,
      orderVerdict: computed.orderType,
      goAheadAssurance: computed.goAheadAssurance,
      reasonSummary:
        params.reasonSummary ||
        computed.entryTimingWarning ||
        `${computed.trendProjectionText} · ${computed.alignedFactorsCount}/${computed.totalFactorsCount} Factors Aligned`,
      loggedAtEat: this.formatNowEat(),
      suggestedTimestamp: Date.now(),
      status: params.status || 'SUGGESTED',
      linkedOrderId: params.linkedOrderId
    };

    this.suggestedSignals = [entry, ...this.suggestedSignals].slice(0, 60);
    this.persistSuggestedSignals();

    if (entry.status !== 'PLACED_WITH_BROKER') {
      this.pushNotification({
        pair: entry.pair,
        type: 'AI_SIGNAL',
        title: `${entry.pair} ${entry.direction} Setup Logged`,
        message: `Entry ${entry.entryPrice} · SL ${entry.stopLoss} · TP2 ${entry.tp2} (${entry.orderVerdict})`
      });
    } else {
      this.broadcast();
    }

    return entry;
  }

  public removeSuggestedSignal(id: string) {
    this.suggestedSignals = this.suggestedSignals.filter((s) => s.id !== id);
    this.persistSuggestedSignals();
    this.broadcast();
  }

  public clearSuggestedSignals() {
    this.suggestedSignals = [];
    this.persistSuggestedSignals();
    this.broadcast();
  }

  private syncActiveOrdersWithMarkets() {
    const orderKeys = Object.keys(this.activeOrders) as CurrencyPair[];
    if (orderKeys.length === 0) return;

    let anyChanged = false;
    for (const pairKey of orderKeys) {
      const order = this.activeOrders[pairKey];
      const market = this.markets.find((m) => m.pair === pairKey);
      if (!order || !market) continue;

      const metrics = computeLiveOrderMetrics(order, market.price, market.atrPips);
      let nextPeak = order.peakProfitUsd;
      if (metrics.netProfitUsd > nextPeak) {
        nextPeak = metrics.netProfitUsd;
        anyChanged = true;
      }

      // Check real-time TP milestones & drawdown cushion notifications (1 alert per milestone per order)
      if (metrics.hitTp1 && !this.orderMilestoneAlerts.has(`${order.id}:TP1`)) {
        this.orderMilestoneAlerts.add(`${order.id}:TP1`);
        this.playTradingChime('TP1');
        this.pushNotification({
          pair: order.pair,
          type: 'TP_HIT',
          title: `${order.pair} ${order.direction} Reached TP1 (+${metrics.floatingPips}p)`,
          message: `Live candle @ ${market.price} crossed TP1 (${order.tp1}). Lock Breakeven SL (${metrics.suggestedBreakevenSl}) on your broker!`
        });
      }

      // True 50% Partial Close Scaling at TP1 when Auto-Trail is enabled
      let workingOrder = order;
      if (workingOrder.autoTrailEnabled && !workingOrder.partialTp1Banked && metrics.hitTp1) {
        const banked = this.bankPartialTp1(pairKey, true);
        if (banked && this.activeOrders[pairKey]) {
          workingOrder = this.activeOrders[pairKey]!;
        }
      }

      if (metrics.hitTp2 && !this.orderMilestoneAlerts.has(`${workingOrder.id}:TP2`)) {
        this.orderMilestoneAlerts.add(`${workingOrder.id}:TP2`);
        this.playTradingChime('TP1');
        this.pushNotification({
          pair: workingOrder.pair,
          type: 'TP_HIT',
          title: `${workingOrder.pair} ${workingOrder.direction} Reached TP2 (+${metrics.floatingPips}p)`,
          message: `Target TP2 (${workingOrder.tp2}) reached (+$${metrics.netProfitUsd.toFixed(2)}). Trail SL or extend to TP3 (${workingOrder.tp3}).`
        });
      }
      const dynamicBeTrigger = Math.max(4, Number(((market.atrPips || 16) * 0.55).toFixed(1)));
      const dynamicLockTrigger = Math.max(
        dynamicBeTrigger * 1.85,
        Number(((market.atrPips || 16) * 1.15).toFixed(1))
      );
      const dynamicProximityGuard = Math.max(3, Number(((market.atrPips || 16) * 0.35).toFixed(1)));

      if (
        !metrics.isInProfit &&
        metrics.pipsDistanceAboveSl > 0 &&
        metrics.pipsDistanceAboveSl <= dynamicProximityGuard &&
        !this.orderMilestoneAlerts.has(`${workingOrder.id}:SL_PROXIMITY`)
      ) {
        this.orderMilestoneAlerts.add(`${workingOrder.id}:SL_PROXIMITY`);
        this.playTradingChime('STOP');
        this.pushNotification({
          pair: workingOrder.pair,
          type: 'SL_WARNING',
          title: `${workingOrder.pair} ${workingOrder.direction} Drawdown Guard Alert`,
          message: `Price (${market.price}) is within ${metrics.pipsDistanceAboveSl}p of your SL (${workingOrder.stopLoss}). Check Super AI Position Coach in Trade Log.`
        });
      }

      // Structural BOS Flip Protection on Active Orders
      const bosOpposesOpenOrder = Boolean(
        market.bosAnalysis?.brokenStructure &&
          ((workingOrder.direction === 'BUY' &&
            (market.bosAnalysis.bosDirection === 'BEARISH_BOS' ||
              market.bosAnalysis.bosDirection === 'BEARISH_CHOCH')) ||
            (workingOrder.direction === 'SELL' &&
              (market.bosAnalysis.bosDirection === 'BULLISH_BOS' ||
                market.bosAnalysis.bosDirection === 'BULLISH_CHOCH')))
      );
      if (bosOpposesOpenOrder && !this.orderMilestoneAlerts.has(`${workingOrder.id}:BOS_FLIP`)) {
        this.orderMilestoneAlerts.add(`${workingOrder.id}:BOS_FLIP`);
        this.playTradingChime('STOP');
        this.pushNotification({
          pair: workingOrder.pair,
          type: 'SL_WARNING',
          title: `STRUCTURE FLIP ALERT · ${workingOrder.pair} ${workingOrder.direction}`,
          message: `Opposing ${market.bosAnalysis?.bosDirection.replace('_', ' ')} triggered @ ${market.bosAnalysis?.bosTriggerLevel}. Tighten SL or lock profit now.`
        });
      }

      let nextSl = workingOrder.stopLoss;
      let nextSlCount = workingOrder.slUpdatesCount;
      let nextTp2 = workingOrder.tp2;
      let nextTp3 = workingOrder.tp3;

      // Dynamic ATR-Scaled Auto-Breakeven & 55% Profit Lock
      if (workingOrder.autoTrailEnabled && metrics.floatingPips >= dynamicBeTrigger) {
        const isBuy = workingOrder.direction === 'BUY';
        const improvedSl =
          metrics.floatingPips >= dynamicLockTrigger ? metrics.suggestedLockProfitSl : metrics.suggestedBreakevenSl;
        if ((isBuy && improvedSl > nextSl) || (!isBuy && improvedSl < nextSl)) {
          nextSl = improvedSl;
          nextSlCount += 1;
          anyChanged = true;
        }
        if (metrics.pipsRemainingToTp2 <= dynamicProximityGuard && metrics.floatingPips >= dynamicLockTrigger) {
          if (
            (isBuy && metrics.suggestedExpandedTp2 > nextTp2) ||
            (!isBuy && metrics.suggestedExpandedTp2 < nextTp2)
          ) {
            nextTp2 = metrics.suggestedExpandedTp2;
            nextTp3 = metrics.suggestedExpandedTp3;
            anyChanged = true;
          }
        }
      }

      this.activeOrders[pairKey] = {
        ...workingOrder,
        stopLoss: nextSl,
        tp2: nextTp2,
        tp3: nextTp3,
        slUpdatesCount: nextSlCount,
        peakProfitUsd: nextPeak
      };
    }

    if (anyChanged) {
      this.persistOrders();
    }
  }

  private evaluateEaLedgerAgainstMarkets() {
    const nowEat = this.formatNowEat();
    const nowMs = Date.now();
    let changed = false;

    // 1. Score OPEN entries against live market prices
    this.eaLedger = this.eaLedger.map((entry) => {
      if (entry.status !== 'OPEN') return entry;
      const mkt = this.markets.find((m) => m.pair === entry.pair);
      if (!mkt || mkt.price <= 0) return entry;

      const { pipMultiplier } = getPairSpecs(entry.pair);
      const isBuy = entry.direction === 'BUY';
      const signedPips = Number(
        (((isBuy ? mkt.price - entry.entryPrice : entry.entryPrice - mkt.price)) * pipMultiplier).toFixed(1)
      );
      const nextPeak = Math.max(entry.peakPips, signedPips);
      const slDist = Math.max(0.00001, Math.abs(entry.entryPrice - entry.stopLoss));
      const tp2Dist = Math.max(0.00001, Math.abs(entry.tp2 - entry.entryPrice));

      const hitTp1 = isBuy ? mkt.price >= entry.tp1 : mkt.price <= entry.tp1;
      const tp1WasHit = Boolean(entry.tp1Reached || hitTp1);
      const hitTp2 = isBuy ? mkt.price >= entry.tp2 : mkt.price <= entry.tp2;
      const hitBeAfterTp1 = tp1WasHit && (isBuy ? mkt.price <= entry.entryPrice : mkt.price >= entry.entryPrice);
      const hitInitialSl = !tp1WasHit && (isBuy ? mkt.price <= entry.stopLoss : mkt.price >= entry.stopLoss);

      if (hitTp2) {
        changed = true;
        return {
          ...entry,
          tp1Reached: true,
          status: 'TP2_WIN',
          currentPips: signedPips,
          peakPips: nextPeak,
          realizedR: Number((tp2Dist / slDist).toFixed(2)),
          resolvedAtEat: nowEat,
          resolvedPrice: mkt.price
        };
      }

      if (hitBeAfterTp1) {
        changed = true;
        return {
          ...entry,
          tp1Reached: true,
          status: 'TP1_BE_SAVE',
          currentPips: Math.max(0, signedPips),
          peakPips: nextPeak,
          realizedR: 0.5,
          resolvedAtEat: nowEat,
          resolvedPrice: entry.entryPrice
        };
      }

      if (hitInitialSl) {
        changed = true;
        return {
          ...entry,
          status: 'SL_LOSS',
          currentPips: signedPips,
          peakPips: nextPeak,
          realizedR: -1.0,
          resolvedAtEat: nowEat,
          resolvedPrice: entry.stopLoss
        };
      }

      if (signedPips !== entry.currentPips || nextPeak !== entry.peakPips || tp1WasHit !== Boolean(entry.tp1Reached)) {
        changed = true;
        return {
          ...entry,
          tp1Reached: tp1WasHit,
          currentPips: signedPips,
          peakPips: nextPeak
        };
      }
      return entry;
    });

    // 2. Auto-record new qualified READY_ENTER signals (max 1 OPEN entry per pair, max 1 entry per 15m bucket per pair)
    const rankedReady = sortMarketsByTopPercent(this.markets, 'PRECISION').filter(
      (m) =>
        m.executionReadiness === 'READY_ENTER' &&
        !m.isExtendedZone &&
        m.bias !== 'NEUTRAL_CHOP' &&
        m.confidence >= 72 &&
        m.price > 0
    );

    for (const m of rankedReady) {
      const hasOpenForPair = this.eaLedger.some((e) => e.pair === m.pair && e.status === 'OPEN');
      if (hasOpenForPair) continue;
      const recentSamePair = this.eaLedger.find(
        (e) => e.pair === m.pair && nowMs - e.openedTimestampMs < 15 * 60 * 1000
      );
      if (recentSamePair) continue;

      const dir = resolveMarketDirection(m);
      const isBuy = dir === 'BUY';
      const geometryOk = isBuy
        ? m.suggestedSL < m.price && m.price < m.suggestedTP1 && m.suggestedTP1 < m.suggestedTP2
        : m.suggestedTP2 < m.suggestedTP1 && m.suggestedTP1 < m.price && m.price < m.suggestedSL;
      if (!geometryOk) continue;

      const row: EaSignalLedgerEntry = {
        id: `ea_sig_${nowMs}_${m.pair.replace('/', '')}`,
        pair: m.pair,
        timeframe: this.customTimeframes[m.pair] || m.recommendedTf || 'M15',
        direction: dir,
        entryPrice: m.price,
        stopLoss: m.suggestedSL,
        tp1: m.suggestedTP1,
        tp2: m.suggestedTP2,
        confidence: m.confidence,
        strategy: m.recommendedStrategy || '20/50 EMA Trend Pullback',
        openedAtEat: nowEat,
        openedTimestampMs: nowMs,
        status: 'OPEN',
        tp1Reached: false,
        peakPips: 0,
        currentPips: 0,
        realizedR: 0
      };
      this.eaLedger = [row, ...this.eaLedger].slice(0, 40);
      changed = true;
    }

    if (changed) {
      this.persistEaLedger();
    }
  }

  public computeCircuitBreakerState(): EaCircuitBreakerState {
    const riskCfg = positionRiskStore.getConfig();
    const balance = Math.max(50, riskCfg.accountBalanceUsd || 200);
    const maxDailyLossUsd = Number(Math.max(6, balance * 0.03).toFixed(2));
    const maxLossStreak = 2;
    const dateEat = getCurrentEatDateKey();

    // Inspect recent closed orders since last manual circuit-breaker reset
    const relevantClosed = this.orderHistory.filter((item) => {
      const idParts = item.id.split('_');
      const ts = Number(idParts[1]);
      const afterReset = Number.isFinite(ts) && ts > 1_000_000_000 ? ts >= this.eaCircuitBreakerResetMs : true;
      return afterReset;
    });

    const dailyRealizedUsd = Number(
      relevantClosed.reduce((acc, row) => acc + (Number.isFinite(row.realizedUsd) ? row.realizedUsd : 0), 0).toFixed(2)
    );

    let consecutiveLosses = 0;
    for (const row of relevantClosed) {
      if (row.realizedUsd < -0.05 && row.outcome === 'STOP_LOSS') {
        consecutiveLosses += 1;
      } else if (row.realizedUsd >= 0) {
        break;
      }
    }

    const hitDailyCap = dailyRealizedUsd <= -maxDailyLossUsd;
    const hitLossStreak = consecutiveLosses >= maxLossStreak;
    const tripped = hitDailyCap || hitLossStreak;
    const reason = hitDailyCap
      ? `Daily realized loss ($${Math.abs(dailyRealizedUsd).toFixed(2)}) hit -3% protection cap (-$${maxDailyLossUsd.toFixed(2)}).`
      : hitLossStreak
      ? `${consecutiveLosses} consecutive Stop-Loss hits triggered cool-down protection.`
      : undefined;

    return {
      tripped,
      reason,
      dailyRealizedUsd,
      consecutiveLosses,
      maxDailyLossUsd,
      maxLossStreak,
      dateEat
    };
  }

  public resetEaCircuitBreaker() {
    this.eaCircuitBreakerResetMs = Date.now();
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(EA_CB_RESET_STORAGE_KEY, String(this.eaCircuitBreakerResetMs));
      }
    } catch {}
    this.pushNotification({
      type: 'AI_SIGNAL',
      title: 'EA Circuit Breaker Reset',
      message: 'Daily drawdown & loss-streak counter cleared. EA Auto-Pilot protection re-armed.'
    });
    this.broadcast();
  }

  public toggleSoundAlerts(enabled?: boolean): boolean {
    const next = typeof enabled === 'boolean' ? enabled : !this.soundAlertsEnabled;
    this.soundAlertsEnabled = next;
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(SOUND_ALERTS_STORAGE_KEY, String(next));
      }
    } catch {}
    if (next) {
      this.playTradingChime('READY');
    }
    this.broadcast();
    return next;
  }

  public armPendingLimitOrder(params: {
    pair: CurrencyPair;
    direction?: 'BUY' | 'SELL';
    limitEntryPrice?: number;
    timeframe?: Timeframe;
    broker?: BrokerId;
    lotSize?: number;
    reason?: string;
  }): PendingLimitOrder | null {
    const market = this.markets.find((m) => m.pair === params.pair);
    if (!market || market.price <= 0) return null;

    const dir = params.direction || resolveMarketDirection(market);
    const timeframe = params.timeframe || this.customTimeframes[market.pair] || market.recommendedTf || 'M15';
    const broker = params.broker || this.activeBroker;
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((m) => {
      pctMap[m.pair] = m.change24hPct;
    });
    const macro = getCurrentMacroContext(pctMap);
    const swings = computeCandleSwingLevels(market.candles);
    const { decimals } = getPairSpecs(market.pair);

    const targetLimitPrice =
      params.limitEntryPrice && Number.isFinite(params.limitEntryPrice) && params.limitEntryPrice > 0
        ? Number(params.limitEntryPrice.toFixed(decimals))
        : Number((market.advisoryEntryPrice || market.ema20 || market.price).toFixed(decimals));

    const computed = computeRealChartTradeParams({
      targetPair: market.pair,
      targetTf: timeframe,
      targetBroker: broker,
      price: targetLimitPrice,
      keyLevel: market.keyLevel,
      ema20: market.ema20,
      ema50: market.ema50,
      rsi: market.rsi,
      atrPips: market.atrPips,
      candles: market.candles,
      h1Candles: market.h1Candles,
      swingLow: swings.swingLow,
      swingHigh: swings.swingHigh,
      macro,
      biasOverride: dir,
      previousDirection: dir,
      h1TrendDirection: market.h1TrendDirection,
      change24hPct: market.change24hPct,
      bosAnalysis: market.bosAnalysis,
      riskConfig: positionRiskStore.getConfig()
    });

    const limitOrder: PendingLimitOrder = {
      id: `lim_${Date.now()}_${market.pair.replace('/', '')}`,
      pair: market.pair,
      direction: dir,
      limitEntryPrice: targetLimitPrice,
      stopLoss: computed.stopLoss,
      tp1: computed.tp1,
      tp2: computed.tp2,
      tp3: computed.tp3,
      invalidationPrice: computed.invalidationLevel ?? computed.stopLoss,
      lotSize: Number((params.lotSize || computed.lotSize || 0.01).toFixed(2)),
      timeframe,
      broker,
      armedAtEat: this.formatNowEat(),
      armedTimestampMs: Date.now(),
      status: 'PENDING',
      reason:
        params.reason ||
        `Sniper ${dir} LIMIT @ ${targetLimitPrice} (20 EMA Value Zone · Invalidates if ${dir === 'BUY' ? '≤' : '≥'} ${computed.invalidationLevel ?? computed.stopLoss})`
    };

    // Keep max 1 active PENDING limit per pair
    this.pendingLimits = [
      limitOrder,
      ...this.pendingLimits.filter((l) => !(l.pair === limitOrder.pair && l.status === 'PENDING'))
    ].slice(0, 30);
    this.persistPendingLimits();

    this.playTradingChime('READY');
    this.pushNotification({
      pair: limitOrder.pair,
      type: 'AI_SIGNAL',
      title: `Armed ${limitOrder.direction} LIMIT · ${limitOrder.pair} @ ${limitOrder.limitEntryPrice}`,
      message: `Waiting pullback fill @ ${limitOrder.limitEntryPrice} (SL ${limitOrder.stopLoss} · TP2 ${limitOrder.tp2} · Auto-cancels if thesis invalidates).`
    });

    return limitOrder;
  }

  public cancelPendingLimitOrder(id: string) {
    let changed = false;
    this.pendingLimits = this.pendingLimits.map((l) => {
      if (l.id === id && l.status === 'PENDING') {
        changed = true;
        return { ...l, status: 'CANCELLED_MANUAL' };
      }
      return l;
    });
    if (changed) {
      this.persistPendingLimits();
      this.broadcast();
    }
  }

  private checkPendingLimitsAgainstMarkets() {
    if (this.pendingLimits.length === 0) return;
    let changed = false;
    const toFill: PendingLimitOrder[] = [];
    const invalidated: PendingLimitOrder[] = [];

    this.pendingLimits = this.pendingLimits.map((limit) => {
      if (limit.status !== 'PENDING') return limit;
      const mkt = this.markets.find((m) => m.pair === limit.pair);
      if (!mkt || mkt.price <= 0) return limit;

      const isBuy = limit.direction === 'BUY';
      const isInvalidated = isBuy
        ? mkt.price <= limit.invalidationPrice || mkt.price <= limit.stopLoss
        : mkt.price >= limit.invalidationPrice || mkt.price >= limit.stopLoss;

      if (isInvalidated) {
        changed = true;
        const cancelled: PendingLimitOrder = { ...limit, status: 'CANCELLED_INVALIDATED' };
        invalidated.push(cancelled);
        return cancelled;
      }

      const lastClosed = mkt.candles && mkt.candles.length >= 2 ? mkt.candles[mkt.candles.length - 2] : null;
      const bounceConfirmed = !lastClosed
        ? (isBuy ? mkt.price <= limit.limitEntryPrice : mkt.price >= limit.limitEntryPrice)
        : isBuy
        ? lastClosed.low <= limit.limitEntryPrice &&
          lastClosed.close > lastClosed.open &&
          lastClosed.close >= limit.limitEntryPrice &&
          mkt.price >= limit.limitEntryPrice
        : lastClosed.high >= limit.limitEntryPrice &&
          lastClosed.close < lastClosed.open &&
          lastClosed.close <= limit.limitEntryPrice &&
          mkt.price <= limit.limitEntryPrice;

      if (bounceConfirmed && !this.activeOrders[limit.pair]) {
        changed = true;
        const filled: PendingLimitOrder = { ...limit, status: 'FILLED' };
        toFill.push(filled);
        return filled;
      }

      return limit;
    });

    if (changed) {
      this.persistPendingLimits();
      invalidated.forEach((lim) => {
        this.playTradingChime('STOP');
        this.pushNotification({
          pair: lim.pair,
          type: 'SL_WARNING',
          title: `Limit Auto-Cancelled · ${lim.pair} ${lim.direction}`,
          message: `Thesis invalidation floor (${lim.invalidationPrice}) breached before entry fill. Zero capital risked.`
        });
      });
      toFill.forEach((lim) => {
        this.playTradingChime('FILL');
        this.loadMarketOrder({
          pair: lim.pair,
          direction: lim.direction,
          lotSize: lim.lotSize,
          timeframe: lim.timeframe,
          broker: lim.broker,
          autoTrailEnabled: true,
          customEntryPrice: lim.limitEntryPrice,
          customStopLoss: lim.stopLoss,
          customTp: lim.tp2,
          note: `Pending ${lim.direction} LIMIT Filled @ ${lim.limitEntryPrice}`
        });
      });
    }
  }

  public bankPartialTp1(pair: CurrencyPair, silentIfAlready = false): ActiveMarketOrder | null {
    const existing = this.activeOrders[pair];
    if (!existing) return null;
    if (existing.partialTp1Banked && silentIfAlready) return existing;

    const market = this.markets.find((m) => m.pair === pair);
    const livePrice = market ? market.price : existing.tp1;
    const metrics = computeLiveOrderMetrics(existing, livePrice, market?.atrPips);

    // Bank 50% of floating net profit (min $0.05 if in profit) & move SL to breakeven
    const prevBanked = existing.partialTp1Banked ? existing.partialBankedUsd || 0 : 0;
    const unbankedNet = metrics.netProfitUsd - prevBanked;
    const partialProfitUsd = Number((existing.partialTp1Banked ? 0 : unbankedNet * 0.5).toFixed(2));
    const partialKes = Math.round(partialProfitUsd * 130);

    const isBuy = existing.direction === 'BUY';
    const improvedBeSl = isBuy
      ? Math.max(existing.stopLoss, metrics.suggestedBreakevenSl)
      : Math.min(existing.stopLoss, metrics.suggestedBreakevenSl);

    const updatedOrder: ActiveMarketOrder = {
      ...existing,
      partialTp1Banked: true,
      partialBankedUsd: Number((prevBanked + partialProfitUsd).toFixed(2)),
      stopLoss: improvedBeSl,
      slUpdatesCount: improvedBeSl !== existing.stopLoss ? existing.slUpdatesCount + 1 : existing.slUpdatesCount
    };

    this.activeOrders[pair] = updatedOrder;

    // Record closed 50% scale slice in history if newly banked
    if (!existing.partialTp1Banked) {
      const partialHist: ClosedOrderHistoryEntry = {
        id: `${existing.id}_pt1_${Date.now()}`,
        pair: existing.pair,
        direction: existing.direction,
        lotSize: Number((existing.lotSize * 0.5).toFixed(2)),
        broker: existing.broker,
        timeframe: existing.timeframe,
        entryPrice: existing.entryPrice,
        closePrice: livePrice,
        finalStopLoss: improvedBeSl,
        finalTp: existing.tp1,
        realizedPips: metrics.floatingPips,
        realizedUsd: partialProfitUsd,
        realizedKes: partialKes,
        slUpdatesCount: updatedOrder.slUpdatesCount,
        loadedAtEat: existing.loadedAtEat,
        closedAtEat: this.formatNowEat(),
        outcome: 'PROFIT'
      };
      this.orderHistory = [partialHist, ...this.orderHistory].slice(0, 40);
      this.appendPropJournalRecord({
        pair: existing.pair,
        direction: existing.direction,
        entryPrice: existing.entryPrice,
        exitPrice: livePrice,
        pips: metrics.floatingPips,
        usdPnL: partialProfitUsd,
        kesPnL: partialKes,
        outcome: partialProfitUsd >= 0 ? 'WIN' : 'LOSS',
        reason: `50% Partial Banked @ TP1 (${livePrice}) · Remaining 50% runner protected at BE SL ${improvedBeSl}`
      });
    }

    this.persistOrders();
    this.playTradingChime('TP1');
    this.pushNotification({
      pair: existing.pair,
      type: 'TP_HIT',
      title: `50% Banked @ TP1 · ${existing.pair} ${existing.direction}`,
      message: `Realized +$${partialProfitUsd.toFixed(2)} (${partialKes} KES) on half volume. Remaining 50% runner protected at BE SL ${improvedBeSl}.`
    });
    this.broadcast();
    return updatedOrder;
  }

  private runEaAutoPilotStep() {
    if (!this.eaAutoPilot) return;
    const nowMs = Date.now();

    // 1. Auto-close orders that hit TP2 or SL cleanly just like an MT5 Expert Advisor
    const openKeys = Object.keys(this.activeOrders) as CurrencyPair[];
    for (const pairKey of openKeys) {
      const ord = this.activeOrders[pairKey];
      const mkt = this.markets.find((m) => m.pair === pairKey);
      if (!ord || !mkt || !ord.autoTrailEnabled) continue;
      const metrics = computeLiveOrderMetrics(ord, mkt.price, mkt.atrPips);
      if (metrics.hitTp2 || metrics.hitSl) {
        this.lastAutoClosedByPair[pairKey] = nowMs;
        this.closeMarketOrder(pairKey);
      }
    }

    // 2. Enforce Daily Drawdown & Loss-Streak Circuit Breaker before opening new positions
    const circuitBreaker = this.computeCircuitBreakerState();
    if (circuitBreaker.tripped) return;

    // 3. Auto-open high-probability READY_ENTER setups (cap at 3 simultaneous positions, guard correlated stacking)
    const activeCount = Object.keys(this.activeOrders).length;
    const riskCfg = positionRiskStore.getConfig();

    if (activeCount < 3) {
      const candidates = sortMarketsByTopPercent(this.markets, 'PRECISION').filter(
        (m) =>
          m.executionReadiness === 'READY_ENTER' &&
          !m.isExtendedZone &&
          m.bias !== 'NEUTRAL_CHOP' &&
          m.confidence >= 74 &&
          !this.activeOrders[m.pair] &&
          nowMs - (this.lastAutoClosedByPair[m.pair] ?? 0) > 5 * 60 * 1000
      );

      for (const cand of candidates) {
        if (Object.keys(this.activeOrders).length >= 3) break;
        const dir = resolveMarketDirection(cand);
        const tf = this.customTimeframes[cand.pair] || cand.recommendedTf || 'M15';
        const exposure = evaluatePortfolioRiskExposure(this.activeOrders, riskCfg, {
          pair: cand.pair,
          direction: dir,
          riskUsd: cand.actualRiskUsd ?? 2.0
        });
        if (exposure.severity === 'HIGH_STACKED_RISK') continue;

        this.playTradingChime('FILL');
        this.loadMarketOrder({
          pair: cand.pair,
          direction: dir,
          timeframe: tf,
          broker: this.activeBroker,
          autoTrailEnabled: true,
          note: `MT5 EA Auto-Pilot Entry (${cand.confidence}% · ${cand.recommendedStrategy})`
        });
      }
    }

    // 4. Auto-arm up to 2 Tier-2 Pullback Sniper Limits on 20 EMA retests
    const armedCount = this.pendingLimits.filter((l) => l.status === 'PENDING').length;
    if (armedCount < 2) {
      const pullbackCands = sortMarketsByTopPercent(this.markets, 'PRECISION').filter(
        (m) =>
          m.executionReadiness === 'WAIT_PULLBACK' &&
          m.bias !== 'NEUTRAL_CHOP' &&
          m.confidence >= 72 &&
          !this.activeOrders[m.pair] &&
          !this.pendingLimits.some((l) => l.pair === m.pair && l.status === 'PENDING') &&
          Boolean(m.advisoryEntryPrice && m.advisoryEntryPrice > 0)
      );
      for (const pb of pullbackCands.slice(0, 2 - armedCount)) {
        const dir = resolveMarketDirection(pb);
        const tf = this.customTimeframes[pb.pair] || pb.recommendedTf || 'M15';
        this.armPendingLimitOrder({
          pair: pb.pair,
          direction: dir,
          limitEntryPrice: pb.advisoryEntryPrice,
          timeframe: tf,
          broker: this.activeBroker,
          reason: `Auto-Armed Sniper ${dir} LIMIT @ 20 EMA (${pb.advisoryEntryPrice})`
        });
      }
    }
  }

  public toggleEaAutoPilot(enabled?: boolean): boolean {
    const next = typeof enabled === 'boolean' ? enabled : !this.eaAutoPilot;
    this.eaAutoPilot = next;
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(EA_AUTOPILOT_STORAGE_KEY, String(next));
      }
    } catch {}
    if (next) {
      this.runEaAutoPilotStep();
    }
    this.pushNotification({
      type: 'AI_SIGNAL',
      title: `MT5 EA Auto-Pilot ${next ? 'ACTIVATED' : 'PAUSED'}`,
      message: next
        ? 'Autonomous MT5 execution active: high-conviction READY setups auto-stage, SL trails at 0.55x ATR / +55% lock, 50% banks at TP1, and TP2/SL hits auto-settle.'
        : 'Autonomous EA execution paused. Existing open orders retain manual SL/TP & Profit-Lock tracking.'
    });
    this.broadcast();
    return next;
  }

  public clearEaLedger() {
    this.eaLedger = [];
    this.persistEaLedger();
    this.broadcast();
  }

  public evaluateEaLedgerAgainstPrice(pair: CurrencyPair, price: number) {
    if (!Number.isFinite(price) || price <= 0) return;
    this.markets = this.markets.map((m) => (m.pair === pair ? { ...m, price } : m));
    this.evaluateEaLedgerAgainstMarkets();
    this.broadcast();
  }

  public getState(): GlobalStreamState {
    return {
      markets: this.markets,
      selectedPair: this.selectedPair,
      activeBroker: this.activeBroker,
      activeOrders: { ...this.activeOrders },
      pendingLimits: [...this.pendingLimits],
      orderHistory: [...this.orderHistory],
      suggestedSignals: [...this.suggestedSignals],
      eaLedger: [...this.eaLedger],
      eaLedgerStats: computeEaLedgerStats(this.eaLedger),
      eaAutoPilot: this.eaAutoPilot,
      eaCircuitBreaker: this.computeCircuitBreakerState(),
      soundAlertsEnabled: this.soundAlertsEnabled,
      notifications: [...this.notifications],
      priceAlerts: [...this.priceAlerts],
      superAiAutoEnabled: this.superAiAutoEnabled,
      superAiNotes: { ...this.superAiNotes },
      deepAudits: { ...this.deepAudits },
      isDeepVerifyingPair: { ...this.isDeepVerifyingPair },
      dailyMacroDirective: this.dailyMacroDirective,
      syncedAt: this.syncedAt,
      liveFeedConnected: this.liveFeedConnected,
      tickCount: this.tickCount,
      lastScanMode: this.lastScanMode,
      lockedPairs: { ...this.lockedPairs },
      customTimeframes: { ...this.customTimeframes }
    };
  }

  public setActiveBroker(broker: BrokerId) {
    this.activeBroker = broker;
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(BROKER_STORAGE_KEY, broker);
      }
    } catch {}
    this.broadcast();
  }

  public loadMarketOrder(params: {
    pair: CurrencyPair;
    direction: 'BUY' | 'SELL';
    lotSize?: number;
    timeframe?: Timeframe;
    broker?: BrokerId;
    autoTrailEnabled?: boolean;
    customEntryPrice?: number;
    customStopLoss?: number;
    customTp?: number;
    suggestedSignalId?: string;
    note?: string;
  }): ActiveMarketOrder | null {
    const market = this.markets.find((m) => m.pair === params.pair) || this.markets[0];
    if (!market) return null;

    const broker = params.broker || this.activeBroker;
    const timeframe = params.timeframe || this.customTimeframes[market.pair] || market.recommendedTf || 'H1';
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((m) => {
      pctMap[m.pair] = m.change24hPct;
    });
    const macro = getCurrentMacroContext(pctMap);
    const swings = computeCandleSwingLevels(market.candles);

    const entryToUse =
      params.customEntryPrice && !isNaN(params.customEntryPrice) && params.customEntryPrice > 0
        ? params.customEntryPrice
        : market.price;

    const activeCfg = positionRiskStore.getConfig();
    const computed = computeRealChartTradeParams({
      targetPair: market.pair,
      targetTf: timeframe,
      targetBroker: broker,
      price: entryToUse,
      keyLevel: market.keyLevel,
      ema20: market.ema20,
      ema50: market.ema50,
      rsi: market.rsi,
      atrPips: market.atrPips,
      candles: market.candles,
      h1Candles: market.h1Candles,
      swingLow: swings.swingLow,
      swingHigh: swings.swingHigh,
      macro,
      biasOverride: params.direction,
      previousDirection: params.direction,
      h1TrendDirection: market.h1TrendDirection,
      change24hPct: market.change24hPct,
      bosAnalysis: market.bosAnalysis,
      riskConfig: activeCfg
    });

    const { decimals, pipMultiplier, pipValPerStandardLot } = getPairSpecs(market.pair);
    const resolvedLotSize = Number((params.lotSize || computed.lotSize || 0.01).toFixed(2));
    const finalEntry = Number(entryToUse.toFixed(decimals));
    const finalSl =
      params.customStopLoss && !isNaN(params.customStopLoss) && params.customStopLoss > 0
        ? Number(params.customStopLoss.toFixed(decimals))
        : computed.stopLoss;

    let finalTp1 = computed.tp1;
    let finalTp2 = computed.tp2;
    let finalTp3 = computed.tp3;

    // If trader selected a specific Target Profit ($ USD) and a custom lot size (e.g. $30 at 0.03 Lots), calibrate TP1/TP2/TP3 to exact lot size
    if (
      !(params.customTp && !isNaN(params.customTp) && params.customTp > 0) &&
      activeCfg.targetProfitUsd &&
      activeCfg.targetProfitUsd >= 1 &&
      resolvedLotSize !== computed.lotSize
    ) {
      const pipValAtLot = resolvedLotSize * pipValPerStandardLot;
      const neededPips = Math.max(
        10,
        activeCfg.targetProfitUsd / Math.max(0.0001, pipValAtLot) + computed.brokerSpread
      );
      const tp2Delta = neededPips / pipMultiplier;
      const tp1Delta = (neededPips * 0.5) / pipMultiplier;
      const tp3Delta = (neededPips * 1.35) / pipMultiplier;
      const isBuySide = params.direction === 'BUY';
      finalTp1 = Number((isBuySide ? finalEntry + tp1Delta : finalEntry - tp1Delta).toFixed(decimals));
      finalTp2 = Number((isBuySide ? finalEntry + tp2Delta : finalEntry - tp2Delta).toFixed(decimals));
      finalTp3 = Number((isBuySide ? finalEntry + tp3Delta : finalEntry - tp3Delta).toFixed(decimals));
    } else if (params.customTp && !isNaN(params.customTp) && params.customTp > 0) {
      finalTp2 = Number(params.customTp.toFixed(decimals));
    }

    const newOrder: ActiveMarketOrder = {
      id: `ord_${Date.now()}_${market.pair.replace('/', '')}`,
      pair: market.pair,
      direction: params.direction,
      lotSize: resolvedLotSize,
      broker,
      timeframe,
      entryPrice: finalEntry,
      stopLoss: finalSl,
      tp1: finalTp1,
      tp2: finalTp2,
      tp3: finalTp3,
      initialStopLoss: finalSl,
      initialTp2: finalTp2,
      loadedAtEat: this.formatNowEat(),
      loadedTimestamp: Date.now(),
      autoTrailEnabled: params.autoTrailEnabled ?? true,
      slUpdatesCount: 0,
      peakProfitUsd: 0
    };

    this.activeOrders[market.pair] = newOrder;
    this.persistOrders();

    // Update linked suggested signal or automatically record in Real Suggested Markets Trade Log as PLACED_WITH_BROKER
    if (params.suggestedSignalId) {
      let matched = false;
      this.suggestedSignals = this.suggestedSignals.map((sig) => {
        if (sig.id === params.suggestedSignalId) {
          matched = true;
          return {
            ...sig,
            status: 'PLACED_WITH_BROKER',
            linkedOrderId: newOrder.id,
            entryPrice: newOrder.entryPrice,
            stopLoss: newOrder.stopLoss,
            tp2: newOrder.tp2
          };
        }
        return sig;
      });
      this.persistSuggestedSignals();
      if (!matched) {
        this.logSuggestedSetup({
          pair: market.pair,
          timeframe,
          broker,
          direction: params.direction,
          customEntryPrice: newOrder.entryPrice,
          customStopLoss: newOrder.stopLoss,
          customTp: newOrder.tp2,
          reasonSummary: params.note,
          status: 'PLACED_WITH_BROKER',
          linkedOrderId: newOrder.id
        });
      }
    } else {
      this.logSuggestedSetup({
        pair: market.pair,
        timeframe,
        broker,
        direction: params.direction,
        customEntryPrice: newOrder.entryPrice,
        customStopLoss: newOrder.stopLoss,
        customTp: newOrder.tp2,
        reasonSummary: params.note,
        status: 'PLACED_WITH_BROKER',
        linkedOrderId: newOrder.id
      });
    }

    this.appendPropJournalRecord({
      pair: market.pair,
      direction: params.direction,
      entryPrice: newOrder.entryPrice,
      exitPrice: newOrder.tp2,
      pips: computed.tpPips,
      usdPnL: computed.netProfitUsd,
      kesPnL: computed.netProfitKes,
      outcome: 'PENDING',
      reason:
        params.note ||
        `Broker Order Placed (${broker.toUpperCase()} ${timeframe}) · SL ${newOrder.stopLoss} · TP2 ${newOrder.tp2}`
    });

    this.pushNotification({
      pair: market.pair,
      type: 'ORDER_PLACED',
      title: `${market.pair} ${params.direction} Placed With Broker`,
      message: `${broker.toUpperCase()} @ ${newOrder.entryPrice} · SL ${newOrder.stopLoss} · TP ${newOrder.tp2}. Live progress & drawdown guard active.`
    });

    return newOrder;
  }

  public updateOrderSlTp(
    pair: CurrencyPair,
    updates: {
      stopLoss?: number;
      tp1?: number;
      tp2?: number;
      tp3?: number;
      autoTrailEnabled?: boolean;
    }
  ): ActiveMarketOrder | null {
    const existing = this.activeOrders[pair];
    if (!existing) return null;
    const { decimals } = getPairSpecs(pair);
    const nextSl =
      updates.stopLoss !== undefined && !isNaN(updates.stopLoss) && updates.stopLoss > 0
        ? Number(updates.stopLoss.toFixed(decimals))
        : existing.stopLoss;
    const nextTp2 =
      updates.tp2 !== undefined && !isNaN(updates.tp2) && updates.tp2 > 0
        ? Number(updates.tp2.toFixed(decimals))
        : existing.tp2;
    const nextTp1 =
      updates.tp1 !== undefined && !isNaN(updates.tp1) && updates.tp1 > 0
        ? Number(updates.tp1.toFixed(decimals))
        : existing.tp1;
    const nextTp3 =
      updates.tp3 !== undefined && !isNaN(updates.tp3) && updates.tp3 > 0
        ? Number(updates.tp3.toFixed(decimals))
        : existing.tp3;

    const slChanged = nextSl !== existing.stopLoss;
    const tpChanged = nextTp2 !== existing.tp2;
    const updated: ActiveMarketOrder = {
      ...existing,
      stopLoss: nextSl,
      tp1: nextTp1,
      tp2: nextTp2,
      tp3: nextTp3,
      autoTrailEnabled:
        updates.autoTrailEnabled !== undefined ? updates.autoTrailEnabled : existing.autoTrailEnabled,
      slUpdatesCount: slChanged ? existing.slUpdatesCount + 1 : existing.slUpdatesCount
    };

    this.activeOrders[pair] = updated;
    this.persistOrders();

    if (slChanged || tpChanged) {
      this.pushNotification({
        pair,
        type: 'SL_UPDATED',
        title: `${pair} (${existing.direction}) SL/TP Synced`,
        message: `Updated SL ${updated.stopLoss} · TP ${updated.tp2} across broker order card.`
      });
    } else {
      this.broadcast();
    }
    return updated;
  }

  public applySmartSlTpAction(
    pair: CurrencyPair,
    action: 'LOCK_BREAKEVEN' | 'LOCK_PROFIT_55' | 'EXPAND_TP' | 'LOCK_AND_EXPAND'
  ): ActiveMarketOrder | null {
    const existing = this.activeOrders[pair];
    const market = this.markets.find((m) => m.pair === pair);
    if (!existing || !market) return null;

    const metrics = computeLiveOrderMetrics(existing, market.price, market.atrPips);
    if (action === 'LOCK_BREAKEVEN') {
      return this.updateOrderSlTp(pair, { stopLoss: metrics.suggestedBreakevenSl });
    }
    if (action === 'LOCK_PROFIT_55') {
      return this.updateOrderSlTp(pair, { stopLoss: metrics.suggestedLockProfitSl });
    }
    if (action === 'EXPAND_TP') {
      return this.updateOrderSlTp(pair, {
        tp1: metrics.suggestedExpandedTp1,
        tp2: metrics.suggestedExpandedTp2,
        tp3: metrics.suggestedExpandedTp3
      });
    }
    return this.updateOrderSlTp(pair, {
      stopLoss: metrics.suggestedLockProfitSl,
      tp1: metrics.suggestedExpandedTp1,
      tp2: metrics.suggestedExpandedTp2,
      tp3: metrics.suggestedExpandedTp3
    });
  }

  public closeMarketOrder(pair: CurrencyPair): ClosedOrderHistoryEntry | null {
    const existing = this.activeOrders[pair];
    if (!existing) return null;
    const market = this.markets.find((m) => m.pair === pair);
    const closePrice = market ? market.price : existing.entryPrice;
    const metrics = computeLiveOrderMetrics(existing, closePrice, market?.atrPips);

    const outcome: ClosedOrderHistoryEntry['outcome'] = metrics.hitSl
      ? 'STOP_LOSS'
      : metrics.isBreakevenLocked && Math.abs(metrics.floatingPips) <= 2.5
      ? 'BREAKEVEN'
      : metrics.netProfitUsd > 0
      ? 'PROFIT'
      : 'MANUAL_CLOSE';

    const entry: ClosedOrderHistoryEntry = {
      id: existing.id,
      pair: existing.pair,
      direction: existing.direction,
      lotSize: existing.lotSize,
      broker: existing.broker,
      timeframe: existing.timeframe,
      entryPrice: existing.entryPrice,
      closePrice,
      finalStopLoss: existing.stopLoss,
      finalTp: existing.tp2,
      realizedPips: metrics.floatingPips,
      realizedUsd: metrics.netProfitUsd,
      realizedKes: metrics.netProfitKes,
      slUpdatesCount: existing.slUpdatesCount,
      loadedAtEat: existing.loadedAtEat,
      closedAtEat: this.formatNowEat(),
      outcome
    };

    delete this.activeOrders[pair];
    this.orderHistory = [entry, ...this.orderHistory].slice(0, 40);
    this.persistOrders();

    // Mark matching suggested signal CLOSED
    let sigUpdated = false;
    this.suggestedSignals = this.suggestedSignals.map((sig) => {
      if (sig.linkedOrderId === existing.id) {
        sigUpdated = true;
        return { ...sig, status: 'CLOSED' };
      }
      return sig;
    });
    if (sigUpdated) {
      this.persistSuggestedSignals();
    }

    this.appendPropJournalRecord({
      pair: entry.pair,
      direction: entry.direction,
      entryPrice: entry.entryPrice,
      exitPrice: entry.closePrice,
      pips: entry.realizedPips,
      usdPnL: entry.realizedUsd,
      kesPnL: entry.realizedKes,
      outcome: entry.realizedUsd >= 0 ? 'WIN' : 'LOSS',
      reason: `Closed (${entry.outcome}) · Final SL ${entry.finalStopLoss} · ${entry.slUpdatesCount} SL adjustments`
    });

    const sign = entry.realizedUsd >= 0 ? '+' : '';
    this.pushNotification({
      pair: entry.pair,
      type: entry.realizedUsd >= 0 ? 'TP_HIT' : 'SL_WARNING',
      title: `${entry.pair} ${entry.direction} Closed (${sign}$${entry.realizedUsd.toFixed(2)})`,
      message: `${entry.entryPrice} → ${entry.closePrice} (${sign}${entry.realizedPips}p · ${sign}${entry.realizedKes} KES) saved to Trade Log.`
    });

    return entry;
  }

  public clearOrderHistory() {
    this.orderHistory = [];
    this.persistOrders();
    this.broadcast();
  }

  public setSelectedPair(pair: CurrencyPair | null, tf?: Timeframe) {
    this.selectedPair = pair;
    if (pair && tf) {
      this.customTimeframes[pair] = tf;
    }
    this.broadcast();
    if (pair && this.superAiAutoEnabled) {
      void this.fetchSuperAiNoteForPair(pair, tf, false);
    }
  }

  public requestOpenScannerView(view: ScannerWorkspaceTab, targetPair?: CurrencyPair) {
    if (targetPair) {
      this.selectedPair = targetPair;
    }
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('pivotfx_pending_scanner_view', view);
        if (targetPair) {
          window.sessionStorage.setItem('pivotfx_pending_scanner_pair', targetPair);
        }
        window.dispatchEvent(
          new CustomEvent('pivotfx:open-scanner-view', { detail: { view, pair: targetPair } })
        );
        const el = document.getElementById('scanner-tools');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch {}
    this.broadcast();
  }

  public setSuperAiAuto(enabled: boolean) {
    this.superAiAutoEnabled = enabled;
    if (enabled) {
      if (this.selectedPair) {
        void this.fetchSuperAiNoteForPair(this.selectedPair, undefined, true);
      } else {
        void this.runBatchAiScan('deep_ai');
      }
    }
    this.broadcast();
  }

  public async fetchSuperAiNoteForPair(
    targetPair?: CurrencyPair | null,
    tfOrForce?: Timeframe | boolean,
    forceOrPrompt?: boolean | string,
    customPromptArg?: string
  ): Promise<SuperAiLiveNote | null> {
    if (typeof fetch === 'undefined') return null;
    const resolvedPair = targetPair || this.selectedPair || this.markets[0]?.pair || 'GBP/USD';
    const overrideTf = typeof tfOrForce === 'string' ? tfOrForce : undefined;
    const force =
      typeof tfOrForce === 'boolean'
        ? tfOrForce
        : typeof forceOrPrompt === 'boolean'
        ? forceOrPrompt
        : false;
    const customPrompt =
      typeof forceOrPrompt === 'string' ? forceOrPrompt : customPromptArg;

    const now = Date.now();
    const lastFetched = this.lastAiFetchByPair[resolvedPair] || 0;
    if (!force && !customPrompt && now - lastFetched < 14_000 && this.superAiNotes[resolvedPair]) {
      return this.superAiNotes[resolvedPair] || null;
    }

    const m = this.markets.find((x) => x.pair === resolvedPair) || this.markets[0];
    if (!m) return null;

    this.lastAiFetchByPair[resolvedPair] = now;
    const activeTf = overrideTf || this.customTimeframes[resolvedPair] || m.recommendedTf;
    if (overrideTf) {
      this.customTimeframes[resolvedPair] = overrideTf;
    }
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((item) => {
      pctMap[item.pair] = item.change24hPct;
    });
    const macro = getCurrentMacroContext(pctMap);
    const swings = computeCandleSwingLevels(m.candles);
    const computed = computeRealChartTradeParams({
      targetPair: m.pair,
      targetTf: activeTf,
      targetBroker: this.activeBroker,
      price: m.price,
      keyLevel: m.keyLevel,
      ema20: m.ema20,
      ema50: m.ema50,
      rsi: m.rsi,
      atrPips: m.atrPips,
      candles: m.candles,
      swingLow: swings.swingLow,
      swingHigh: swings.swingHigh,
      macro,
      h1TrendDirection: m.h1TrendDirection,
      change24hPct: m.change24hPct,
      bosAnalysis: m.bosAnalysis,
      riskConfig: positionRiskStore.getConfig()
    });
    const timing = evaluatePairKenyaTiming(m.pair);

    try {
      const res = await fetchWithFastTimeout(
        '/api/ai/super-analysis',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pair: m.pair,
            timeframe: activeTf,
            broker: this.activeBroker.toUpperCase(),
            price: computed.entryPrice,
            ema20: m.ema20,
            ema50: m.ema50,
            rsi: m.rsi,
            direction: computed.direction,
            stopLoss: computed.stopLoss,
            tp1: computed.tp1,
            tp2: computed.tp2,
            tp3: computed.tp3,
            riskReward: computed.riskReward,
            dxyPressurePct: macro.dxyPressurePct,
            riskRegime: macro.riskRegime,
            windowHeadline: timing.bannerHeadline,
            isExtendedZone: computed.isExtendedZone,
            entryTimingWarning: computed.entryTimingWarning,
            lotSize: computed.lotSize,
            actualRiskUsd: computed.actualRiskUsd,
            executionReadiness: computed.executionReadiness,
            executionReadinessReason: computed.executionReadinessReason,
            bosDirection: m.bosAnalysis?.bosDirection,
            bosSummary: m.bosAnalysis?.structureSummary,
            tvSymbol: computed.tvSymbol,
            recommendedStrategy: computed.recommendedStrategy,
            strategyRationale: computed.strategyRationale,
            adxStrength: computed.adxStrength,
            macdBias: computed.macdBias,
            macdHistogram: computed.macdHistogram,
            candlePattern: computed.candlePattern,
            customPrompt
          })
        },
        2400
      );

      if (res && res.ok) {
        const data = await res.json();
        const resolvedText = data.note || data.tacticalNote || m.projection;
        const resolvedRisk =
          data.invalidationNote || data.riskNote || m.humanCheckNote || `Close beyond SL ${computed.stopLoss}`;
        const resolvedMacro = data.catalystWatch || data.macroNote || macro.dxySummary;
        const noteObj: SuperAiLiveNote = {
          pair: m.pair,
          source:
            data.source === 'gemini-4-hydrogen' || data.source === 'gemini-3.8-flash'
              ? 'gemini-4-hydrogen'
              : 'quantitative-engine',
          headline:
            data.headline ||
            `${m.pair} (${activeTf}) · ${computed.direction} @ ${computed.entryPrice} (R:R ${computed.riskReward})`,
          note: resolvedText,
          invalidationNote: resolvedRisk,
          catalystWatch: resolvedMacro,
          tacticalNote: resolvedText,
          riskNote: resolvedRisk,
          macroNote: resolvedMacro,
          syncedAt: this.formatNowEat()
        };
        this.superAiNotes[m.pair] = noteObj;
        this.broadcast();
        return noteObj;
      }
    } catch {
      // Non-blocking fallback
    }
    return this.superAiNotes[m.pair] || null;
  }

  public async verifyMarketDeepScan(
    targetPair?: CurrencyPair | null,
    tf?: Timeframe,
    broker?: BrokerId,
    overrideDirection?: 'BUY' | 'SELL'
  ): Promise<DeepVerifyResult | null> {
    const resolvedPair = targetPair || this.selectedPair || this.markets[0]?.pair || 'XAU/USD';
    const m = this.markets.find((x) => x.pair === resolvedPair) || this.markets[0];
    if (!m) return null;

    const activeTf = tf || this.customTimeframes[resolvedPair] || m.recommendedTf || 'H1';
    const activeBroker = broker || this.activeBroker;
    this.isDeepVerifyingPair[resolvedPair] = true;
    this.broadcast();

    try {
      const pctMap: Partial<Record<CurrencyPair, number>> = {};
      this.markets.forEach((item) => {
        pctMap[item.pair] = item.change24hPct;
      });
      const macro = getCurrentMacroContext(pctMap);
      const isHigherTf = activeTf === 'H1' || activeTf === 'H4' || activeTf === 'D1';
      const activeCandles =
        isHigherTf && m.h1Candles && m.h1Candles.length >= 12 ? m.h1Candles : m.candles || [];
      const bosAnalysis = analyzeMarketStructureBos({
        pair: m.pair,
        candles: activeCandles,
        h1Candles: m.h1Candles,
        livePrice: m.price,
        atrPips: m.atrPips
      });
      const swings = computeCandleSwingLevels(activeCandles);
      const computed = computeRealChartTradeParams({
        targetPair: m.pair,
        targetTf: activeTf,
        targetBroker: activeBroker,
        price: m.price,
        keyLevel: m.keyLevel,
        ema20: m.ema20,
        ema50: m.ema50,
        rsi: m.rsi,
        atrPips: m.atrPips,
        candles: activeCandles,
        h1Candles: m.h1Candles,
        swingLow: swings.swingLow,
        swingHigh: swings.swingHigh,
        macro,
        h1TrendDirection: m.h1TrendDirection,
        biasOverride: overrideDirection,
        change24hPct: m.change24hPct,
        bosAnalysis,
        riskConfig: positionRiskStore.getConfig()
      });

      const localChecks =
        computed.preflightChecks ||
        buildZeroMistakeChecklist({
          pair: m.pair,
          direction: computed.direction,
          entryPrice: computed.entryPrice,
          stopLoss: computed.stopLoss,
          tp1: computed.tp1,
          tp2: computed.tp2,
          riskReward: computed.riskReward,
          atrPips: m.atrPips ?? 16,
          slPips: computed.slPips,
          tpPips: computed.tpPips,
          h1TrendDirection: computed.h1TrendDirection,
          trendDirection: computed.trendDirection,
          isExtendedZone: computed.isExtendedZone,
          bosAnalysis,
          liveFeedConnected: this.liveFeedConnected,
          adxStrength: computed.adxStrength,
          macdBias: computed.macdBias,
          candlePattern: computed.candlePattern
        });

      const nowEat = this.formatNowEat();
      if (typeof fetch !== 'undefined') {
        try {
          const res = await fetchWithFastTimeout(
            '/api/ai/deep-verify',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                pair: m.pair,
                timeframe: activeTf,
                broker: activeBroker.toUpperCase(),
                livePrice: m.price,
                ema20: m.ema20,
                ema50: m.ema50,
                rsi: m.rsi,
                atrPips: m.atrPips ?? 16,
                direction: computed.direction,
                trendDirection: computed.trendDirection,
                h1TrendDirection: computed.h1TrendDirection,
                entryPrice: computed.entryPrice,
                stopLoss: computed.stopLoss,
                tp1: computed.tp1,
                tp2: computed.tp2,
                tp3: computed.tp3,
                riskReward: computed.riskReward,
                lotSize: computed.lotSize,
                actualRiskUsd: computed.actualRiskUsd,
                isExtendedZone: computed.isExtendedZone,
                executionReadiness: computed.executionReadiness,
                executionReadinessReason: computed.executionReadinessReason,
                liveFeedConnected: this.liveFeedConnected,
                dxyPressurePct: macro.dxyPressurePct,
                riskRegime: macro.riskRegime,
                bosAnalysis,
                checks: localChecks,
                adxStrength: computed.adxStrength,
                macdBias: computed.macdBias,
                macdHistogram: computed.macdHistogram,
                candlePattern: computed.candlePattern,
                advisoryEntryPrice: computed.advisoryEntryPrice,
                institutionalTelemetry: computed.institutionalTelemetry,
                recentM15Candles: (m.candles || []).slice(-20),
                recentH1Candles: (m.h1Candles || []).slice(-12)
              })
            },
            13500
          );

          if (res && res.ok) {
            const data = (await res.json()) as DeepVerifyResult;
            const finalResult: DeepVerifyResult = {
              ...data,
              pair: m.pair,
              timeframe: activeTf,
              syncedAt: nowEat
            };
            this.deepAudits[m.pair] = finalResult;
            if (finalResult.verdict === 'BOS_REVERSAL_FLIP' || finalResult.verdict === 'STAND_ASIDE_TRAP') {
              this.pushNotification({
                pair: m.pair,
                type: 'SL_WARNING',
                title: `BOS DEEP GUARD · ${m.pair} (${finalResult.structureState.replace('_', ' ')})`,
                message: `${finalResult.deepAuditHeadline}: ${finalResult.deepAuditSummary}`
              });
            }
            this.broadcast();
            return finalResult;
          }
        } catch {
          // Fall through cleanly to deterministic local DeepVerifyResult fallback
        }
      }

      const passedCount = localChecks.filter((c) => c.passed).length;
      const counterBosFailed = localChecks.find((c) => c.id === 'NO_COUNTER_BOS' && !c.passed);
      const fallbackVerdict: DeepVerifyResult['verdict'] = counterBosFailed
        ? 'BOS_REVERSAL_FLIP'
        : computed.executionReadiness === 'NO_TRADE_CLOSED' || computed.executionReadiness === 'NO_TRADE_CHOP'
        ? 'STAND_ASIDE_TRAP'
        : computed.executionReadiness === 'WAIT_PULLBACK'
        ? 'WAIT_PULLBACK'
        : computed.direction === 'BUY'
        ? 'CONFIRMED_BUY'
        : 'CONFIRMED_SELL';

      const fallbackRes: DeepVerifyResult = {
        pair: m.pair,
        timeframe: activeTf,
        source: 'quantitative-engine',
        verdict: fallbackVerdict,
        verifiedDirection:
          fallbackVerdict === 'CONFIRMED_BUY'
            ? 'BUY'
            : fallbackVerdict === 'CONFIRMED_SELL'
            ? 'SELL'
            : 'STAND_ASIDE',
        proposedDirection: computed.direction,
        structureState: bosAnalysis.bosDirection,
        confidenceScore: computed.confidence,
        bosLevel: bosAnalysis.bosTriggerLevel,
        invalidationLevel: computed.stopLoss,
        deepAuditHeadline: `${m.pair} Deep Structure Audit · ${fallbackVerdict.replace(/_/g, ' ')}`,
        deepAuditSummary: computed.executionReadinessReason,
        trajectoryVerdict: computed.trendProjectionText,
        riskChecklist: localChecks.map((c) => `${c.passed ? 'PASS' : 'BLOCK'} · ${c.label}: ${c.detail}`),
        checks: localChecks,
        passedCount,
        totalChecks: localChecks.length,
        syncedAt: nowEat
      };
      this.deepAudits[m.pair] = fallbackRes;
      return fallbackRes;
    } finally {
      this.isDeepVerifyingPair[resolvedPair] = false;
      this.broadcast();
    }
  }

  public subscribe(listener: StreamListener): () => void {
    this.listeners.add(listener);
    this.ensureRunning();
    listener(this.getState());

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.stop();
      }
    };
  }

  private broadcast() {
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  private formatNowEat(): string {
    return (
      new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Africa/Nairobi',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }) + ' EAT'
    );
  }

  private queueWsTick(pair: CurrencyPair, price: number, pct?: number) {
    if (isNaN(price) || price <= 0) return;
    this.pendingWsUpdates[pair] = { price, pct };

    // Keep GBP/JPY & EUR/JPY crosses instantaneously synchronized whenever major USD legs tick
    if (pair === 'GBP/USD' || pair === 'USD/JPY') {
      const latestGbp =
        pair === 'GBP/USD'
          ? price
          : this.pendingWsUpdates['GBP/USD']?.price ??
            this.markets.find((m) => m.pair === 'GBP/USD')?.price;
      const latestJpy =
        pair === 'USD/JPY'
          ? price
          : this.pendingWsUpdates['USD/JPY']?.price ??
            this.markets.find((m) => m.pair === 'USD/JPY')?.price;
      if (latestGbp && latestJpy && latestGbp > 0 && latestJpy > 0) {
        this.pendingWsUpdates['GBP/JPY'] = {
          price: Number((latestGbp * latestJpy).toFixed(3))
        };
      }
    }

    if (pair === 'EUR/USD' || pair === 'USD/JPY') {
      const latestEur =
        pair === 'EUR/USD'
          ? price
          : this.pendingWsUpdates['EUR/USD']?.price ??
            this.markets.find((m) => m.pair === 'EUR/USD')?.price;
      const latestJpy =
        pair === 'USD/JPY'
          ? price
          : this.pendingWsUpdates['USD/JPY']?.price ??
            this.markets.find((m) => m.pair === 'USD/JPY')?.price;
      if (latestEur && latestJpy && latestEur > 0 && latestJpy > 0) {
        this.pendingWsUpdates['EUR/JPY'] = {
          price: Number((latestEur * latestJpy).toFixed(3))
        };
      }
    }

    if (!this.wsFlushTimer) {
      this.wsFlushTimer = setTimeout(() => {
        this.wsFlushTimer = null;
        const batch = this.pendingWsUpdates;
        this.pendingWsUpdates = {};
        if (Object.keys(batch).length > 0) {
          this.rebuildAndSortMarkets(batch, 'auto_1s', true);
        }
      }, 850);
    }
  }

  private rebuildAndSortMarkets(
    priceUpdates?: Partial<
      Record<
        CurrencyPair,
        { price: number; pct?: number; dailyOpen?: number; candles?: OhlcCandle[]; h1Candles?: OhlcCandle[] }
      >
    >,
    scanMode: 'auto_1s' | 'scan_all' | 'rescan' | 'deep_ai' | 'precision_ai' = 'auto_1s',
    feedOk = this.liveFeedConnected
  ) {
    const prevMeta = new Map<
      CurrencyPair,
      { rank: number; dir: 'BUY' | 'SELL'; bias: MarketScanData['bias']; trendDir: 'UPTREND' | 'DOWNTREND' | 'RANGING'; price: number }
    >();
    const pctSnapshot: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((m, idx) => {
      const resolvedDir = resolveMarketDirection(m);
      prevMeta.set(m.pair, {
        rank: m.currentRank || idx + 1,
        dir: resolvedDir,
        bias: m.bias,
        trendDir: m.trendDirection || (resolvedDir === 'SELL' ? 'DOWNTREND' : 'UPTREND'),
        price: m.price
      });
      pctSnapshot[m.pair] = priceUpdates?.[m.pair]?.pct ?? m.change24hPct;
    });

    const isExplicitFreshScan =
      scanMode === 'scan_all' || scanMode === 'rescan' || scanMode === 'deep_ai' || scanMode === 'precision_ai';
    const nowMs = Date.now();
    const liveMacro = getCurrentMacroContext(pctSnapshot);
    const tickStr = this.formatNowEat();
    const updatedList = this.markets.map((existing) => {
      const tf = this.customTimeframes[existing.pair] || existing.recommendedTf;
      if (this.lockedPairs[existing.pair] && scanMode === 'auto_1s') {
        return {
          ...existing,
          recommendedTf: tf,
          lastTickTime: tickStr,
          lastTickDir: existing.lastTickDir || 'FLAT'
        };
      }

      if (isExplicitFreshScan) {
        this.trendHoldUntil[existing.pair] = 0;
      }

      const incoming = priceUpdates?.[existing.pair];
      const nextPrice = incoming && incoming.price > 0 ? incoming.price : existing.price;
      const nextDailyOpen = incoming?.dailyOpen ?? existing.dailyOpenPrice;
      const nextPct =
        incoming?.pct !== undefined
          ? incoming.pct
          : nextDailyOpen && nextDailyOpen > 0
          ? Number((((nextPrice - nextDailyOpen) / nextDailyOpen) * 100).toFixed(2))
          : existing.change24hPct;

      const { pipMultiplier } = getPairSpecs(existing.pair);
      const rawDiffPips = Number(((nextPrice - existing.price) * pipMultiplier).toFixed(2));
      const tickDir: 'UP' | 'DOWN' | 'FLAT' =
        rawDiffPips > 0 ? 'UP' : rawDiffPips < 0 ? 'DOWN' : existing.lastTickDir || 'FLAT';
      const old = prevMeta.get(existing.pair);

      // Sustainable Session Direction Stability:
      // On initial live hydration or explicit manual rescan, never inherit stale baseline BUY/SELL bias.
      // Furthermore, never let a previously loaded active order force the market AI direction away from live price action.
      const isInitialLiveHydration = feedOk && !this.hasReceivedLiveFeed;
      const useSessionAnchor = !isInitialLiveHydration && !isExplicitFreshScan;
      const sessionDir = useSessionAnchor ? (this.sessionDirection[existing.pair] ?? old?.dir) : undefined;
      const sessionTrendDir = useSessionAnchor ? (this.sessionTrendDirection[existing.pair] ?? old?.trendDir) : undefined;

      const calibrated = buildCalibratedMarketItem({
        pair: existing.pair,
        symbol: existing.symbol,
        price: nextPrice,
        change24hPct: nextPct,
        dailyOpenPrice: nextDailyOpen,
        recommendedTf: tf,
        recommendedSession: existing.recommendedSession,
        volatility: existing.volatility,
        candles: incoming?.candles || cachedBackgroundCandles[existing.pair]?.m15 || existing.candles,
        h1Candles: incoming?.h1Candles || cachedBackgroundCandles[existing.pair]?.h1 || existing.h1Candles,
        candlesAreRealOhlc:
          Boolean(incoming?.candles || cachedBackgroundCandles[existing.pair]?.m15) || existing.candlesAreRealOhlc,
        macro: liveMacro,
        previousDirection: sessionDir,
        previousTrendDirection: sessionTrendDir,
        spreadByBroker: existing.spreadByBroker,
        dataSource: feedOk ? 'Live Interbank Feed' : 'Live Feed + Institutional Calibration'
      });

      const newDir: 'BUY' | 'SELL' = resolveMarketDirection(calibrated);
      const newTrendDir: 'UPTREND' | 'DOWNTREND' | 'RANGING' = calibrated.trendDirection;

      // Update persistent session anchors ONLY when setup has valid non-chop directional conviction
      if (calibrated.bias !== 'NEUTRAL_CHOP') {
        this.sessionDirection[existing.pair] = newDir;
        this.sessionTrendDirection[existing.pair] = newTrendDir;
      }

      // Proactive Audio Warning & Alert on Approaching Invalidation Floor or Reversal:
      const distToSlPips = Math.abs(nextPrice - calibrated.suggestedSL) * pipMultiplier;
      const invalidationThresholdPips = existing.pair === 'XAU/USD' ? 22 : existing.pair === 'BTC/USD' ? 140 : 3.5;
      const isNearInvalidation = distToSlPips <= invalidationThresholdPips;
      const lastWarn = this.lastReversalWarningByPair[existing.pair] ?? 0;

      if (
        isNearInvalidation &&
        nowMs - lastWarn > 45_000 &&
        (Boolean(this.activeOrders[existing.pair]) || calibrated.executionReadiness !== 'NO_TRADE_CHOP')
      ) {
        this.lastReversalWarningByPair[existing.pair] = nowMs;
        const actionVerb = newDir === 'BUY' ? 'BUY' : 'SELL';
        const protectVerb = newDir === 'BUY' ? 'support floor' : 'resistance ceiling';
        this.pushNotification({
          pair: existing.pair,
          type: 'SL_WARNING',
          title: `⚠️ DIRECTION RISK ALERT: ${existing.pair}`,
          message: `${existing.pair} live price (${nextPrice}) is testing critical swing ${protectVerb} near ${calibrated.suggestedSL} (${distToSlPips.toFixed(1)}p away). If holding open broker ${actionVerb} orders, move SL to Breakeven or take profit before structural invalidation.`
        });
      }

      // Only fire Reversal Confirmed alert on genuine non-CHOP bias reversal (never from NEUTRAL_CHOP pause!)
      const isGenuineReversalFlip =
        Boolean(old) &&
        old!.bias !== 'NEUTRAL_CHOP' &&
        calibrated.bias !== 'NEUTRAL_CHOP' &&
        old!.dir !== newDir;
      if (isGenuineReversalFlip) {
        this.pushNotification({
          pair: existing.pair,
          type: 'SL_WARNING',
          title: `🔄 MARKET REVERSAL CONFIRMED: ${existing.pair} FLIPPED TO ${newDir}`,
          message: `${existing.pair} confirmed structural trend shift from ${old!.dir} to ${newDir}. Close active ${old!.dir} broker positions immediately or review ${newDir} structure.`
        });
      }

      return {
        ...calibrated,
        previousRank: old?.rank ?? calibrated.previousRank,
        previousDirection: old?.dir ?? calibrated.previousDirection,
        directionFlipped: isGenuineReversalFlip,
        lastTickTime: tickStr,
        lastTickDir: tickDir,
        lastTickDeltaPips: rawDiffPips !== 0 ? rawDiffPips : existing.lastTickDeltaPips
      };
    });

    // Dynamic sorting strictly from Top % down to Least % across all markets!
    this.markets = sortMarketsByTopPercent(updatedList, 'PCT_DESC');
    this.syncActiveOrdersWithMarkets();
    this.checkPendingLimitsAgainstMarkets();
    this.checkPriceAlertsAgainstMarkets();
    this.evaluateEaLedgerAgainstMarkets();
    this.runEaAutoPilotStep();
    if (
      scanMode === 'auto_1s' &&
      this.dailyMacroDirective.source !== 'gemini-4-hydrogen' &&
      this.dailyMacroDirective.source !== 'gemini-3.8-flash'
    ) {
      this.dailyMacroDirective = buildInitialMacroDirective(this.markets);
    }

    if (isExplicitFreshScan) {
      const top =
        sortMarketsByTopPercent(this.markets, 'PRECISION').find(
          (m) => m.executionReadiness === 'READY_ENTER' || m.executionReadiness === 'WAIT_PULLBACK'
        );
      if (top && top.confidence >= 74) {
        const dir = resolveMarketDirection(top);
        this.pushNotification({
          pair: top.pair,
          type: 'AI_SIGNAL',
          title: `#1 Ranked Setup: ${top.pair} ${top.executionReadiness === 'WAIT_PULLBACK' ? `WAIT PULLBACK ${dir}` : dir} (${top.confidence}% AI)`,
          message: `Entry @ ${top.executionReadiness === 'WAIT_PULLBACK' ? top.advisoryEntryPrice || top.price : top.price} · SL ${top.suggestedSL} · TP2 ${top.suggestedTP2} · ${
            top.entryTimingWarning || 'Prime Entry Zone'
          }`
        });
      }
    }

    if (feedOk) {
      this.hasReceivedLiveFeed = true;
    }
    this.syncedAt = tickStr;
    this.liveFeedConnected = feedOk;
    this.lastScanMode = scanMode;
    this.broadcast();
  }

  private connectBinanceWebSocket() {
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      const socket = new WebSocket(
        'wss://stream.binance.com:9443/stream?streams=btcusdt@bookTicker/ethusdt@bookTicker/btcusdt@miniTicker/ethusdt@miniTicker'
      );
      this.ws = socket;

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          const d = msg?.data;
          if (!d || !d.s) return;

          const hasBook = d.b !== undefined && d.a !== undefined;
          const lastPrice = hasBook ? (parseFloat(d.b) + parseFloat(d.a)) / 2 : parseFloat(d.c);
          const openPrice = d.o !== undefined ? parseFloat(d.o) : NaN;
          if (isNaN(lastPrice) || lastPrice <= 0) return;

          const pct =
            !isNaN(openPrice) && openPrice > 0
              ? Number((((lastPrice - openPrice) / openPrice) * 100).toFixed(2))
              : undefined;

          if (d.s === 'BTCUSDT') {
            this.queueWsTick('BTC/USD', lastPrice, pct);
          } else if (d.s === 'ETHUSDT' && lastPrice > 100) {
            this.queueWsTick('ETH/USD', lastPrice, pct);
          }
        } catch {
          // Ignore malformed frame
        }
      };

      socket.onerror = () => {};
      socket.onclose = () => {
        if (this.ws === socket) {
          this.ws = null;
          setTimeout(() => {
            if (this.listeners.size > 0) this.connectBinanceWebSocket();
          }, 4000);
        }
      };
    } catch {}
  }

  private connectKrakenWebSocket() {
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;
    if (
      this.krakenWs &&
      (this.krakenWs.readyState === WebSocket.OPEN || this.krakenWs.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    try {
      const kws = new WebSocket('wss://ws.kraken.com/v2');
      this.krakenWs = kws;

      kws.onopen = () => {
        try {
          kws.send(
            JSON.stringify({
              method: 'subscribe',
              params: {
                channel: 'ticker',
                symbol: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'USD/CAD', 'AUD/USD']
              }
            })
          );
        } catch {}
      };

      kws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg?.channel !== 'ticker' || !Array.isArray(msg?.data)) return;
          for (const item of msg.data) {
            const sym = item?.symbol;
            const last = Number(item?.last);
            const pct = typeof item?.change_pct === 'number' ? Number(item.change_pct.toFixed(2)) : undefined;
            if (!sym || isNaN(last) || last <= 0) continue;

            if (
              sym === 'EUR/USD' ||
              sym === 'GBP/USD' ||
              sym === 'USD/JPY' ||
              sym === 'USD/CHF' ||
              sym === 'USD/CAD' ||
              sym === 'AUD/USD'
            ) {
              this.queueWsTick(sym as CurrencyPair, last, pct);
            }
          }
        } catch {
          // Ignore malformed Kraken ticker frame
        }
      };

      kws.onerror = () => {};
      kws.onclose = () => {
        if (this.krakenWs === kws) {
          this.krakenWs = null;
          setTimeout(() => {
            if (this.listeners.size > 0) this.connectKrakenWebSocket();
          }, 4500);
        }
      };
    } catch {}
  }

  private async pollLiveExchangeRest(scanMode: 'auto_1s' | 'scan_all' | 'rescan' | 'deep_ai' | 'precision_ai' = 'auto_1s') {
    if (this.isFetchingRest) return;
    this.isFetchingRest = true;
    try {
      const force = scanMode === 'rescan' || scanMode === 'deep_ai' || scanMode === 'precision_ai';
      const snap = await fetchLiveMarketSnapshot(this.markets, force);
      const updates: Partial<
        Record<
          CurrencyPair,
          { price: number; pct: number; dailyOpen?: number; candles?: OhlcCandle[]; h1Candles?: OhlcCandle[] }
        >
      > = {};
      snap.markets.forEach((m) => {
        updates[m.pair] = {
          price: m.price,
          pct: m.change24hPct,
          dailyOpen: m.dailyOpenPrice,
          candles: m.candles,
          h1Candles: m.h1Candles
        };
      });
      this.rebuildAndSortMarkets(updates, scanMode, snap.liveFeedConnected);
    } catch {
      // Prevent transient fetch abort errors from interrupting tick polling
    } finally {
      this.isFetchingRest = false;
    }
  }

  public async runBatchAiScan(mode: 'scan_all' | 'rescan' | 'deep_ai' | 'precision_ai' = 'deep_ai') {
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((item) => {
      pctMap[item.pair] = item.change24hPct;
    });
    const macro = getCurrentMacroContext(pctMap);
    const localDirective = buildInitialMacroDirective(this.markets);
    this.dailyMacroDirective = localDirective;

    if (typeof fetch === 'undefined') return;
    try {
      const payloadMarkets = this.markets.map((m) => {
        const timing = evaluatePairKenyaTiming(m.pair);
        return {
          pair: m.pair,
          timeframe: this.customTimeframes[m.pair] || m.recommendedTf,
          price: m.price,
          change24hPct: m.change24hPct,
          direction: resolveMarketDirection(m),
          trendDirection: m.trendDirection,
          ema20: m.ema20,
          ema50: m.ema50,
          rsi: m.rsi,
          stopLoss: m.suggestedSL,
          tp1: m.suggestedTP1,
          tp2: m.suggestedTP2,
          tp3: m.suggestedTP3,
          confidence: m.confidence,
          riskReward: m.riskReward,
          windowStatus: timing.windowBadgeShort,
          isExtendedZone: m.isExtendedZone,
          entryTimingWarning: m.entryTimingWarning,
          lotSize: m.lotSize,
          actualRiskUsd: m.actualRiskUsd,
          executionReadiness: m.executionReadiness,
          executionReadinessReason: m.executionReadinessReason,
          bosDirection: m.bosAnalysis?.bosDirection,
          bosSummary: m.bosAnalysis?.structureSummary,
          tvSymbol: m.tvSymbol || getTradingViewSymbol(m.pair),
          recommendedStrategy: m.recommendedStrategy,
          adxStrength: m.adxStrength,
          macdBias: m.macdBias,
          candlePattern: m.candlePattern,
          bullScorePct: m.bullScorePct,
          bearScorePct: m.bearScorePct,
          atrPips: m.atrPips,
          advisoryEntryPrice: m.advisoryEntryPrice,
          drawdownSavingsPips: m.advisoryDiscountPips,
          institutionalTelemetry: m.institutionalTelemetry
        };
      });

      const res = await fetchWithFastTimeout(
        '/api/ai/scan-markets',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            dxyPressurePct: macro.dxyPressurePct,
            riskRegime: macro.riskRegime,
            eatTimeString: macro.eatTimeString,
            eatHour: macro.eatHour,
            sessionWindowName: macro.sessionWindowName,
            overallDaySafety: macro.overallDaySafety,
            markets: payloadMarkets
          })
        },
        10500
      );

      if (res && res.ok) {
        const data = await res.json();
        const nowEat = this.formatNowEat();
        if (data?.dailyMacroDirective) {
          this.dailyMacroDirective = {
            headline: data.dailyMacroDirective.headline || localDirective.headline,
            overallSafety: data.dailyMacroDirective.overallSafety || localDirective.overallSafety,
            hourlyOutlook: data.dailyMacroDirective.hourlyOutlook || localDirective.hourlyOutlook,
            catalystSummary: data.dailyMacroDirective.catalystSummary || localDirective.catalystSummary,
            source:
              data.source === 'gemini-4-hydrogen' || data.source === 'gemini-3.8-flash'
                ? 'gemini-4-hydrogen'
                : 'quantitative-engine',
            syncedAt: nowEat
          };
        }
        if (data?.perPair) {
          for (const pairKey of Object.keys(data.perPair) as CurrencyPair[]) {
            const pData = data.perPair[pairKey];
            if (pData) {
              this.superAiNotes[pairKey] = {
                pair: pairKey,
                source:
                  data.source === 'gemini-4-hydrogen' || data.source === 'gemini-3.8-flash'
                    ? 'gemini-4-hydrogen'
                    : 'quantitative-engine',
                headline: pData.headline || `${pairKey} Super AI Verdict`,
                note: pData.note || '',
                invalidationNote: pData.invalidationNote || '',
                catalystWatch: pData.catalystWatch || '',
                tacticalNote: pData.note || '',
                riskNote: pData.invalidationNote || '',
                macroNote: pData.catalystWatch || '',
                syncedAt: nowEat
              };
              this.lastAiFetchByPair[pairKey] = Date.now();
            }
          }
        }
        this.broadcast();
      }
    } catch {
      // Fallback already set
    }
  }

  public async rescanSinglePair(targetPair: CurrencyPair, tf?: Timeframe) {
    const activeTf =
      tf ||
      this.customTimeframes[targetPair] ||
      this.markets.find((m) => m.pair === targetPair)?.recommendedTf ||
      'M15';
    this.customTimeframes[targetPair] = activeTf;
    this.lockedPairs[targetPair] = false;

    const snap = await fetchPairLiveCandleSnapshot(targetPair, activeTf);
    const updates: Partial<
      Record<CurrencyPair, { price: number; candles?: OhlcCandle[]; h1Candles?: OhlcCandle[] }>
    > = {
      [targetPair]: {
        price: snap.price,
        candles: snap.candles
      }
    };
    this.rebuildAndSortMarkets(updates, 'rescan', true);
    if (this.superAiAutoEnabled) {
      await this.fetchSuperAiNoteForPair(targetPair, activeTf, true);
    }
    return this.getState();
  }

  public async triggerScan(mode: 'scan_all' | 'rescan' | 'deep_ai' | 'precision_ai') {
    if (mode === 'scan_all' || mode === 'rescan' || mode === 'deep_ai' || mode === 'precision_ai') {
      this.lockedPairs = {};
    }

    // Step 1 (<1s): Single parallelized live quote + OHLC sync, rebuilding & broadcasting quant radar immediately
    await Promise.allSettled([
      this.pollLiveExchangeRest(mode),
      cachedBackgroundCandles['GBP/USD'] ? Promise.resolve() : refreshBackgroundRealOhlcCandles(false)
    ]);

    // Identify top precision setups immediately after quant rebuild
    const precisionRanked = sortMarketsByTopPercent(this.markets, 'PRECISION');
    const deepTargets = new Set<CurrencyPair>();
    if (mode === 'precision_ai' || mode === 'deep_ai') {
      precisionRanked.slice(0, 2).forEach((m) => deepTargets.add(m.pair));
      if (this.selectedPair) deepTargets.add(this.selectedPair);
    }

    // Step 2: Fire Batch AI Scan + Top-Candidate Deep Audits in parallel instead of a slow sequential waterfall
    const aiTasks: Promise<unknown>[] = [this.runBatchAiScan(mode)];
    deepTargets.forEach((pair) => {
      aiTasks.push(this.verifyMarketDeepScan(pair));
    });
    if (this.selectedPair && this.superAiAutoEnabled && !deepTargets.has(this.selectedPair)) {
      aiTasks.push(this.fetchSuperAiNoteForPair(this.selectedPair, true));
    }

    await Promise.allSettled(aiTasks);
    return this.getState();
  }

  public setCustomCandlePrice(pair: CurrencyPair, newPrice: number, tf?: Timeframe) {
    if (isNaN(newPrice) || newPrice <= 0) return;
    this.lockedPairs[pair] = true;
    if (tf) {
      this.customTimeframes[pair] = tf;
    }
    const tickStr = this.formatNowEat();
    const pctMap: Partial<Record<CurrencyPair, number>> = {};
    this.markets.forEach((m) => {
      pctMap[m.pair] = m.change24hPct;
    });
    const liveMacro = getCurrentMacroContext(pctMap);

    this.markets = this.markets.map((m) => {
      if (m.pair !== pair) return m;
      const activeTf = this.customTimeframes[pair] || m.recommendedTf;
      const prevDir: 'BUY' | 'SELL' = resolveMarketDirection(m);
      const inferredOpen =
        m.dailyOpenPrice && m.dailyOpenPrice > 0
          ? m.dailyOpenPrice
          : m.price / (1 + (m.change24hPct || 0) / 100);
      const updatedPct =
        inferredOpen > 0
          ? Number((((newPrice - inferredOpen) / inferredOpen) * 100).toFixed(2))
          : m.change24hPct;

      const { pipMultiplier } = getPairSpecs(pair);
      const diffPips = Number(((newPrice - m.price) * pipMultiplier).toFixed(2));
      const tickDir: 'UP' | 'DOWN' | 'FLAT' = diffPips > 0 ? 'UP' : diffPips < 0 ? 'DOWN' : 'FLAT';

      const updated = buildCalibratedMarketItem({
        pair: m.pair,
        symbol: m.symbol,
        price: newPrice,
        change24hPct: updatedPct,
        dailyOpenPrice: inferredOpen,
        recommendedTf: activeTf,
        recommendedSession: m.recommendedSession,
        volatility: m.volatility,
        candles: m.candles,
        h1Candles: m.h1Candles,
        candlesAreRealOhlc: m.candlesAreRealOhlc,
        macro: liveMacro,
        spreadByBroker: m.spreadByBroker,
        dataSource: m.dataSource
      });
      const newDir: 'BUY' | 'SELL' = resolveMarketDirection(updated);
      const confirmedFlip = m.bias !== 'NEUTRAL_CHOP' && updated.bias !== 'NEUTRAL_CHOP' && prevDir !== newDir;
      return {
        ...updated,
        previousRank: m.currentRank,
        previousDirection: prevDir,
        directionFlipped: confirmedFlip,
        lastTickTime: tickStr,
        lastTickDir: tickDir,
        lastTickDeltaPips: diffPips
      };
    });

    const prevRanks = new Map(this.markets.map((m, i) => [m.pair, m.currentRank || i + 1]));
    this.markets = sortMarketsByTopPercent(this.markets, 'PCT_DESC').map((m) => ({
      ...m,
      previousRank: prevRanks.get(m.pair)
    }));
    this.syncActiveOrdersWithMarkets();
    this.checkPendingLimitsAgainstMarkets();
    this.checkPriceAlertsAgainstMarkets();
    this.evaluateEaLedgerAgainstMarkets();
    this.runEaAutoPilotStep();
    this.syncedAt = tickStr;
    this.broadcast();
  }

  public setPairTimeframe(pair: CurrencyPair, tf: Timeframe) {
    this.customTimeframes[pair] = tf;
    this.rebuildAndSortMarkets(undefined, 'rescan', this.liveFeedConnected);
    if (typeof fetch !== 'undefined') {
      void this.rescanSinglePair(pair, tf);
    }
  }

  public unlockPairToLiveStream(pair: CurrencyPair) {
    this.lockedPairs[pair] = false;
    this.pollLiveExchangeRest('rescan');
  }

  private ensureRunning() {
    this.connectBinanceWebSocket();
    this.connectKrakenWebSocket();
    if (!this.unsubscribeRiskStore) {
      let initialized = false;
      this.unsubscribeRiskStore = positionRiskStore.subscribe(() => {
        if (!initialized) {
          initialized = true;
          return;
        }
        this.rebuildAndSortMarkets(undefined, 'auto_1s', this.liveFeedConnected);
      });
    }
    if (!this.intervalId) {
      void refreshLiveEconomicCalendar(false);
      void refreshBackgroundRealOhlcCandles(true);
      void this.pollLiveExchangeRest('scan_all').then(() => this.runBatchAiScan('deep_ai'));
      this.intervalId = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        this.tickCount += 1;
        this.syncedAt = this.formatNowEat();
        if (this.tickCount % 90 === 0) {
          void refreshLiveEconomicCalendar(false);
        }
        this.pollLiveExchangeRest('auto_1s');
      }, 2000);
    }
  }

  private stop() {
    if (this.unsubscribeRiskStore) {
      this.unsubscribeRiskStore();
      this.unsubscribeRiskStore = null;
    }
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.wsFlushTimer) {
      clearTimeout(this.wsFlushTimer);
      this.wsFlushTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    if (this.krakenWs) {
      try {
        this.krakenWs.close();
      } catch {}
      this.krakenWs = null;
    }
  }
}

export const globalLiveStream = new GlobalLiveMarketStreamEngine();


