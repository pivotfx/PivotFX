export type PageTab = 
  | 'landing'
  | '/fx-academy'
  | '/chart-mastery'
  | '/strategy-vault'
  | '/ai-scanner'
  | '/risk-management'
  | '/psychology'
  | '/live-pulse'
  | '/growth-lab'
  | '/macro-safety'
  | '/news-radar'
  | 'start-here'
  | 'super-analysis'
  | 'tradingview'
  | 'ai-scanner'
  | 'masterclass'
  | 'brokers'
  | 'journal'
  | 'trust-legal';

export type UserPersona = 'newbie' | 'demo_losing' | 'scanner_only';

export type BrokerId = 'fxpesa' | 'hfm' | 'exness' | 'fbs';

export interface BrokerInfo {
  id: BrokerId;
  name: string;
  badge: string;
  cmaLicensed: boolean;
  regulation: string;
  mpesaSupport: string;
  minDeposit: string;
  baseSpread: number;
  currentSpread: number;
  leverage: string;
  maxLeverageRatio: number;
  platforms: string[];
  trustScore: number;
  pros: string[];
  cons: string[];
  bestFor: string;
  demoUrl: string;
  realUrl: string;
}

export type CurrencyPair =
  | 'EUR/USD'
  | 'GBP/USD'
  | 'USD/JPY'
  | 'GBP/JPY'
  | 'USD/CHF'
  | 'EUR/JPY'
  | 'XAU/USD'
  | 'AUD/USD'
  | 'USD/CAD'
  | 'BTC/USD'
  | 'ETH/USD'
  | 'US30'
  | 'NAS100'
  | 'GER40'
  | 'USOIL';

export type Timeframe = 'M1' | 'M5' | 'M10' | 'M15' | 'H1' | 'H4' | 'D1';

export interface SuggestedSignalLogEntry {
  id: string;
  pair: CurrencyPair;
  timeframe: Timeframe;
  broker: BrokerId;
  direction: 'BUY' | 'SELL';
  orderType?: string;
  orderVerdict: string;
  goAheadAssurance: string;
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3: number;
  slPips: number;
  tpPips: number;
  riskReward: string;
  netProfitUsd: number;
  netProfitKes: number;
  confidence: number;
  reasonSummary: string;
  loggedAtEat: string;
  suggestedTimestamp?: number;
  status: 'SUGGESTED' | 'PLACED_WITH_BROKER' | 'CLOSED';
  linkedOrderId?: string;
}

export interface TradeNotification {
  id: string;
  pair?: CurrencyPair;
  type: 'ORDER_PLACED' | 'PROFIT_MILESTONE' | 'TP_HIT' | 'SL_UPDATED' | 'SL_WARNING' | 'AI_SIGNAL' | 'PRICE_ALERT';
  title: string;
  message: string;
  eatTimestamp: string;
  timestampMs?: number;
  read: boolean;
}

export interface PriceAlertRule {
  id: string;
  pair: CurrencyPair;
  condition: 'ABOVE' | 'BELOW';
  targetPrice: number;
  label: string;
  createdAtEat: string;
  triggered: boolean;
  triggeredAtEat?: string;
  triggeredPrice?: number;
}

export interface PillarLesson {
  id: string;
  number: string;
  title: string;
  levelTag: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro / Institutional' | 'Advanced ICT' | 'Beginner & Intermediate' | 'Core Execution';
  duration: string;
  summary: string;
  concept: string;
  bulletPoints: string[];
  illustration: {
    type: 'chart' | 'diagram' | 'table' | 'formula' | 'steplist';
    title: string;
    caption: string;
    content: string;
  };
  realWorldExample: {
    pair: string;
    context: string;
    setup: string;
    outcome: string;
    keyTakeaway: string;
  };
  actionableChecklist: string[];
}

export interface PillarData {
  id: PageTab;
  route: string;
  number: string;
  title: string;
  subtitle: string;
  oneLineHook: string;
  badge: string;
  category: 'Foundation' | 'Technical' | 'Strategy' | 'Execution' | 'Risk & Mindset' | 'Institutional';
  overview: string;
  learningOutcomes: string[];
  lessons: PillarLesson[];
}

export interface JournalTrade {
  id: string;
  timestamp: string;
  pair: CurrencyPair;
  type: 'BUY' | 'SELL';
  lotSize?: number;
  entryPrice: number;
  exitPrice?: number;
  pnlUsd?: number;
  status: 'WON' | 'LOST' | 'OPEN' | 'BREAKEVEN';
  setupName?: string;
  mistakeTag?: string;
  notes: string;
  broker?: BrokerId;
  score?: number;
  mode?: string;
  riskUsd?: number;
}

export interface AnalysisInput {
  broker: BrokerId;
  pair: CurrencyPair;
  timeframe: Timeframe;
  price: number;
  ema20: number;
  ema50: number;
  rsi: number;
}

export interface AnalysisResult {
  score: number;
  verdict: 'WAIT_CHOP' | 'RISKY_EXTENDED' | 'HIGH_PROBABILITY_BUY' | 'HIGH_PROBABILITY_SELL';
  title: string;
  recommendation: string;
  suggestedStake: number;
  suggestedLotSize: number;
  stopLossPips: number;
  takeProfitPips: number;
  riskReward: string;
  reasons: string[];
  aiSynthesis?: {
    sentimentSummary: string;
    keyRiskFactor: string;
    institutionalFootprint: string;
    tradePlanSteps: string[];
  };
  historicalReference: {
    title: string;
    description: string;
    caseType: 'warning_loss' | 'validated_win';
  };
}

export interface ScannerScanResult {
  source: 'chart' | 'camera';
  pair: CurrencyPair;
  timeframe: Timeframe;
  price: number;
  ema20: number;
  ema50: number;
  rsi: number;
  detectedPattern: string;
  score: number;
  confidencePercent: number;
  similarityToWin: number;
  similarityToLoss: number;
  recommendation: string;
  timestamp: string;
}

export interface ScannerAnalysisResult {
  pair: CurrencyPair;
  timeframe: Timeframe;
  price: number;
  ema20: number;
  ema50: number;
  rsi: number;
  score: number;
  confidencePercent?: number;
  verdict: 'WAIT' | 'RISKY' | 'HIGH_PROBABILITY_BUY' | 'HIGH_PROBABILITY_SELL';
  analysisMode?: 'standard' | 'deep_ai';
  trend?: string;
  projection?: string;
  orderType?: string;
  detectedPattern: string;
  stopLoss: number;
  takeProfit: number;
  tp1Price?: number;
  tp2Price?: number;
  riskReward?: string;
  suggestedLot: number;
  actualRiskUsd?: number;
  executionReadiness?: 'READY_ENTER' | 'WAIT_PULLBACK' | 'NO_TRADE_CHOP' | 'NO_TRADE_CLOSED';
  reasoning: string[];
  howToPlaceSteps?: string[];
  brokerDashboard?: {
    broker: BrokerId;
    symbol: string;
    spreadPips: number;
    leverage: string;
    marginCostUsd: number;
    serverName: string;
    instructions: string[];
  };
}

export interface LessonSample {
  title: string;
  type: 'win_case' | 'loss_case' | 'broker_sample' | 'math_sample' | 'chart_sample';
  description: string;
  mathSnippet?: string;
  chartDataHint?: string;
  takeaway: string;
}

export interface SubTopic {
  id: string;
  title: string;
  bulletPoints: string[];
  practicalSample?: LessonSample;
}

export interface MasterclassLesson {
  id: string;
  belt: 'white' | 'blue' | 'purple' | 'black' | 'master' | 'ict';
  levelTag: 'Beginner' | 'Intermediate' | 'Advanced' | 'Pro / Institutional' | 'ICT Institutional Master';
  number: string;
  title: string;
  duration: string;
  summary: string;
  learningObjectives?: string[];
  content: string[];
  subTopics?: SubTopic[];
  realTimeNote: string;
  chartIllustrationType: 'candlestick_anatomy' | 'pinbar_tower' | 'ema_crossover' | 'rsi_divergence' | 'sessions_eat' | 'spread_trap' | 'two_dollar_rule' | 'fvg_imbalance' | 'order_block' | 'liquidity_pool' | 'judas_swing';
  samplesAndCases?: LessonSample[];
  liveMarketExample?: string;
  tvSymbol?: string;
  tvTimeframe?: string;
  tvNavButtonLesson?: {
    buttonName: string;
    shortcut?: string;
    action: string;
    howToSample: string;
  };
  practiceExercise?: {
    prompt: string;
    actionHint: string;
    toolTarget?: PageTab;
  };
  homework: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface MasterclassStrategy {
  id: string;
  name: string;
  tagline: string;
  winRate: number;
  timeframe: string;
  indicators: string[];
  rules: {
    entry: string[];
    stopLoss: string;
    takeProfit: string;
  };
  gilgilLore: string;
}

export interface EaSignalLedgerEntry {
  id: string;
  pair: CurrencyPair;
  timeframe: Timeframe;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  confidence: number;
  strategy: string;
  openedAtEat: string;
  openedTimestampMs: number;
  status: 'OPEN' | 'TP1_BE_SAVE' | 'TP2_WIN' | 'SL_LOSS';
  tp1Reached?: boolean;
  peakPips: number;
  currentPips: number;
  realizedR: number;
  resolvedAtEat?: string;
  resolvedPrice?: number;
}

export interface EaLedgerStats {
  total: number;
  open: number;
  wins: number;
  tp1Saves: number;
  losses: number;
  winRatePct: number;
  netR: number;
  profitFactor: number;
}

export interface PendingLimitOrder {
  id: string;
  pair: CurrencyPair;
  direction: 'BUY' | 'SELL';
  limitEntryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3: number;
  invalidationPrice: number;
  lotSize: number;
  timeframe: Timeframe;
  broker: BrokerId;
  armedAtEat: string;
  armedTimestampMs: number;
  status: 'PENDING' | 'FILLED' | 'CANCELLED_INVALIDATED' | 'CANCELLED_MANUAL';
  reason: string;
}

export interface EaCircuitBreakerState {
  tripped: boolean;
  reason?: string;
  dailyRealizedUsd: number;
  consecutiveLosses: number;
  maxDailyLossUsd: number;
  maxLossStreak: number;
  dateEat: string;
}

export interface ChartReplayMarker {
  time: number;
  price: number;
  direction: 'BUY' | 'SELL';
  outcome: 'TP2_WIN' | 'TP1_BE_SAVE' | 'SL_LOSS' | 'OPEN';
  rMultiple: number;
}

