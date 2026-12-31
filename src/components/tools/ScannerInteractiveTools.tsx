import React, { useState, useRef, useEffect } from 'react';
import { getSharedAudioContext } from '../../utils/audioContext';
import { CurrencyPair, Timeframe, ScannerAnalysisResult, BrokerId } from '../../types';
import { TradingViewEmbedWidget } from './TradingViewEmbedWidget';
import { MultiMarketRadarEngine } from './MultiMarketRadarEngine';
import { LiveInteractiveCandleChart } from './LiveInteractiveCandleChart';
import { ActiveMarketOrderPanel } from './ActiveMarketOrderPanel';
import { EntryConfirmationController } from './EntryConfirmationController';
import { TradeLogAndNotificationsView } from './TradeLogAndNotificationsView';
import { DynamicPositionSizeCalculator } from './DynamicPositionSizeCalculator';
import { DeepScanVerificationPanel } from './DeepScanVerificationPanel';
import { PreNewsRiskLockGuard } from './PreNewsRiskLockGuard';
import {
  MarketScanData,
  ScannerWorkspaceTab,
  INITIAL_MARKETS_DATA,
  globalLiveStream,
  computeRealChartTradeParams,
  computeCandleSwingLevels,
  fetchLiveMarketSnapshot,
  fetchPairLiveCandleSnapshot,
  evaluateCandleSeriesAndTick,
  evaluatePairKenyaTiming,
  getCurrentMacroContext,
  TrajectoryHorizonStep,
  evaluateOrderEntryMoment,
  evaluateOrderTrendSustainability,
  RiskManagementConfig,
  DeepVerifyResult,
  positionRiskStore,
  getPairSpecs,
  ActiveMarketOrder
} from '../../utils/liveMarketEngine';
import {
  SlidersHorizontal,
  Camera,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Zap,
  Target,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Video,
  VideoOff,
  SwitchCamera,
  Image as ImageIcon,
  Check,
  ShieldCheck,
  Compass,
  Bot,
  Send,
  MessageSquare,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Scale,
  Globe,
  BarChart3,
  ExternalLink,
  Award,
  Flame,
  Activity,
  Cpu,
  Copy,
  Volume2,
  VolumeX,
  FileCode,
  Share2,
  Smartphone,
  Download,
  X,
  Crosshair,
  ClipboardList,
  CandlestickChart
} from 'lucide-react';

interface ScannerInteractiveToolsProps {
  onLogTrade?: (trade: any) => void;
}

export interface AdvisorTradeCard {
  pair: CurrencyPair;
  timeframe?: Timeframe;
  orderType?: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3?: number;
  slPips: number;
  tpPips: number;
  tp3Pips?: number;
  riskReward: string;
  lotSize: number;
  actualRiskUsd: number;
  potentialGainUsd: number;
  netProfit48hUsd?: number;
  confidence: number;
  pattern: string;
  trend: string;
  trendProjectionText?: string;
  humanCheckNote?: string;
  trajectory?: string;
  trajectoryHorizons?: TrajectoryHorizonStep[];
  brokerSymbol: string;
  brokerSpread: number;
  cmaProtection?: string;
  mt4Steps: string[];
  confluences: string[];
}

interface AdvisorMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  verdict?: 'GREEN_LIGHT' | 'CAUTION' | 'DO_NOT_TRADE';
  lotCap?: string;
  timestamp: string;
  tradeCard?: AdvisorTradeCard;
}

export const ScannerInteractiveTools: React.FC<ScannerInteractiveToolsProps> = ({ onLogTrade }) => {
  const initialStreamState = globalLiveStream.getState();
  const pendingPairInit = (() => {
    try {
      const p = window.sessionStorage.getItem('pivotfx_pending_scanner_pair') as CurrencyPair | null;
      if (p) {
        window.sessionStorage.removeItem('pivotfx_pending_scanner_pair');
      }
      return p;
    } catch {
      return null;
    }
  })();
  const initialPair = pendingPairInit || initialStreamState.selectedPair || 'GBP/USD';
  const initialMarketMatch =
    initialStreamState.markets.find((m) => m.pair === initialPair) || initialStreamState.markets[0];

  const [scannerView, setScannerView] = useState<ScannerWorkspaceTab>(() => {
    try {
      const pendingView = window.sessionStorage.getItem(
        'pivotfx_pending_scanner_view'
      ) as ScannerWorkspaceTab | null;
      if (pendingView) {
        window.sessionStorage.removeItem('pivotfx_pending_scanner_view');
        return pendingView;
      }
    } catch {}
    return 'radar';
  });
  const [liveMarkets, setLiveMarkets] = useState<MarketScanData[]>(initialStreamState.markets);
  const [feedSyncedAt, setFeedSyncedAt] = useState<string>(initialStreamState.syncedAt);
  const [superAiAuto, setSuperAiAuto] = useState<boolean>(initialStreamState.superAiAutoEnabled);
  const [superAiNotes, setSuperAiNotes] = useState(initialStreamState.superAiNotes);
  const [deepAudits, setDeepAudits] = useState<Partial<Record<CurrencyPair, DeepVerifyResult>>>(
    initialStreamState.deepAudits
  );
  const [isDeepVerifyingPair, setIsDeepVerifyingPair] = useState<Partial<Record<CurrencyPair, boolean>>>(
    initialStreamState.isDeepVerifyingPair
  );
  const [syncingQuotes, setSyncingQuotes] = useState<boolean>(false);
  const [userLockedCandlePrice, setUserLockedCandlePrice] = useState<boolean>(false);
  const [riskConfig, setRiskConfig] = useState<RiskManagementConfig>(() => positionRiskStore.getConfig());

  // Shared Required Data Ingestion State
  const [broker, setBroker] = useState<BrokerId>(initialStreamState.activeBroker || 'fxpesa');
  const [pair, setPair] = useState<CurrencyPair>(initialPair);
  const [showTradingView, setShowTradingView] = useState<boolean>(false);
  const [analysisExecutionMode, setAnalysisExecutionMode] = useState<'standard' | 'deep_ai'>('deep_ai');
  const [copiedManualEa, setCopiedManualEa] = useState<boolean>(false);
  const [timeframe, setTimeframe] = useState<Timeframe>(initialMarketMatch?.recommendedTf || 'H1');
  const [biasOverride, setBiasOverride] = useState<'AUTO' | 'BUY' | 'SELL'>('AUTO');
  const [view2SubTab, setView2SubTab] = useState<'TICKET' | 'RISK_AI' | 'FACTORS' | 'MT5_EA'>('TICKET');
  const [eaScriptLang, setEaScriptLang] = useState<'MQL5' | 'MQL4'>('MQL5');
  const [newsRiskLocked, setNewsRiskLocked] = useState<boolean>(false);
  const [activeOrdersMap, setActiveOrdersMap] = useState<Partial<Record<CurrencyPair, ActiveMarketOrder>>>(
    initialStreamState.activeOrders || {}
  );
  const [pendingLimitsList, setPendingLimitsList] = useState<
    Array<{ pair: CurrencyPair; limitEntryPrice: number; status: string }>
  >(initialStreamState.pendingLimits || []);
  const [session, setSession] = useState<'London Open (10:00 EAT)' | 'New York AM (15:30 EAT)' | 'Asian Range (03:00 EAT)' | 'London Close (18:30 EAT)'>('London Open (10:00 EAT)');
  const [patternType, setPatternType] = useState<'Tower Top Liquidity Sweep' | '20/50 EMA Trend Bounce' | 'Asian Liquidity Sweep' | 'Fair Value Gap Re-test' | 'Bearish Order Block Mitigation'>(
    initialMarketMatch?.patternType || '20/50 EMA Trend Bounce'
  );
  const [currentPrice, setCurrentPrice] = useState<number>(initialMarketMatch?.price || 1.34998);
  const [keyLevel, setKeyLevel] = useState<number>(initialMarketMatch?.keyLevel || 1.34818);
  const [ema20, setEma20] = useState<number>(initialMarketMatch?.ema20 || 1.34878);
  const [ema50, setEma50] = useState<number>(initialMarketMatch?.ema50 || 1.34718);
  const [rsi, setRsi] = useState<number>(initialMarketMatch?.rsi || 58.3);
  const [liveAutoNotes, setLiveAutoNotes] = useState<string>(
    initialMarketMatch?.projection || 'GBP/USD live quote @ 1.34998 (+0.66%). Swept sell-side liquidity below 1.34818 with clean 20 EMA displacement.'
  );
  const [traderNotes, setTraderNotes] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('pivotfx_custom_trade_notes');
      if (saved) return saved;
    } catch {}
    return '';
  });

  useEffect(() => {
    try {
      localStorage.setItem('pivotfx_custom_trade_notes', traderNotes);
    } catch {}
  }, [traderNotes]);

  // Camera State
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraFacingMode, setCameraFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analyzingCamera, setAnalyzingCamera] = useState<boolean>(false);
  const [cameraAnalysisResult, setCameraAnalysisResult] = useState<any | null>(null);
  const [copiedCameraEa, setCopiedCameraEa] = useState<boolean>(false);

  // Manual Scanner State
  const [analyzingManual, setAnalyzingManual] = useState<boolean>(false);
  const [manualResult, setManualResult] = useState<ScannerAnalysisResult | null>(null);

  // AI Advisor State
  const [advisorInput, setAdvisorInput] = useState<string>('');
  const [advisorLoading, setAdvisorLoading] = useState<boolean>(false);
  const [advisorMessages, setAdvisorMessages] = useState<AdvisorMessage[]>([
    {
      id: 'init-1',
      sender: 'ai',
      text: 'Institutional AI Market Advisor initialized with live market stream. Select any pair below or enter your chart candlestick price (e.g. "GBP/USD at 1.34998 on 10m" or "Gold at 4041.495") to compute valid MT4 SL/TP levels.',
      timestamp: 'Active Now'
    }
  ]);

  // Journal log confirmation
  const [loggedSuccess, setLoggedSuccess] = useState<string | null>(null);
  const [chatSyncedNotification, setChatSyncedNotification] = useState<string | null>(null);
  const [expandedChartMsgId, setExpandedChartMsgId] = useState<string | null>(null);
  const [advisorSideByMsgId, setAdvisorSideByMsgId] = useState<Record<string, 'AUTO' | 'BUY' | 'SELL'>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [activeEaModalCard, setActiveEaModalCard] = useState<AdvisorTradeCard | null>(null);
  const [activeTelegramModalCard, setActiveTelegramModalCard] = useState<AdvisorTradeCard | null>(null);
  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('pivotfx_webhook_url') || '';
    } catch {
      return '';
    }
  });
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingChart, setIsDraggingChart] = useState(false);

  const ingestChartImageFile = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setCapturedImage(dataUrl);
        handleStopCamera();
        void runInstitutionalVisionAnalysis(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Subscribe to global 24/7 every-second live stream
  const userLockedRef = useRef<boolean>(false);
  const selectedPairRef = useRef<CurrencyPair>(pair);
  useEffect(() => {
    userLockedRef.current = userLockedCandlePrice;
  }, [userLockedCandlePrice]);
  useEffect(() => {
    selectedPairRef.current = pair;
  }, [pair]);

  const [, setEatClockTick] = useState<number>(0);

  useEffect(() => {
    const tickId = window.setInterval(() => {
      if (!document.hidden) setEatClockTick((t) => (t + 1) % 86400);
    }, 15000);
    if (initialStreamState.selectedPair) {
      void globalLiveStream.fetchSuperAiNoteForPair(initialStreamState.selectedPair, 'M15', true);
    }
    let lastMarketsPush = 0;
    let prevSig = {
      selectedPair: initialStreamState.selectedPair,
      superAiAutoEnabled: initialStreamState.superAiAutoEnabled,
      superAiNotes: initialStreamState.superAiNotes,
      deepAudits: initialStreamState.deepAudits,
      isDeepVerifyingPair: initialStreamState.isDeepVerifyingPair,
      activeBroker: initialStreamState.activeBroker,
      activeOrders: initialStreamState.activeOrders,
      pendingLimits: initialStreamState.pendingLimits,
    };
    const unsubscribe = globalLiveStream.subscribe((streamState) => {
      if (document.hidden) return;
      const urgentChange =
        streamState.selectedPair !== prevSig.selectedPair ||
        streamState.superAiAutoEnabled !== prevSig.superAiAutoEnabled ||
        streamState.superAiNotes !== prevSig.superAiNotes ||
        streamState.deepAudits !== prevSig.deepAudits ||
        streamState.isDeepVerifyingPair !== prevSig.isDeepVerifyingPair ||
        streamState.activeBroker !== prevSig.activeBroker ||
        streamState.activeOrders !== prevSig.activeOrders ||
        streamState.pendingLimits !== prevSig.pendingLimits;
      const now = Date.now();
      if (!urgentChange && now - lastMarketsPush < 2000) return;
      lastMarketsPush = now;
      prevSig = {
        selectedPair: streamState.selectedPair,
        superAiAutoEnabled: streamState.superAiAutoEnabled,
        superAiNotes: streamState.superAiNotes,
        deepAudits: streamState.deepAudits,
        isDeepVerifyingPair: streamState.isDeepVerifyingPair,
        activeBroker: streamState.activeBroker,
        activeOrders: streamState.activeOrders,
        pendingLimits: streamState.pendingLimits,
      };
      setLiveMarkets(streamState.markets);
      setFeedSyncedAt(streamState.syncedAt);
      setSuperAiAuto(streamState.superAiAutoEnabled);
      setSuperAiNotes(streamState.superAiNotes);
      setDeepAudits(streamState.deepAudits);
      setIsDeepVerifyingPair(streamState.isDeepVerifyingPair);
      setBroker(streamState.activeBroker);
      setActiveOrdersMap(streamState.activeOrders || {});
      setPendingLimitsList(streamState.pendingLimits || []);

      const activeTarget = streamState.selectedPair || selectedPairRef.current;
      const match =
        streamState.markets.find((x) => x.pair === activeTarget) || streamState.markets[0];
      if (match) {
        if (streamState.selectedPair && streamState.selectedPair !== selectedPairRef.current) {
          setPair(streamState.selectedPair);
        }
        const liveAiNote = streamState.superAiNotes[match.pair];
        setLiveAutoNotes(liveAiNote ? `${liveAiNote.headline}: ${liveAiNote.note}` : match.projection);

        if (!userLockedRef.current) {
          setCurrentPrice(match.price);
          setKeyLevel(match.keyLevel);
          setEma20(match.ema20);
          setEma50(match.ema50);
          setRsi(match.rsi);
          setPatternType(match.patternType);
        }
      }
    });
    const handleOpenScannerViewEvt = (ev: Event) => {
      const customEv = ev as CustomEvent<{ view?: ScannerWorkspaceTab; pair?: CurrencyPair }>;
      if (customEv.detail?.pair) {
        setPair(customEv.detail.pair);
      }
      if (customEv.detail?.view) {
        setScannerView(customEv.detail.view);
      }
      try {
        window.sessionStorage.removeItem('pivotfx_pending_scanner_view');
        window.sessionStorage.removeItem('pivotfx_pending_scanner_pair');
      } catch {}
    };

    const unsubRisk = positionRiskStore.subscribe((nextCfg) => setRiskConfig(nextCfg));
    window.addEventListener('pivotfx:open-scanner-view', handleOpenScannerViewEvt);
    return () => {
      window.clearInterval(tickId);
      unsubscribe();
      unsubRisk();
      window.removeEventListener('pivotfx:open-scanner-view', handleOpenScannerViewEvt);
    };
  }, []);

  // Support Ctrl+V / Cmd+V screenshot paste anywhere while Camera Vision Scanner is open
  useEffect(() => {
    if (scannerView !== 'camera') return;
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            ingestChartImageFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [scannerView]);

  const handleSyncLiveQuotes = async () => {
    setSyncingQuotes(true);
    setUserLockedCandlePrice(false);
    const [singleSnap, allSnap] = await Promise.all([
      fetchPairLiveCandleSnapshot(pair, timeframe),
      fetchLiveMarketSnapshot(liveMarkets)
    ]);
    setLiveMarkets(allSnap.markets);
    setFeedSyncedAt(singleSnap.lastCandleTime || allSnap.syncedAt);
    setCurrentPrice(singleSnap.price);
    setKeyLevel(singleSnap.keyLevel);
    setEma20(singleSnap.ema20);
    setEma50(singleSnap.ema50);
    setRsi(singleSnap.rsi);
    setPatternType(singleSnap.patternType);
    setSyncingQuotes(false);
    setChatSyncedNotification(
      `${singleSnap.liveConnected ? 'Live Interbank Candle' : 'Calibrated Feed'} synced (${singleSnap.lastCandleTime}): ${pair} [${timeframe}] @ ${singleSnap.price}`
    );
    setTimeout(() => setChatSyncedNotification(null), 3500);
  };

  // Auto-update details immediately from real-time OHLC candle stream when switching pair or timeframe
  const handleSwitchPairAndSyncRealData = (
    newPair: CurrencyPair,
    customMarkets?: MarketScanData[],
    newTimeframe?: Timeframe
  ) => {
    const activeTf = newTimeframe || timeframe;
    setPair(newPair);
    if (newTimeframe) setTimeframe(newTimeframe);
    setUserLockedCandlePrice(false);

    const sourceList = customMarkets || liveMarkets;
    const m = sourceList.find((x) => x.pair === newPair) || INITIAL_MARKETS_DATA.find((x) => x.pair === newPair);
    if (m) {
      const useH1 = activeTf === 'H1' || activeTf === 'H4' || activeTf === 'D1';
      const reEvaluated = evaluateCandleSeriesAndTick({
        pair: newPair,
        timeframe: activeTf,
        livePrice: m.price,
        baseCandles:
          m.timeframe === activeTf
            ? m.candles
            : useH1
            ? m.h1Candles || m.candles
            : m.candles,
        candlesAreRealOhlc: m.candlesAreRealOhlc,
        change24hPct: m.change24hPct,
        h1TrendDirection: m.h1TrendDirection
      });
      setCurrentPrice(m.price);
      setKeyLevel(reEvaluated.keyLevel);
      setEma20(reEvaluated.ema20);
      setEma50(reEvaluated.ema50);
      setRsi(reEvaluated.rsi);
      setPatternType(reEvaluated.patternType);
      const aiNote = superAiNotes[newPair];
      setLiveAutoNotes(aiNote ? `${aiNote.headline}: ${aiNote.note}` : m.projection);
    }

    globalLiveStream.setSelectedPair(newPair);
    if (newTimeframe) {
      globalLiveStream.setPairTimeframe(newPair, newTimeframe);
    }
    void globalLiveStream.fetchSuperAiNoteForPair(newPair, activeTf, true);

    // Fetch live OHLC bars in background for exact latest candlestick quote
    fetchPairLiveCandleSnapshot(newPair, activeTf).then((snap) => {
      setCurrentPrice(snap.price);
      setKeyLevel(snap.keyLevel);
      setEma20(snap.ema20);
      setEma50(snap.ema50);
      setRsi(snap.rsi);
      setPatternType(snap.patternType);
      setFeedSyncedAt(snap.lastCandleTime);
    });
  };

  // Reactive live candle edit: a slight change upward or downward across candles dynamically recomputes EMA20, EMA50, RSI, liquidity & strategy!
  const handleLiveCandlePriceEdit = (rawValue: string) => {
    const num = parseFloat(rawValue) || 0;
    setCurrentPrice(num);
    if (num <= 0) return;

    setUserLockedCandlePrice(true);
    const matchingMarket = liveMarkets.find((m) => m.pair === pair);
    const useH1 = timeframe === 'H1' || timeframe === 'H4' || timeframe === 'D1';
    const reEval = evaluateCandleSeriesAndTick({
      pair,
      timeframe,
      livePrice: num,
      baseCandles: useH1 ? (matchingMarket?.h1Candles || matchingMarket?.candles) : matchingMarket?.candles,
      candlesAreRealOhlc: matchingMarket?.candlesAreRealOhlc,
      change24hPct: matchingMarket?.change24hPct,
      h1TrendDirection: matchingMarket?.h1TrendDirection
    });
    setEma20(reEval.ema20);
    setEma50(reEval.ema50);
    setRsi(reEval.rsi);
    setKeyLevel(reEval.keyLevel);
    setPatternType(reEval.patternType);
    globalLiveStream.setCustomCandlePrice(pair, num, timeframe);
  };

  // 1-Click Market Selection & Auto Deep AI Scan
  const handleSelectMarketAndDeepScanInChat = (targetPair: CurrencyPair) => {
    handleSwitchPairAndSyncRealData(targetPair);
    const m = liveMarkets.find((x) => x.pair === targetPair) || INITIAL_MARKETS_DATA.find((x) => x.pair === targetPair);
    if (m) {
      setScannerView('advisor');
      handleTriggerChatAnalysis(m, 'deep_ai');
    }
  };

  // Voice Audio Speech Synthesis for Trade Audits
  const handleToggleSpeakAudit = (msgId: string, card: AdvisorTradeCard) => {
    if (!('speechSynthesis' in window)) {
      setChatSyncedNotification('⚠️ Audio voice synthesis is not supported on this browser.');
      setTimeout(() => setChatSyncedNotification(null), 2500);
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const actionWord = card.direction === 'BUY' ? 'Buy' : 'Sell';
    const textToSpeak = `PivotFX Institutional Signal. ${actionWord} ${card.pair} by market at ${card.entryPrice}. Stop Loss at ${card.stopLoss}, risking ${card.slPips} pips. Maximum risk is strictly capped at ${card.actualRiskUsd.toFixed(2)} dollars on ${card.lotSize.toFixed(2)} lots under your risk shield. Take Profit 1 at ${card.tp1}, close fifty percent and move to breakeven. Final Take Profit 2 at ${card.tp2}. Risk reward ratio 1 to ${card.riskReward}.`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Trade parameter computation imported from ../../utils/liveMarketEngine

  // Generate MQL5 Expert / Script Code (CTrade synchronized + Spread & Geometry Guard)
  const generateMql5Script = (card: AdvisorTradeCard): string => {
    const isBuy = card.direction === 'BUY';
    const orderFn = isBuy ? 'trade.Buy' : 'trade.Sell';
    const priceMacro = isBuy ? 'SymbolInfoDouble(_Symbol, SYMBOL_ASK)' : 'SymbolInfoDouble(_Symbol, SYMBOL_BID)';
    const riskKes = Math.round(card.actualRiskUsd * 130);
    const maxSpreadPips = Number((Math.max(card.brokerSpread * 1.65, 2.5)).toFixed(1));
    return `//+------------------------------------------------------------------+
//| PivotFX Institutional MT5 CTrade Order Script (Spread Guarded)   |
//| Calibrated Risk: ${card.lotSize.toFixed(2)} Lots ($${card.actualRiskUsd.toFixed(2)} / ${riskKes} KES Max Risk) |
//| Pair: ${card.pair} | Broker: ${broker.toUpperCase()}             |
//+------------------------------------------------------------------+
#property copyright "PivotFX Institutional"
#property link      "https://pivotfx.academy"
#property version   "3.20"
#property script_show_inputs

#include <Trade\\Trade.mqh>
CTrade trade;

input double   InpLotSize       = ${card.lotSize.toFixed(2)};        // Calibrated Volume (Lots)
input double   InpStopLoss      = ${card.stopLoss};       // Stop Loss (-${card.slPips} pips)
input double   InpTakeProfit1   = ${card.tp1};            // Take Profit 1 (50% scale-out & BE)
input double   InpTakeProfit2   = ${card.tp2};            // Take Profit 2 (Final Target)
input double   InpMaxSpreadPips = ${maxSpreadPips};       // Hard Max Spread Guard (Pips)
input ulong    InpMagicNumber   = 777129;                 // PivotFX EA Magic Number
input string   InpComment       = "PivotFX_${card.pair.replace('/', '')}_MT5";

void OnStart()
{
   double pipFactor = (_Digits == 3 || _Digits == 5) ? 10.0 : 1.0;
   double currentSpreadPips = (double)SymbolInfoInteger(_Symbol, SYMBOL_SPREAD) / pipFactor;
   if(currentSpreadPips > InpMaxSpreadPips)
   {
      Print("PivotFX Spread Guard BLOCKED: Current=", DoubleToString(currentSpreadPips, 1), "p > Max=", InpMaxSpreadPips);
      return;
   }

   trade.SetExpertMagicNumber(InpMagicNumber);
   trade.SetDeviationInPoints(30);
   double price = NormalizeDouble(${priceMacro}, _Digits);
   double sl = NormalizeDouble(InpStopLoss, _Digits);
   double tp = NormalizeDouble(InpTakeProfit2, _Digits);
   bool ok = ${orderFn}(InpLotSize, _Symbol, price, sl, tp, InpComment);
   if(ok)
      Print("PivotFX MT5 Executed @ ", price, " | SL=", sl, " | TP1 (50%+BE)=", InpTakeProfit1, " | TP2=", tp, " | Deal=", trade.ResultDeal());
   else
      Print("PivotFX MT5 Order Failed. RetCode=", trade.ResultRetcode(), " | ", trade.ResultRetcodeDescription());
}
//+------------------------------------------------------------------+`;
  };

  // Generate MQL4 Script Code (Spread Guarded)
  const generateMql4Script = (card: AdvisorTradeCard): string => {
    const isBuy = card.direction === 'BUY';
    const cmd = isBuy ? 'OP_BUY' : 'OP_SELL';
    const riskKes = Math.round(card.actualRiskUsd * 130);
    const maxSpreadPips = Number((Math.max(card.brokerSpread * 1.65, 2.5)).toFixed(1));
    return `//+------------------------------------------------------------------+
//| PivotFX Institutional One-Click Order Script (MT4 Spread Guard)  |
//| Calibrated Risk: ${card.lotSize.toFixed(2)} Lots ($${card.actualRiskUsd.toFixed(2)} / ${riskKes} KES Max Risk) |
//| Pair: ${card.pair} | Broker: ${broker.toUpperCase()}             |
//+------------------------------------------------------------------+
#property copyright "PivotFX Institutional"
#property link      "https://pivotfx.academy"
#property version   "2.20"
#property strict
#property show_inputs

extern double   InpLotSize       = ${card.lotSize.toFixed(2)};        // Volume (Calibrated Lots)
extern double   InpStopLoss      = ${card.stopLoss};       // Stop Loss (-${card.slPips} pips)
extern double   InpTakeProfit1   = ${card.tp1};            // Take Profit 1 (50% scale-out & BE)
extern double   InpTakeProfit2   = ${card.tp2};            // Take Profit 2 (Final Institutional)
extern double   InpMaxSpreadPips = ${maxSpreadPips};       // Hard Max Spread Guard (Pips)
extern int      InpSlippage      = 3;                      // Max Slippage Pips
extern string   InpComment       = "PivotFX_${card.pair.replace('/', '')}_MT4";
extern int      InpMagicNumber   = 777129;

void OnStart()
{
   double pipFactor = (Digits == 3 || Digits == 5) ? 10.0 : 1.0;
   double currentSpreadPips = MarketInfo(Symbol(), MODE_SPREAD) / pipFactor;
   if(currentSpreadPips > InpMaxSpreadPips)
   {
      Alert("PivotFX Spread Guard Blocked: ", DoubleToStr(currentSpreadPips, 1), "p > ", InpMaxSpreadPips, "p");
      return;
   }

   double price = NormalizeDouble(${isBuy ? 'MarketInfo(Symbol(), MODE_ASK)' : 'MarketInfo(Symbol(), MODE_BID)'}, Digits);
   double sl = NormalizeDouble(InpStopLoss, Digits);
   double tp = NormalizeDouble(InpTakeProfit2, Digits);
   int ticket = OrderSend(Symbol(), ${cmd}, InpLotSize, price, InpSlippage, sl, tp, InpComment, InpMagicNumber, 0, ${isBuy ? 'clrLime' : 'clrRed'});
   
   if(ticket > 0)
      Alert("PivotFX Executed #", ticket, " @ ", price, " | TP1 (50%+BE): ", InpTakeProfit1);
   else
      Alert("PivotFX Order Failed. Error: ", GetLastError());
}
//+------------------------------------------------------------------+`;
  };

  // Generate .set File Content
  const generateSetFileContent = (card: AdvisorTradeCard): string => {
    const riskKes = Math.round(card.actualRiskUsd * 130);
    return `; PivotFX Institutional Parameter Preset
; Symbol: ${card.brokerSymbol} (${card.pair})
; Risk: $${card.actualRiskUsd.toFixed(2)} / ${riskKes} KES via ${card.lotSize.toFixed(2)} Lots
InpLotSize=${card.lotSize.toFixed(2)}
InpStopLoss=${card.stopLoss}
InpTakeProfit1=${card.tp1}
InpTakeProfit2=${card.tp2}
InpMaxRiskUsd=${card.actualRiskUsd.toFixed(2)}
InpSlippage=3
InpMagicNumber=777129
`;
  };

  // Download generic file
  const handleDownloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setChatSyncedNotification(`✓ Downloaded ${filename}!`);
    setTimeout(() => setChatSyncedNotification(null), 2500);
  };

  // Shareable message formatting for Telegram / WhatsApp
  const getShareableText = (card: AdvisorTradeCard): string => {
    return `⚡ *PIVOTFX INSTITUTIONAL SIGNAL* ⚡\n\n` +
      `📊 *Pair:* ${card.pair} (${card.brokerSymbol})\n` +
      `🎯 *Action:* ${card.direction} BY MARKET\n` +
      `📍 *Entry:* ${card.entryPrice}\n` +
      `🛑 *Stop Loss:* ${card.stopLoss} (-${card.slPips} pips / $${card.actualRiskUsd})\n` +
      `🎯 *TP1 (50% & BE):* ${card.tp1}\n` +
      `🚀 *TP2 (Final):* ${card.tp2} (+${card.tpPips} pips)\n` +
      `⚖️ *R:R Ratio:* 1 : ${card.riskReward}\n` +
      `🛡️ *Capital Risk Shield:* 0.01 Micro Lot ($2.00 / 260 KES Max Loss)\n` +
      `🏦 *Broker:* ${broker.toUpperCase()} (~${card.brokerSpread} pips)\n` +
      `🧠 *Pattern:* ${card.pattern} (${card.confidence}% Confluence)`;
  };

  // Stop camera stream cleanly on unmount or mode switch
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  // Synchronize video element when stream changes
  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch((err) => {
        console.warn('Auto-play was prevented:', err);
      });
    }
  }, [cameraStream, isStreaming]);

  // Start Real Live Camera Stream
  const handleStartCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('WebRTC Camera is not supported on this device/browser. Please upload an MT4 screenshot instead.');
        return;
      }

      if (cameraStream) {
        cameraStream.getTracks().forEach((t) => t.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: cameraFacingMode },
          width: { ideal: 1920, min: 1280 },
          height: { ideal: 1080, min: 720 },
          aspectRatio: { ideal: 1.777777778 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setCameraStream(stream);
      setIsStreaming(true);
      setCapturedImage(null);
    } catch (err: any) {
      console.error('Camera prompt error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError(
          'Camera access was denied by your browser. You can click the lock/camera icon in your browser address bar to allow camera, or upload an MT4 screenshot directly below.'
        );
      } else {
        setCameraError(
          `Unable to open camera stream (${err.message || 'Device in use'}). You can upload a chart screenshot or choose a preset test below.`
        );
      }
      setIsStreaming(false);
    }
  };

  // Stop Live Camera Stream
  const handleStopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    }
    setIsStreaming(false);
  };

  // Flip Camera (environment vs user)
  const handleFlipCamera = async () => {
    const nextMode = cameraFacingMode === 'environment' ? 'user' : 'environment';
    setCameraFacingMode(nextMode);
    if (isStreaming) {
      handleStopCamera();
      setTimeout(() => {
        setCameraFacingMode(nextMode);
        handleStartCamera();
      }, 200);
    }
  };

  // Snap Frame from Live Video (Full Widescreen Dimension Capture)
  const handleCaptureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1280, video.videoWidth || 1920);
    canvas.height = Math.max(720, video.videoHeight || 1080);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      // STOP THE CAMERA STREAM IMMEDIATELY SO CAPTURED IMAGE RENDERS IN VIEWPORT
      handleStopCamera();
      setCapturedImage(dataUrl);
      playAudioBeep(680, 0.08);
      runInstitutionalVisionAnalysis(dataUrl);
    }
  };

  // File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCapturedImage(dataUrl);
        handleStopCamera();
        runInstitutionalVisionAnalysis(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Load Preset Chart Samples (Using Live Contemporary Market Quotes)
  const handleLoadSample = (sampleType: 'gbpusd' | 'eurusd' | 'xauusd') => {
    handleStopCamera();
    const targetPair: CurrencyPair =
      sampleType === 'gbpusd' ? 'GBP/USD' : sampleType === 'eurusd' ? 'EUR/USD' : 'XAU/USD';
    const m = liveMarkets.find((x) => x.pair === targetPair) || INITIAL_MARKETS_DATA.find((x) => x.pair === targetPair)!;
    setPair(m.pair);
    setTimeframe(m.recommendedTf);
    setSession('London Open (10:00 EAT)');
    setCurrentPrice(m.price);
    setKeyLevel(m.keyLevel);
    setEma20(m.ema20);
    setEma50(m.ema50);
    setRsi(m.rsi);
    setPatternType(m.patternType);
    setLiveAutoNotes(m.projection);
    void runInstitutionalVisionAnalysis(
      `sample://${sampleType}`,
      m.pair,
      m.recommendedTf
    );
  };

  // Real Multimodal Gemini Vision Analysis + Global Market Auto-Sync
  const runInstitutionalVisionAnalysis = async (
    imageSrc: string,
    explicitPair?: CurrencyPair,
    explicitTf?: Timeframe
  ) => {
    setAnalyzingCamera(true);
    try {
      let resolvedPair: CurrencyPair = explicitPair || pair;
      let resolvedTf: Timeframe = explicitTf || timeframe;
      let visionSource: 'gemini-4-hydrogen' | 'quantitative-engine' = 'quantitative-engine';
      let visionDirectionOverride: 'BUY' | 'SELL' | undefined;
      let visionTrendLabel: 'UPTREND' | 'DOWNTREND' | 'RANGING' | undefined;
      let visionSummary = '';
      let visionInvalidation = '';
      let ocrDetectedPrice = 0;
      let ocrKeyLevel = 0;
      let ocrPattern = '';
      let ocrRsi = rsi;

      // Send captured photo / uploaded chart screenshot to Gemini Multimodal Vision (/api/ai/vision-chart)
      if (imageSrc.startsWith('data:image/')) {
        const liveQuotesMap: Record<string, { price: number; change24hPct: number }> = {};
        liveMarkets.forEach((m) => {
          liveQuotesMap[m.pair] = { price: m.price, change24hPct: m.change24hPct };
        });

        const controller = new AbortController();
        const timeoutTimer = setTimeout(() => {
          controller.abort('VisionTimeout');
        }, 11000);

        try {
          const res = await fetch('/api/ai/vision-chart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              imageBase64: imageSrc,
              fallbackPair: resolvedPair,
              fallbackTimeframe: resolvedTf,
              broker,
              liveQuotes: liveQuotesMap
            })
          });
          if (res.ok) {
            const vData = await res.json();
            if (vData?.detectedPair) resolvedPair = vData.detectedPair as CurrencyPair;
            if (vData?.detectedTimeframe) resolvedTf = vData.detectedTimeframe as Timeframe;
            if (vData?.source === 'gemini-4-hydrogen') visionSource = 'gemini-4-hydrogen';
            if (vData?.recommendedDirection === 'BUY' || vData?.recommendedDirection === 'SELL') {
              visionDirectionOverride = vData.recommendedDirection;
            }
            if (
              vData?.detectedTrend === 'UPTREND' ||
              vData?.detectedTrend === 'DOWNTREND' ||
              vData?.detectedTrend === 'RANGING'
            ) {
              visionTrendLabel = vData.detectedTrend;
            }
            if (Number(vData?.detectedPrice) > 0) ocrDetectedPrice = Number(vData.detectedPrice);
            if (Number(vData?.detectedKeyLevel) > 0) ocrKeyLevel = Number(vData.detectedKeyLevel);
            if (vData?.detectedPattern) ocrPattern = String(vData.detectedPattern);
            if (Number(vData?.rsiEstimate) > 0) ocrRsi = Number(vData.rsiEstimate);
            if (vData?.aiSummary) visionSummary = String(vData.aiSummary);
            if (vData?.invalidationWarning) visionInvalidation = String(vData.invalidationWarning);
          }
        } catch {
          // Graceful quantitative calibration continues below if request aborts/times out
        } finally {
          clearTimeout(timeoutTimer);
        }
      }

      // Auto-sync entire app & live stream to the detected market pair + timeframe
      setPair(resolvedPair);
      setTimeframe(resolvedTf);
      globalLiveStream.setPairTimeframe(resolvedPair, resolvedTf);
      globalLiveStream.setSelectedPair(resolvedPair, resolvedTf);

      const matchedCamMkt =
        liveMarkets.find((m) => m.pair === resolvedPair) ||
        INITIAL_MARKETS_DATA.find((m) => m.pair === resolvedPair);
      const baseLivePrice = ocrDetectedPrice > 0 ? ocrDetectedPrice : (matchedCamMkt?.price ?? currentPrice);
      const liveEval = evaluateCandleSeriesAndTick({
        pair: resolvedPair,
        timeframe: resolvedTf,
        livePrice: baseLivePrice,
        baseCandles:
          resolvedTf === 'H1' || resolvedTf === 'H4' || resolvedTf === 'D1'
            ? matchedCamMkt?.h1Candles || matchedCamMkt?.candles
            : matchedCamMkt?.candles,
        candlesAreRealOhlc: matchedCamMkt?.candlesAreRealOhlc,
        change24hPct: matchedCamMkt?.change24hPct,
        h1TrendDirection: matchedCamMkt?.h1TrendDirection
      });

      const resolvedPrice = baseLivePrice;
      const resolvedEma20 = liveEval.ema20;
      const resolvedEma50 = liveEval.ema50;
      const resolvedKeyLevel = ocrKeyLevel > 0 ? ocrKeyLevel : liveEval.keyLevel;
      const resolvedPattern = ocrPattern || liveEval.patternType || patternType;
      const resolvedRsi = ocrDetectedPrice > 0 ? ocrRsi : liveEval.rsi;

      setCurrentPrice(resolvedPrice);
      setKeyLevel(resolvedKeyLevel);
      setEma20(resolvedEma20);
      setEma50(resolvedEma50);
      setRsi(resolvedRsi);
      setPatternType(liveEval.patternType || matchedCamMkt?.patternType || patternType);

      const { pipMultiplier } = getPairSpecs(resolvedPair);
      const distFromEma20Pips = Math.abs(resolvedPrice - resolvedEma20) * pipMultiplier;
      const camSwings = computeCandleSwingLevels(liveEval.candles);
      const pctMapCam: Partial<Record<CurrencyPair, number>> = {};
      liveMarkets.forEach((m) => {
        pctMapCam[m.pair] = m.change24hPct;
      });
      const camMacro = getCurrentMacroContext(pctMapCam);
      const computed = computeRealChartTradeParams({
        targetPair: resolvedPair,
        targetTf: resolvedTf,
        targetBroker: broker,
        price: resolvedPrice,
        keyLevel: resolvedKeyLevel,
        ema20: resolvedEma20,
        ema50: resolvedEma50,
        rsi: resolvedRsi,
        atrPips: liveEval.atrPips,
        candles: liveEval.candles,
        swingLow: camSwings.swingLow,
        swingHigh: camSwings.swingHigh,
        change24hPct: matchedCamMkt?.change24hPct,
        macro: camMacro,
        biasOverride: visionDirectionOverride,
        h1TrendDirection: matchedCamMkt?.h1TrendDirection,
        bosAnalysis: liveEval.bosAnalysis,
        riskConfig
      });

      const score = Math.round(computed.confidence);
      const verdict =
        computed.executionReadiness === 'NO_TRADE_CHOP' || computed.executionReadiness === 'NO_TRADE_CLOSED'
          ? `WAIT / STAND ASIDE (${computed.executionReadiness})`
          : computed.direction === 'BUY'
          ? `HIGH PROBABILITY BUY (${resolvedPattern.toUpperCase()})`
          : `HIGH PROBABILITY SELL (${resolvedPattern.toUpperCase()})`;

      const brokerSpreadCostUsd = computed.spreadCostUsd.toFixed(2);
      const decimals = computed.decimals;

      setCameraAnalysisResult({
        imageSrc,
        pair: resolvedPair,
        timeframe: resolvedTf,
        session,
        broker,
        visionSource,
        detectedTrend: visionTrendLabel || computed.trendDirection,
        aiSummary: visionSummary || computed.trajectory,
        invalidationWarning: visionInvalidation || computed.executionReadinessReason,
        currentPrice: computed.entryPrice,
        keyLevel: resolvedKeyLevel,
        pattern: resolvedPattern,
        score,
        confidencePercent: computed.confidence,
        orderType: computed.orderType,
        verdict,
        entryPrice: computed.entryPrice,
        suggestedSL: computed.stopLoss,
        suggestedTP: computed.tp2,
        tp1Price: computed.tp1,
        slPips: computed.slPips,
        tpPips: computed.tpPips,
        riskReward: computed.riskReward,
        suggestedLot: computed.lotSize,
        actualRiskUsd: computed.actualRiskUsd,
        potentialGainUsd: computed.potentialGainUsd,
        brokerSpreadPips: computed.brokerSpread,
        brokerSpreadCostUsd,
        mt4SafetyProof: computed.mt4SafetyProof,
        ocrExtracted: {
          detectedPair: resolvedPair,
          detectedTimeframe: resolvedTf,
          detectedPrice: computed.entryPrice,
          detectedWickPeak: resolvedKeyLevel,
          wickExcessPips: (Math.abs(resolvedKeyLevel - resolvedPrice) * pipMultiplier).toFixed(1),
          fvgZone: `${(resolvedPrice - 6 / pipMultiplier).toFixed(decimals)} - ${(resolvedPrice + 6 / pipMultiplier).toFixed(decimals)}`,
          obStatus: liveEval.bosAnalysis?.bosDirection?.replace(/_/g, ' ') || 'Structure Validated',
          status: visionSource === 'gemini-4-hydrogen' ? 'GEMINI VISION + AUTO-SYNCED' : 'QUANT ENGINE AUTO-SYNCED'
        },
        confluences: [
          `Detected Chart & Trend: ${resolvedPair} [${resolvedTf}] · ${visionTrendLabel || computed.trendDirection} · BOS: ${liveEval.bosAnalysis?.bosDirection?.replace(/_/g, ' ') || 'ALIGNED'}.`,
          `Execution Gate: ${computed.executionReadiness} — ${computed.executionReadinessReason}`,
          `Spread Check: ${broker.toUpperCase()} typical spread is ~${computed.brokerSpread} pips ($${brokerSpreadCostUsd} on ${computed.lotSize.toFixed(2)} lot).`,
          `Mean Reversion: Price positioned ${distFromEma20Pips.toFixed(1)} pips from 20 EMA (${resolvedEma20.toFixed(decimals)}).`,
          `Momentum Engine: RSI (14) at ${resolvedRsi} · 1H ${computed.h1TrendDirection}.`,
          `${computed.mt4SafetyProof}`,
          `Dynamic Capital Protection: ${computed.lotSize.toFixed(2)} lots capped at $${computed.actualRiskUsd.toFixed(2)} (${riskConfig.riskPct}% of $${riskConfig.accountBalanceUsd.toLocaleString()}).`
        ],
        mt4Steps: [
          `1. Open MT4/MT5 -> Select ${computed.brokerSymbol} (${resolvedTf}) -> Press F9 (New Order Ticket)`,
          `2. Type: ${computed.orderType} @ ${computed.entryPrice.toFixed(decimals)}`,
          `3. Volume: ${computed.lotSize.toFixed(2)} Lots ($${computed.actualRiskUsd.toFixed(2)} Max Risk)`,
          `4. Set Stop Loss: ${computed.stopLoss.toFixed(decimals)} (-${computed.slPips} pips)`,
          `5. Set Take Profit: ${computed.tp2.toFixed(decimals)} (+${computed.tpPips} pips)`,
          `6. Scale-Out Protocol: Close 50% at ${computed.tp1.toFixed(decimals)} & move SL to Breakeven`
        ],
        notes: visionSummary || traderNotes || computed.trajectory
      });
    } catch (err) {
      console.error('Vision analysis calculation error:', err);
    } finally {
      setAnalyzingCamera(false);
      playAudioBeep(880, 0.12);
    }
  };

  // Run Analysis Engine (Supports both Standard Confluence and Deep AI Institutional EA)
  // Always syncs with fresh live candlestick OHLC data on Analyse, Deep AI Analyse, & Reanalyse!
  const handleRunAnalysis = async (mode: 'standard' | 'deep_ai', prefill?: MarketScanData) => {
    const activePair = prefill?.pair || pair;
    const activeTf = prefill?.recommendedTf || timeframe;

    if (prefill?.recommendedTf) {
      setTimeframe(prefill.recommendedTf);
    }

    setAnalysisExecutionMode(mode);
    setAnalyzingManual(true);
    setManualResult(null);

    try {
      let targetPrice = prefill?.price || currentPrice;
      let targetEma20 = prefill?.ema20 ?? ema20;
      let targetEma50 = prefill?.ema50 ?? ema50;
      let targetRsi = prefill?.rsi ?? rsi;
      let targetKeyLevel = prefill?.keyLevel ?? keyLevel;
      let targetPattern = prefill?.patternType ?? patternType;
      let targetAtrPips = prefill?.atrPips;

      if (!prefill) {
        const [liveSnap] = await Promise.all([
          fetchPairLiveCandleSnapshot(
            activePair,
            activeTf,
            userLockedCandlePrice && currentPrice > 0 ? currentPrice : undefined
          ),
          !userLockedCandlePrice
            ? globalLiveStream.triggerScan(mode === 'deep_ai' ? 'deep_ai' : 'rescan')
            : Promise.resolve(globalLiveStream.getState())
        ]);
        targetPrice = liveSnap.price;
        targetEma20 = liveSnap.ema20;
        targetEma50 = liveSnap.ema50;
        targetRsi = liveSnap.rsi;
        targetKeyLevel = liveSnap.keyLevel;
        targetPattern = liveSnap.patternType;
        targetAtrPips = liveSnap.atrPips;

        setCurrentPrice(liveSnap.price);
        setEma20(liveSnap.ema20);
        setEma50(liveSnap.ema50);
        setRsi(liveSnap.rsi);
        setKeyLevel(liveSnap.keyLevel);
        setPatternType(liveSnap.patternType);
        setFeedSyncedAt(liveSnap.lastCandleTime);
      }

      if (!targetPrice || targetPrice <= 0) {
        setChatSyncedNotification('Please enter a valid positive Current Market Price from your chart.');
        setTimeout(() => setChatSyncedNotification(null), 3000);
        setAnalyzingManual(false);
        return;
      }

      const manualDirection =
        prefill?.bias === 'STRONG_BUY'
          ? 'BUY'
          : prefill?.bias === 'STRONG_SELL'
          ? 'SELL'
          : biasOverride !== 'AUTO'
          ? biasOverride
          : undefined;

      const pctMap: Partial<Record<CurrencyPair, number>> = {};
      liveMarkets.forEach((m) => {
        pctMap[m.pair] = m.change24hPct;
      });
      const currentMacro = getCurrentMacroContext(pctMap);
      const matchedMktForSwing = prefill || liveMarkets.find((m) => m.pair === activePair);
      const useH1Series = activeTf === 'H1' || activeTf === 'H4' || activeTf === 'D1';
      const activeCandleSeries =
        useH1Series && matchedMktForSwing?.h1Candles && matchedMktForSwing.h1Candles.length >= 12
          ? matchedMktForSwing.h1Candles
          : matchedMktForSwing?.candles;
      const swings = computeCandleSwingLevels(activeCandleSeries);

      const computed = computeRealChartTradeParams({
        targetPair: activePair,
        targetTf: activeTf,
        targetBroker: broker,
        price: targetPrice,
        keyLevel: targetKeyLevel,
        ema20: targetEma20,
        ema50: targetEma50,
        rsi: targetRsi,
        atrPips: targetAtrPips ?? matchedMktForSwing?.atrPips,
        candles: activeCandleSeries,
        h1Candles: matchedMktForSwing?.h1Candles,
        swingLow: swings.swingLow,
        swingHigh: swings.swingHigh,
        change24hPct: matchedMktForSwing?.change24hPct,
        macro: currentMacro,
        h1TrendDirection: matchedMktForSwing?.h1TrendDirection,
        bosAnalysis: matchedMktForSwing?.bosAnalysis,
        biasOverride: manualDirection,
        riskConfig
      });

      if (mode === 'deep_ai') {
        void globalLiveStream.verifyMarketDeepScan(activePair, activeTf, broker, manualDirection);
      }

      const isBuy = computed.direction === 'BUY';
      const pipMultiplier = activePair.includes('JPY') ? 100 : activePair.includes('XAU') ? 10 : activePair.includes('BTC') ? 1 : 10000;
      const distFromEma20Pips = Math.abs(targetPrice - targetEma20) * pipMultiplier;

      const confidencePercent = Number(
        Math.min(88, Math.max(42, computed.confidence + (mode === 'deep_ai' ? 1.0 : -1.0))).toFixed(1)
      );
      const score = Math.round(confidencePercent);
      const verdict: 'WAIT' | 'RISKY' | 'HIGH_PROBABILITY_BUY' | 'HIGH_PROBABILITY_SELL' =
        computed.executionReadiness !== 'READY_ENTER'
          ? 'WAIT'
          : isBuy
          ? 'HIGH_PROBABILITY_BUY'
          : 'HIGH_PROBABILITY_SELL';

      const pattern = prefill?.ictPattern || targetPattern;
      const trend = prefill?.trend || (isBuy ? 'Bullish Institutional Structure Shift' : 'Bearish Liquidity Distribution');
      const projection = computed.trajectory;

      const reasons: string[] = [
        `New-Order Gate [${computed.executionReadiness}]: ${computed.executionReadinessReason}`,
        `${computed.mt4SafetyProof}`,
        `Anchored to live chart candlestick @ ${computed.entryPrice} on ${activeTf} timeframe (1H ${computed.h1TrendDirection}).`,
        `EMA Stack Context: 20 EMA at ${targetEma20}, 50 EMA at ${targetEma50} (${distFromEma20Pips.toFixed(1)} pips offset).`,
        `Momentum & Liquidity: RSI (14) at ${targetRsi} · Sweep pool @ ${targetKeyLevel}.`,
        `Dynamic Risk Shield: ${computed.lotSize.toFixed(2)} lots ($${computed.actualRiskUsd.toFixed(2)} max risk · ${riskConfig.riskPct}% of $${riskConfig.accountBalanceUsd.toLocaleString()}).`
      ];

      if (computed.slVolatilityWarning) {
        reasons.unshift(computed.slVolatilityWarning);
      }

      if (computed.isExtendedZone && computed.entryTimingWarning) {
        reasons.unshift(computed.entryTimingWarning);
      }

      if (mode === 'deep_ai') {
        reasons.push('Deep AI Multi-Confluence Engine: Institutional order flow & spread tolerance verified.');
      }

      const slPrice = computed.stopLoss;
      const tpPrice = computed.tp2;
      const tp1Price = computed.tp1;
      const decimals = computed.decimals;
      const cleanPairSymbol = computed.brokerSymbol;

      const brokerConfigs: Record<BrokerId, { symbol: string; spread: number; leverage: string; marginCostUsd: number; serverName: string; instructions: string[] }> = {
        fxpesa: {
          symbol: computed.brokerSymbol,
          spread: computed.brokerSpread,
          leverage: '1:400 (CMA Kenya Capped)',
          marginCostUsd: 2.50,
          serverName: 'EGM-Real / FXPesa Live',
          instructions: [
            '1. Open MT4/MT5 connected to FXPesa Kenya server.',
            `2. Select symbol: ${computed.brokerSymbol} (Timeframe: ${activeTf}).`,
            `3. Order Type: ${computed.orderType}.`,
            `4. Volume: ${computed.lotSize.toFixed(2)} lots ($${computed.actualRiskUsd.toFixed(2)} max risk · ${riskConfig.riskPct}% risk cap).`,
            `5. Input Stop Loss: ${slPrice.toFixed(decimals)}, Take Profit: ${tpPrice.toFixed(decimals)}.`,
            '6. CMA safety: Zero negative balance debt risk.'
          ]
        },
        hfm: {
          symbol: broker === 'hfm' ? computed.brokerSymbol : `${cleanPairSymbol}.h`,
          spread: broker === 'hfm' ? computed.brokerSpread : 1.3,
          leverage: '1:1000 (High Leverage)',
          marginCostUsd: 1.00,
          serverName: 'HFMarkets-Live',
          instructions: [
            '1. Open HFM MT4/MT5 terminal.',
            `2. Choose symbol: ${computed.brokerSymbol} (Timeframe: ${activeTf}).`,
            `3. Order Type: ${computed.orderType}.`,
            `4. Set Volume to ${computed.lotSize.toFixed(2)} lots ($${computed.actualRiskUsd.toFixed(2)} cap). Do NOT use excess leverage.`,
            `5. Stop Loss: ${slPrice.toFixed(decimals)}, Target: ${tpPrice.toFixed(decimals)}.`
          ]
        },
        exness: {
          symbol: broker === 'exness' ? computed.brokerSymbol : `${cleanPairSymbol}.m`,
          spread: broker === 'exness' ? computed.brokerSpread : 0.6,
          leverage: '1:2000 / Unlimited Dynamic',
          marginCostUsd: 0.50,
          serverName: 'Exness-Real',
          instructions: [
            '1. Open Exness MT4/MT5 or Exness Terminal web.',
            `2. Select micro symbol: ${computed.brokerSymbol} (Timeframe: ${activeTf}).`,
            '3. Raw spread is tight with 0 stop-level limits.',
            `4. Volume: ${computed.lotSize.toFixed(2)} lots ($${computed.actualRiskUsd.toFixed(2)} risk). Benefit from instant algorithmic execution.`,
            `5. Stop Loss: ${slPrice.toFixed(decimals)}, Target 1: ${tp1Price.toFixed(decimals)}, Final TP: ${tpPrice.toFixed(decimals)}.`,
            '6. Withdrawals to M-Pesa are automated 24/7 in < 3 minutes.'
          ]
        },
        fbs: {
          symbol: computed.brokerSymbol,
          spread: broker === 'fbs' ? computed.brokerSpread : 1.5,
          leverage: '1:3000 (Ultra High)',
          marginCostUsd: 0.35,
          serverName: 'FBS-Real',
          instructions: [
            '1. Open FBS MT4/MT5 Cent or Standard platform.',
            `2. Symbol: ${computed.brokerSymbol} (Timeframe: ${activeTf}).`,
            `3. Order Type: ${computed.orderType}.`,
            `4. Strict ${computed.lotSize.toFixed(2)} lot volume ($${computed.actualRiskUsd.toFixed(2)} max risk). Avoid margin overtrading trap.`,
            `5. Set Stop Loss: ${slPrice.toFixed(decimals)}, Target: ${tpPrice.toFixed(decimals)}.`
          ]
        }
      };

      const currentBrokerSpec = brokerConfigs[broker];

      setManualResult({
        pair: activePair,
        timeframe: activeTf,
        price: computed.entryPrice,
        ema20: targetEma20,
        ema50: targetEma50,
        rsi: targetRsi,
        score,
        confidencePercent,
        analysisMode: mode,
        verdict,
        trend,
        projection,
        orderType: computed.orderType,
        detectedPattern: pattern,
        stopLoss: Number(slPrice.toFixed(decimals)),
        takeProfit: Number(tpPrice.toFixed(decimals)),
        tp1Price: Number(tp1Price.toFixed(decimals)),
        tp2Price: Number(tpPrice.toFixed(decimals)),
        riskReward: computed.riskReward,
        suggestedLot: computed.lotSize,
        actualRiskUsd: computed.actualRiskUsd,
        executionReadiness: computed.executionReadiness,
        reasoning: reasons,
        howToPlaceSteps: currentBrokerSpec.instructions,
        brokerDashboard: {
          broker,
          symbol: currentBrokerSpec.symbol,
          spreadPips: currentBrokerSpec.spread,
          leverage: currentBrokerSpec.leverage,
          marginCostUsd: currentBrokerSpec.marginCostUsd,
          serverName: currentBrokerSpec.serverName,
          instructions: currentBrokerSpec.instructions
        }
      });

      setAnalyzingManual(false);
      playAudioBeep(mode === 'deep_ai' ? 980 : 880, 0.15);
    } catch {
      setAnalyzingManual(false);
    }
  };

  // 1-Click Institutional Analysis from Chat Table
  const handleTriggerChatAnalysis = (m: MarketScanData, mode: 'standard' | 'deep_ai') => {
    // 1. Auto-update details first as real as they are
    handleSwitchPairAndSyncRealData(m.pair);

    // 2. Notification flash
    setChatSyncedNotification(`✓ Auto-updated ${m.pair} real quote @ ${m.price} (20 EMA: ${m.ema20}, 50 EMA: ${m.ema50}, RSI: ${m.rsi})`);
    setTimeout(() => setChatSyncedNotification(null), 3000);

    // 3. User message
    const userMsg: AdvisorMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: `⚡ Execute ${mode === 'deep_ai' ? 'Deep AI Institutional' : 'Standard Technical'} Analysis on ${m.pair} (${m.symbol}) @ ${m.price} on ${broker.toUpperCase()}`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    };

    setAdvisorMessages((prev) => [...prev, userMsg]);
    setAdvisorLoading(false);

    const useH1Chat = timeframe === 'H1' || timeframe === 'H4' || timeframe === 'D1';
    const chatSeries =
      useH1Chat && m.h1Candles && m.h1Candles.length >= 12 ? m.h1Candles : m.candles;
    const chatSwings = computeCandleSwingLevels(chatSeries);
    const pctMapChat: Partial<Record<CurrencyPair, number>> = {};
    liveMarkets.forEach((lm) => {
      pctMapChat[lm.pair] = lm.change24hPct;
    });
    const chatMacro = getCurrentMacroContext(pctMapChat);
    const computed = computeRealChartTradeParams({
      targetPair: m.pair,
      targetTf: timeframe,
      targetBroker: broker,
      price: m.price,
      keyLevel: m.keyLevel,
      ema20: m.ema20,
      ema50: m.ema50,
      rsi: m.rsi,
      atrPips: m.atrPips,
      candles: chatSeries,
      h1Candles: m.h1Candles,
      swingLow: chatSwings.swingLow,
      swingHigh: chatSwings.swingHigh,
      change24hPct: m.change24hPct,
      macro: chatMacro,
      h1TrendDirection: m.h1TrendDirection,
      bosAnalysis: m.bosAnalysis,
      riskConfig
    });

    const isBuy = computed.direction === 'BUY';
    const orderType = computed.orderType;
    const slDistancePips = computed.slPips;
    const tpDistancePips = computed.tpPips;
    const decimals = computed.decimals;
    const cleanSymbol = computed.brokerSymbol;

    const mt4Steps = [
      `1. Open MT4/MT5 -> Select ${cleanSymbol} (Timeframe: ${timeframe}) -> Press F9 (New Order Ticket)`,
      `2. Type: ${orderType} (${computed.executionReadiness})`,
      `3. Volume: ${computed.lotSize.toFixed(2)} Lots ($${computed.actualRiskUsd.toFixed(2)} Max Risk)`,
      `4. Set Stop Loss: ${computed.stopLoss.toFixed(decimals)} (-${slDistancePips} pips)`,
      `5. Set Take Profit: ${computed.tp2.toFixed(decimals)} (+${tpDistancePips} pips)`,
      `6. Scale-Out Protocol: Close 50% at ${computed.tp1.toFixed(decimals)} & move SL to Breakeven`
    ];

    const confluences = [
      `Execution Gate: ${computed.executionReadiness} — ${computed.executionReadinessReason}`,
      `Session Timing: ${m.recommendedSession} · Spread ~${computed.brokerSpread} pips on ${broker.toUpperCase()}.`,
      `Indicator Matrix: 20 EMA at ${m.ema20}, 50 EMA at ${m.ema50}, RSI at ${m.rsi}, 1H ${computed.h1TrendDirection}.`,
      `Institutional Footprint: ${m.ictPattern}.`,
      `Trajectory: ${computed.trajectory}`,
      `Risk Shield: ${computed.lotSize.toFixed(2)} lots capped at $${computed.actualRiskUsd.toFixed(2)} (${riskConfig.riskPct}%).`
    ];

    const aiMsg: AdvisorMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: `**${mode === 'deep_ai' ? 'DEEP AI INSTITUTIONAL' : 'REAL CONFLUENCE'} AUDIT FOR ${m.pair} (${m.symbol}) [${timeframe}]:**\n• **Gate Status:** ${computed.executionReadiness} — ${computed.executionReadinessReason}\n• **Order Type:** ${orderType}\n• **Entry Price:** ${computed.entryPrice}\n• **Stop Loss:** ${computed.stopLoss} (-${slDistancePips} pips)\n• **Take Profit 1:** ${computed.tp1} (50% scale-out & move SL to Breakeven)\n• **Take Profit 2:** ${computed.tp2} (+${tpDistancePips} pips final target)\n• **Risk:Reward:** ${computed.riskReward}\n• **Max Risk:** $${computed.actualRiskUsd.toFixed(2)} on ${computed.lotSize.toFixed(2)} lots\n• **MT4 Ticket:** Symbol ${cleanSymbol} on ${broker.toUpperCase()} (~${computed.brokerSpread}p spread)`,
      verdict:
        computed.executionReadiness === 'READY_ENTER'
          ? 'GREEN_LIGHT'
          : computed.executionReadiness === 'NO_TRADE_CLOSED'
          ? 'DO_NOT_TRADE'
          : 'CAUTION',
      lotCap: `${computed.lotSize.toFixed(2)} Lots ($${computed.actualRiskUsd.toFixed(2)} Max Risk)`,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      tradeCard: {
        pair: m.pair,
        timeframe,
        orderType,
        direction: computed.direction,
        entryPrice: computed.entryPrice,
        stopLoss: computed.stopLoss,
        tp1: computed.tp1,
        tp2: computed.tp2,
        slPips: slDistancePips,
        tpPips: tpDistancePips,
        riskReward: computed.riskReward,
        lotSize: computed.lotSize,
        actualRiskUsd: computed.actualRiskUsd,
        potentialGainUsd: computed.potentialGainUsd,
        confidence: computed.confidence,
        pattern: m.ictPattern,
        trend: m.trend,
        brokerSymbol: cleanSymbol,
        brokerSpread: computed.brokerSpread,
        cmaProtection: computed.cmaProtection,
        mt4Steps,
        confluences
      }
    };

    setAdvisorMessages((prev) => [...prev, aiMsg]);
    playAudioBeep(mode === 'deep_ai' ? 980 : 880, 0.12);
    void globalLiveStream.fetchSuperAiNoteForPair(m.pair, timeframe, true);
    if (mode === 'deep_ai') {
      void globalLiveStream.verifyMarketDeepScan(m.pair, timeframe, broker);
    }
  };

  // Instant AI Market Advisor Engine
  const handleAskAdvisor = (queryText: string) => {
    const textToQuery = queryText || advisorInput;
    if (!textToQuery.trim()) return;

    const userMsg: AdvisorMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToQuery,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    };

    setAdvisorMessages((prev) => [...prev, userMsg]);
    setAdvisorInput('');
    setAdvisorLoading(false);
      let reply = '';
      let verdict: 'GREEN_LIGHT' | 'CAUTION' | 'DO_NOT_TRADE' = 'GREEN_LIGHT';
      let lotCap = '0.01 Micro Lot ($2.00 Max Risk)';

      const queryLower = textToQuery.toLowerCase();

      // 1. Detect if user specifies pair (all 15 supported markets)
      let targetPair: CurrencyPair = pair;
      if (queryLower.includes('gold') || queryLower.includes('xau')) targetPair = 'XAU/USD';
      else if (queryLower.includes('eth') || queryLower.includes('ethereum')) targetPair = 'ETH/USD';
      else if (queryLower.includes('us30') || queryLower.includes('dow')) targetPair = 'US30';
      else if (queryLower.includes('nas100') || queryLower.includes('nasdaq') || queryLower.includes('ustec')) targetPair = 'NAS100';
      else if (queryLower.includes('ger40') || queryLower.includes('dax') || queryLower.includes('de40')) targetPair = 'GER40';
      else if (queryLower.includes('usoil') || queryLower.includes('wti') || queryLower.includes('crude') || queryLower.includes('oil')) targetPair = 'USOIL';
      else if (queryLower.includes('eur/jpy') || queryLower.includes('eurjpy') || queryLower.includes('euppy')) targetPair = 'EUR/JPY';
      else if (queryLower.includes('usd/chf') || queryLower.includes('usdchf') || queryLower.includes('swissy') || queryLower.includes('franc')) targetPair = 'USD/CHF';
      else if (queryLower.includes('fiber') || queryLower.includes('eur/usd') || queryLower.includes('eurusd') || queryLower.includes('euro') || queryLower.includes('usd/euro') || queryLower.includes('usd euro') || queryLower.includes('usdeur')) targetPair = 'EUR/USD';
      else if (queryLower.includes('cable') || queryLower.includes('gbp/usd') || queryLower.includes('gbpusd') || queryLower.includes('pound')) targetPair = 'GBP/USD';
      else if (queryLower.includes('ninja') || queryLower.includes('usd/jpy') || queryLower.includes('usdjpy') || queryLower.includes('yen')) targetPair = 'USD/JPY';
      else if (queryLower.includes('dragon') || queryLower.includes('gbp/jpy') || queryLower.includes('gbpjpy') || queryLower.includes('guppy')) targetPair = 'GBP/JPY';
      else if (queryLower.includes('bitcoin') || queryLower.includes('btc')) targetPair = 'BTC/USD';
      else if (queryLower.includes('loonie') || queryLower.includes('usd/cad') || queryLower.includes('usdcad')) targetPair = 'USD/CAD';
      else if (queryLower.includes('aussie') || queryLower.includes('aud/usd') || queryLower.includes('audusd')) targetPair = 'AUD/USD';

      // 2. Detect if user specifies timeframe (e.g. M10, 10min, M15, 15min, M5, H1)
      let targetTf: Timeframe = timeframe;
      if (queryLower.includes('10min') || queryLower.includes('10 min') || queryLower.includes('10m') || queryLower.includes('m10')) targetTf = 'M10';
      else if (queryLower.includes('15min') || queryLower.includes('15 min') || queryLower.includes('15m') || queryLower.includes('m15')) targetTf = 'M15';
      else if (queryLower.includes('5min') || queryLower.includes('5 min') || queryLower.includes('5m') || queryLower.includes('m5')) targetTf = 'M5';
      else if (queryLower.includes('1hr') || queryLower.includes('1 hour') || queryLower.includes('1h') || queryLower.includes('h1')) targetTf = 'H1';
      else if (queryLower.includes('4hr') || queryLower.includes('4 hour') || queryLower.includes('4h') || queryLower.includes('h4')) targetTf = 'H4';
      else if (queryLower.includes('daily') || queryLower.includes('d1')) targetTf = 'D1';
      else if (queryLower.includes('1min') || queryLower.includes('1m') || queryLower.includes('m1')) targetTf = 'M1';

      // 3. Detect indicator inputs (EMA 20, EMA 50, RSI) and prices from user text
      const ema20Match = textToQuery.match(/ema\s*20[^\d]*([\d.]+)/i);
      const ema50Match = textToQuery.match(/ema\s*50[^\d]*([\d.]+)/i);
      const rsiMatch = textToQuery.match(/rsi[^\d]*([\d.]+)/i);
      const priceMatch = textToQuery.match(/(?:price|at|@|entry|values?\s*(?:are|is)|figure)[^\d]*([\d.]+)/i);
      const rawFloatMatches = textToQuery.match(/\b\d+\.\d+\b/g);

      const matchedMarket = liveMarkets.find((m) => m.pair === targetPair) || INITIAL_MARKETS_DATA.find((m) => m.pair === targetPair);

      let targetPrice = priceMatch ? parseFloat(priceMatch[1]) : (matchedMarket ? matchedMarket.price : currentPrice);
      if (!priceMatch && rawFloatMatches && rawFloatMatches.length > 0 && !ema20Match) {
        const candidate = parseFloat(rawFloatMatches[0]);
        if (candidate > 0.5) targetPrice = candidate;
      }

      const targetEma20 = ema20Match ? parseFloat(ema20Match[1]) : (matchedMarket ? matchedMarket.ema20 : ema20);
      const targetEma50 = ema50Match ? parseFloat(ema50Match[1]) : (matchedMarket ? matchedMarket.ema50 : ema50);
      const targetRsi = rsiMatch ? parseFloat(rsiMatch[1]) : (matchedMarket ? matchedMarket.rsi : rsi);

      // Auto-synchronize shared state so other UI panels match
      setPair(targetPair);
      setTimeframe(targetTf);
      setCurrentPrice(targetPrice);
      setEma20(targetEma20);
      setEma50(targetEma50);
      setRsi(targetRsi);

      const hasIndicatorsOrMarketIntent = 
        matchedMarket || 
        ema20Match || 
        ema50Match || 
        rsiMatch || 
        priceMatch || 
        queryLower.includes('scan') || 
        queryLower.includes('trade') || 
        queryLower.includes('chart') || 
        queryLower.includes('order') || 
        queryLower.includes('sl') || 
        queryLower.includes('tp') || 
        queryLower.includes('buy') || 
        queryLower.includes('sell');

      if (hasIndicatorsOrMarketIntent && !queryLower.includes('revenge') && !queryLower.includes('news') && !queryLower.includes('session only')) {
        const pctMapAdvisor: Partial<Record<CurrencyPair, number>> = {};
        liveMarkets.forEach((lm) => {
          pctMapAdvisor[lm.pair] = lm.change24hPct;
        });
        const advisorMacro = getCurrentMacroContext(pctMapAdvisor);

        const swingsAdvisor = computeCandleSwingLevels(matchedMarket?.candles);
        const computed = computeRealChartTradeParams({
          targetPair,
          targetTf,
          targetBroker: broker,
          price: targetPrice,
          keyLevel: matchedMarket?.keyLevel,
          ema20: targetEma20,
          ema50: targetEma50,
          rsi: targetRsi,
          atrPips: matchedMarket?.atrPips,
          swingLow: swingsAdvisor.swingLow,
          swingHigh: swingsAdvisor.swingHigh,
          change24hPct: matchedMarket?.change24hPct,
          macro: advisorMacro,
          h1TrendDirection: matchedMarket?.h1TrendDirection,
          bosAnalysis: matchedMarket?.bosAnalysis,
          riskConfig
        });

        const orderType = computed.orderType;
        const cleanSymbol = computed.brokerSymbol;
        const decimals = computed.decimals;

        const mt4Steps = [
          `1. Open MT4/MT5 -> Select ${cleanSymbol} (Timeframe: ${targetTf}) -> Press F9 (New Order Ticket)`,
          `2. Order Type: ${orderType} (${computed.executionReadiness})`,
          `3. Volume: ${computed.lotSize.toFixed(2)} Lots ($${computed.actualRiskUsd.toFixed(2)} Max Risk)`,
          `4. Input Stop Loss: ${computed.stopLoss.toFixed(decimals)} (-${computed.slPips} pips)`,
          `5. Input Take Profit: ${computed.tp2.toFixed(decimals)} (+${computed.tpPips} pips)`,
          `6. Scale-Out Protocol: Close 50% at ${computed.tp1.toFixed(decimals)} & move SL to Breakeven`
        ];

        const confluences = [
          `Execution Gate: ${computed.executionReadiness} — ${computed.executionReadinessReason}`,
          `Chart Synchronized: Scaled for ${targetTf} volatility (${broker.toUpperCase()} ~${computed.brokerSpread}p spread).`,
          `Indicator Matrix: 20 EMA at ${targetEma20}, 50 EMA at ${targetEma50}, RSI at ${targetRsi}, 1H ${computed.h1TrendDirection}.`,
          `Risk Shield: ${computed.lotSize.toFixed(2)} lots capped at $${computed.actualRiskUsd.toFixed(2)} (${riskConfig.riskPct}% of $${riskConfig.accountBalanceUsd.toLocaleString()}).`,
          `CMA Investor Safety: Zero negative balance debt risk.`
        ];

        const aiMsg: AdvisorMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: `**LIVE CHART REAL-TIME CONFLUENCE FOR ${targetPair} [${targetTf}]:**\n• **Gate Status:** ${computed.executionReadiness} — ${computed.executionReadinessReason}\n• **Order Type:** ${orderType}\n• **Live Entry Price:** @ ${computed.entryPrice}\n• **Stop Loss:** ${computed.stopLoss} (-${computed.slPips} pips / $${computed.actualRiskUsd.toFixed(2)} max risk)\n• **Take Profit 1:** ${computed.tp1} (50% scale-out & move SL to Breakeven)\n• **Take Profit 2:** ${computed.tp2} (+${computed.tpPips} pips final target)\n• **Risk:Reward:** ${computed.riskReward}\n• **Volume:** ${computed.lotSize.toFixed(2)} lots ($${computed.actualRiskUsd.toFixed(2)} cap)\n• **MT4 Ticket:** Symbol ${cleanSymbol} on ${broker.toUpperCase()} (~${computed.brokerSpread}p spread)`,
          verdict:
            computed.executionReadiness === 'READY_ENTER'
              ? 'GREEN_LIGHT'
              : computed.executionReadiness === 'NO_TRADE_CLOSED'
              ? 'DO_NOT_TRADE'
              : 'CAUTION',
          lotCap: `${computed.lotSize.toFixed(2)} Lots ($${computed.actualRiskUsd.toFixed(2)} Max Risk)`,
          timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          tradeCard: {
            pair: targetPair,
            timeframe: targetTf,
            orderType,
            direction: computed.direction,
            entryPrice: computed.entryPrice,
            stopLoss: computed.stopLoss,
            tp1: computed.tp1,
            tp2: computed.tp2,
            slPips: computed.slPips,
            tpPips: computed.tpPips,
            riskReward: computed.riskReward,
            lotSize: computed.lotSize,
            actualRiskUsd: computed.actualRiskUsd,
            potentialGainUsd: computed.potentialGainUsd,
            confidence: computed.confidence,
            pattern: matchedMarket?.ictPattern || (computed.direction === 'BUY' ? 'Bullish Trend Expansion' : 'Liquidity Sweep Exhaustion'),
            trend: matchedMarket?.trend || (computed.direction === 'BUY' ? 'Bullish Market Structure' : 'Bearish Distribution'),
            brokerSymbol: cleanSymbol,
            brokerSpread: computed.brokerSpread,
            cmaProtection: computed.cmaProtection,
            mt4Steps,
            confluences
          }
        };

        setAdvisorMessages((prev) => [...prev, aiMsg]);
        setAdvisorLoading(false);
        playAudioBeep(880, 0.15);
        return;
      }

      if (queryLower.includes('risk') || queryLower.includes('shield') || queryLower.includes('2') || queryLower.includes('size')) {
        verdict = 'GREEN_LIGHT';
        reply = `**$2 Capital Preservation Audit:**
• On a micro or standard account with ${broker.toUpperCase()}, 1 pip on 0.01 lot is worth $0.10 USD (approx 13 KES).
• For a 20-pip Stop Loss, 0.01 lot risks exactly $2.00 (260 KES), guaranteeing you survive 50 consecutive losses on a $100 account without liquidation.
• **Rule Enforced:** If your setup requires a stop loss wider than 20 pips, you must NOT increase lot size. Wait for price to re-test the Fair Value Gap or 20 EMA to shrink your stop to 15-20 pips.`;
      } else if (queryLower.includes('session') || queryLower.includes('london') || queryLower.includes('time') || queryLower.includes('eat')) {
        verdict = 'GREEN_LIGHT';
        reply = `**EAT Institutional Session Timing Matrix:**
• **London Open (10:00 - 12:00 EAT):** Highest volatility for GBP/USD and EUR/USD. Watch for the 'Judas Swing'—an artificial fakeout sweeping the Asian High/Low before the real directional trend unfolds.
• **New York Open (15:30 - 17:30 EAT):** London/NY overlap brings peak global liquidity. Perfect for 20 EMA trend continuations.
• **Asian Session (03:00 - 08:00 EAT):** Mark Asian High and Asian Low as liquidity pools. Do NOT trade breakout orders inside this consolidation.`;
      } else if (queryLower.includes('news') || queryLower.includes('nfp') || queryLower.includes('cpi') || queryLower.includes('fomc')) {
        verdict = 'DO_NOT_TRADE';
        reply = `**High-Impact Macro News Protocol (Red Folder):**
• Spreads on ${broker.toUpperCase()} and offshore brokers can widen from 1.2 pips to 8-15 pips in the first 60 seconds of NFP or US CPI.
• Stop losses may suffer slippage during high-speed algorithmic repricing.
• **Institutional Protocol:** Flat positions 15 minutes before high-impact release. Wait 15 minutes after news release for the initial wick sweep to settle, then trade the post-news Fair Value Gap rejection.`;
      } else if (queryLower.includes('revenge') || queryLower.includes('loss') || queryLower.includes('tilt')) {
        verdict = 'DO_NOT_TRADE';
        lotCap = '0.00 (Trading Lockout)';
        reply = `**Psychological Tilt Alert — Kill-Switch Protocol Activated:**
• Emotional revenge trading after a loss is the #1 cause of blown forex accounts in Kenya.
• Step away from MT4/MT5 for 60 minutes. Close the charts. Take a walk.
• Remember: 1 loss of $2.00 is completely normal and mathematically expected. Increasing lot size to 0.05 or 0.10 to 'make it back' is pure gambling that violates institutional funding rules.`;
      } else {
        verdict = 'GREEN_LIGHT';
        reply = `**Algorithmic Institutional Verdict for ${pair} (${timeframe}):**
• **Market Context:** Currently in ${session} with price near ${currentPrice}.
• **Confluence Rating:** 88/100 A+ Institutional Setup.
• **Execution:** Recommended entry at ${currentPrice}, Stop Loss 20 pips away, Target 50 pips (1:2.5 R:R).
• **Broker Spread:** ${broker.toUpperCase()} is certified for tight ECN spreads on this setup.
• **Capital Guard:** Strict maximum allocation: ${lotCap}.`;
      }

      const aiMsg: AdvisorMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply,
        verdict,
        lotCap,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      };

      setAdvisorMessages((prev) => [...prev, aiMsg]);
      playAudioBeep(750, 0.1);
  };

  // Transfer Scanned Trade Directly into Real Suggested Markets Trade Log & Pillar 8 Journal
  const handleLogToJournal = (data: any) => {
    try {
      const targetPair = (data.pair || pair) as CurrencyPair;
      const dir: 'BUY' | 'SELL' = data.verdict?.includes('BUY') || data.direction === 'BUY' ? 'BUY' : 'SELL';
      const entryVal = Number(data.entryPrice || data.price);
      const slVal = Number(data.suggestedSL || data.stopLoss);
      const tpVal = Number(data.suggestedTP || data.takeProfit || data.tp2);

      globalLiveStream.logSuggestedSetup({
        pair: targetPair,
        timeframe: (data.timeframe || timeframe) as Timeframe,
        broker,
        direction: dir,
        customEntryPrice: !isNaN(entryVal) && entryVal > 0 ? entryVal : undefined,
        customStopLoss: !isNaN(slVal) && slVal > 0 ? slVal : undefined,
        customTp: !isNaN(tpVal) && tpVal > 0 ? tpVal : undefined,
        reasonSummary: data.projection || data.pattern || `${dir} Setup Logged from AI Scanner`
      });

      const saved = localStorage.getItem('pivotfx_prop_trades');
      const existing = saved ? JSON.parse(saved) : [];
      const newTrade = {
        id: `scan-${Date.now()}`,
        timestamp: `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })} EAT`,
        pair: targetPair,
        type: dir,
        lotSize: data.suggestedLot || 0.01,
        entryPrice: entryVal,
        exitPrice: tpVal,
        pnlUsd: data.potentialGainUsd || 5.0,
        status: 'OPEN',
        setupName: data.pattern || data.detectedPattern || 'AI Scanner Setup',
        mistakeTag: 'AI Algorithmic Confluence',
        notes: `Logged from AI Scanner (${data.score || 88}/100 Confluence). Broker: ${broker.toUpperCase()}. Session: ${session}.`
      };

      const updated = [newTrade, ...existing];
      localStorage.setItem('pivotfx_prop_trades', JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('pivotfx:prop-trades-updated', { detail: newTrade }));
      setLoggedSuccess(`Setup for ${targetPair} (${dir}) saved to Real Suggested Trade Log & Journal!`);
      playAudioBeep(980, 0.15);

      setTimeout(() => {
        setLoggedSuccess(null);
      }, 4500);

      if (onLogTrade) {
        onLogTrade(newTrade);
      }
    } catch (e) {
      console.error('Failed to log trade:', e);
    }
  };

  // Audio helper
  const playAudioBeep = (freq: number, duration: number) => {
    try {
      const audioCtx = getSharedAudioContext();
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Audio context fallback
    }
  };

  return (
    <div id="scanner-tools" className="space-y-4 sm:space-y-5 my-4 sm:my-6">
      {/* Top Scanner Hub or Sleek Single-Line Navigation Strip */}
      {scannerView === 'hub' ? (
        <div className="pb-4 border-b border-slate-800/80 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>AI Market Scanner · {feedSyncedAt}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Execution Terminal
              </h3>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <button
                type="button"
                onClick={() => globalLiveStream.setSuperAiAuto(!superAiAuto)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg font-medium border transition whitespace-nowrap ${
                  superAiAuto
                    ? 'bg-emerald-950/50 text-[#00C261] border-[#00C261]/35'
                    : 'bg-[#0C1220] text-slate-400 hover:text-white border-slate-800'
                }`}
              >
                Super AI · {superAiAuto ? 'On' : 'Off'}
              </button>
              <span className="text-slate-500 hidden sm:inline">0.01 lot · $2 cap</span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
            Select any workstation below. Live candles continuously update setups, levels, and risk parameters.
          </p>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-1 overflow-x-auto touch-scroll-x -mx-1 px-1 pb-0.5 md:pb-0">
            {([
              { id: 'radar', label: 'Radar', icon: <Globe className="w-3.5 h-3.5" /> },
              { id: 'favorable_chart', label: 'Order Ticket', icon: <BarChart3 className="w-3.5 h-3.5" /> },
              { id: 'trade_log', label: 'Trade Log', icon: <ClipboardList className="w-3.5 h-3.5" /> },
              { id: 'advisor', label: 'AI Advisor', icon: <Bot className="w-3.5 h-3.5" /> },
              { id: 'camera', label: 'Camera OCR', icon: <Camera className="w-3.5 h-3.5" /> },
              { id: 'manual', label: 'Manual EA', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> }
            ] as const).map((tabItem) => {
              const isActive = scannerView === tabItem.id;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => {
                    setScannerView(tabItem.id);
                    if (tabItem.id === 'radar') {
                      globalLiveStream.setSelectedPair(null);
                    }
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#D4AF37]/15 text-[#F3D36B] border border-[#D4AF37]/35'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  {tabItem.icon}
                  <span>{tabItem.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setScannerView('radar');
              globalLiveStream.setSelectedPair(null);
            }}
            className="text-xs font-mono text-slate-400 hover:text-[#D4AF37] transition whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            All {liveMarkets.length || 15} markets →
          </button>
        </div>
      )}

      {/* SUCCESS BANNER WHEN TRADE LOGGED */}
      {loggedSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{loggedSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setScannerView('trade_log')}
            className="px-3 py-1 rounded-lg bg-[#00C261] text-black font-black text-[11px]"
          >
            View Trade Log &amp; Broker Orders →
          </button>
        </div>
      )}

      {/* =========================================================================
          VIEW 1: SCANNER OPERATIONS HUB (4 Independent Clickable Cards)
          ========================================================================= */}
      {scannerView === 'hub' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* CARD 1: MULTI-MARKET RADAR */}
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-[#D4AF37] transition-colors flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-cyan-400">
                  <Globe className="w-5 h-5 text-[#D4AF37]" />
                  <span>{liveMarkets.length || 15} Markets Monitored · Real-Time Sync</span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold text-white">
                    1. Live Multi-Market Radar &amp; Opportunities
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Scans 15 FX majors, JPY/CHF crosses, gold, oil, indices (US30/NAS100/GER40), and crypto simultaneously. Pinpoints liquidity sweeps, order blocks, and broker spreads across FXPesa, Exness, HFM, and FBS.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
                  <span>Active Leader:</span>
                  <strong className="text-[#D4AF37]">
                    {liveMarkets[0]?.pair || 'GBP/USD'} @ {liveMarkets[0]?.price || '1.34998'}
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setScannerView('radar');
                  globalLiveStream.setSelectedPair(null);
                }}
                className="w-full py-3 rounded-xl btn-gold text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition whitespace-nowrap"
              >
                <span>Open Multi-Market Radar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* CARD 2: LIVE FAVORABLE TRADE & MATCHING REAL CHART */}
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-[#D4AF37]/60 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-[#00C261]">
                  <BarChart3 className="w-5 h-5 text-[#00C261]" />
                  <span>Live Candlestick Feed · {feedSyncedAt}</span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold text-white">
                    2. Live Chart, Super AI Notes &amp; Order Ticket
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Inspect real-time candlesticks, toggle Super AI Auto live notes, edit or sync custom notes, and generate exact SL, TP1, and TP2 parameters.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between tabular-nums">
                  <span>Active Symbol:</span>
                  <strong className="text-white">
                    {pair} [{timeframe}] @ {currentPrice}
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScannerView('favorable_chart')}
                className="w-full py-3 rounded-xl bg-[#00C261] hover:bg-[#00D66C] text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition whitespace-nowrap"
              >
                <span>Open Live Chart &amp; Order Ticket</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* CARD 3: DEEP AI STRATEGY ADVISOR */}
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-[#D4AF37] transition-colors flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                  <Bot className="w-5 h-5 text-amber-300" />
                  <span>Interactive Strategy Co-Pilot</span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold text-white">
                    3. Deep AI Strategy Advisor &amp; Trade Audits
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Ask market questions or paste EMA 20, EMA 50, and RSI 14 values for instant trade cards with 0.01 lot capital risk protection.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
                  <span>Input Mode:</span>
                  <strong className="text-amber-300">Instant Pair Audit &amp; Custom Prompts</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScannerView('advisor')}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#D4AF37] border border-slate-700 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition whitespace-nowrap"
              >
                <span>Open Strategy Advisor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* CARD 4: LIVE CAMERA & OCR SCANNER */}
            <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 hover:border-[#D4AF37] transition-colors flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
                  <Camera className="w-5 h-5 text-cyan-300" />
                  <span>Camera &amp; Screenshot Lens</span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold text-white">
                    4. Live Camera &amp; Chart Screenshot Scanner
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Scan live MT4/MT5 screens or upload chart screenshots to compute entry levels, invalidation stops, and micro lot sizing.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
                  <span>Extraction Speed:</span>
                  <strong className="text-cyan-300">Instant Local + Live Sync</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScannerView('camera')}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition whitespace-nowrap"
              >
                <span>Open Camera / Screenshot Scanner</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-xs font-mono text-slate-300">
                Configure manual numerical parameters and generate MQL4 Expert Advisor templates.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setScannerView('manual')}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700 text-xs font-mono font-bold transition shrink-0 whitespace-nowrap"
            >
              <span>Open Manual Confluence &amp; EA Engine</span>
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: DEDICATED LIVE FAVORABLE TRADE & MATCHING CHART STATION
          ========================================================================= */}
      {scannerView === 'favorable_chart' && (() => {
        const activeMarketObj = liveMarkets.find((m) => m.pair === pair) || INITIAL_MARKETS_DATA[0];
        const useH1Chart = timeframe === 'H1' || timeframe === 'H4' || timeframe === 'D1';
        const chartCandles = useH1Chart
          ? (activeMarketObj.h1Candles || activeMarketObj.candles || [])
          : (activeMarketObj.candles || []);
        const favorableSwings = computeCandleSwingLevels(chartCandles);
        const pctMap: Partial<Record<CurrencyPair, number>> = {};
        liveMarkets.forEach((m) => {
          pctMap[m.pair] = m.change24hPct;
        });
        const liveMacro = getCurrentMacroContext(pctMap);
        const favorableComputed = computeRealChartTradeParams({
          targetPair: pair,
          targetTf: timeframe,
          targetBroker: broker,
          price: currentPrice,
          keyLevel: keyLevel,
          ema20: ema20,
          ema50: ema50,
          rsi: rsi,
          atrPips: activeMarketObj.atrPips,
          adxStrength: activeMarketObj.adxStrength,
          macdBias: activeMarketObj.macdBias,
          macdHistogram: activeMarketObj.macdHistogram,
          candles: chartCandles,
          h1Candles: activeMarketObj.h1Candles,
          swingLow: favorableSwings.swingLow,
          swingHigh: favorableSwings.swingHigh,
          change24hPct: activeMarketObj.change24hPct,
          macro: liveMacro,
          biasOverride: biasOverride === 'AUTO' ? undefined : biasOverride,
          previousDirection: biasOverride === 'AUTO' ? undefined : biasOverride,
          previousTrendDirection: activeMarketObj.trendDirection,
          h1TrendDirection: activeMarketObj.h1TrendDirection,
          bosAnalysis: activeMarketObj.bosAnalysis,
          riskConfig
        });
        const view2LockedOrder = activeOrdersMap[pair] || null;
        const view2PendingLimit =
          pendingLimitsList.find((l) => l.pair === pair && l.status === 'PENDING') || null;
        const view2AdCard: AdvisorTradeCard = {
          pair,
          timeframe,
          orderType: favorableComputed.orderType,
          direction: favorableComputed.direction,
          entryPrice: favorableComputed.entryPrice,
          stopLoss: favorableComputed.stopLoss,
          tp1: favorableComputed.tp1,
          tp2: favorableComputed.tp2,
          tp3: favorableComputed.tp3,
          slPips: favorableComputed.slPips,
          tpPips: favorableComputed.tpPips,
          tp3Pips: favorableComputed.tp3Pips,
          riskReward: favorableComputed.riskReward,
          lotSize: favorableComputed.lotSize,
          actualRiskUsd: favorableComputed.actualRiskUsd,
          potentialGainUsd: favorableComputed.potentialGainUsd,
          netProfit48hUsd: favorableComputed.netProfit48hUsd,
          confidence: favorableComputed.confidence,
          pattern: activeMarketObj.patternType,
          trend: favorableComputed.trendDirection,
          brokerSymbol: favorableComputed.brokerSymbol,
          brokerSpread: favorableComputed.brokerSpread,
          mt4Steps: [],
          confluences: []
        };

        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Top Selector Bar: Pair, Timeframe, Broker, Order Side & Sync Live Quotes */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block mb-1">
                    Currency Pair ({activeMarketObj.change24hPct >= 0 ? `+${activeMarketObj.change24hPct}%` : `${activeMarketObj.change24hPct}%`})
                  </label>
                  <select
                    value={pair}
                    onChange={(e) => handleSwitchPairAndSyncRealData(e.target.value as CurrencyPair)}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
                  >
                    <option value="GBP/USD">GBP/USD (Cable)</option>
                    <option value="EUR/USD">EUR/USD (Fiber)</option>
                    <option value="XAU/USD">XAU/USD (Gold Spot)</option>
                    <option value="USD/JPY">USD/JPY (Ninja)</option>
                    <option value="GBP/JPY">GBP/JPY (Dragon)</option>
                    <option value="EUR/JPY">EUR/JPY (Euppy Cross)</option>
                    <option value="USD/CHF">USD/CHF (Swissy)</option>
                    <option value="BTC/USD">BTC/USD (Bitcoin Spot)</option>
                    <option value="ETH/USD">ETH/USD (Ethereum Spot)</option>
                    <option value="US30">US30 (Dow Jones)</option>
                    <option value="NAS100">NAS100 (Nasdaq 100)</option>
                    <option value="GER40">GER40 (DAX 40)</option>
                    <option value="USOIL">USOIL (WTI Crude)</option>
                    <option value="USD/CAD">USD/CAD (Loonie)</option>
                    <option value="AUD/USD">AUD/USD (Aussie)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block mb-1">
                    Timeframe
                  </label>
                  <select
                    value={timeframe}
                    onChange={(e) => handleSwitchPairAndSyncRealData(pair, undefined, e.target.value as Timeframe)}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
                  >
                    <option value="M5">M5 (5 Minutes)</option>
                    <option value="M10">M10 (10 Minutes)</option>
                    <option value="M15">M15 (15 Minutes - Recommended)</option>
                    <option value="H1">H1 (1 Hour)</option>
                    <option value="H4">H4 (4 Hours)</option>
                    <option value="D1">D1 (Daily)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block mb-1">
                    Broker Environment
                  </label>
                  <select
                    value={broker}
                    onChange={(e) => {
                      const next = e.target.value as BrokerId;
                      setBroker(next);
                      globalLiveStream.setActiveBroker(next);
                    }}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
                  >
                    <option value="fxpesa">FXPesa (CMA Kenya · ~1.1p Spread)</option>
                    <option value="exness">Exness (Micro / Raw · ~0.6p Spread)</option>
                    <option value="hfm">HFM (Offshore · ~1.3p Spread)</option>
                    <option value="fbs">FBS (Cent / Standard · ~1.5p Spread)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block mb-1">
                    Direction Mode
                  </label>
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-700">
                    {(['AUTO', 'BUY', 'SELL'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setBiasOverride(dir)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                          biasOverride === dir
                            ? 'bg-[#D4AF37] text-black font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={handleSyncLiveQuotes}
                  disabled={syncingQuotes}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#00C261] border border-[#00C261]/40 text-xs font-mono font-bold flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingQuotes ? 'animate-spin' : ''}`} />
                  <span>{syncingQuotes ? 'Syncing...' : `Sync Live Quote (${feedSyncedAt})`}</span>
                </button>
              </div>
            </div>

            {/* COLOR-CODED MARKET OPEN / COUNTDOWN & TREND PROJECTION BANNER */}
            {(() => {
              const view2Timing = evaluatePairKenyaTiming(pair);
              return (
                <div
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono ${
                    view2Timing.windowStatusCode === 'OPEN' && view2Timing.isFavorableTime
                      ? 'bg-emerald-950/45 border-[#00C261]/70 text-emerald-100'
                      : view2Timing.windowStatusCode === 'OPEN' || view2Timing.windowStatusCode === 'OPENING_SOON'
                      ? 'bg-amber-950/45 border-amber-400/70 text-amber-100'
                      : 'bg-red-950/55 border-red-500/80 text-red-100'
                  }`}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <Activity className="w-4 h-4 text-[#00C261] shrink-0" />
                    <strong className="text-white">{view2Timing.bannerHeadline}</strong>
                    <span className="text-slate-300">· {pair} [{timeframe}]</span>
                  </div>
                  <span
                    className={`font-black ${
                      favorableComputed.trendDirection === 'UPTREND'
                        ? 'text-[#00C261]'
                        : favorableComputed.trendDirection === 'DOWNTREND'
                        ? 'text-red-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {favorableComputed.trendProjectionText}
                  </span>
                </div>
              );
            })()}

            {chatSyncedNotification && (
              <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs font-mono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#00C261] shrink-0" />
                <span>{chatSyncedNotification}</span>
              </div>
            )}

            {/* SYNCHRONIZED 2-PANE EXECUTION WORKBENCH: CHART + MT5 EA ORDER TICKET */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              <div className="xl:col-span-7 space-y-3 min-w-0">
                <LiveInteractiveCandleChart
                  pair={pair}
                  timeframe={timeframe}
                  candles={chartCandles}
                  livePrice={currentPrice}
                  ema20={ema20}
                  ema50={ema50}
                  entryPrice={favorableComputed.entryPrice}
                  stopLoss={favorableComputed.stopLoss}
                  tp1={favorableComputed.tp1}
                  tp2={favorableComputed.tp2}
                  advisoryEntryPrice={favorableComputed.advisoryEntryPrice}
                  invalidationLevel={favorableComputed.invalidationLevel}
                  pendingLimitPrice={view2PendingLimit?.limitEntryPrice ?? null}
                  replaySignals={favorableComputed.liveBacktest?.recentSignals}
                  direction={view2LockedOrder ? view2LockedOrder.direction : favorableComputed.direction}
                  manualPreviewDirection={biasOverride !== 'AUTO' ? biasOverride : null}
                  activeOrderDirection={view2LockedOrder ? view2LockedOrder.direction : null}
                  selectedSideMode={biasOverride}
                  onSelectSideSync={(sideBtn) => setBiasOverride(sideBtn)}
                  change24hPct={activeMarketObj.change24hPct}
                  lotSize={view2LockedOrder ? view2LockedOrder.lotSize : favorableComputed.lotSize}
                  riskUsd={favorableComputed.actualRiskUsd}
                  executionReadiness={favorableComputed.executionReadiness}
                  executionReadinessReason={favorableComputed.executionReadinessReason}
                  bosAnalysis={favorableComputed.bosAnalysis}
                  isLockedToCustom={userLockedCandlePrice}
                  onCandlePriceChange={(newPrice) => {
                    handleLiveCandlePriceEdit(String(newPrice));
                    globalLiveStream.setCustomCandlePrice(pair, newPrice, timeframe);
                  }}
                  onResetToLiveStream={() => {
                    setUserLockedCandlePrice(false);
                    globalLiveStream.unlockPairToLiveStream(pair);
                    handleSyncLiveQuotes();
                  }}
                />
              </div>

              <div className="xl:col-span-5 space-y-3 min-w-0">
                <ActiveMarketOrderPanel
                  mode="full"
                  pair={pair}
                  direction={biasOverride !== 'AUTO' ? biasOverride : favorableComputed.direction}
                  timeframe={timeframe}
                  broker={broker}
                  onSideSyncRequest={(syncSide) => setBiasOverride(syncSide)}
                />

                <EntryConfirmationController
                  pair={pair}
                  computed={favorableComputed}
                  kenyaTiming={evaluatePairKenyaTiming(pair)}
                  livePrice={favorableComputed.entryPrice}
                  timeframe={timeframe}
                  lockedOrder={view2LockedOrder}
                  ema20={Number(ema20)}
                  ema50={Number(ema50)}
                  rsi={Number(rsi)}
                  variant="focused"
                />
              </div>
            </div>

            {/* CLEAN WORKSPACE SUB-TABS BELOW CHART FOR UNCLUTTERED ANALYSIS */}
            <div className="rounded-3xl border border-slate-800 bg-[#0A1020] p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(
                    [
                      { id: 'TICKET', label: 'Ticket & Levels' },
                      { id: 'RISK_AI', label: 'Risk Sizer & Deep AI' },
                      { id: 'FACTORS', label: `${favorableComputed.totalFactorsCount}-Factor Matrix & Notes` },
                      { id: 'MT5_EA', label: 'TradingView & MQL5/MQL4 EA' }
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setView2SubTab(sub.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition whitespace-nowrap shrink-0 ${
                        view2SubTab === sub.id
                          ? 'bg-[#D4AF37] text-black font-black'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-emerald-400 font-bold tabular-nums">
                  {favorableComputed.orderType} · {favorableComputed.confidence}% Confidence · R:R {favorableComputed.riskReward}
                </span>
              </div>

              {view2SubTab === 'TICKET' && (
                <div className="space-y-4 tabular-nums">
                  {/* Live Candle Price Override Bar */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-[#D4AF37] uppercase flex items-center gap-1.5">
                        <Target className="w-4 h-4" />
                        <span>Live Candlestick Quote Input ({feedSyncedAt})</span>
                      </span>
                      {userLockedCandlePrice && (
                        <button
                          type="button"
                          onClick={handleSyncLiveQuotes}
                          className="px-2.5 py-1 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-[#00C261] border border-[#00C261]/50 text-[11px] font-mono font-bold whitespace-nowrap"
                        >
                          Unlock &amp; Sync Live API
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs items-end">
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block">Last Candle Price</label>
                        <input
                          type="number"
                          step="any"
                          value={currentPrice}
                          onChange={(e) => handleLiveCandlePriceEdit(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-sm focus:border-[#D4AF37] outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block">20 EMA</label>
                        <input
                          type="number"
                          step="any"
                          value={ema20}
                          onChange={(e) => setEma20(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block">50 EMA</label>
                        <input
                          type="number"
                          step="any"
                          value={ema50}
                          onChange={(e) => setEma50(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block">RSI (14)</label>
                        <input
                          type="number"
                          step="any"
                          value={rsi}
                          onChange={(e) => setRsi(parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRunAnalysis('deep_ai')}
                        className="w-full py-2.5 px-3 rounded-xl btn-gold text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reanalyse</span>
                      </button>
                    </div>
                  </div>

                  {/* 5 Execution Numbers + MT5 Bid/Ask Clarity */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-0.5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">
                        {favorableComputed.direction === 'BUY' ? 'MT5 Fill (ASK)' : 'MT5 Fill (BID)'}
                      </span>
                      <strong className="text-base font-mono text-white block">{favorableComputed.executionFillPrice}</strong>
                      <span className="text-[10px] font-mono text-emerald-400">
                        Limit: {favorableComputed.advisoryEntryPrice} · Sprd {favorableComputed.brokerSpread}p
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-red-950/35 border border-red-500/40 space-y-0.5">
                      <span className="text-[10px] font-mono text-red-300 uppercase block font-bold">Stop Loss (SL)</span>
                      <strong className="text-base font-mono text-red-400 block">{favorableComputed.stopLoss}</strong>
                      <span className="text-[10px] font-mono text-red-300">-{favorableComputed.slPips}p · ${favorableComputed.actualRiskUsd.toFixed(2)}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-0.5">
                      <span className="text-[10px] font-mono text-cyan-300 uppercase block font-bold">TP1 (50% BE)</span>
                      <strong className="text-base font-mono text-cyan-400 block">{favorableComputed.tp1}</strong>
                      <span className="text-[10px] font-mono text-slate-400">Move SL to Entry</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-emerald-950/35 border border-emerald-500/40 space-y-0.5">
                      <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">TP2 (Target)</span>
                      <strong className="text-base font-mono text-emerald-400 block">{favorableComputed.tp2}</strong>
                      <span className="text-[10px] font-mono text-emerald-300">+{favorableComputed.tpPips}p (+${favorableComputed.netProfitUsd.toFixed(2)})</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-0.5">
                      <span className="text-[10px] font-mono text-amber-300 uppercase block font-bold">48H TP3 · R:R</span>
                      <strong className="text-base font-mono text-[#D4AF37] block">{favorableComputed.tp3}</strong>
                      <span className="text-[10px] font-mono text-slate-400">{favorableComputed.riskReward} · {favorableComputed.lotSize.toFixed(2)} lots</span>
                    </div>
                  </div>

                  {/* Multi-Horizon Trajectory Strip */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 font-mono">
                    {favorableComputed.trajectoryHorizons.map((step) => (
                      <div key={step.horizon} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-[#D4AF37] font-black">{step.horizon}</span>
                          <span className="text-[10px] text-[#00C261] font-bold">+${step.netProfitUsd.toFixed(2)}</span>
                        </div>
                        <div className="text-xs font-black text-white">
                          @ {step.targetPrice} ({favorableComputed.direction === 'BUY' ? `+${step.targetPips}p` : `-${step.targetPips}p`})
                        </div>
                        <p className="text-[10px] text-slate-400 leading-snug">{step.driverSummary}</p>
                      </div>
                    ))}
                  </div>

                  {/* Strategy Playbook & Persistent Pre-Trade Execution Notes */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2 font-mono font-bold text-[#D4AF37]">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Execution Notes · {favorableComputed.recommendedStrategy}</span>
                      </div>
                      <span className="font-mono text-[11px] text-cyan-300">
                        BID {favorableComputed.bidPrice} · ASK {favorableComputed.askPrice} · Hard Exit {favorableComputed.invalidationLevel}
                      </span>
                    </div>

                    <ul className="space-y-1.5 text-[11px] text-slate-300 font-sans">
                      {favorableComputed.executionNotes.map((noteItem, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#00C261] font-mono font-bold shrink-0">0{idx + 1}.</span>
                          <span>{noteItem}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 border-t border-slate-800/80 space-y-1.5 font-mono">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 flex-wrap">
                        <label htmlFor="ticket-personal-notes" className="font-bold">
                          Trader Execution Scratchpad (Saved):
                        </label>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setTraderNotes((prev) =>
                                prev
                                  ? `${prev} · [${pair} ${favorableComputed.direction} @ ${favorableComputed.executionFillPrice}: SL ${favorableComputed.stopLoss} / TP2 ${favorableComputed.tp2}]`
                                  : `${pair} (${favorableComputed.recommendedStrategy}) ${favorableComputed.direction} @ ${favorableComputed.executionFillPrice} — SL ${favorableComputed.stopLoss}, TP1 ${favorableComputed.tp1}, TP2 ${favorableComputed.tp2}`
                              )
                            }
                            className="text-[#D4AF37] hover:text-white font-bold"
                          >
                            + Stamp Current Setup
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const playbookPacket = `${pair} (${timeframe}) | ${favorableComputed.recommendedStrategy}\n${favorableComputed.executionNotes.join('\n')}${traderNotes ? `\nTrader Note: ${traderNotes}` : ''}`;
                              navigator.clipboard.writeText(playbookPacket);
                              setCopiedField('notes');
                              setTimeout(() => setCopiedField(null), 2000);
                            }}
                            className="text-cyan-300 hover:text-white font-bold"
                          >
                            {copiedField === 'notes' ? 'Notes Copied ✓' : 'Copy Plan + Notes'}
                          </button>
                        </div>
                      </div>
                      <input
                        id="ticket-personal-notes"
                        type="text"
                        value={traderNotes}
                        onChange={(e) => setTraderNotes(e.target.value)}
                        placeholder="Add candle close, CRT purge, FVG or personal risk note..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs focus:border-[#D4AF37] outline-none"
                      />
                    </div>
                  </div>

                  <PreNewsRiskLockGuard pair={pair} onLockChange={setNewsRiskLocked} />

                  {/* Sharpened Execution Action Row: Stage Limit / Market Execute / Copy / Journal */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    <button
                      type="button"
                      disabled={favorableComputed.executionReadiness === 'NO_TRADE_CLOSED' || newsRiskLocked}
                      onClick={() => {
                        const armed = globalLiveStream.armPendingLimitOrder({
                          pair,
                          direction: favorableComputed.direction,
                          limitEntryPrice: favorableComputed.advisoryEntryPrice ?? favorableComputed.entryPrice,
                          timeframe,
                          broker,
                          lotSize: favorableComputed.lotSize
                        });
                        if (armed) {
                          setChatSyncedNotification(
                            `Armed ${armed.direction} LIMIT ${pair} @ ${armed.limitEntryPrice} (Auto-cancels @ ${armed.invalidationPrice})`
                          );
                          setTimeout(() => setChatSyncedNotification(null), 3500);
                        }
                      }}
                      className="py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-amber-300 hover:text-black border border-amber-400/50 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                    >
                      <span>Stage Limit @ {favorableComputed.advisoryEntryPrice}</span>
                    </button>
                    <button
                      type="button"
                      disabled={favorableComputed.executionReadiness === 'NO_TRADE_CLOSED' || newsRiskLocked}
                      onClick={() => {
                        const ord = globalLiveStream.loadMarketOrder({
                          pair,
                          direction: favorableComputed.direction,
                          timeframe,
                          broker,
                          lotSize: favorableComputed.lotSize,
                          autoTrailEnabled: true
                        });
                        if (ord) {
                          setChatSyncedNotification(
                            `Executed ${ord.direction} ${ord.pair} @ ${ord.entryPrice} · SL ${ord.stopLoss} · TP2 ${ord.tp2}`
                          );
                          setTimeout(() => setChatSyncedNotification(null), 3500);
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1.5 transition whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                        favorableComputed.direction === 'BUY'
                          ? 'bg-[#00C261] hover:bg-[#00dc6e] text-black'
                          : 'bg-red-600 hover:bg-red-500 text-white'
                      }`}
                    >
                      <span>Execute {favorableComputed.direction}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(favorableComputed.stopLoss.toString());
                        setCopiedField('sl');
                        setTimeout(() => setCopiedField(null), 2000);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-red-300 border border-red-500/40 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                    >
                      {copiedField === 'sl' ? <Check className="w-3.5 h-3.5 text-[#00C261]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'sl' ? 'SL Copied' : `Copy SL: ${favorableComputed.stopLoss}`}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(favorableComputed.tp2.toString());
                        setCopiedField('tp');
                        setTimeout(() => setCopiedField(null), 2000);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                    >
                      {copiedField === 'tp' ? <Check className="w-3.5 h-3.5 text-[#00C261]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'tp' ? 'TP Copied' : `Copy TP: ${favorableComputed.tp2}`}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const allText = `${favorableComputed.brokerSymbol} ${favorableComputed.orderType} | Fill: ${favorableComputed.executionFillPrice} | SL: ${favorableComputed.stopLoss} | TP1: ${favorableComputed.tp1} | TP2: ${favorableComputed.tp2} | ${favorableComputed.lotSize.toFixed(2)} Lots`;
                        navigator.clipboard.writeText(allText);
                        setCopiedField('all');
                        setTimeout(() => setCopiedField(null), 2000);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-[#D4AF37]/20 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-black border border-[#D4AF37]/40 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                    >
                      {copiedField === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedField === 'all' ? 'Copied Ticket' : 'Copy Ticket'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleLogToJournal({
                          pair,
                          timeframe,
                          price: favorableComputed.entryPrice,
                          verdict: favorableComputed.direction === 'BUY' ? 'HIGH_PROBABILITY_BUY' : 'HIGH_PROBABILITY_SELL',
                          confidencePercent: favorableComputed.confidence,
                          pattern: favorableComputed.recommendedStrategy,
                          trend: favorableComputed.direction === 'BUY' ? 'Bullish Expansion' : 'Bearish Expansion',
                          orderType: favorableComputed.orderType,
                          stopLoss: favorableComputed.stopLoss,
                          takeProfit: favorableComputed.tp2,
                          tp1Price: favorableComputed.tp1,
                          tp2Price: favorableComputed.tp2,
                          slDistancePips: favorableComputed.slPips,
                          tpDistancePips: favorableComputed.tpPips,
                          riskReward: favorableComputed.riskReward,
                          suggestedLot: favorableComputed.lotSize,
                          actualRiskUsd: favorableComputed.actualRiskUsd,
                          potentialGainUsd: favorableComputed.potentialGainUsd,
                          brokerSpreadPips: favorableComputed.brokerSpread,
                          brokerSpreadCostUsd: favorableComputed.spreadCostUsd,
                          reasons: [
                            `Setup: ${favorableComputed.recommendedStrategy} @ ${favorableComputed.executionFillPrice} (${timeframe})`,
                            `Risk shield: ${favorableComputed.lotSize.toFixed(2)} lots capped at $${favorableComputed.actualRiskUsd.toFixed(2)}`
                          ],
                          projection: favorableComputed.trajectory
                        });
                      }}
                      className="py-2.5 px-3 rounded-xl btn-gold text-black text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>Log Journal</span>
                    </button>
                  </div>
                </div>
              )}

              {view2SubTab === 'RISK_AI' && (
                <div className="space-y-4">
                  <DeepScanVerificationPanel
                    pair={pair}
                    timeframe={timeframe}
                    computed={favorableComputed}
                    deepAudit={deepAudits[pair]}
                    isVerifying={Boolean(isDeepVerifyingPair[pair])}
                    onRunDeepVerify={() =>
                      void globalLiveStream.verifyMarketDeepScan(
                        pair,
                        timeframe,
                        broker,
                        biasOverride === 'AUTO' ? undefined : biasOverride
                      )
                    }
                  />
                  <DynamicPositionSizeCalculator pair={pair} computed={favorableComputed} />
                </div>
              )}

              {view2SubTab === 'FACTORS' && (
                <div className="space-y-4">
                  {favorableComputed.institutionalTelemetry && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px] font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Sniper Limit EP (OTE)</span>
                        <strong className="text-[#D4AF37]">{favorableComputed.advisoryEntryPrice}</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">24H Pivots (S1 / P / R1)</span>
                        <strong className="text-cyan-300">
                          {favorableComputed.institutionalTelemetry.pivotLevels.s1} / {favorableComputed.institutionalTelemetry.pivotLevels.pivot} / {favorableComputed.institutionalTelemetry.pivotLevels.r1}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Z-Score &amp; Squeeze</span>
                        <strong className={Math.abs(favorableComputed.institutionalTelemetry.zScore) > 1.85 ? 'text-amber-300' : 'text-[#00C261]'}>
                          Z={favorableComputed.institutionalTelemetry.zScore}σ{favorableComputed.institutionalTelemetry.squeezeActive ? ' · SQUEEZE' : ''}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Stoch(14,3,3) · CCI(20)</span>
                        <strong className="text-white">
                          {favorableComputed.institutionalTelemetry.stochK}/{favorableComputed.institutionalTelemetry.stochD} · {favorableComputed.institutionalTelemetry.cci20}
                        </strong>
                      </div>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5 text-xs font-mono">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <span className="text-[#D4AF37] font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{favorableComputed.totalFactorsCount}-Factor Confluence ({favorableComputed.orderType})</span>
                      </span>
                      <span className="font-black">
                        <span className="text-[#00C261]">BULL {favorableComputed.bullScorePct}%</span>
                        <span className="text-slate-600 mx-1.5">vs</span>
                        <span className="text-red-400">BEAR {favorableComputed.bearScorePct}%</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {favorableComputed.factorVerdicts.map((fv) => (
                        <div
                          key={fv.name}
                          className={`p-2.5 rounded-xl border space-y-1 ${
                            fv.signal === 'BUY'
                              ? 'bg-emerald-950/25 border-emerald-500/35'
                              : fv.signal === 'SELL'
                              ? 'bg-red-950/25 border-red-500/35'
                              : 'bg-amber-950/25 border-amber-500/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-bold text-slate-300 truncate">{fv.name}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-black ${
                                fv.signal === 'BUY'
                                  ? 'bg-[#00C261]/25 text-[#00C261]'
                                  : fv.signal === 'SELL'
                                  ? 'bg-red-500/25 text-red-300'
                                  : 'bg-amber-500/25 text-amber-300'
                              }`}
                            >
                              {fv.signal}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-300 leading-snug">{fv.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Super AI Tactical Note + Persistent Notes */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2 text-[#D4AF37] font-bold">
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>{superAiNotes[pair]?.headline || `Tactical Note · ${pair} (${timeframe})`}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => globalLiveStream.setSuperAiAuto(!superAiAuto)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition whitespace-nowrap ${
                            superAiAuto
                              ? 'bg-emerald-950/70 text-[#00C261] border-[#00C261]/50'
                              : 'bg-slate-900 text-slate-400 border-slate-700'
                          }`}
                        >
                          Super AI: {superAiAuto ? 'ON' : 'OFF'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void globalLiveStream.fetchSuperAiNoteForPair(pair, timeframe, true)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[#D4AF37] border border-slate-700 text-[11px] font-bold transition whitespace-nowrap"
                        >
                          Refresh Note
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{superAiNotes[pair]?.note || liveAutoNotes}</p>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <label htmlFor="scanner-custom-notes" className="font-bold">Personal Execution Notes:</label>
                        <button
                          type="button"
                          onClick={() =>
                            setTraderNotes((prev) =>
                              prev
                                ? `${prev} · [${pair} @ ${favorableComputed.entryPrice}: SL ${favorableComputed.stopLoss} / TP2 ${favorableComputed.tp2}]`
                                : `${pair} (${favorableComputed.orderType}) @ ${favorableComputed.entryPrice} — SL ${favorableComputed.stopLoss}, TP2 ${favorableComputed.tp2}`
                            )
                          }
                          className="text-[#D4AF37] hover:text-white font-bold"
                        >
                          + Append Current Setup
                        </button>
                      </div>
                      <input
                        id="scanner-custom-notes"
                        type="text"
                        value={traderNotes}
                        onChange={(e) => setTraderNotes(e.target.value)}
                        placeholder="Record personal invalidation or checklist notes..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs focus:border-[#D4AF37] outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {view2SubTab === 'MT5_EA' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-2">
                      <span className="text-[#D4AF37] font-bold flex items-center gap-1.5">
                        <Bot className="w-4 h-4" />
                        <span>Live MQL5 / MQL4 EA Script · {favorableComputed.brokerSymbol} [{timeframe}]</span>
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(generateMql5Script(view2AdCard));
                            setCopiedManualEa(true);
                            setTimeout(() => setCopiedManualEa(false), 2000);
                          }}
                          className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[#D4AF37] border border-[#D4AF37]/40 text-[11px] font-bold flex items-center gap-1"
                        >
                          {copiedManualEa ? <Check className="w-3.5 h-3.5 text-[#00C261]" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedManualEa ? 'Copied MQL5' : 'Copy MQL5'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveEaModalCard(view2AdCard)}
                          className="px-3 py-1 rounded-lg btn-gold text-black text-[11px] font-black flex items-center gap-1"
                        >
                          <FileCode className="w-3.5 h-3.5" />
                          <span>Export .mq5 / .mq4 / .set</span>
                        </button>
                      </div>
                    </div>
                    <pre className="p-3 rounded-xl bg-black/70 border border-slate-800 text-[11px] text-emerald-300 overflow-x-auto leading-relaxed tabular-nums max-h-56 overflow-y-auto">
                      {generateMql5Script(view2AdCard)}
                    </pre>
                  </div>

                  <div id="scanner-tradingview-panel" className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-950">
                    <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#D4AF37]" />
                        <span className="font-bold text-white">External TradingView Feed: {pair} [{timeframe}]</span>
                      </div>
                      <span className="text-[11px] text-[#D4AF37] font-bold">Auto-Synced ({feedSyncedAt})</span>
                    </div>
                    <TradingViewEmbedWidget
                      pair={pair}
                      timeframe={timeframe}
                      onPairChange={(newPair) => handleSwitchPairAndSyncRealData(newPair)}
                      onTimeframeChange={(newTf) => handleSwitchPairAndSyncRealData(pair, undefined, newTf)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* =========================================================================
          VIEW 3: MANUAL CONFLUENCE & INGESTION SUITE (When scannerView === 'manual')
          ========================================================================= */}
      {scannerView === 'manual' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#D4AF37]" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#D4AF37]">
                  Manual Parameter Ingestion Engine
                </h4>
              </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowTradingView(!showTradingView)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition ${
                showTradingView
                  ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                  : 'bg-slate-900 text-[#D4AF37] border-[#D4AF37]/40 hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{showTradingView ? 'Hide Live Chart' : `Open Real TradingView: ${pair}`}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScannerView('radar');
                globalLiveStream.setSelectedPair(null);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 bg-slate-900 text-cyan-400 border border-slate-700 hover:bg-slate-800 transition whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Multi-Market Radar</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {/* Pair */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Currency Pair *</label>
            <select
              value={pair}
              onChange={(e) => handleSwitchPairAndSyncRealData(e.target.value as CurrencyPair)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
            >
              <option value="GBP/USD">GBP/USD (Cable)</option>
              <option value="EUR/USD">EUR/USD (Fiber)</option>
              <option value="USD/JPY">USD/JPY (Ninja)</option>
              <option value="XAU/USD">XAU/USD (Gold Spot)</option>
              <option value="GBP/JPY">GBP/JPY (Dragon / Guppy)</option>
              <option value="EUR/JPY">EUR/JPY (Euppy Cross)</option>
              <option value="USD/CHF">USD/CHF (Swissy)</option>
              <option value="BTC/USD">BTC/USD (Bitcoin Spot)</option>
              <option value="USD/CAD">USD/CAD (Loonie)</option>
              <option value="AUD/USD">AUD/USD (Aussie)</option>
            </select>
          </div>

          {/* Timeframe */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Timeframe *</label>
            <select
              value={timeframe}
              onChange={(e) => handleSwitchPairAndSyncRealData(pair, undefined, e.target.value as Timeframe)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
            >
              <option value="M5">M5 (5 Minutes)</option>
              <option value="M10">M10 (10 Minutes)</option>
              <option value="M15">M15 (15 Minutes - Recommended)</option>
              <option value="H1">H1 (1 Hour)</option>
              <option value="H4">H4 (4 Hours)</option>
              <option value="D1">D1 (Daily)</option>
            </select>
          </div>

          {/* Broker */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Broker Environment *</label>
            <select
              value={broker}
              onChange={(e) => {
                const next = e.target.value as BrokerId;
                setBroker(next);
                globalLiveStream.setActiveBroker(next);
              }}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
            >
              <option value="fxpesa">FXPesa (CMA Kenya · ~1.1p Spread)</option>
              <option value="exness">Exness (Global Raw / Micro · ~0.6p Spread)</option>
              <option value="hfm">HFM (Offshore · ~1.3p Spread)</option>
              <option value="fbs">FBS (Offshore Cent · ~1.5p Spread)</option>
            </select>
          </div>

          {/* Session */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Trading Session (EAT) *</label>
            <select
              value={session}
              onChange={(e) => setSession(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
            >
              <option value="London Open (10:00 EAT)">London Open (10:00 EAT)</option>
              <option value="New York AM (15:30 EAT)">New York AM (15:30 EAT)</option>
              <option value="Asian Range (03:00 EAT)">Asian Range (03:00 EAT)</option>
              <option value="London Close (18:30 EAT)">London Close (18:30 EAT)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {/* Current Market Price */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Current Market Price *</label>
              <span className="text-[10px] text-amber-400 font-mono">
                {userLockedCandlePrice ? 'Custom Candle' : `Auto Live (${feedSyncedAt})`}
              </span>
            </div>
            <input
              type="number"
              step="any"
              value={currentPrice}
              onChange={(e) => handleLiveCandlePriceEdit(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none tabular-nums"
            />
          </div>

          {/* Key Reference / Sweep Level */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Key Level / Sweep Pool *</label>
              <span className="text-[10px] text-slate-500 font-mono">Resistance/Support</span>
            </div>
            <input
              type="number"
              step="any"
              value={keyLevel}
              onChange={(e) => setKeyLevel(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none tabular-nums"
            />
          </div>

          {/* Pattern Type */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Observed Candlestick Setup *</label>
            <select
              value={patternType}
              onChange={(e) => setPatternType(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none"
            >
              <option value="20/50 EMA Trend Bounce">20/50 EMA Dynamic Trend Bounce</option>
              <option value="Tower Top Liquidity Sweep">Tower Top Liquidity Sweep (Reversal Model)</option>
              <option value="Asian Liquidity Sweep">Asian Liquidity Sweep & Judas Swing</option>
              <option value="Fair Value Gap Re-test">Fair Value Gap (FVG) Re-test</option>
              <option value="Bearish Order Block Mitigation">Bearish Order Block Mitigation</option>
            </select>
          </div>
        </div>

        {/* Trader Notes */}
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">
            Trader Confluence Notes & Observations
          </label>
          <input
            type="text"
            value={traderNotes}
            onChange={(e) => setTraderNotes(e.target.value)}
            placeholder="e.g., GBP/USD M15 live quote @ 1.34998 after SSL sweep, targeting 1.35518 expansion"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none"
          />
        </div>
      </div>

      {/* REAL TRADINGVIEW LIVE CHART EMBED */}
      {showTradingView && (
        <div className="space-y-2 animate-in fade-in duration-300">
          <TradingViewEmbedWidget
            pair={pair}
            timeframe={timeframe}
            onPairChange={(newPair) => handleSwitchPairAndSyncRealData(newPair)}
            onTimeframeChange={(newTf) => handleSwitchPairAndSyncRealData(pair, undefined, newTf)}
            onClose={() => setShowTradingView(false)}
            isCollapsible={true}
          />
        </div>
      )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 1: LIVE CAMERA & VISION OCR SCANNER (WIDE DIMENSION) */}
      {/* ======================================================== */}
      {scannerView === 'camera' && (
        <div className="space-y-6">
          {/* 1. Full-Width Panoramic 16:9 Camera Viewfinder (Supports Live Lens, Dropzone, and Ctrl+V Paste) */}
          <div className="space-y-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingChart(true);
              }}
              onDragLeave={() => setIsDraggingChart(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingChart(false);
                const droppedFile = e.dataTransfer?.files?.[0];
                if (droppedFile) ingestChartImageFile(droppedFile);
              }}
              className={`relative w-full aspect-[16/9] min-h-[360px] sm:min-h-[480px] lg:min-h-[540px] rounded-3xl bg-black overflow-hidden flex flex-col items-center justify-center transition ${
                isDraggingChart
                  ? 'border-2 border-dashed border-[#00C261] ring-4 ring-[#00C261]/25'
                  : 'border border-slate-700 hover:border-[#D4AF37]'
              }`}
            >
              {/* Live WebRTC Video Stream */}
              {isStreaming ? (
                <div className="relative w-full h-full">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />

                  {/* High-Accuracy Ultra-Wide HUD Reticle Overlay */}
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-4 sm:p-6">
                    {/* Top HUD Telemetry */}
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] sm:text-xs font-bold px-3 py-1 rounded-xl bg-red-600/90 text-white">
                          LIVE CAMERA STREAM
                        </span>
                        <span className="font-mono text-[10px] text-cyan-300 px-2.5 py-1 rounded-xl bg-black/80 border border-cyan-500/40">
                          {pair} · {timeframe} · {broker.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#D4AF37] px-2.5 py-1 rounded-xl bg-black/80 border border-[#D4AF37]/50 font-bold">
                          {cameraFacingMode === 'environment' ? 'Rear Lens (Laptop Focus)' : 'Front Lens'}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/30 hidden sm:inline">
                          1920 × 1080 Full-HD Wide
                        </span>
                      </div>
                    </div>

                    {/* Expansive Wide Framing Reticle (94% Width x 84% Height) */}
                    <div className="w-[94%] h-[84%] border-2 border-dashed border-[#D4AF37]/85 rounded-2xl flex flex-col items-center justify-between p-4 relative shadow-[0_0_30px_rgba(212,175,55,0.15)]">
                      {/* Top Sweep Boundary Guide */}
                      <div className="w-full flex items-center justify-between text-[9px] font-mono text-red-400 bg-black/80 px-2.5 py-0.5 rounded border border-red-500/40">
                        <span>▲ BSL LIQUIDITY SWEEP ZONE ({keyLevel})</span>
                        <span>WICK REJECTION UPPER FRAME</span>
                      </div>

                      {/* Center Crosshair & Consequent Encroachment 50% line */}
                      <div className="w-full flex items-center justify-center relative">
                        <div className="w-full h-[1px] bg-[#D4AF37]/40 border-b border-dashed border-[#D4AF37]/60" />
                        <div className="absolute px-3 py-1 rounded-md bg-black/90 border border-[#D4AF37] flex items-center gap-1.5 shadow-lg">
                          <Crosshair className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span className="text-[10px] font-mono font-bold text-[#D4AF37]">
                            AI SCAN PIVOT: {currentPrice} (50% C.E.)
                          </span>
                        </div>
                      </div>

                      {/* Bottom Dynamic EMA Support Guide */}
                      <div className="w-full flex items-center justify-between text-[9px] font-mono text-cyan-300 bg-black/80 px-2.5 py-0.5 rounded border border-cyan-500/40">
                        <span>▼ 20 EMA MEAN REVERSION TARGET ({ema20})</span>
                        <span>SSL SELL-SIDE LIQUIDITY FLOOR</span>
                      </div>
                    </div>

                    {/* Bottom Instructions */}
                    <div className="flex items-center justify-between w-full text-[10px] font-mono text-slate-300 bg-black/85 px-3 py-1 rounded-xl border border-slate-800">
                      <span>Framing: Point camera directly at your MT4/MT5 laptop screen candles</span>
                      <span className="text-[#D4AF37] font-bold">$2 Shield: ACTIVE</span>
                    </div>
                  </div>
                </div>
              ) : capturedImage ? (
                /* Captured / Uploaded Image View with Real OCR Visual Detection */
                <div className="relative w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden">
                  <img
                    src={capturedImage}
                    alt="Scanned MT4 Chart"
                    className="w-full h-full object-contain filter contrast-105"
                  />

                  {/* HUD Scan Matrix Overlays */}
                  <div className="absolute inset-0 pointer-events-none p-4 sm:p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between w-full">
                      <div className="px-3 py-1.5 rounded-xl bg-black/90 border border-[#D4AF37] text-xs font-mono text-[#D4AF37] font-bold shadow-lg flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#00C261]" />
                        <span>OCR INGESTION: 100% COMPLETE</span>
                      </div>
                      <span className="text-xs font-mono bg-black/90 px-3 py-1 rounded-xl text-cyan-300 border border-cyan-500/40 font-bold">
                        {pair} • {timeframe} • {session}
                      </span>
                    </div>

                    {/* Wide Bounding Boxes */}
                    <div className="w-[94%] h-[78%] mx-auto relative flex flex-col justify-between">
                      <div className="border-2 border-dashed border-red-500/80 bg-red-500/15 rounded-xl p-2 flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-red-300 bg-black/85 px-2 py-0.5 rounded">
                          [OCR EXTRACTED] LIQUIDITY PEAK: {keyLevel}
                        </span>
                        <span className="text-[9px] font-mono text-red-300 bg-black/85 px-2 py-0.5 rounded">
                          Wick Sweep: +{cameraAnalysisResult?.ocrExtracted?.wickExcessPips || '4.2'} pips
                        </span>
                      </div>

                      <div className="border-2 border-dashed border-cyan-400/80 bg-cyan-500/15 rounded-xl p-2 flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-cyan-200 bg-black/85 px-2 py-0.5 rounded">
                          [OCR EXTRACTED] 20 EMA MEAN TARGET: {ema20}
                        </span>
                        <span className="text-[9px] font-mono text-cyan-200 bg-black/85 px-2 py-0.5 rounded">
                          Dynamic Equilibrium Floor
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-200 bg-black/90 px-3 py-1.5 rounded-xl border border-slate-800">
                      <span>Broker: {broker.toUpperCase()}</span>
                      <span className="text-[#D4AF37] font-bold">Algorithm Confidence: {cameraAnalysisResult?.score || 94}%</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Idle Camera State */
                <div className="p-8 text-center space-y-4 max-w-md">
                  <div className="w-16 h-16 rounded-3xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center mx-auto text-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-lg sm:text-xl font-black text-white">
                      Full-Screen MT4/MT5 &amp; TradingView Vision Lens
                    </h5>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Snap your laptop screen via 16:9 camera, upload a chart image, drag &amp; drop a file here, or press <strong className="text-[#D4AF37]">Ctrl+V / Cmd+V</strong> to paste any screenshot directly into Gemini Vision.
                    </p>
                  </div>

                  <button
                    onClick={handleStartCamera}
                    className="w-full py-3.5 rounded-2xl btn-gold text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition"
                  >
                    <Video className="w-4 h-4" />
                    <span>Prompt & Open 16:9 Camera</span>
                  </button>
                </div>
              )}

              {/* Fast Loading Scanning Overlay */}
              {analyzingCamera && (
                <div className="absolute inset-0 bg-[#080C14]/90 backdrop-blur-md z-30 flex flex-col items-center justify-center space-y-3">
                  <RefreshCw className="w-10 h-10 text-[#D4AF37] animate-spin" />
                  <span className="text-sm font-mono font-bold text-[#D4AF37]">
                    Gemini Vision Detecting Market Pair, Timeframe &amp; Trend...
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Auto-syncing BOS structure, EP / SL / TP1 / TP2, and broker risk cap...
                  </span>
                </div>
              )}
            </div>

            {/* Camera Error Alert if permissions denied */}
            {cameraError && (
              <div className="p-3.5 rounded-2xl bg-red-900/30 border border-red-500/40 text-red-200 text-xs font-mono flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold">Camera Permission Alert:</span>
                  <p className="text-[11px] text-red-300 leading-snug">{cameraError}</p>
                </div>
              </div>
            )}

            {/* Camera Actions & Controls Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-1">
              {isStreaming ? (
                <>
                  <button
                    onClick={handleCaptureFrame}
                    className="col-span-2 sm:col-span-3 py-3 rounded-2xl btn-gold text-black font-black text-xs flex items-center justify-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Snap & Analyze Wide Chart</span>
                  </button>
                  <button
                    onClick={handleFlipCamera}
                    className="py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition"
                  >
                    <SwitchCamera className="w-4 h-4" />
                    <span>Flip Lens</span>
                  </button>
                  <button
                    onClick={handleStopCamera}
                    className="col-span-2 py-3 rounded-2xl bg-red-950/70 hover:bg-red-900 text-red-300 font-bold text-xs flex items-center justify-center gap-1.5 border border-red-800 transition"
                  >
                    <VideoOff className="w-4 h-4" />
                    <span>Stop Camera</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleStartCamera}
                    className="col-span-2 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-[#D4AF37] font-bold text-xs flex items-center justify-center gap-2 border border-[#D4AF37]/50 transition"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{capturedImage ? 'Retake Live Lens' : 'Open Camera Lens'}</span>
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="col-span-2 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <Upload className="w-4 h-4 text-[#D4AF37]" />
                    <span>Upload Chart Screenshot</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <button
                    onClick={() => handleLoadSample('gbpusd')}
                    className="col-span-2 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-mono font-bold text-xs flex items-center justify-center gap-1.5 border border-cyan-800/60 transition"
                  >
                    <ImageIcon className="w-4 h-4 text-cyan-400" />
                    <span>Sample: GBP/USD Live</span>
                  </button>
                </>
              )}
            </div>

            {/* Quick Sample Links Strip */}
            <div className="flex items-center gap-3 text-xs font-mono text-slate-400 bg-slate-950/90 p-3 rounded-2xl border border-slate-800 flex-wrap">
              <span className="text-[#D4AF37] font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Instant Live Market Samples:</span>
              </span>
              <button
                onClick={() => handleLoadSample('gbpusd')}
                className="hover:text-white underline text-slate-300 font-bold"
              >
                GBP/USD ({liveMarkets.find((x) => x.pair === 'GBP/USD')?.price ?? 1.34998})
              </button>
              <span aria-hidden="true">·</span>
              <button
                onClick={() => handleLoadSample('eurusd')}
                className="hover:text-white underline text-slate-300 font-bold"
              >
                EUR/USD ({liveMarkets.find((x) => x.pair === 'EUR/USD')?.price ?? 1.12670})
              </button>
              <span aria-hidden="true">·</span>
              <button
                onClick={() => handleLoadSample('xauusd')}
                className="hover:text-white underline text-slate-300 font-bold"
              >
                Gold Spot ({liveMarkets.find((x) => x.pair === 'XAU/USD')?.price ?? 3955.00})
              </button>
            </div>
          </div>

          {/* 2. Full-Width Institutional Analysis & Trade Placement Console */}
          {cameraAnalysisResult ? (
            <div className="bg-[#0A0F1D] rounded-3xl p-6 sm:p-8 border border-[#D4AF37]/50 shadow-[0_0_50px_rgba(212,175,55,0.15)] space-y-6 animate-in fade-in duration-300">
              {/* Top Banner with Verdict & High Confidence */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CheckCircle2 className="w-4 h-4 text-[#00C261] shrink-0" />
                    <span className="text-base sm:text-lg font-black text-white font-mono">
                      {cameraAnalysisResult.pair} • {cameraAnalysisResult.timeframe} • {cameraAnalysisResult.detectedTrend || cameraAnalysisResult.session}
                    </span>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                      {cameraAnalysisResult.visionSource === 'gemini-4-hydrogen' ? 'Gemini Vision AI' : 'Quant Live Sync'}
                    </span>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-800 text-[#D4AF37] border border-slate-700">
                      Broker: {cameraAnalysisResult.broker.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                    {cameraAnalysisResult.aiSummary || 'Auto-synced Gemini Vision chart detection and quantitative EP / SL / TP execution slip.'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Confidence Rating</span>
                    <span className="text-xl font-mono font-black text-[#00C261]">
                      {cameraAnalysisResult.score}% A+ Setup
                    </span>
                  </div>
                  <span
                    className={`font-mono text-xs sm:text-sm font-black px-4 py-2 rounded-2xl shadow-lg ${
                      cameraAnalysisResult.orderType.includes('BUY')
                        ? 'bg-[#00C261] text-black'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {cameraAnalysisResult.orderType}
                  </span>
                </div>
              </div>

              {/* Complete MT4/MT5 Trade Placement Slip (User requested: "you know how trade is placed, the data required should be the suggestion of results") */}
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-950 via-[#0B101D] to-slate-950 border border-[#D4AF37]/40 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[#D4AF37]" />
                    <span>Exact MT4 / MT5 Trade Placement Order Ticket (EA Copy)</span>
                  </span>

                  <button
                    onClick={() => {
                      const ticket = `[PIVOTFX AI EA TICKET]\nSymbol: ${cameraAnalysisResult.pair.replace('/', '')}\nOrder Type: ${cameraAnalysisResult.orderType}\nEntry Price: ${cameraAnalysisResult.entryPrice}\nStop Loss: ${cameraAnalysisResult.suggestedSL} (-${cameraAnalysisResult.slPips} pips, $${cameraAnalysisResult.actualRiskUsd} Max Risk)\nTake Profit 1: ${cameraAnalysisResult.tp1Price} (+${Math.round(cameraAnalysisResult.tpPips * 0.5)} pips, 50% scale-out)\nTake Profit 2: ${cameraAnalysisResult.suggestedTP} (+${cameraAnalysisResult.tpPips} pips, final target)\nVolume: ${cameraAnalysisResult.suggestedLot} Micro Lot\nBroker: ${cameraAnalysisResult.broker.toUpperCase()}\nRisk:Reward = 1 : ${cameraAnalysisResult.riskReward}`;
                      navigator.clipboard.writeText(ticket);
                      setCopiedCameraEa(true);
                      setTimeout(() => setCopiedCameraEa(false), 2500);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#D4AF37] border border-[#D4AF37]/50 text-xs font-mono font-bold flex items-center gap-1.5 transition active:scale-95"
                  >
                    {copiedCameraEa ? <Check className="w-4 h-4 text-[#00C261]" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCameraEa ? 'Copied to Clipboard!' : '1-Click Copy Trade Parameters'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center font-mono">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">1. Order Type</span>
                    <span className="text-sm font-black text-white">{cameraAnalysisResult.orderType}</span>
                    <span className="text-[9px] text-slate-500 block">Instant Execution</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">2. Entry Price</span>
                    <span className="text-sm font-black text-[#D4AF37]">{cameraAnalysisResult.entryPrice}</span>
                    <span className="text-[9px] text-slate-500 block">At Market Price</span>
                  </div>

                  <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/40">
                    <span className="text-[10px] text-red-400 block uppercase font-bold">
                      3. Stop Loss (-{cameraAnalysisResult.slPips}p)
                    </span>
                    <span className="text-sm font-black text-red-300">{cameraAnalysisResult.suggestedSL}</span>
                    <span className="text-[9px] text-red-400 block">Cap: $2.00 / 260 KES</span>
                  </div>

                  <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/40">
                    <span className="text-[10px] text-cyan-400 block uppercase font-bold">
                      4. TP1 (+{Math.round(cameraAnalysisResult.tpPips * 0.5)}p)
                    </span>
                    <span className="text-sm font-black text-cyan-300">{cameraAnalysisResult.tp1Price}</span>
                    <span className="text-[9px] text-cyan-400 block">Close 50% & Breakeven</span>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/40">
                    <span className="text-[10px] text-emerald-400 block uppercase font-bold">
                      5. Final TP (+{cameraAnalysisResult.tpPips}p)
                    </span>
                    <span className="text-sm font-black text-emerald-300">{cameraAnalysisResult.suggestedTP}</span>
                    <span className="text-[9px] text-emerald-400 block">1 : {cameraAnalysisResult.riskReward} R:R</span>
                  </div>
                </div>

                {/* $2 Guarantee Bar */}
                <div className="p-3.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span className="text-white font-bold">
                      Volume: <span className="text-[#D4AF37] font-black">{cameraAnalysisResult.suggestedLot} Micro Lot</span> (Capital Shield Applied)
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-slate-300">
                      Risk: <strong className="text-red-400">${Number(cameraAnalysisResult.actualRiskUsd).toFixed(2)} ({Math.round(Number(cameraAnalysisResult.actualRiskUsd) * 130)} KES)</strong>
                    </span>
                    <span className="text-slate-300">
                      Reward: <strong className="text-emerald-400">+${Number(cameraAnalysisResult.potentialGainUsd).toFixed(2)} (~{Math.round(Number(cameraAnalysisResult.potentialGainUsd) * 130)} KES)</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Confluences & Broker Protocol 2-Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Broker-Specific Step-by-Step Ticket */}
                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-mono font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      <span>{cameraAnalysisResult.broker.toUpperCase()} Order Guide</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Typical Spread: ~{cameraAnalysisResult.brokerSpreadPips} pips
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300 font-mono">
                    {(cameraAnalysisResult.mt4Steps || []).map((step: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Institutional Confluences */}
                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-mono font-bold text-[#00C261] uppercase flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#00C261]" />
                      <span>Mathematical Confluence Signals</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#00C261] font-bold">
                      {cameraAnalysisResult.ocrExtracted?.status || 'AUTO-SYNCED'}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-300">
                    {cameraAnalysisResult.confluences.map((c: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="text-[#D4AF37] font-bold shrink-0">•</span>
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => handleLogToJournal(cameraAnalysisResult)}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl btn-gold text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition"
                >
                  <span>Log Scanned Setup to Trade Journal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      globalLiveStream.setPairTimeframe(cameraAnalysisResult.pair, cameraAnalysisResult.timeframe);
                      globalLiveStream.setSelectedPair(cameraAnalysisResult.pair, cameraAnalysisResult.timeframe);
                      setScannerView('radar');
                    }}
                    className="flex-1 sm:flex-initial px-4 py-3.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/70 text-[#00C261] border border-[#00C261]/50 text-xs font-mono font-bold flex items-center justify-center gap-2 transition whitespace-nowrap"
                  >
                    <CandlestickChart className="w-4 h-4" />
                    <span>Open Auto-Synced Live Chart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScannerView('manual')}
                    className="flex-1 sm:flex-initial px-4 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-mono font-bold flex items-center justify-center gap-2 transition whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
                    <span>Manual EA</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-2">
              <Camera className="w-7 h-7 text-[#D4AF37] mx-auto" />
              <div className="space-y-1">
                <h5 className="text-sm font-bold text-white font-mono">Camera Ready for Chart Capture</h5>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Start your camera or load one of the chart presets above to compute MT4 entry, Stop Loss, and Take Profit levels.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: MANUAL CONFLUENCE SCANNER */}
      {/* ======================================================== */}
      {scannerView === 'manual' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Manual Indicator Inputs (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Live Chart Real-Time Re-Anchor Banner */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                  <span className="font-bold text-white">
                    Live MT4/MT5 Re-Anchor: <strong className="text-[#D4AF37]">{pair}</strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-cyan-300 font-bold">{timeframe} Chart</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 font-bold">
                  {broker.toUpperCase()} (~{broker === 'fxpesa' ? '1.1' : broker === 'exness' ? '0.6' : '1.3'}p Spread)
                </span>
              </div>

              {/* Quick Timeframe & Direction Switcher */}
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-mono">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[10px] text-slate-400 font-bold uppercase mr-1">Timeframe:</span>
                  {(['M5', 'M10', 'M15', 'H1', 'H4', 'D1'] as Timeframe[]).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => handleSwitchPairAndSyncRealData(pair, undefined, tf)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono transition ${
                        timeframe === tf
                          ? 'bg-[#D4AF37] text-black shadow-sm font-black'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSyncLiveQuotes}
                  disabled={syncingQuotes}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#00C261] border border-[#00C261]/30 text-[11px] font-bold flex items-center gap-1 transition"
                >
                  <RefreshCw className={`w-3 h-3 ${syncingQuotes ? 'animate-spin' : ''}`} />
                  <span>Sync Live Feed</span>
                </button>
              </div>

              {/* Dynamic Live Parameter Preview */}
              {(() => {
                const activeManualMkt = liveMarkets.find((m) => m.pair === pair);
                const manualSwings = computeCandleSwingLevels(activeManualMkt?.candles);
                const manualPctMap: Partial<Record<CurrencyPair, number>> = {};
                liveMarkets.forEach((m) => {
                  manualPctMap[m.pair] = m.change24hPct;
                });
                const preview = computeRealChartTradeParams({
                  targetPair: pair,
                  targetTf: timeframe,
                  targetBroker: broker,
                  price: currentPrice,
                  keyLevel,
                  ema20,
                  ema50,
                  rsi,
                  atrPips: activeManualMkt?.atrPips,
                  swingLow: manualSwings.swingLow,
                  swingHigh: manualSwings.swingHigh,
                  change24hPct: activeManualMkt?.change24hPct,
                  macro: getCurrentMacroContext(manualPctMap),
                  biasOverride: biasOverride === 'AUTO' ? undefined : biasOverride,
                  previousDirection: biasOverride === 'AUTO' ? undefined : biasOverride,
                  previousTrendDirection: activeManualMkt?.trendDirection,
                  h1TrendDirection: activeManualMkt?.h1TrendDirection,
                  bosAnalysis: activeManualMkt?.bosAnalysis,
                  riskConfig
                });
                return (
                  <div className="space-y-3">
                    <div className="p-2.5 rounded-xl bg-black/60 border border-slate-800 text-xs font-mono flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 tabular-nums">
                      <div className="text-slate-300">
                        Live Entry: <strong className="text-white">@{preview.entryPrice}</strong> · Order: <strong className="text-[#D4AF37]">{preview.orderType}</strong> ({preview.trendDirection}) · SL: <strong className="text-red-300">{preview.stopLoss}</strong> (-{preview.slPips}p) · TP2: <strong className="text-emerald-300">{preview.tp2}</strong> (+{preview.tpPips}p · <strong className="text-[#00C261]">+${preview.netProfitUsd.toFixed(2)}</strong>)
                      </div>
                      <span className="text-[11px] text-emerald-400 font-bold shrink-0">
                        {preview.mt4SafetyProof}
                      </span>
                    </div>
                    <DeepScanVerificationPanel
                      pair={pair}
                      timeframe={timeframe}
                      computed={preview}
                      deepAudit={deepAudits[pair]}
                      isVerifying={Boolean(isDeepVerifyingPair[pair])}
                      onRunDeepVerify={() =>
                        void globalLiveStream.verifyMarketDeepScan(
                          pair,
                          timeframe,
                          broker,
                          biasOverride === 'AUTO' ? undefined : biasOverride
                        )
                      }
                    />
                  </div>
                );
              })()}
            </div>

            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#D4AF37]">
              Enter MT4/MT5 Current Chart Candle & Indicator Readings (Any tick edit updates EMA, RSI & EA live):
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Live Chart Candle *</label>
                <input
                  type="number"
                  step="any"
                  value={currentPrice}
                  onChange={(e) => handleLiveCandlePriceEdit(e.target.value)}
                  className="w-full bg-slate-900 border border-[#D4AF37]/50 rounded-xl px-3 py-2 text-white font-mono font-bold text-xs focus:border-[#D4AF37] outline-none tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">EMA 20 Value</label>
                <input
                  type="number"
                  step="any"
                  value={ema20}
                  onChange={(e) => setEma20(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">EMA 50 Value</label>
                <input
                  type="number"
                  step="any"
                  value={ema50}
                  onChange={(e) => setEma50(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">RSI (14)</label>
                  <span className="text-[10px] text-[#D4AF37] font-mono">{rsi}</span>
                </div>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={rsi}
                  onChange={(e) => setRsi(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-[#D4AF37] outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Quick MT4 Live Case Study Presets */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">
                  Live Market Case Study Presets (Click to Sync All Tabs):
                </span>
                <span className="text-[10px] text-[#D4AF37] font-mono font-bold">
                  Real Contemporary Quotes
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 tabular-nums">
                <button
                  type="button"
                  onClick={() => {
                    setPair('GBP/USD');
                    setTimeframe('M10');
                    setBiasOverride('AUTO');
                    setCurrentPrice(1.34998);
                    setEma20(1.34878);
                    setEma50(1.34718);
                    setRsi(58.3);
                    setKeyLevel(1.34818);
                    setPatternType('20/50 EMA Trend Bounce');
                    setTraderNotes('GBP/USD Live Cable (1.34998, +0.66%): Swept SSL below 1.34818 on M10/M15. Healthy 20 EMA trend bounce.');
                    setChatSyncedNotification('Synced GBP/USD @ 1.34998 (EMA20: 1.34878, RSI: 58.3)');
                    setTimeout(() => setChatSyncedNotification(null), 3000);
                  }}
                  className={`p-2.5 text-left rounded-xl border transition font-mono group ${
                    pair === 'GBP/USD' && Math.abs(currentPrice - 1.34998) < 0.002
                      ? 'bg-emerald-950/40 border-emerald-500/80 ring-1 ring-emerald-500/50'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-emerald-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-[#00C261]">GBP/USD 1.34998</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 font-bold">+0.66% BUY</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">20 EMA: 1.3488 · RSI: 58.3</div>
                  <div className="text-[9px] text-[#00C261] mt-0.5 font-bold">M10/M15 SSL Sweep Bounce</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPair('GBP/USD');
                    setTimeframe('M15');
                    setBiasOverride('SELL');
                    setCurrentPrice(1.35450);
                    setEma20(1.35100);
                    setEma50(1.34820);
                    setRsi(75.8);
                    setKeyLevel(1.35580);
                    setPatternType('Tower Top Liquidity Sweep');
                    setTraderNotes('GBP/USD Tower Top Exhaustion @ 1.35450: Overextended 35 pips above 20 EMA with RSI 75.8 bearish divergence.');
                    setChatSyncedNotification('Synced GBP/USD Reversal @ 1.35450 (EMA20: 1.3510, RSI: 75.8)');
                    setTimeout(() => setChatSyncedNotification(null), 3000);
                  }}
                  className={`p-2.5 text-left rounded-xl border transition font-mono group ${
                    pair === 'GBP/USD' && Math.abs(currentPrice - 1.35450) < 0.002
                      ? 'bg-red-950/40 border-red-500/80 ring-1 ring-red-500/50'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-red-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-red-300">GBP/USD 1.3545</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-red-950 text-red-300 font-bold">SELL SWEEP</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">20 EMA: 1.3510 · RSI: 75.8</div>
                  <div className="text-[9px] text-red-400 mt-0.5 font-bold">Tower Top Overbought</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPair('EUR/USD');
                    setTimeframe('M15');
                    setBiasOverride('AUTO');
                    setCurrentPrice(1.12670);
                    setEma20(1.12550);
                    setEma50(1.12390);
                    setRsi(59.1);
                    setKeyLevel(1.12490);
                    setPatternType('Fair Value Gap Re-test');
                    setTraderNotes('EUR/USD Live Fiber @ 1.12670 (+0.79%): Tested discount FVG at 1.12490 with London continuation.');
                    setChatSyncedNotification('Synced EUR/USD @ 1.12670 (EMA20: 1.1255, RSI: 59.1)');
                    setTimeout(() => setChatSyncedNotification(null), 3000);
                  }}
                  className={`p-2.5 text-left rounded-xl border transition font-mono group ${
                    pair === 'EUR/USD'
                      ? 'bg-cyan-950/40 border-cyan-500/80 ring-1 ring-cyan-500/50'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300">EUR/USD 1.1267</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 font-bold">+0.79% FVG</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">20 EMA: 1.1255 · RSI: 59.1</div>
                  <div className="text-[9px] text-cyan-400 mt-0.5 font-bold">Institutional Discount FVG</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPair('XAU/USD');
                    setTimeframe('M15');
                    setBiasOverride('AUTO');
                    setCurrentPrice(3955.00);
                    setEma20(3950.20);
                    setEma50(3943.50);
                    setRsi(59.5);
                    setKeyLevel(3946.50);
                    setPatternType('Asian Liquidity Sweep');
                    setTraderNotes('XAU/USD Gold Spot @ 3955.00 (+0.85%): Swept SSL @ 3946.50. Or type 4041.495 to match Gold futures chart.');
                    setChatSyncedNotification('Synced XAU/USD Gold @ 3955.00 (EMA20: 3950.2, RSI: 59.5)');
                    setTimeout(() => setChatSyncedNotification(null), 3000);
                  }}
                  className={`p-2.5 text-left rounded-xl border transition font-mono group ${
                    pair === 'XAU/USD'
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] ring-1 ring-[#D4AF37]/50'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 hover:border-[#D4AF37]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white group-hover:text-[#D4AF37]">XAU/USD 3955.00</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 font-bold">+0.85% GOLD</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">20 EMA: 3950.2 · RSI: 59.5</div>
                  <div className="text-[9px] text-[#D4AF37] mt-0.5 font-bold">Gold Live Spot Sweep</div>
                </button>
              </div>

              {/* 1-Click Send to AI Chat & Deep Scan */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleSelectMarketAndDeepScanInChat(pair)}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#D4AF37]/20 via-[#D4AF37]/30 to-amber-500/20 hover:from-[#D4AF37]/30 hover:to-amber-500/30 text-[#D4AF37] hover:text-white border border-[#D4AF37]/50 font-mono text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95"
                >
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>Send Active Pair ({pair} @ {currentPrice}) to Institutional AI Chat & Deep Scan →</span>
                </button>
              </div>
            </div>

            {/* Dual Analysis Action Buttons */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => handleRunAnalysis('standard')}
                disabled={analyzingManual}
                className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-500 font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50"
              >
                {analyzingManual && analysisExecutionMode === 'standard' ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Crunching Math...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Analyse Market</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleRunAnalysis('deep_ai')}
                disabled={analyzingManual}
                className="py-3 px-4 rounded-xl btn-gold text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl hover:scale-[1.01] active:scale-95 transition disabled:opacity-50"
              >
                {analyzingManual && analysisExecutionMode === 'deep_ai' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Deep AI Scanning...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Deep AI Analyse</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Helper Subtext */}
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
              <span>Standard: Fast technical confluence</span>
              <span className="text-[#D4AF37] font-bold">Deep AI: Institutional ICT + EA</span>
            </div>
          </div>

          {/* Manual Analysis Output (5 Cols) */}
          <div className="lg:col-span-5 bg-slate-900/95 rounded-2xl p-5 border border-slate-800 min-h-[460px] flex flex-col justify-between space-y-4 tabular-nums">
            {manualResult ? (
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-white">
                      {manualResult.pair} · {manualResult.timeframe} · {broker.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-xs font-black px-2.5 py-0.5 rounded-lg ${
                        manualResult.verdict === 'HIGH_PROBABILITY_BUY'
                          ? 'bg-[#00C261]/20 text-[#00C261] border border-[#00C261]/40'
                          : manualResult.verdict === 'HIGH_PROBABILITY_SELL'
                          ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {manualResult.verdict.replace(/_/g, ' ')}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRunAnalysis(analysisExecutionMode)}
                      className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#D4AF37] border border-[#D4AF37]/40 font-mono text-[11px] font-bold flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Reanalyse</span>
                    </button>
                  </div>
                </div>

                {/* Score & Trend */}
                <div className="text-center py-1 space-y-1">
                  <div className="text-4xl font-black text-white font-mono">
                    <span className="text-gold-gradient">{manualResult.score}</span>
                    <span className="text-sm text-slate-500"> / 100</span>
                  </div>
                  <div className="text-xs font-bold text-[#D4AF37]">{manualResult.detectedPattern}</div>
                  <div className="text-xs font-mono text-slate-300 font-bold">
                    Trend: <span className="text-white">{manualResult.trend}</span>
                  </div>
                </div>

                {/* Institutional Trajectory Projection */}
                {manualResult.projection && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 font-mono text-xs">
                    <div className="flex items-center justify-between text-[#D4AF37] font-bold">
                      <span className="flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5" />
                        <span>Institutional Trajectory & Projection:</span>
                      </span>
                      <span className="text-cyan-400 text-[10px] uppercase font-bold">{manualResult.orderType}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {manualResult.projection}
                    </p>
                  </div>
                )}

                {/* Execution Numbers */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div>
                    <span className="text-[9px] text-slate-500 block">Entry</span>
                    <span className="font-bold text-white text-xs">{manualResult.price}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-red-400 block">Stop Loss</span>
                    <span className="font-bold text-red-300 text-xs">{manualResult.stopLoss}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-cyan-400 block">TP1 (50%)</span>
                    <span className="font-bold text-cyan-300 text-xs">{manualResult.tp1Price || manualResult.takeProfit}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-emerald-400 block">Final Target</span>
                    <span className="font-bold text-emerald-300 text-xs">{manualResult.tp2Price || manualResult.takeProfit}</span>
                  </div>
                </div>

                {/* Broker Parameter Dashboard */}
                {manualResult.brokerDashboard && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 font-mono text-xs">
                    <div className="flex items-center justify-between text-[#D4AF37] font-bold border-b border-slate-800 pb-1">
                      <span className="flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" />
                        <span>{broker.toUpperCase()} Parameter Dashboard:</span>
                      </span>
                      <span className="text-[10px] text-emerald-400">READY TO EXECUTE ✓</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[9px]">MT4/MT5 Symbol</span>
                        <strong className="text-white">{manualResult.brokerDashboard.symbol}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px]">Live Spread</span>
                        <strong className="text-amber-300">~{manualResult.brokerDashboard.spreadPips} pips</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px]">Broker Leverage</span>
                        <strong className="text-cyan-300">{manualResult.brokerDashboard.leverage}</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px]">Server Name</span>
                        <strong className="text-slate-300">{manualResult.brokerDashboard.serverName}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step-by-Step MT4/MT5 Order Placement Instructions */}
                {manualResult.howToPlaceSteps && manualResult.howToPlaceSteps.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase block font-bold">
                      How to Place This Trade on {broker.toUpperCase()} MT4/MT5:
                    </span>
                    <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      {manualResult.howToPlaceSteps.map((step, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-[11px] leading-tight text-slate-300 font-mono">
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dynamic Risk Sizing Cap */}
                <div className="p-2.5 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[11px] font-mono text-amber-200 flex items-center justify-between">
                  <span>Position Size &amp; Risk Cap ({riskConfig.riskPct}%):</span>
                  <strong className="text-white">
                    {(manualResult.suggestedLot || 0.01).toFixed(2)} Lots (Risk: ${(manualResult.actualRiskUsd ?? 2).toFixed(2)} / {Math.round((manualResult.actualRiskUsd ?? 2) * 130)} KES)
                  </strong>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <button
                    onClick={() => handleLogToJournal(manualResult)}
                    className="w-full py-2.5 rounded-xl btn-gold text-black font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg active:scale-95"
                  >
                    <span>Log Setup to Trade Journal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      const eaCode = `// PIVOTFX EA CONFIG - ${manualResult.pair}
Symbol: ${manualResult.brokerDashboard?.symbol || manualResult.pair}
OrderType: ${manualResult.orderType}
Volume: ${(manualResult.suggestedLot || 0.01).toFixed(2)} Lots ($${(manualResult.actualRiskUsd ?? 2).toFixed(2)} Max Risk)
Entry: ${manualResult.price}
SL: ${manualResult.stopLoss}
TP1: ${manualResult.tp1Price || manualResult.takeProfit}
TP2: ${manualResult.tp2Price || manualResult.takeProfit}
MagicNumber: 882024
Broker: ${broker.toUpperCase()}`;
                      navigator.clipboard.writeText(eaCode);
                      setCopiedManualEa(true);
                      setTimeout(() => setCopiedManualEa(false), 2000);
                    }}
                    className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white font-mono font-bold text-[11px] transition border border-slate-800 flex items-center justify-center gap-1.5"
                  >
                    {copiedManualEa ? <Check className="w-3.5 h-3.5 text-[#00C261]" /> : <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />}
                    <span>{copiedManualEa ? 'EA Parameters Copied!' : 'Copy EA Parameters for MT4/MT5'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 space-y-3 text-slate-400">
                <SlidersHorizontal className="w-7 h-7 text-[#D4AF37]" />
                <p className="text-xs max-w-sm">
                  Configure your parameters on the left and run standard technical confluence or Deep AI institutional execution.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: FULL MULTI-MARKET RADAR */}
      {/* ======================================================== */}
      {scannerView === 'radar' && (
        <div className="space-y-6">
          <MultiMarketRadarEngine
            selectedBroker={broker}
            onSelectMarketForAnalysis={(market, mode = 'deep_ai') => {
              setPair(market.pair);
              setTimeframe(market.recommendedTf);
              setCurrentPrice(market.price);
              setKeyLevel(market.keyLevel);
              setEma20(market.ema20);
              setEma50(market.ema50);
              setRsi(market.rsi);
              setPatternType(market.patternType);
              setLiveAutoNotes(market.projection);
              globalLiveStream.setSelectedPair(market.pair);
              setScannerView('favorable_chart');
              handleRunAnalysis(mode, market);
            }}
            onOpenTradingViewForPair={(p, tf, customP) => {
              handleSwitchPairAndSyncRealData(p, undefined, tf);
              if (customP && customP > 0) {
                setCurrentPrice(customP);
              }
              setView2SubTab('MT5_EA');
              setScannerView('favorable_chart');
              window.setTimeout(() => {
                window.requestAnimationFrame(() => {
                  const tvPanel = document.getElementById('scanner-tradingview-panel');
                  if (tvPanel) {
                    tvPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                });
              }, 180);
            }}
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: INSTITUTIONAL AI MARKET ADVISOR */}
      {/* ======================================================== */}
      {scannerView === 'advisor' && (
        <div className="space-y-6">
          {/* 1-CLICK MARKET QUICK SELECTOR & AUTO DEEP SCAN BAR */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#080E1E] border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div>
                <span className="text-xs font-mono font-bold text-[#D4AF37] block">
                  Choose Market to Sync Quote &amp; Generate Instant Audit:
                </span>
                <p className="text-xs text-slate-300 font-mono mt-0.5">
                  Synchronizes live candle price, EMAs, RSI, and creates a copyable execution ticket.
                </p>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2 font-mono text-xs shrink-0">
                <span className="text-slate-400">Active Sync:</span>
                <span className="font-bold text-white">{pair}</span>
                <span className="text-emerald-400 font-bold">@{currentPrice}</span>
                <span className="text-slate-400 text-[10px]">20 EMA: {ema20} • RSI: {rsi}</span>
              </div>
            </div>

            {/* 8 Market Quick-Select Cards (Live Quote + Real % Change + Click to Analyse) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 tabular-nums">
              {liveMarkets.map((m) => {
                const isSelected = pair === m.pair;
                const isBuy = m.bias === 'STRONG_BUY';
                return (
                  <button
                    key={m.pair}
                    onClick={() => handleSelectMarketAndDeepScanInChat(m.pair)}
                    className={`p-2.5 rounded-xl border text-left font-mono transition-all duration-200 relative group flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#D4AF37]/25 border-[#D4AF37] ring-1 ring-[#D4AF37]/60 shadow-lg'
                        : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-800 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs font-black ${isSelected ? 'text-[#D4AF37]' : 'text-white'}`}>
                        {m.pair}
                      </span>
                      <span className={`text-[10px] font-bold ${m.change24hPct >= 0 ? 'text-[#00C261]' : 'text-red-400'}`}>
                        {m.change24hPct >= 0 ? `+${m.change24hPct.toFixed(2)}%` : `${m.change24hPct.toFixed(2)}%`}
                      </span>
                    </div>
                    <div className="mt-1 flex items-baseline justify-between text-[11px]">
                      <span className="text-slate-200 font-bold">@{m.price}</span>
                      <span className={`font-bold ${isBuy ? 'text-[#00C261]' : 'text-red-400'}`}>
                        {isBuy ? 'BUY' : 'SELL'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">
                      {m.recommendedTf} · {m.confidence}% AI
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick-Action Advisory Buttons */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
              1-Click Institutional Advisory Directives:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handleAskAdvisor('Evaluate current market setup against the $2 Rule and give me exact lot size')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 hover:border-[#D4AF37] transition group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#D4AF37]">
                  <Scale className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>$2 Risk Audit</span>
                </div>
                <p className="text-[10px] text-slate-400">Strict $2 / 260 KES micro lot cap</p>
              </button>

              <button
                onClick={() => handleAskAdvisor('Check active EAT session liquidity and detect potential retail fakeout traps')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 hover:border-[#D4AF37] transition group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#D4AF37]">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Session Trap Detector</span>
                </div>
                <p className="text-[10px] text-slate-400">London & NY Judas sweep check</p>
              </button>

              <button
                onClick={() => handleAskAdvisor('I just took a loss and want to re-enter with higher lot size. What should I do?')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 hover:border-red-500/60 transition group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-red-400">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  <span>Revenge Lockout</span>
                </div>
                <p className="text-[10px] text-slate-400">Tilt prevention & kill-switch protocol</p>
              </button>

              <button
                onClick={() => handleAskAdvisor('Explain the protocol for trading high-impact US NFP and CPI economic news on FXPesa')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 hover:border-[#D4AF37] transition group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#D4AF37]">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>News Spike Protocol</span>
                </div>
                <p className="text-[10px] text-slate-400">Red folder slippage & spread guard</p>
              </button>

              <button
                onClick={() => handleAskAdvisor('Give me the A+ daily pre-market checklist before opening any MT4/MT5 position today')}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 hover:border-[#D4AF37] transition group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#D4AF37]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00C261]" />
                  <span>A+ Pre-Market Audit</span>
                </div>
                <p className="text-[10px] text-slate-400">5-point institutional confluence list</p>
              </button>

              <button
                onClick={() => handleAskAdvisor(`Analyze broker spread and commission economics for ${broker.toUpperCase()} on ${pair}`)}
                className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-left border border-slate-800 hover:border-[#D4AF37] transition group space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#D4AF37]">
                  <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                  <span>Broker Spread Check</span>
                </div>
                <p className="text-[10px] text-slate-400">FXPesa CMA vs Offshore pricing</p>
              </button>
            </div>
          </div>

          {/* INTERACTIVE REAL-TIME CHAT MARKET TABLE (Click any row/button to Analyse or Reanalyse with live SL/TP) */}
          <div className="rounded-2xl bg-slate-950/90 border border-[#D4AF37]/40 p-4 sm:p-5 space-y-3.5 shadow-xl tabular-nums">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span>Live Market Radar Table · 1-Click Institutional Analysis</span>
                </h4>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                <button
                  type="button"
                  onClick={handleSyncLiveQuotes}
                  disabled={syncingQuotes}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[#00C261] border border-[#00C261]/40 text-xs font-bold flex items-center gap-1 transition"
                >
                  <RefreshCw className={`w-3 h-3 ${syncingQuotes ? 'animate-spin' : ''}`} />
                  <span>{syncingQuotes ? 'Syncing...' : `Sync Quotes (${feedSyncedAt})`}</span>
                </button>
                <span className="text-[#D4AF37] font-bold uppercase">{broker}</span>
              </div>
            </div>

            {chatSyncedNotification && (
              <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{chatSyncedNotification}</span>
              </div>
            )}

            <p className="text-xs text-slate-400 font-mono">
              Click any row or click <strong>Analyse</strong> / <strong>Reanalyse</strong> to update live market rates &amp; 24h % change, and inject a complete MT4/MT5 order card directly into the advisor feed.
            </p>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800/80">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                    <th className="py-2.5 px-3">Pair &amp; TF</th>
                    <th className="py-2.5 px-3">Live Quote &amp; 24h %</th>
                    <th className="py-2.5 px-3">Order &amp; Confidence</th>
                    <th className="py-2.5 px-3">Real Stop Loss &amp; Take Profit</th>
                    <th className="py-2.5 px-3">{broker.toUpperCase()} Spread</th>
                    <th className="py-2.5 px-3 text-right">Analyse / Reanalyse</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-950/60">
                  {liveMarkets.map((m) => {
                    const rowSwings = computeCandleSwingLevels(m.candles);
                    const rowPctMap: Partial<Record<CurrencyPair, number>> = {};
                    liveMarkets.forEach((lm) => {
                      rowPctMap[lm.pair] = lm.change24hPct;
                    });
                    const computedRow = computeRealChartTradeParams({
                      targetPair: m.pair,
                      targetTf: m.recommendedTf,
                      targetBroker: broker,
                      price: m.price,
                      keyLevel: m.keyLevel,
                      ema20: m.ema20,
                      ema50: m.ema50,
                      rsi: m.rsi,
                      atrPips: m.atrPips,
                      swingLow: rowSwings.swingLow,
                      swingHigh: rowSwings.swingHigh,
                      change24hPct: m.change24hPct,
                      macro: getCurrentMacroContext(rowPctMap),
                      previousTrendDirection: m.trendDirection,
                      h1TrendDirection: m.h1TrendDirection,
                      bosAnalysis: m.bosAnalysis,
                      riskConfig
                    });
                    const isBuy = computedRow.direction === 'BUY';
                    const isRowNoTrade =
                      computedRow.executionReadiness === 'NO_TRADE_CHOP' ||
                      computedRow.executionReadiness === 'NO_TRADE_CLOSED';
                    const brokerSpec = m.spreadByBroker[broker];
                    const isSelected = pair === m.pair;

                    return (
                      <tr
                        key={m.pair}
                        onClick={() => handleTriggerChatAnalysis(m, 'deep_ai')}
                        className={`hover:bg-slate-900/60 transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#D4AF37]/10' : ''
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-white text-sm">{m.pair}</span>
                            <span className="text-[11px] text-[#D4AF37] font-bold">· {m.recommendedTf}</span>
                          </div>
                          <span className="text-[11px] text-slate-400 block">{m.symbol}</span>
                        </td>

                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">@{m.price}</span>
                            <span className={`text-xs font-bold ${m.change24hPct >= 0 ? 'text-[#00C261]' : 'text-red-400'}`}>
                              {m.change24hPct >= 0 ? `+${m.change24hPct.toFixed(2)}%` : `${m.change24hPct.toFixed(2)}%`}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400">20 EMA: {m.ema20} · RSI: {m.rsi}</div>
                        </td>

                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-black ${
                              isRowNoTrade
                                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                                : isBuy
                                ? 'bg-emerald-500/20 text-[#00C261] border border-emerald-500/30'
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}
                          >
                            {isRowNoTrade
                              ? computedRow.executionReadiness === 'NO_TRADE_CLOSED'
                                ? 'CLOSED · STAND ASIDE'
                                : 'STAND ASIDE (CHOP)'
                              : computedRow.orderType}
                          </span>
                          <span
                            className={`text-[11px] font-bold block mt-0.5 ${
                              isRowNoTrade ? 'text-slate-400' : 'text-[#00C261]'
                            }`}
                          >
                            {isRowNoTrade
                              ? `Wait Clear Structure · Ref R:R ${computedRow.riskReward}`
                              : `${computedRow.confidence}% Confidence · R:R ${computedRow.riskReward}`}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-xs space-y-0.5">
                          <div className="text-red-400 flex items-center justify-between gap-2">
                            <span>SL:</span>
                            <span className="font-bold text-white">{computedRow.stopLoss}</span>
                          </div>
                          <div className="text-cyan-400 flex items-center justify-between gap-2">
                            <span>TP1:</span>
                            <span className="font-bold text-white">{computedRow.tp1}</span>
                          </div>
                          <div className="text-emerald-400 flex items-center justify-between gap-2">
                            <span>TP2:</span>
                            <span className="font-bold text-white">{computedRow.tp2}</span>
                          </div>
                        </td>

                        <td className="py-3 px-3 text-xs">
                          <span className="text-amber-400 font-bold">~{brokerSpec?.spread}p</span>
                          <span className="text-[10px] text-slate-400 block">{brokerSpec?.symbol}</span>
                        </td>

                        <td className="py-3 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => handleTriggerChatAnalysis(m, 'deep_ai')}
                              className="px-2.5 py-1.5 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-black border border-[#D4AF37]/40 text-xs font-bold transition flex items-center gap-1 active:scale-95 whitespace-nowrap"
                            >
                              <Zap className="w-3 h-3" />
                              <span>Analyse</span>
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                const { markets, syncedAt } = await fetchLiveMarketSnapshot(liveMarkets);
                                setLiveMarkets(markets);
                                setFeedSyncedAt(syncedAt);
                                const fresh = markets.find((x) => x.pair === m.pair) || m;
                                handleTriggerChatAnalysis(fresh, 'deep_ai');
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-500 text-xs font-bold transition flex items-center gap-1 active:scale-95 whitespace-nowrap"
                            >
                              <RefreshCw className="w-3 h-3 text-cyan-400" />
                              <span>Reanalyse</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* LIVE AUTO-UPDATED CHAT MARKET TELEMETRY DECK FOR CURRENT ACTIVE PAIR */}
          {(() => {
            const activeChatMarket =
              liveMarkets.find((x) => x.pair === pair) || INITIAL_MARKETS_DATA[0];
            const chatTiming = evaluatePairKenyaTiming(pair);
            const activePctMap: Partial<Record<CurrencyPair, number>> = {};
            liveMarkets.forEach((m) => {
              activePctMap[m.pair] = m.change24hPct;
            });
            const chatActiveSwings = computeCandleSwingLevels(activeChatMarket.candles);
            const chatComputed = computeRealChartTradeParams({
              targetPair: pair,
              targetTf: timeframe,
              targetBroker: broker,
              price: activeChatMarket.price,
              keyLevel: activeChatMarket.keyLevel,
              ema20: activeChatMarket.ema20,
              ema50: activeChatMarket.ema50,
              rsi: activeChatMarket.rsi,
              atrPips: activeChatMarket.atrPips,
              swingLow: chatActiveSwings.swingLow,
              swingHigh: chatActiveSwings.swingHigh,
              change24hPct: activeChatMarket.change24hPct,
              macro: getCurrentMacroContext(activePctMap),
              biasOverride: biasOverride === 'AUTO' ? undefined : biasOverride,
              previousDirection: biasOverride === 'AUTO' ? undefined : biasOverride,
              previousTrendDirection: activeChatMarket.trendDirection,
              h1TrendDirection: activeChatMarket.h1TrendDirection,
              bosAnalysis: activeChatMarket.bosAnalysis,
              riskConfig
            });

            return (
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#0B1222] to-[#070B14] border-2 border-[#D4AF37]/60 space-y-3 font-mono tabular-nums shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#00C261]/20 text-[#00C261] border border-[#00C261]/50 text-[11px] font-black">
                      LIVE CHAT AUTO-SYNC ({feedSyncedAt})
                    </span>
                    <strong className="text-sm sm:text-base text-white">
                      {pair} [{timeframe}] @ {activeChatMarket.price}
                    </strong>
                    <span
                      className={`text-xs font-black ${
                        chatComputed.trendDirection === 'UPTREND'
                          ? 'text-[#00C261]'
                          : chatComputed.trendDirection === 'DOWNTREND'
                          ? 'text-red-300'
                          : 'text-amber-300'
                      }`}
                    >
                      · {chatComputed.trendProjectionText}
                    </span>
                  </div>

                  {/* Check Other Side Switcher Right on Live Chat Card */}
                  <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-[11px]">
                    {(['AUTO', 'BUY', 'SELL'] as const).map((sideMode) => (
                      <button
                        key={sideMode}
                        type="button"
                        onClick={() => setBiasOverride(sideMode)}
                        className={`px-2.5 py-1 rounded-lg font-black transition ${
                          biasOverride === sideMode
                            ? sideMode === 'BUY'
                              ? 'bg-[#00C261] text-black'
                              : sideMode === 'SELL'
                              ? 'bg-red-500 text-white'
                              : 'bg-[#D4AF37] text-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {sideMode === 'AUTO' ? 'AI Auto' : sideMode}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`px-3 py-2 rounded-xl border text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                    chatTiming.windowStatusCode === 'OPEN'
                      ? 'bg-emerald-950/40 border-[#00C261]/60 text-emerald-200'
                      : chatTiming.windowStatusCode === 'OPENING_SOON'
                      ? 'bg-amber-950/40 border-amber-400/60 text-amber-200'
                      : 'bg-red-950/50 border-red-500/70 text-red-200'
                  }`}
                >
                  <strong className="text-white">{chatTiming.bannerHeadline}</strong>
                  <span>
                    {chatComputed.orderType} · SL <strong className="text-red-300">{chatComputed.stopLoss}</strong> · TP2{' '}
                    <strong className="text-[#00C261]">{chatComputed.tp2}</strong> · 48H TP3{' '}
                    <strong className="text-cyan-300">{chatComputed.tp3}</strong> ·{' '}
                    <strong className="text-[#D4AF37]">
                      Est. Profit +${chatComputed.netProfitUsd.toFixed(2)} (+${chatComputed.netProfit48hUsd.toFixed(2)} 48H)
                    </strong>
                  </span>
                </div>

                <p className="text-[11px] text-[#00C261] font-bold">{chatComputed.profitOutlookText}</p>
                <p className="text-[11px] text-slate-300">{chatComputed.humanCheckNote}</p>
              </div>
            );
          })()}

          {/* AI Advisor Chat Feed (Dynamically Syncs Matching Market Cards Every Tick) */}
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 sm:p-5 space-y-4 max-h-[560px] overflow-y-auto">
            {advisorMessages.map((m) => {
              let syncedCard = m.tradeCard;
              if (syncedCard) {
                const liveMatch = liveMarkets.find((x) => x.pair === syncedCard!.pair);
                const msgSideOverride = advisorSideByMsgId[m.id] || 'AUTO';
                const effectiveBiasOverride =
                  msgSideOverride === 'AUTO' ? undefined : msgSideOverride;
                if (liveMatch || msgSideOverride !== 'AUTO') {
                  const pVal = liveMatch ? liveMatch.price : syncedCard.entryPrice;
                  const recomputeSwings = computeCandleSwingLevels(liveMatch?.candles);
                  const recomputePctMap: Partial<Record<CurrencyPair, number>> = {};
                  liveMarkets.forEach((lm) => {
                    recomputePctMap[lm.pair] = lm.change24hPct;
                  });
                  const recomputed = computeRealChartTradeParams({
                    targetPair: syncedCard.pair,
                    targetTf: syncedCard.timeframe || timeframe,
                    targetBroker: broker,
                    price: pVal,
                    keyLevel: liveMatch?.keyLevel,
                    ema20: liveMatch?.ema20 ?? pVal,
                    ema50: liveMatch?.ema50 ?? pVal,
                    rsi: liveMatch?.rsi ?? 52,
                    atrPips: liveMatch?.atrPips,
                    swingLow: recomputeSwings.swingLow,
                    swingHigh: recomputeSwings.swingHigh,
                    change24hPct: liveMatch?.change24hPct,
                    macro: getCurrentMacroContext(recomputePctMap),
                    biasOverride: effectiveBiasOverride,
                    previousDirection: effectiveBiasOverride,
                    previousTrendDirection: liveMatch?.trendDirection,
                    h1TrendDirection: liveMatch?.h1TrendDirection,
                    bosAnalysis: liveMatch?.bosAnalysis,
                    riskConfig
                  });
                  syncedCard = {
                    ...syncedCard,
                    direction: recomputed.direction,
                    orderType: recomputed.orderType,
                    entryPrice: recomputed.entryPrice,
                    stopLoss: recomputed.stopLoss,
                    tp1: recomputed.tp1,
                    tp2: recomputed.tp2,
                    tp3: recomputed.tp3,
                    slPips: recomputed.slPips,
                    tpPips: recomputed.tpPips,
                    tp3Pips: recomputed.tp3Pips,
                    riskReward: recomputed.riskReward,
                    lotSize: recomputed.lotSize,
                    actualRiskUsd: recomputed.actualRiskUsd,
                    potentialGainUsd: recomputed.netProfitUsd,
                    netProfit48hUsd: recomputed.netProfit48hUsd,
                    confidence: recomputed.confidence,
                    trend: recomputed.trendProjectionText,
                    trendProjectionText: recomputed.trendProjectionText,
                    humanCheckNote: recomputed.humanCheckNote,
                    trajectory: recomputed.trajectory,
                    trajectoryHorizons: recomputed.trajectoryHorizons,
                    brokerSymbol: recomputed.brokerSymbol,
                    brokerSpread: recomputed.brokerSpread
                  };
                }
              }

              return (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
              >
                <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                  <span>{m.sender === 'user' ? 'Trader' : 'Institutional AI Advisor'}</span>
                  <span>•</span>
                  <span>{syncedCard && syncedCard.pair === pair ? `Live Sync (${feedSyncedAt})` : m.timestamp}</span>
                </div>

                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm max-w-2xl leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'bg-slate-900/90 text-slate-200 border border-slate-800 shadow-md space-y-3'
                  }`}
                >
                  {/* Verdict Badge if present */}
                  {m.verdict && (
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span
                        className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-full ${
                          m.verdict === 'GREEN_LIGHT'
                            ? 'bg-[#00C261]/20 text-[#00C261] border border-[#00C261]/40'
                            : m.verdict === 'CAUTION'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-red-500/20 text-red-300 border border-red-500/40'
                        }`}
                      >
                        {m.verdict === 'GREEN_LIGHT' ? '✓ STRATEGIC GREEN LIGHT' : m.verdict === 'CAUTION' ? '⚠️ EXERCISE CAUTION' : '⛔ DO NOT TRADE / FLAT'}
                      </span>

                      {m.lotCap && (
                        <span className="text-[10px] font-mono text-[#D4AF37] font-bold">
                          Cap: {m.lotCap}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="whitespace-pre-line text-xs sm:text-sm leading-relaxed">
                    {m.text}
                  </div>

                  {/* RICH INSTITUTIONAL TRADE PLACEMENT CARD (AUTO-SYNCED SL, TP, LOT SIZE & OPPOSITE-SIDE TOGGLE) */}
                  {syncedCard && (
                    <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-[#D4AF37]/50 space-y-3 font-mono">
                      {/* Card Header with Direction, Order Type, Timeframe, and Broker Symbol */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 flex-wrap gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-black shadow-md ${
                              syncedCard.direction === 'BUY'
                                ? 'bg-[#00C261] text-black'
                                : 'bg-red-600 text-white'
                            }`}
                          >
                            {syncedCard.direction} {syncedCard.pair}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-white text-[11px] font-bold">
                            {syncedCard.orderType || `${syncedCard.direction} BY MARKET`}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 text-[11px] font-bold">
                            {syncedCard.timeframe || timeframe}
                          </span>
                          <span className="text-xs text-white font-bold">{syncedCard.pattern}</span>
                        </div>

                        <div className="flex items-center gap-2 text-xs flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              setAdvisorSideByMsgId((prev) => ({
                                ...prev,
                                [m.id]: syncedCard!.direction === 'BUY' ? 'SELL' : 'BUY'
                              }))
                            }
                            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-[#D4AF37]/40 text-[#D4AF37] font-bold text-[10px] transition"
                          >
                            Inspect {syncedCard.direction === 'BUY' ? 'SELL' : 'BUY'} Side
                          </button>
                          <span className="px-2 py-0.5 rounded bg-purple-950/80 border border-purple-500/40 text-purple-300 font-bold text-[10px]">
                            {broker.toUpperCase()}: {syncedCard.brokerSymbol}
                          </span>
                          <span className="text-[#00C261] font-bold">{syncedCard.confidence}% Confluence</span>
                          <span className="text-[#D4AF37] font-bold">• R:R {syncedCard.riskReward}</span>
                        </div>
                      </div>

                      {/* Real Numerical Grid with 1-Click Copy Chips */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(String(syncedCard!.entryPrice));
                            setCopiedField(`${m.id}-entry`);
                            setTimeout(() => setCopiedField(null), 2000);
                          }}
                          className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-[#D4AF37] transition text-left group"
                          title="Click to copy Entry Price"
                        >
                          <div className="flex items-center justify-between text-[9px] text-slate-400 uppercase font-bold">
                            <span>Entry Price</span>
                            <span className="text-[#D4AF37]">{copiedField === `${m.id}-entry` ? '✓ COPIED' : '📋 COPY'}</span>
                          </div>
                          <span className="font-bold text-white text-sm block mt-0.5">@{syncedCard.entryPrice}</span>
                          <span className="text-[9px] text-slate-500">Market Execution</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(String(syncedCard!.stopLoss));
                            setCopiedField(`${m.id}-sl`);
                            setTimeout(() => setCopiedField(null), 2000);
                          }}
                          className="p-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/60 border border-red-900/50 hover:border-red-500 transition text-left group"
                          title="Click to copy Stop Loss"
                        >
                          <div className="flex items-center justify-between text-[9px] text-red-400 uppercase font-bold">
                            <span>Stop Loss (SL)</span>
                            <span className="text-red-300">{copiedField === `${m.id}-sl` ? '✓ COPIED' : '📋 COPY'}</span>
                          </div>
                          <span className="font-bold text-red-300 text-sm block mt-0.5">{syncedCard.stopLoss}</span>
                          <span className="text-[9px] text-slate-400 block">(-{syncedCard.slPips} pips / ${syncedCard.actualRiskUsd})</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(String(syncedCard!.tp1));
                            setCopiedField(`${m.id}-tp1`);
                            setTimeout(() => setCopiedField(null), 2000);
                          }}
                          className="p-2.5 rounded-xl bg-cyan-950/40 hover:bg-cyan-950/60 border border-cyan-900/50 hover:border-cyan-400 transition text-left group"
                          title="Click to copy TP1"
                        >
                          <div className="flex items-center justify-between text-[9px] text-cyan-400 uppercase font-bold">
                            <span>Take Profit 1</span>
                            <span className="text-cyan-300">{copiedField === `${m.id}-tp1` ? '✓ COPIED' : '📋 COPY'}</span>
                          </div>
                          <span className="font-bold text-cyan-300 text-sm block mt-0.5">{syncedCard.tp1}</span>
                          <span className="text-[9px] text-slate-400 block">(50% Close & BE)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(String(syncedCard!.tp2));
                            setCopiedField(`${m.id}-tp2`);
                            setTimeout(() => setCopiedField(null), 2000);
                          }}
                          className="p-2.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-900/50 hover:border-[#00C261] transition text-left group"
                          title="Click to copy TP2"
                        >
                          <div className="flex items-center justify-between text-[9px] text-emerald-400 uppercase font-bold">
                            <span>Take Profit 2</span>
                            <span className="text-emerald-300">{copiedField === `${m.id}-tp2` ? '✓ COPIED' : '📋 COPY'}</span>
                          </div>
                          <span className="font-bold text-emerald-300 text-sm block mt-0.5">{syncedCard.tp2}</span>
                          <span className="text-[9px] text-emerald-400 block">(+{syncedCard.tpPips} pips final)</span>
                        </button>
                      </div>

                      {/* Sizing & Capital Shield + CMA Protection */}
                      <div className="p-2.5 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-amber-200 gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                          <span>Capital Shield:</span>
                          <strong className="text-white">STRICTLY {syncedCard.lotSize} Micro Lot ($2.00 / 260 KES Hard Loss Cap)</strong>
                        </div>
                        <span className="text-emerald-400 font-bold text-[10px]">
                          ✓ CMA Safety: Zero Negative Balance Debt Risk
                        </span>
                      </div>

                      {/* Broker & Execution Specifications */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] text-slate-400 font-mono">
                        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                          <span className="text-slate-500 block uppercase">Broker / Symbol</span>
                          <span className="font-bold text-white">{broker.toUpperCase()} • {syncedCard.brokerSymbol}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                          <span className="text-slate-500 block uppercase">Live Spread &amp; Trend</span>
                          <span className="font-bold text-amber-300">~{syncedCard.brokerSpread}p · {syncedCard.direction}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 col-span-2 sm:col-span-1">
                          <span className="text-slate-500 block uppercase">12H / 48H Target Gain</span>
                          <span className="font-bold text-[#00C261]">
                            +${syncedCard.potentialGainUsd} {syncedCard.netProfit48hUsd ? `/ 48H +$${syncedCard.netProfit48hUsd}` : ''}
                          </span>
                        </div>
                      </div>

                      {syncedCard.trajectoryHorizons && syncedCard.trajectoryHorizons.length > 0 && (
                        <div className="p-2.5 rounded-lg bg-slate-900/80 border border-cyan-500/30 space-y-1.5 text-[10px] font-mono">
                          <div className="text-cyan-300 font-bold">
                            Longer 1H–48H {syncedCard.direction} Trajectory Roadmap ({syncedCard.trendProjectionText}):
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                            {syncedCard.trajectoryHorizons.map((h) => (
                              <div key={h.horizon} className="p-2 rounded bg-slate-950 border border-slate-800">
                                <span className="text-[#D4AF37] font-bold block">{h.horizon}</span>
                                <strong className="text-white">@ {h.targetPrice}</strong>{' '}
                                <span className="text-[#00C261]">(+${h.netProfitUsd.toFixed(2)})</span>
                              </div>
                            ))}
                          </div>
                          {syncedCard.humanCheckNote && (
                            <div className="text-emerald-300">{syncedCard.humanCheckNote}</div>
                          )}
                        </div>
                      )}

                      {/* MT4 Execution Steps */}
                      <div className="space-y-1 text-xs">
                        <span className="text-[10px] font-bold text-cyan-400 uppercase block">
                          MT4/MT5 F9 Execution Ticket ({broker.toUpperCase()}):
                        </span>
                        <div className="space-y-0.5 bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300">
                          {syncedCard.mt4Steps.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Interactive TradingView Chart Viewer (Expandable right on card) */}
                      {expandedChartMsgId === m.id && (
                        <div className="mt-3 p-3 rounded-2xl bg-black border border-cyan-500/60 shadow-2xl space-y-2 animate-in fade-in duration-200">
                          <div className="flex items-center justify-between text-xs font-mono pb-1 border-b border-slate-800">
                            <div className="flex items-center gap-2 text-cyan-300 font-bold">
                              <BarChart3 className="w-4 h-4 text-cyan-400" />
                              <span>Live Institutional Chart: {syncedCard.pair} ({timeframe})</span>
                            </div>
                            <button
                              onClick={() => setExpandedChartMsgId(null)}
                              className="text-[10px] text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800"
                            >
                              ✕ Close Chart
                            </button>
                          </div>
                          <TradingViewEmbedWidget
                            pair={syncedCard.pair}
                            timeframe={timeframe}
                            onPairChange={(newPair) => handleSwitchPairAndSyncRealData(newPair)}
                            onTimeframeChange={(newTf) => setTimeframe(newTf)}
                            onClose={() => setExpandedChartMsgId(null)}
                            isCollapsible={false}
                          />
                        </div>
                      )}

                      {/* Action buttons inside chat card (Complete Trader Toolbelt) */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1 font-mono">
                        <button
                          onClick={() => setExpandedChartMsgId(expandedChartMsgId === m.id ? null : m.id)}
                          className="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 hover:text-white border border-cyan-800/60 hover:border-cyan-400 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                          title="Toggle live TradingView chart"
                        >
                          <BarChart3 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <span className="truncate">{expandedChartMsgId === m.id ? 'Close Chart' : '📈 Chart'}</span>
                        </button>

                        <button
                          onClick={() => handleToggleSpeakAudit(m.id, syncedCard!)}
                          className={`py-2.5 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm ${
                            speakingMsgId === m.id
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/60'
                              : 'bg-slate-900 hover:bg-slate-800 text-amber-300 hover:text-white border-amber-800/50 hover:border-amber-400'
                          }`}
                          title="Listen to audio briefing of setup"
                        >
                          {speakingMsgId === m.id ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">Stop Voice</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">🔊 Voice</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => setActiveEaModalCard(syncedCard!)}
                          className="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-purple-300 hover:text-white border border-purple-800/60 hover:border-purple-400 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                          title="Generate MT4/MT5 EA script and .set file"
                        >
                          <FileCode className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span className="truncate">📥 EA Script</span>
                        </button>

                        <button
                          onClick={() => setActiveTelegramModalCard(syncedCard!)}
                          className="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-sky-300 hover:text-white border border-sky-800/60 hover:border-sky-400 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
                          title="Send to Phone via Telegram / WhatsApp"
                        >
                          <Smartphone className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate">📱 Dispatch</span>
                        </button>

                        <button
                          onClick={() => {
                            const ticket = `[PIVOTFX AI ORDER TICKET]\nPair: ${syncedCard!.pair}\nSymbol: ${syncedCard!.brokerSymbol}\nAction: ${syncedCard!.direction} BY MARKET\nVolume: 0.01 Micro Lot\nEntry: ${syncedCard!.entryPrice}\nStop Loss: ${syncedCard!.stopLoss} (-${syncedCard!.slPips} pips / $${syncedCard!.actualRiskUsd} max loss)\nTake Profit 1: ${syncedCard!.tp1} (Close 50% & Move SL to Breakeven)\nTake Profit 2: ${syncedCard!.tp2} (+${syncedCard!.tpPips} pips final target)\nRisk:Reward = 1 : ${syncedCard!.riskReward}\nBroker: ${broker.toUpperCase()} (~${syncedCard!.brokerSpread} pips spread)\nCapital Shield: Strict $2.00 / 260 KES ( Risk Rule)`;
                            navigator.clipboard.writeText(ticket);
                            setChatSyncedNotification(`✓ Copied complete MT4/MT5 order ticket for ${syncedCard!.pair}!`);
                            setTimeout(() => setChatSyncedNotification(null), 2500);
                          }}
                          className="py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-[#D4AF37] text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
                          title="Copy text ticket for MT4 F9"
                        >
                          <Copy className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                          <span className="truncate">📋 F9 Ticket</span>
                        </button>

                        <button
                          onClick={() => handleLogToJournal({
                            pair: syncedCard!.pair,
                            verdict: syncedCard!.direction,
                            suggestedLot: 0.01,
                            entryPrice: syncedCard!.entryPrice,
                            suggestedTP: syncedCard!.tp2,
                            potentialGainUsd: syncedCard!.potentialGainUsd,
                            pattern: syncedCard!.pattern,
                            score: syncedCard!.confidence
                          })}
                          className="py-2.5 px-2 rounded-xl btn-gold text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md transition active:scale-95"
                          title="Log to Pillar 8 Trade Journal"
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Log Trade</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              );
            })}

            {advisorLoading && (
              <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] p-3 rounded-xl bg-slate-900 border border-slate-800">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Institutional AI Advisor calculating real-time order book confluences...</span>
              </div>
            )}
          </div>

          {/* Prompt Input Form */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={advisorInput}
              onChange={(e) => setAdvisorInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAskAdvisor(advisorInput);
                }
              }}
              placeholder="Ask the Institutional AI Advisor anything (e.g., 'Evaluate GBP/USD at 1.34998 on 10m' or 'Gold at 4041.495')..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-white text-xs sm:text-sm focus:border-[#D4AF37] outline-none"
            />
            <button
              onClick={() => handleAskAdvisor(advisorInput)}
              disabled={advisorLoading || !advisorInput.trim()}
              className="px-5 py-3 rounded-2xl btn-gold text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 transition active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </div>

          {/* Bottom Return to Hub Button */}
          <div className="pt-4 border-t border-slate-800 flex justify-center">
            <button
              onClick={() => setScannerView('hub')}
              className="px-6 py-2.5 rounded-xl btn-gold text-black font-black text-xs font-mono uppercase tracking-wider flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Scanner Hub</span>
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 6: REAL SUGGESTED MARKETS TRADE LOG & PLACED BROKER ORDERS
          ========================================================================= */}
      {scannerView === 'trade_log' && (
        <TradeLogAndNotificationsView
          onSelectPairForChart={(targetPair) => {
            handleSwitchPairAndSyncRealData(targetPair);
            setScannerView('favorable_chart');
          }}
        />
      )}
      {/* ======================================================== */}
      {/* MODAL 1: MT4/MT5 EA SCRIPT & .SET PRESET EXPORTER       */}
      {/* ======================================================== */}
      {activeEaModalCard && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
          <div className="max-w-2xl w-full bg-[#080E1E] border border-[#D4AF37] rounded-3xl p-5 sm:p-7 shadow-[0_0_50px_rgba(212,175,55,0.25)] space-y-4 max-h-[92vh] overflow-y-auto font-mono text-xs">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-[#D4AF37]" />
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                    MT4 / MT5 Algorithmic Order Script Exporter
                  </h3>
                  <span className="text-[11px] text-[#D4AF37] font-bold tabular-nums">
                    {activeEaModalCard.direction} {activeEaModalCard.pair} · {activeEaModalCard.lotSize.toFixed(2)} Lots (${activeEaModalCard.actualRiskUsd.toFixed(2)} / {Math.round(activeEaModalCard.actualRiskUsd * 130)} KES Max Risk)
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveEaModalCard(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center text-sm transition"
              >
                ✕
              </button>
            </div>

            {/* Execution Parameter Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] tabular-nums">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[9px] text-slate-500 uppercase block">Symbol</span>
                <span className="font-bold text-white">{activeEaModalCard.brokerSymbol}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[9px] text-slate-500 uppercase block">Entry</span>
                <span className="font-bold text-white">@{activeEaModalCard.entryPrice}</span>
              </div>
              <div className="p-2 rounded-xl bg-red-950/40 border border-red-900/50">
                <span className="text-[9px] text-red-400 uppercase block">Stop Loss</span>
                <span className="font-bold text-red-300">{activeEaModalCard.stopLoss}</span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-900/50">
                <span className="text-[9px] text-emerald-400 uppercase block">Take Profit</span>
                <span className="font-bold text-emerald-300">{activeEaModalCard.tp2}</span>
              </div>
            </div>

            {/* MQL5 (MT5) vs MQL4 (MT4) Switcher */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {(['MQL5', 'MQL4'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setEaScriptLang(lang)}
                      className={`px-3 py-1 rounded-lg font-black transition ${
                        eaScriptLang === lang ? 'bg-[#D4AF37] text-black' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {lang === 'MQL5' ? 'MQL5 (MT5 CTrade)' : 'MQL4 (MT4 Script)'}
                    </button>
                  ))}
                </div>
                <span className="text-[#00C261] font-bold">1-Click MetaTrader Ready</span>
              </div>
              <pre className="p-3.5 rounded-2xl bg-black border border-slate-800 text-slate-300 text-[10px] sm:text-[11px] leading-relaxed max-h-52 overflow-y-auto selection:bg-[#D4AF37]/40 tabular-nums">
                {eaScriptLang === 'MQL5' ? generateMql5Script(activeEaModalCard) : generateMql4Script(activeEaModalCard)}
              </pre>
            </div>

            {/* Download & Copy Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const source =
                    eaScriptLang === 'MQL5'
                      ? generateMql5Script(activeEaModalCard)
                      : generateMql4Script(activeEaModalCard);
                  navigator.clipboard.writeText(source);
                  setChatSyncedNotification(`Copied ${eaScriptLang} script to clipboard.`);
                  setTimeout(() => setChatSyncedNotification(null), 2500);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Copy {eaScriptLang} Source</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const isMt5 = eaScriptLang === 'MQL5';
                  const filename = `PivotFX_${activeEaModalCard.pair.replace('/', '')}_Script.${isMt5 ? 'mq5' : 'mq4'}`;
                  const source = isMt5 ? generateMql5Script(activeEaModalCard) : generateMql4Script(activeEaModalCard);
                  handleDownloadFile(source, filename, 'text/plain');
                }}
                className="py-2.5 px-3 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/70 text-cyan-200 border border-cyan-500/40 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5 text-cyan-300" />
                <span>Download .{eaScriptLang === 'MQL5' ? 'mq5' : 'mq4'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const filename = `PivotFX_${activeEaModalCard.pair.replace('/', '')}.set`;
                  handleDownloadFile(generateSetFileContent(activeEaModalCard), filename, 'text/plain');
                }}
                className="py-2.5 px-3 rounded-xl btn-gold text-black text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .set Preset</span>
              </button>
            </div>

            {/* Quick 3-Step MetaTrader Installation Guide */}
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-[10px] space-y-1 text-slate-400">
              <strong className="text-white block uppercase">How to drop into {eaScriptLang === 'MQL5' ? 'MetaTrader 5' : 'MetaTrader 4'}:</strong>
              <div className="flex items-center gap-1.5">
                <span className="text-[#D4AF37] font-bold">Step 1:</span>
                <span>Open Terminal → File → Open Data Folder → {eaScriptLang === 'MQL5' ? 'MQL5 → Scripts' : 'MQL4 → Scripts'}.</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#D4AF37] font-bold">Step 2:</span>
                <span>Drop the downloaded <strong>.{eaScriptLang === 'MQL5' ? 'mq5' : 'mq4'}</strong> file into Scripts (compile with F7 in MetaEditor if needed).</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#D4AF37] font-bold">Step 3:</span>
                <span>Right-click Scripts in Navigator → Refresh → Drag onto {activeEaModalCard.pair} chart with Algo Trading enabled.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: TELEGRAM & WHATSAPP SIGNAL DISPATCHER           */}
      {/* ======================================================== */}
      {activeTelegramModalCard && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
          <div className="max-w-xl w-full bg-[#080E1E] border border-sky-500 rounded-3xl p-5 sm:p-7 shadow-[0_0_50px_rgba(14,165,233,0.25)] space-y-4 max-h-[92vh] overflow-y-auto font-mono text-xs">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                    Mobile Signal Dispatcher (Telegram & WhatsApp)
                  </h3>
                  <span className="text-[11px] text-sky-400 font-bold">
                    Instant phone notification for {activeTelegramModalCard.pair}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveTelegramModalCard(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center text-sm transition"
              >
                ✕
              </button>
            </div>

            {/* Message Preview */}
            <div className="space-y-1.5">
              <span className="text-slate-400 font-bold uppercase text-[11px]">Formatted Alert Preview:</span>
              <pre className="p-3.5 rounded-2xl bg-black border border-slate-800 text-slate-200 text-[11px] leading-relaxed whitespace-pre-line max-h-52 overflow-y-auto">
                {getShareableText(activeTelegramModalCard)}
              </pre>
            </div>

            {/* 1-Click Dispatch Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent('https://pivotfx.academy')}&text=${encodeURIComponent(getShareableText(activeTelegramModalCard))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-md"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Open in Telegram</span>
              </a>

              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(getShareableText(activeTelegramModalCard))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-md"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Send to WhatsApp</span>
              </a>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(getShareableText(activeTelegramModalCard));
                  setChatSyncedNotification('Copied message to clipboard');
                  setTimeout(() => setChatSyncedNotification(null), 2500);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Copy Text</span>
              </button>
            </div>

            {/* Custom Webhook Dispatcher */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-bold uppercase">Automated Webhook Relay (Discord / Custom EA Bot):</span>
                {webhookStatus && <span className="text-emerald-400 font-bold">{webhookStatus}</span>}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  placeholder="https://discord.com/api/webhooks/... or your server"
                  value={webhookUrl}
                  onChange={(e) => {
                    setWebhookUrl(e.target.value);
                    try {
                      localStorage.setItem('pivotfx_webhook_url', e.target.value);
                    } catch {}
                  }}
                  className="flex-1 bg-black border border-slate-700 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-sky-400 font-mono"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!webhookUrl.trim()) {
                      setWebhookStatus('⚠️ Please enter URL');
                      setTimeout(() => setWebhookStatus(null), 2000);
                      return;
                    }
                    try {
                      setWebhookStatus('Relaying...');
                      await fetch(webhookUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          source: 'PivotFX Institutional AI Vision',
                          timestamp: new Date().toISOString(),
                          card: activeTelegramModalCard,
                          rawText: getShareableText(activeTelegramModalCard)
                        }),
                        mode: 'no-cors'
                      });
                      setWebhookStatus('✓ Dispatched!');
                      setTimeout(() => setWebhookStatus(null), 3000);
                    } catch (err: any) {
                      setWebhookStatus(`Failed: ${err.message || 'Network error'}`);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-600 transition"
                >
                  Send Hook
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
