import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { CurrencyPair, PageTab } from '../types';
import { PILLARS_MASTERCLASS_DATA } from '../data/pillarsMasterclassData';
import {
  globalLiveStream,
  getCurrentMacroContext,
  resolveMarketDirection,
  runLiveCandleBacktest,
  getBrokerSpreadForPair,
} from '../utils/liveMarketEngine';
import { EatSessionPlaybookMatrix } from '../components/common/EatSessionPlaybookMatrix';
import { DailyNewsAlertBanner } from '../components/common/DailyNewsAlertBanner';
import { LiveNewsAlertDeck } from '../components/common/LiveNewsAlertDeck';
import { StrategyAccuracyDesk } from '../components/common/StrategyAccuracyDesk';
import {
  formatDateInUserTz,
  formatTimeInUserTz,
  getActiveTimezone,
  subscribeTimezoneChange,
} from '../utils/timezonePreference';
import heroDeskImg from '../assets/images/hero_desk_telemetry_1793873187661.webp';
import {
  GraduationCap,
  CandlestickChart,
  Target,
  Scan,
  ShieldCheck,
  Brain,
  Activity,
  Award,
  ArrowRight,
  Globe,
  Camera,
  Shield,
  Layers,
  Newspaper
} from 'lucide-react';

interface LandingPageProps {
  onSelectPillar: (route: PageTab) => void;
  onOpenPairWorkspace?: (pair: CurrencyPair) => void;
}

const LiveEatHeroBadge: React.FC<{ pctMap: Partial<Record<CurrencyPair, number>> }> = React.memo(
  ({ pctMap }) => {
    const [nowMs, setNowMs] = useState<number>(() => Date.now());
    useEffect(() => {
      const unsubTz = subscribeTimezoneChange(() => setNowMs(Date.now()));
      const id = window.setInterval(() => {
        if (!document.hidden) setNowMs(Date.now());
      }, 1000);
      return () => {
        unsubTz();
        window.clearInterval(id);
      };
    }, []);
    const macroContext = getCurrentMacroContext(pctMap);
    return (
      <div className="flex items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono text-slate-400 flex-wrap tabular-nums">
        <span className="text-[#E6C766] font-medium">PivotFx Academy</span>
        <span aria-hidden="true" className="text-slate-700">·</span>
        <span>
          {formatDateInUserTz(nowMs)} · {formatTimeInUserTz(nowMs, true)}
        </span>
        <span aria-hidden="true" className="text-slate-700 hidden sm:inline">·</span>
        <span className="text-[#00C261] font-medium">{macroContext.sessionWindowName}</span>
      </div>
    );
  }
);

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectPillar,
  onOpenPairWorkspace,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [liveMarkets, setLiveMarkets] = useState(() => globalLiveStream.getState().markets);
  const [activeTzLabel, setActiveTzLabel] = useState<string>(() => getActiveTimezone().label);

  useEffect(() => {
    let lastPush = 0;
    const unsub = globalLiveStream.subscribe((next) => {
      if (document.hidden) return;
      const now = Date.now();
      if (now - lastPush >= 3000) {
        lastPush = now;
        setLiveMarkets(next.markets);
      }
    });
    const unsubTz = subscribeTimezoneChange(() => setActiveTzLabel(getActiveTimezone().label));
    return () => {
      unsub();
      unsubTz();
    };
  }, []);

  const pctMap = useMemo(() => {
    const map: Partial<Record<CurrencyPair, number>> = {};
    liveMarkets.forEach((m) => {
      map[m.pair] = m.change24hPct;
    });
    return map;
  }, [liveMarkets]);

  const h1StatsKey = useMemo(
    () =>
      liveMarkets
        .map((m) => {
          const bars = m.h1Candles && m.h1Candles.length >= 45 ? m.h1Candles : m.candles;
          const last = bars && bars.length > 0 ? bars[bars.length - 1] : null;
          return `${m.pair}:${bars?.length ?? 0}:${last?.time ?? 0}:${last?.close ?? 0}`;
        })
        .join('|'),
    [liveMarkets]
  );

  const liveH1StatsByPair = useMemo(() => {
    const map: Partial<Record<CurrencyPair, { sampleTrades: number; netExpectancyR: number; isCaution: boolean }>> = {};
    liveMarkets.forEach((m) => {
      const bars = m.h1Candles && m.h1Candles.length >= 45 ? m.h1Candles : m.candles;
      if (!bars || bars.length < 45) return;
      const bt = runLiveCandleBacktest({
        pair: m.pair,
        candles: bars,
        h1Candles: m.h1Candles,
        atrPips: m.atrPips,
        brokerSpread: getBrokerSpreadForPair(m.pair, 'fxpesa'),
      });
      map[m.pair] = {
        sampleTrades: bt.sampleTrades,
        netExpectancyR: bt.netExpectancyR,
        isCaution: bt.sampleTrades >= 3 && bt.netExpectancyR < 0,
      };
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h1StatsKey]);

  const spotlightMarkets = useMemo(
    () =>
      [...liveMarkets]
        .sort((a, b) => {
          const readinessRank = (gate?: string) => {
            if (gate === 'READY_ENTER') return 4;
            if (gate === 'WAIT_PULLBACK') return 3;
            if (gate === 'NO_TRADE_CHOP') return 1;
            if (gate === 'NO_TRADE_CLOSED') return 0;
            return 2;
          };
          const rDiff = readinessRank(b.executionReadiness) - readinessRank(a.executionReadiness);
          if (rDiff !== 0) return rDiff;
          const aCaution = liveH1StatsByPair[a.pair]?.isCaution ? 1 : 0;
          const bCaution = liveH1StatsByPair[b.pair]?.isCaution ? 1 : 0;
          if (aCaution !== bCaution) return aCaution - bCaution;
          return (b.confidence || 0) - (a.confidence || 0);
        })
        .slice(0, 3),
    [liveMarkets, liveH1StatsByPair]
  );

  const getPillarIcon = (number: string) => {
    switch (number) {
      case '01':
        return <GraduationCap className="w-6 h-6 text-[#D4AF37]" />;
      case '02':
        return <CandlestickChart className="w-6 h-6 text-[#D4AF37]" />;
      case '03':
        return <Target className="w-6 h-6 text-[#D4AF37]" />;
      case '04':
        return <Scan className="w-6 h-6 text-[#D4AF37]" />;
      case '05':
        return <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />;
      case '06':
        return <Brain className="w-6 h-6 text-[#D4AF37]" />;
      case '07':
        return <Activity className="w-6 h-6 text-[#D4AF37]" />;
      case '08':
        return <Award className="w-6 h-6 text-[#D4AF37]" />;
      case '10':
        return <Newspaper className="w-6 h-6 text-[#D4AF37]" />;
      default:
        return <Globe className="w-6 h-6 text-[#D4AF37]" />;
    }
  };

  const handleOpenMarketRadar = useCallback(() => {
    onSelectPillar('/ai-scanner');
  }, [onSelectPillar]);

  const handleOpenNewsPillar = useCallback(() => {
    onSelectPillar('/news-radar');
  }, [onSelectPillar]);

  const handleOpenCameraScanner = useCallback(() => {
    globalLiveStream.requestOpenScannerView('camera');
  }, []);

  const handleInspectPair = useCallback(
    (pair: CurrencyPair) => {
      if (onOpenPairWorkspace) {
        onOpenPairWorkspace(pair);
      } else {
        globalLiveStream.requestOpenScannerView('favorable_chart', pair);
      }
    },
    [onOpenPairWorkspace]
  );

  const pillar04 = PILLARS_MASTERCLASS_DATA.find((p) => p.number === '04');
  const pillar02 = PILLARS_MASTERCLASS_DATA.find((p) => p.number === '02');
  const pillar05 = PILLARS_MASTERCLASS_DATA.find((p) => p.number === '05');
  const coreSet = new Set(['04', '02', '05']);
  const remainingPillars = PILLARS_MASTERCLASS_DATA.filter((p) => !coreSet.has(p.number));
  const midRowPillars = remainingPillars.slice(0, 3);
  const bottomRowPillars = remainingPillars.slice(3);

  const learningProgress = useMemo(() => {
    const readCount = (pillarId: string): number => {
      try {
        const raw = localStorage.getItem(`pivotfx_completed_${pillarId}`);
        if (!raw) return 0;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.length : 0;
      } catch {
        return 0;
      }
    };
    const p1Total = PILLARS_MASTERCLASS_DATA.find((p) => p.id === '/fx-academy')?.lessons.length ?? 18;
    const p2Total = PILLARS_MASTERCLASS_DATA.find((p) => p.id === '/chart-mastery')?.lessons.length ?? 10;
    const p5Total = PILLARS_MASTERCLASS_DATA.find((p) => p.id === '/risk-management')?.lessons.length ?? 10;
    return {
      p1Done: Math.min(p1Total, readCount('/fx-academy')),
      p1Total,
      p2Done: Math.min(p2Total, readCount('/chart-mastery')),
      p2Total,
      p5Done: Math.min(p5Total, readCount('/risk-management')),
      p5Total,
    };
  }, []);

  return (
    <div className="space-y-6 sm:space-y-10 pb-12 sm:pb-16">
      {/* 0. DAILY NEWS ALERT BANNER (auto-collapses at 1hr, exits Landing Page at 2hrs) */}
      <DailyNewsAlertBanner
        onOpenNewsPillar={handleOpenNewsPillar}
        onOpenPair={handleInspectPair}
      />

      {/* 1. ARCHITECTURAL HERO SECTION */}
      <section className="rounded-3xl glass-panel-gold overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Narrative & Primary Workstation Entry */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-7 sm:space-y-9">
            <div className="space-y-5">
              <LiveEatHeroBadge pctMap={pctMap} />

              <h1 className="text-[clamp(2.25rem,4.8vw,3.85rem)] font-bold text-white tracking-[-0.03em] leading-[1.04] text-balance">
                Zero to <span className="text-gold-gradient">Funded Trader</span>
              </h1>

              <p className="text-sm sm:text-[15px] text-slate-300/90 max-w-xl leading-[1.65]">
                Ten institutional workstations built for disciplined execution — live global session timing, daily macro news notes, 15-market structure radar, and interactive TradingView charts.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPillar('/fx-academy')}
                  className="min-h-[46px] px-6 py-3 rounded-xl btn-gold text-xs tracking-wide flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>
                    {learningProgress.p1Done > 0
                      ? `Continue P1 (${learningProgress.p1Done}/${learningProgress.p1Total})`
                      : 'Start Lesson 01'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenMarketRadar}
                  className="min-h-[46px] px-5 py-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] text-slate-100 font-semibold text-xs border border-white/15 hover:border-[#D9B44A]/55 transition flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Open AI Market Radar</span>
                  <ArrowRight className="w-4 h-4 text-[#D9B44A]" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenCameraScanner}
                  className="min-h-[46px] px-3.5 py-3 rounded-xl text-slate-400 hover:text-white font-medium text-xs transition flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Camera className="w-3.5 h-3.5 text-[#D9B44A]" />
                  <span>Scan Screenshot</span>
                </button>
              </div>

              {/* Clean Architectural Metrics Row */}
              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/[0.07] text-xs font-mono tabular-nums">
                <div>
                  <span className="text-slate-500 text-[11px] block mb-0.5">Workstations</span>
                  <strong className="text-sm sm:text-base text-white font-semibold">10 Pillars</strong>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block mb-0.5">Live Coverage</span>
                  <strong className="text-sm sm:text-base text-[#E6C766] font-semibold">15 Markets</strong>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block mb-0.5">Daily Risk Cap</span>
                  <strong className="text-sm sm:text-base text-[#00C261] font-semibold">4% Guard</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right Visual Panel */}
          <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[280px] lg:min-h-full bg-[#06090F] border-t lg:border-t-0 lg:border-l border-white/[0.06] overflow-hidden flex items-center justify-center">
            {!heroImgFailed ? (
              <img
                src={heroDeskImg}
                alt="Institutional multi-asset quantitative trading floor"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full lg:h-full object-cover object-center brightness-105 contrast-105 opacity-90 transition duration-500"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 to-slate-950">
                <CandlestickChart className="w-10 h-10 text-[#D9B44A] mb-2" />
                <span className="text-sm font-semibold text-white">PivotFx Execution Desk</span>
                <span className="text-xs text-slate-400 font-mono">Institutional Prop Curriculum &amp; Tools</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#06090F]/95 via-[#06090F]/30 to-[#06090F]/25 pointer-events-none" />
            <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-200/90">
              <span className="font-semibold tracking-wide text-white">PivotFx Prop Desk</span>
              <span className="text-slate-300/80 truncate">{activeTzLabel}</span>
            </div>
            <div className="absolute bottom-5 left-5 right-5 z-20 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-300 tabular-nums flex-wrap">
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#00C261]" />
                <span>Strict Micro-Lot Risk Shield</span>
              </span>
              <span className="text-[#E6C766] font-medium">CMA KE Standard</span>
            </div>
          </div>
        </div>
      </section>

      {/* 1A. COMPACT 4-STEP BEGINNER TO PRO PATH */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            step: 'Step 1',
            title: 'Basics · P1',
            subtitle: 'Pips, lots & orders',
            status: `${learningProgress.p1Done}/${learningProgress.p1Total}`,
            route: '/fx-academy' as PageTab,
          },
          {
            step: 'Step 2',
            title: 'Read Charts · P2',
            subtitle: 'Structure & zones',
            status: `${learningProgress.p2Done}/${learningProgress.p2Total}`,
            route: '/chart-mastery' as PageTab,
          },
          {
            step: 'Step 3',
            title: 'Risk Rules · P5',
            subtitle: 'Capital protection',
            status: `${learningProgress.p5Done}/${learningProgress.p5Total}`,
            route: '/risk-management' as PageTab,
          },
          {
            step: 'Step 4',
            title: 'Live Radar · P4',
            subtitle: '15 live markets',
            status: 'Live',
            route: '/ai-scanner' as PageTab,
          },
        ].map((item) => (
          <button
            key={item.step}
            type="button"
            onClick={() => onSelectPillar(item.route)}
            className="group p-4 sm:p-5 rounded-2xl surface-interactive text-left flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
              <span className="text-[#E6C766] font-medium">{item.step}</span>
              <span
                className={
                  item.status === 'Live'
                    ? 'text-[#00C261] font-medium'
                    : 'text-slate-500 group-hover:text-slate-300'
                }
              >
                {item.status}
              </span>
            </div>
            <div>
              <div className="text-sm font-semibold text-white group-hover:text-[#F5E3A8] transition-colors flex items-center justify-between gap-1">
                <span>{item.title}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-[#D9B44A] group-hover:translate-x-0.5 shrink-0 transition" />
              </div>
              <p className="text-xs text-slate-400 leading-snug mt-1">{item.subtitle}</p>
            </div>
          </button>
        ))}
      </section>

      {/* 1B. LIVE DESK SPOTLIGHT (TOP 3 RANKED INSTRUMENTS) */}
      {spotlightMarkets.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300 tabular-nums">
              <span className="text-[#D4AF37] font-bold">Live Desk Spotlight</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-slate-400">Highest readiness &amp; 12-factor alignment right now</span>
            </div>
            <button
              type="button"
              onClick={handleOpenMarketRadar}
              className="text-xs font-mono font-bold text-[#D4AF37] hover:text-white transition inline-flex items-center gap-1 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Inspect All 15 Markets</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {spotlightMarkets.map((m) => {
              const isClosed = m.executionReadiness === 'NO_TRADE_CLOSED';
              const isChop = m.executionReadiness === 'NO_TRADE_CHOP' || m.bias === 'NEUTRAL_CHOP';
              const btStats = liveH1StatsByPair[m.pair];
              const isCaution = Boolean(btStats?.isCaution);
              const dirLabel = isClosed ? 'CLOSED' : isChop ? 'STAND ASIDE' : resolveMarketDirection(m);
              const readinessLabel =
                m.executionReadiness === 'READY_ENTER'
                  ? 'Ready Enter'
                  : m.executionReadiness === 'WAIT_PULLBACK'
                  ? 'Wait Pullback'
                  : m.executionReadiness === 'NO_TRADE_CLOSED'
                  ? 'Market Closed'
                  : 'Chop / Stand Aside';
              const dirColor = isClosed || isChop
                ? 'text-slate-400'
                : dirLabel === 'BUY'
                ? 'text-[#00C261]'
                : 'text-red-400';

              return (
                <button
                  key={m.pair}
                  type="button"
                  onClick={() => handleInspectPair(m.pair)}
                  className="group p-5 rounded-2xl surface-interactive text-left flex flex-col justify-between space-y-3.5 font-mono tabular-nums"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
                      <div className="flex items-center gap-2 min-w-0 flex-wrap">
                        <span className="text-base font-black text-white group-hover:text-[#D4AF37] transition-colors">
                          {m.pair}
                        </span>
                        {isCaution && btStats && (
                          <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap shrink-0">
                            · Caution {btStats.netExpectancyR.toFixed(2)}R
                          </span>
                        )}
                      </div>
                      <span className={`font-black text-[11px] whitespace-nowrap shrink-0 ${dirColor}`}>
                        {dirLabel} · {readinessLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>Spot {m.price}</span>
                      <span aria-hidden="true">·</span>
                      <span className={m.change24hPct >= 0 ? 'text-[#00C261]' : 'text-red-400'}>
                        {m.change24hPct >= 0 ? `+${m.change24hPct.toFixed(2)}%` : `${m.change24hPct.toFixed(2)}%`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>H1</span>
                    </div>
                    <p className="text-xs font-sans text-slate-300 line-clamp-1 pt-0.5">
                      {m.recommendedStrategy || m.trendDirection}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      SL {m.suggestedSL} <span aria-hidden="true">·</span> TP2{' '}
                      <strong className="text-[#00C261]">{m.suggestedTP2}</strong>
                    </span>
                    <span className="text-[#D4AF37] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>Open Chart</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. NINE INDEPENDENT INSTITUTIONAL PILLAR CARDS (CLICK TO ENTER WORKSTATION) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37] font-bold">
              <Layers className="w-4 h-4 shrink-0" />
              <span>Ten Independent Institutional Workstations</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight text-balance">
              Select a Pillar Workstation
            </h2>
          </div>
          <p className="text-xs font-mono text-slate-400 max-w-md">
            Click any workstation card to inspect live multi-market setups, charts, risk sizing, and trade logs. Live session timing cards follow below.
          </p>
        </div>

        {/* Tier A: Marquee Execution, Charting & Risk Workstations */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {pillar04 && (
              <button
                type="button"
                onClick={() => onSelectPillar(pillar04.id)}
                className="lg:col-span-6 group p-6 sm:p-7 rounded-2xl glass-panel-gold hover:border-[#D9B44A]/55 transition flex flex-col justify-between text-left space-y-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[#E6C766] font-semibold">04.</span>
                      <span className="text-[#00C261] font-medium">15-Market Radar</span>
                      <span aria-hidden="true" className="text-slate-700">·</span>
                      <span>{pillar04.lessons.length} Lessons</span>
                    </div>
                    <span className="shrink-0 opacity-90 group-hover:scale-105 transition-transform">
                      {getPillarIcon(pillar04.number)}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-[#F5E3A8] transition-colors tracking-tight">
                    {pillar04.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                    {pillar04.oneLineHook} Inspect live 15-market rankings, 8-currency strength divergence, BOS/CHoCH audits, camera chart OCR, price alerts, and active broker orders inside.
                  </p>
                </div>

                <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs font-mono font-semibold text-[#E6C766] group-hover:text-white transition-colors">
                  <span>Open Live Market Radar</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            )}

            {[pillar02, pillar05].map(
              (pillar) =>
                pillar && (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => onSelectPillar(pillar.id)}
                    className="lg:col-span-3 group p-5 sm:p-6 rounded-2xl surface-interactive flex flex-col justify-between text-left space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
                        <span>{pillar.number}. · {pillar.lessons.length} Lessons</span>
                        <span className="shrink-0 opacity-85 group-hover:scale-105 transition-transform">
                          {getPillarIcon(pillar.number)}
                        </span>
                      </div>
                      <h3 className="text-[17px] font-semibold text-white group-hover:text-[#F5E3A8] transition-colors leading-snug tracking-tight">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                        {pillar.oneLineHook}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono font-medium text-[#E6C766] group-hover:text-white transition-colors">
                      <span>Enter</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                )
            )}
          </div>

          {/* Tier B: 3 Balanced Academy Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {midRowPillars.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                onClick={() => onSelectPillar(pillar.id)}
                className="group p-5 sm:p-6 rounded-2xl surface-interactive flex flex-col justify-between text-left space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between w-full text-xs font-mono text-slate-400">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[#E6C766] font-semibold">{pillar.number}.</span>
                      <span className="truncate">{pillar.category}</span>
                      <span aria-hidden="true" className="text-slate-700">·</span>
                      <span className="shrink-0">{pillar.lessons.length} Lessons</span>
                    </div>
                    <span className="shrink-0 opacity-85 group-hover:scale-105 transition-transform">
                      {getPillarIcon(pillar.number)}
                    </span>
                  </div>

                  <h3 className="text-[17px] font-semibold text-white group-hover:text-[#F5E3A8] transition-colors leading-snug tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {pillar.oneLineHook}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] w-full flex items-center justify-between text-xs font-mono font-medium text-[#E6C766] group-hover:text-white transition-colors">
                  <span>Enter Workstation</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>

          {/* Tier C: 4 Balanced Live, Growth & Macro Pillars (Zero Orphan Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bottomRowPillars.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                onClick={() => onSelectPillar(pillar.id)}
                className="group p-5 rounded-2xl surface-interactive flex flex-col justify-between text-left space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between w-full text-xs font-mono text-slate-400">
                    <span>{pillar.number}. · {pillar.lessons.length} Lessons</span>
                    <span className="shrink-0 opacity-85 group-hover:scale-105 transition-transform">
                      {getPillarIcon(pillar.number)}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-white group-hover:text-[#F5E3A8] transition-colors leading-snug tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {pillar.oneLineHook}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] w-full flex items-center justify-between text-xs font-mono font-medium text-[#E6C766] group-hover:text-white transition-colors">
                  <span>Enter</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. GLOBAL SESSION SCHEDULE & OPENS/CLOSES COUNTDOWN MATRIX */}
      <EatSessionPlaybookMatrix />

      {/* 4. HIGH-IMPACT TRADING NEWS ALERTS, SESSION ORIGIN & PROJECTIONS */}
      <LiveNewsAlertDeck onOpenNewsPillar={handleOpenNewsPillar} onOpenPair={handleInspectPair} />

      {/* 5. LIVE STRATEGY ACCURACY, RULES & WALK-FORWARD SAMPLES */}
      <StrategyAccuracyDesk markets={liveMarkets} onInspectPair={handleInspectPair} />
    </div>
  );
};
