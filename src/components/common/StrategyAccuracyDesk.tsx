import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BrokerId, CurrencyPair } from '../../types';
import {
  MarketScanData,
  getBrokerSpreadForPair,
  getPairSpecs,
  resolveMarketDirection,
  runLiveCandleBacktest,
} from '../../utils/liveMarketEngine';
import {
  formatDateInUserTz,
  formatTimeInUserTz,
  getActiveTimezone,
  subscribeTimezoneChange,
} from '../../utils/timezonePreference';
import {
  downloadWorkspaceBackupFile,
  restoreWorkspaceBackupJson,
} from '../../utils/workspaceBackup';
import { ShareMessageModal } from './ShareMessageModal';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Download,
  Share2,
  ShieldCheck,
  Upload,
} from 'lucide-react';

interface StrategyAccuracyDeskProps {
  markets: MarketScanData[];
  onInspectPair: (pair: CurrencyPair) => void;
}

interface StrategyPlaybook {
  id: string;
  name: string;
  matchTokens: string[];
  bestSession: string;
  trigger: string;
  stopRule: string;
  targetRule: string;
  sampleNote: string;
}

const BROKER_OPTIONS: Array<{ id: BrokerId; label: string }> = [
  { id: 'fxpesa', label: 'FXPesa' },
  { id: 'exness', label: 'Exness' },
  { id: 'hfm', label: 'HFM' },
  { id: 'fbs', label: 'FBS' },
];

const STRATEGY_PLAYBOOKS: StrategyPlaybook[] = [
  {
    id: 'crt_purge',
    name: 'CRT Range Purge & Equilibrium',
    matchTokens: ['crt', 'purge', 'equilibrium'],
    bestSession: 'London & NY Opens',
    trigger:
      'Sweep of prior range high/low followed by a close back inside the range aligned with H1 trend.',
    stopRule: 'Beyond the sweep wick plus volatility buffer (ATR-adjusted).',
    targetRule: '50% equilibrium first (TP1), then opposing range liquidity (TP2).',
    sampleNote: 'Designed to filter fake breakouts during opening bell spikes.',
  },
  {
    id: 'bos_fvg',
    name: 'BOS + Institutional FVG Continuation',
    matchTokens: ['bos', 'silver bullet', 'sniper'],
    bestSession: 'London & NY Overlap',
    trigger:
      'Confirmed Break of Structure with displacement leaving an unfilled Fair Value Gap aligned with 20/50 EMA.',
    stopRule: 'Behind the origin candle or structural swing plus ATR buffer.',
    targetRule: 'TP1 partial bank & breakeven move; TP2 at 1.8x–3.0x R extension.',
    sampleNote: 'Core trend-continuation setup across FX majors, Gold, and Indices.',
  },
  {
    id: 'choch_ob',
    name: 'CHoCH Reversal + Order Block',
    matchTokens: ['choch', 'reversal'],
    bestSession: 'NY Reversal & Late London',
    trigger:
      'Change of Character shift after liquidity sweep, entered only on a retest of the opposing Order Block.',
    stopRule: 'Placed safely outside the reversal extreme wick.',
    targetRule: 'Opposing swing high/low with strict minimum 1:1.5 risk-to-reward.',
    sampleNote: 'Selective counter-trend setup; skipped during chop.',
  },
  {
    id: 'smc_mitigation',
    name: 'SMC Order Block & FVG Mitigation',
    matchTokens: ['smc order block', 'mitigation'],
    bestSession: 'London & New York',
    trigger:
      'Price retraces cleanly into an unmitigated institutional Order Block aligned with 20/50 EMA bias.',
    stopRule: 'Beyond the Order Block invalidation edge.',
    targetRule: 'Nearest structural liquidity pool with trailing stop after TP1.',
    sampleNote: 'Avoids chasing extended candles away from fair value.',
  },
  {
    id: 'ema_pullback',
    name: '20/50 EMA Pullback Limit',
    matchTokens: ['ema', 'golden cross', 'pullback'],
    bestSession: 'All Active Sessions',
    trigger:
      'When RSI or distance from 20 EMA is stretched, wait for a patient limit retest into the value zone.',
    stopRule: 'Beyond the 50 EMA / recent swing invalidation level.',
    targetRule: 'Prior impulse high/low for TP1, then measured move extension.',
    sampleNote: 'Reduces drawdown by preventing late breakout entries.',
  },
  {
    id: 'ict_2022',
    name: 'ICT 2022 Model (Sweep → MSS → FVG)',
    matchTokens: ['ict 2022', 'mss'],
    bestSession: 'London & NY Killzones',
    trigger:
      'Liquidity sweep into HTF level, violent Market Structure Shift (CHoCH/MSS), and calm retest into the resulting Fair Value Gap.',
    stopRule: 'Beyond the sweep extreme or origin displacement candle.',
    targetRule: 'Opposing session liquidity pool (min 1:2.0 to 1:3.0 R:R).',
    sampleNote: 'High-precision 3-step reversal model when market shifts cleanly.',
  },
  {
    id: 'pdh_pdl',
    name: 'PDH / PDL Sweep & Reclaim',
    matchTokens: ['pdh', 'pdl'],
    bestSession: 'London & NY Opens',
    trigger:
      'Wick sweep past yesterday’s Daily High/Low followed by a body close reclaiming back inside the range.',
    stopRule: 'Beyond the sweep wick plus broker spread buffer.',
    targetRule: 'Prior-day 50% equilibrium midpoint (TP1) and opposite side (TP2).',
    sampleNote: 'Targets deep institutional stop clusters above/below prior day.',
  },
  {
    id: 'fakey_inside_bar',
    name: 'Fakey Pattern (Inside Bar False-Break)',
    matchTokens: ['fakey', 'inside bar'],
    bestSession: 'H4 / Daily Swing Closes',
    trigger:
      'Mother Bar → strictly contained Inside Bar → false breakout candle that wicks outside and snaps back inside.',
    stopRule: 'Past the fakeout rejection wick extreme.',
    targetRule: 'Opposite Mother Bar boundary or next major swing level.',
    sampleNote: 'Designed for calm swing traps without staring at M1/M5 noise.',
  },
  {
    id: 'adr_london_close',
    name: 'ADR Exhaustion / London Close Fade',
    matchTokens: ['adr', 'london close'],
    bestSession: 'London Close (18:00–21:00 EAT)',
    trigger:
      'Pair stretches ≥95–100% of its prior-day range into key structure with stretched RSI as European desks lock profits.',
    stopRule: 'Outside the London Close rejection extreme.',
    targetRule: '30–50% intraday retracement; skip on FOMC/NFP/CPI trend days.',
    sampleNote: 'Strictly counter-trend mean reversion on calm non-news days.',
  },
  {
    id: 'session_vwap',
    name: 'Session VWAP Value Pullback',
    matchTokens: ['vwap'],
    bestSession: 'London & NY Active Trend',
    trigger:
      'Sloping session fair-value zone aligned with EMA 20/50 trend flow; enter on calm pullback rather than chasing.',
    stopRule: 'Beyond the opposite side of the fair-value pocket + ATR buffer.',
    targetRule: 'Prior session extreme or measured trend extension.',
    sampleNote: 'Best on Gold, NAS100, US30, Crypto, and clean trending majors.',
  },
  {
    id: 'asian_sweep',
    name: 'Asian Session Liquidity Sweep',
    matchTokens: ['asian'],
    bestSession: 'Tokyo / Pre-London',
    trigger:
      'Stop hunt beyond prior session high/low during lower-volume Tokyo hours on JPY crosses & AUD.',
    stopRule: 'Outside the swept extreme with spread cushion.',
    targetRule: 'Mean reversion toward session midpoint / VWAP.',
    sampleNote: 'Focused strictly on JPY crosses & AUD/USD outside London hours.',
  },
];

function formatOutcomeBadge(outcome: 'TP2_WIN' | 'TP1_BE_SAVE' | 'SL_LOSS' | 'OPEN') {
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

export const StrategyAccuracyDesk: React.FC<StrategyAccuracyDeskProps> = React.memo(
  ({ markets, onInspectPair }) => {
    const [expandedStrategyId, setExpandedStrategyId] = useState<string | null>(null);
    const [expandedPair, setExpandedPair] = useState<CurrencyPair | null>(null);
    const [auditTf, setAuditTf] = useState<'H1' | 'M15'>('H1');
    const [selectedBroker, setSelectedBroker] = useState<BrokerId>('fxpesa');
    const [tzTick, setTzTick] = useState<number>(0);
    const [backupMsg, setBackupMsg] = useState<string | null>(null);
    const [sharePayload, setSharePayload] = useState<{
      title: string;
      subject: string;
      message: string;
    } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      return subscribeTimezoneChange(() => setTzTick((n) => n + 1));
    }, []);

    const activeBrokerLabel =
      BROKER_OPTIONS.find((b) => b.id === selectedBroker)?.label || 'FXPesa';

    const auditSig = useMemo(
      () =>
        `${auditTf}|${selectedBroker}|` +
        markets
          .map((m) => {
            const bars =
              auditTf === 'M15'
                ? m.candles && m.candles.length >= 45
                  ? m.candles
                  : m.h1Candles
                : m.h1Candles && m.h1Candles.length >= 45
                ? m.h1Candles
                : m.candles;
            const last = bars && bars.length > 0 ? bars[bars.length - 1] : null;
            return `${m.pair}:${bars?.length ?? 0}:${last?.time ?? 0}:${last?.close ?? 0}:${m.recommendedStrategy ?? ''}`;
          })
          .join('|'),
      [markets, auditTf, selectedBroker]
    );

    const liveAudit = useMemo(() => {
      const perPair = markets
        .map((m) => {
          const bars =
            auditTf === 'M15'
              ? m.candles && m.candles.length >= 45
                ? m.candles
                : m.h1Candles
              : m.h1Candles && m.h1Candles.length >= 45
              ? m.h1Candles
              : m.candles;
          if (!bars || bars.length < 45) return null;
          const bt = runLiveCandleBacktest({
            pair: m.pair,
            candles: bars,
            h1Candles: m.h1Candles,
            atrPips: m.atrPips,
            brokerSpread: getBrokerSpreadForPair(m.pair, selectedBroker),
          });
          return { market: m, stats: bt };
        })
        .filter(
          (
            x
          ): x is { market: MarketScanData; stats: ReturnType<typeof runLiveCandleBacktest> } =>
            x !== null
        );
      // eslint-disable-next-line react-hooks/exhaustive-deps
      void auditSig;

      let totalTrades = 0;
      let totalTp1Wins = 0;
      let totalTp2Wins = 0;
      let totalLosses = 0;
      let sumR = 0;
      let grossWinR = 0;
      let grossLossR = 0;

      perPair.forEach(({ stats }) => {
        totalTrades += stats.sampleTrades;
        totalTp1Wins += stats.tp1BreakevenWins + stats.fullTp2Wins;
        totalTp2Wins += stats.fullTp2Wins;
        totalLosses += stats.losses;
        sumR += stats.netExpectancyR * stats.sampleTrades;
        if (stats.netExpectancyR >= 0) {
          grossWinR += Math.max(0, stats.netExpectancyR * stats.sampleTrades);
        } else {
          grossLossR += Math.abs(stats.netExpectancyR * stats.sampleTrades);
        }
      });

      const tp1WinRatePct = totalTrades > 0 ? Math.round((totalTp1Wins / totalTrades) * 100) : 0;
      const fullWinRatePct = totalTrades > 0 ? Math.round((totalTp2Wins / totalTrades) * 100) : 0;
      const avgExpectancyR = totalTrades > 0 ? Number((sumR / totalTrades).toFixed(2)) : 0;
      const pfLabel =
        grossLossR > 0 ? (grossWinR / grossLossR).toFixed(2) : totalTp1Wins > 0 ? '∞' : '—';

      return {
        perPair,
        totalTrades,
        totalTp1Wins,
        totalTp2Wins,
        totalLosses,
        tp1WinRatePct,
        fullWinRatePct,
        avgExpectancyR,
        pfLabel,
        instrumentsAudited: perPair.length,
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [auditSig]);

    const sampleSetups = useMemo(() => {
      return [...liveAudit.perPair]
        .sort((a, b) => {
          const aHas = a.stats.sampleTrades > 0 ? 1 : 0;
          const bHas = b.stats.sampleTrades > 0 ? 1 : 0;
          if (bHas !== aHas) return bHas - aHas;
          if (b.stats.netExpectancyR !== a.stats.netExpectancyR) {
            return b.stats.netExpectancyR - a.stats.netExpectancyR;
          }
          return b.stats.sampleTrades - a.stats.sampleTrades;
        })
        .slice(0, 8);
    }, [liveAudit.perPair]);

    const handleShareFullReport = () => {
      const tz = getActiveTimezone();
      const topLines = sampleSetups
        .filter((x) => x.stats.sampleTrades > 0)
        .slice(0, 6)
        .map(
          ({ market, stats }) =>
            `• ${market.pair}: ${stats.sampleTrades} trades | TP1+ ${stats.tp1WinRatePct}% | ${
              stats.netExpectancyR >= 0 ? '+' : ''
            }${stats.netExpectancyR.toFixed(2)}R`
        );
      const body = [
        `PivotFX Live ${auditTf} Walk-Forward Audit (${activeBrokerLabel} spreads)`,
        `Generated: ${formatDateInUserTz(Date.now())} ${formatTimeInUserTz(Date.now(), false)}`,
        `Timezone: ${tz.label}`,
        ``,
        `Closed Samples: ${liveAudit.totalTrades} across ${liveAudit.instrumentsAudited} instruments`,
        `TP1+ Hit Rate: ${liveAudit.totalTrades > 0 ? `${liveAudit.tp1WinRatePct}%` : '—'}`,
        `Full TP2 Rate: ${liveAudit.totalTrades > 0 ? `${liveAudit.fullWinRatePct}%` : '—'}`,
        `Avg Expectancy: ${
          liveAudit.totalTrades > 0
            ? `${liveAudit.avgExpectancyR >= 0 ? '+' : ''}${liveAudit.avgExpectancyR.toFixed(2)}R`
            : '—'
        }`,
        ...(topLines.length > 0 ? ['', 'Top Audited Instruments:', ...topLines] : []),
      ].join('\n');
      setSharePayload({
        title: `Share ${auditTf} Accuracy Report`,
        subject: `PivotFX Live ${auditTf} Accuracy Audit (${activeBrokerLabel})`,
        message: body,
      });
    };

    const handleSharePairProof = (
      market: MarketScanData,
      stats: ReturnType<typeof runLiveCandleBacktest>
    ) => {
      const specs = getPairSpecs(market.pair);
      const sigs = (stats.recentSignals || []).slice(-8).reverse();
      const tradeLines = sigs.map((s) => {
        const dt = `${formatDateInUserTz(s.time * 1000)} ${formatTimeInUserTz(s.time * 1000, false)}`;
        const badge = formatOutcomeBadge(s.outcome).label;
        const rText =
          s.outcome === 'OPEN'
            ? 'running'
            : `${s.rMultiple >= 0 ? '+' : ''}${s.rMultiple.toFixed(2)}R`;
        return `• ${dt} | ${s.direction} @ ${s.price.toFixed(specs.decimals)} | ${badge} (${rText})`;
      });
      const body = [
        `PivotFX ${auditTf} Trade Proof — ${market.pair} (${activeBrokerLabel})`,
        `Strategy: ${market.recommendedStrategy || '20/50 EMA Pullback'}`,
        `Closed Trades: ${stats.sampleTrades} | TP1+ Rate: ${
          stats.sampleTrades > 0 ? `${stats.tp1WinRatePct}%` : '—'
        } | Expectancy: ${
          stats.sampleTrades > 0
            ? `${stats.netExpectancyR >= 0 ? '+' : ''}${stats.netExpectancyR.toFixed(2)}R`
            : '—'
        }`,
        ...(tradeLines.length > 0 ? ['', 'Recent Walk-Forward Trades:', ...tradeLines] : []),
      ].join('\n');
      setSharePayload({
        title: `Share ${market.pair} Trade Proof`,
        subject: `PivotFX ${market.pair} ${auditTf} Trade Proof (${activeBrokerLabel})`,
        message: body,
      });
    };

    const handleExportBackup = () => {
      const count = downloadWorkspaceBackupFile();
      setBackupMsg(`Saved ${count} settings to backup file.`);
      window.setTimeout(() => setBackupMsg(null), 3500);
    };

    const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      const text = await file.text();
      const result = restoreWorkspaceBackupJson(text);
      if (result.ok) {
        setBackupMsg(`Restored ${result.restored} items — refreshing...`);
        window.setTimeout(() => window.location.reload(), 900);
      } else {
        setBackupMsg(result.error || 'Restore failed.');
        window.setTimeout(() => setBackupMsg(null), 4000);
      }
    };

    // touch tzTick so React re-renders timestamps when timezone changes
    void tzTick;

    return (
      <section className="space-y-6 tabular-nums">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 flex-wrap">
              <BarChart3 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>
                Live Walk-Forward Audit · Spread-Adjusted {auditTf} Candles ({activeBrokerLabel})
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
              Strategy Accuracy &amp; Live Samples
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Multi-Timeframe Switcher */}
            <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#0C1220] border border-slate-800/80 text-xs font-mono">
              {(['H1', 'M15'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    setAuditTf(tf);
                    setExpandedPair(null);
                  }}
                  className={`min-h-[32px] px-2.5 py-1 rounded-md transition ${
                    auditTf === tf
                      ? 'bg-[#D4AF37]/15 text-[#F3D36B] font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            {/* Broker Spread Switcher */}
            <select
              value={selectedBroker}
              onChange={(e) => setSelectedBroker(e.target.value as BrokerId)}
              aria-label="Broker spread filter"
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#0C1220] border border-slate-800/80 hover:border-slate-700 text-xs font-mono text-slate-200 outline-none cursor-pointer"
            >
              {BROKER_OPTIONS.map((b) => (
                <option key={b.id} value={b.id} className="bg-[#0C1220]">
                  {b.label} Spreads
                </option>
              ))}
            </select>

            {/* Share Report */}
            <button
              type="button"
              onClick={handleShareFullReport}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-[#D4AF37]/40 text-xs font-mono font-medium text-[#D4AF37] hover:text-white inline-flex items-center gap-1.5 transition whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            {/* Portable Sync Backup */}
            <button
              type="button"
              onClick={handleExportBackup}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-xs font-mono text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition whitespace-nowrap"
              title="Download backup of Journal, Watchlist, Armed Alerts & Timezone"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-slate-600 text-xs font-mono text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition whitespace-nowrap"
              title="Restore saved PivotFX backup JSON file"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restore</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </div>
        </div>

        {backupMsg && (
          <div className="px-4 py-2.5 rounded-xl bg-[#0C1220] border border-[#D4AF37]/35 text-xs font-mono text-[#F3D36B]">
            {backupMsg}
          </div>
        )}

        {/* Live Aggregate Metrics Strip */}
        <div className="rounded-2xl bg-[#0C1220] border border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/70 font-mono">
          <div className="p-4 sm:p-5 space-y-1">
            <span className="text-[11px] text-slate-500 block">Closed Samples</span>
            <strong className="text-xl sm:text-2xl text-white font-bold">
              {liveAudit.totalTrades}
            </strong>
            <span className="text-[11px] text-slate-400 block">
              Across {liveAudit.instrumentsAudited} live instruments
            </span>
          </div>
          <div className="p-4 sm:p-5 space-y-1">
            <span className="text-[11px] text-slate-500 block">TP1+ Hit Rate</span>
            <strong className="text-xl sm:text-2xl text-[#00C261] font-bold">
              {liveAudit.totalTrades > 0 ? `${liveAudit.tp1WinRatePct}%` : '—'}
            </strong>
            <span className="text-[11px] text-slate-400 block">
              {liveAudit.totalTp1Wins} hits · {liveAudit.totalLosses} losses
            </span>
          </div>
          <div className="p-4 sm:p-5 space-y-1">
            <span className="text-[11px] text-slate-500 block">Full TP2 Rate</span>
            <strong className="text-xl sm:text-2xl text-[#D4AF37] font-bold">
              {liveAudit.totalTrades > 0 ? `${liveAudit.fullWinRatePct}%` : '—'}
            </strong>
            <span className="text-[11px] text-slate-400 block">
              {liveAudit.totalTp2Wins} full target runs
            </span>
          </div>
          <div className="p-4 sm:p-5 space-y-1">
            <span className="text-[11px] text-slate-500 block">Avg Expectancy</span>
            <strong
              className={`text-xl sm:text-2xl font-bold ${
                liveAudit.avgExpectancyR >= 0 ? 'text-[#00C261]' : 'text-amber-300'
              }`}
            >
              {liveAudit.totalTrades > 0
                ? `${liveAudit.avgExpectancyR >= 0 ? '+' : ''}${liveAudit.avgExpectancyR.toFixed(2)}R`
                : '—'}
            </strong>
            <span className="text-[11px] text-slate-400 block">
              Net factor {liveAudit.pfLabel} ({activeBrokerLabel} spread)
            </span>
          </div>
        </div>

        {/* 6 Clickable Strategy Playbook Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {STRATEGY_PLAYBOOKS.map((strat) => {
            const isExpanded = expandedStrategyId === strat.id;
            const matched = liveAudit.perPair.filter(({ market }) => {
              const label = (market.recommendedStrategy || '').toLowerCase();
              return strat.matchTokens.some((tok) => label.includes(tok));
            });
            const sampleTrades = matched.reduce((acc, item) => acc + item.stats.sampleTrades, 0);
            const wins = matched.reduce(
              (acc, item) => acc + item.stats.tp1BreakevenWins + item.stats.fullTp2Wins,
              0
            );
            const winRate = sampleTrades > 0 ? Math.round((wins / sampleTrades) * 100) : null;
            const avgR =
              sampleTrades > 0
                ? matched.reduce(
                    (acc, item) => acc + item.stats.netExpectancyR * item.stats.sampleTrades,
                    0
                  ) / sampleTrades
                : null;

            return (
              <article
                key={strat.id}
                className="rounded-2xl bg-[#0C1220] border border-slate-800/80 hover:border-slate-700 transition-colors overflow-hidden"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedStrategyId(isExpanded ? null : strat.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedStrategyId(isExpanded ? null : strat.id);
                    }
                  }}
                  className="p-4 sm:p-5 cursor-pointer space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                        {strat.name}
                      </h3>
                      <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
                        {strat.bestSession}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-xs font-mono font-semibold whitespace-nowrap ${
                          winRate === null
                            ? 'text-slate-500'
                            : avgR !== null && avgR < 0
                            ? 'text-amber-300'
                            : 'text-[#00C261]'
                        }`}
                      >
                        {winRate !== null ? `${winRate}%` : 'Rules'}
                      </span>
                      <span className="text-slate-500">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-2.5 border-t border-slate-800/70 space-y-2 text-xs leading-relaxed">
                      <p className="text-slate-300">{strat.trigger}</p>
                      <p className="text-[11px] text-slate-400">
                        <span className="font-mono text-slate-500 mr-1.5">SL</span>
                        {strat.stopRule}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        <span className="font-mono text-slate-500 mr-1.5">TP</span>
                        {strat.targetRule}
                      </p>
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-slate-400 truncate">
                      {matched.length > 0 && sampleTrades > 0
                        ? `${sampleTrades} samples · ${avgR !== null && avgR >= 0 ? '+' : ''}${avgR?.toFixed(2)}R`
                        : 'Click card for rules'}
                    </span>
                    {matched[0] && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectPair(matched[0].market.pair);
                        }}
                        className="text-[#D4AF37] hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition"
                      >
                        <span>{matched[0].market.pair}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Live Walk-Forward Sample Table with Expandable Trade Proof Drawer */}
        {sampleSetups.length > 0 && (
          <div className="rounded-2xl bg-[#0C1220] border border-slate-800/80 overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="space-y-0.5">
                <span className="text-slate-200 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00C261]" />
                  <span>Live {auditTf} Instrument Samples</span>
                </span>
                <p className="text-[11px] font-sans text-slate-400">
                  Click any row to open its trade-by-trade proof drawer, inspect its chart, or share via WhatsApp / Gmail.
                </p>
              </div>
              <span className="text-slate-500">{activeBrokerLabel} spreads included</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800/70 text-[11px] text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Instrument</th>
                    <th className="py-2.5 px-4 font-medium">Strategy Active</th>
                    <th className="py-2.5 px-4 font-medium text-right">Samples</th>
                    <th className="py-2.5 px-4 font-medium text-right">TP1+ Rate</th>
                    <th className="py-2.5 px-4 font-medium text-right">Expectancy</th>
                    <th className="py-2.5 px-4 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {sampleSetups.map(({ market, stats }) => {
                    const isCaution = stats.sampleTrades >= 3 && stats.netExpectancyR < 0;
                    const isOpen = expandedPair === market.pair;
                    const dir = resolveMarketDirection(market);
                    const specs = getPairSpecs(market.pair);
                    const signals = (stats.recentSignals || []).slice(-10).reverse();

                    return (
                      <React.Fragment key={market.pair}>
                        <tr
                          onClick={() => setExpandedPair(isOpen ? null : market.pair)}
                          className={`cursor-pointer transition-colors ${
                            isOpen ? 'bg-slate-800/45' : 'hover:bg-slate-800/35'
                          }`}
                        >
                          <td className="py-3 px-4 font-semibold text-white whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5">
                              {isOpen ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#D4AF37]" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                              )}
                              <span>{market.pair}</span>
                            </span>
                            <span className="ml-2 text-[11px] text-slate-500 font-normal">
                              {market.executionReadiness === 'NO_TRADE_CLOSED' ? 'Closed' : dir}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-300 font-sans max-w-[260px] truncate">
                            {market.recommendedStrategy || '20/50 EMA Pullback'}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-300">
                            {stats.sampleTrades}
                          </td>
                          <td className="py-3 px-4 text-right text-[#00C261]">
                            {stats.sampleTrades > 0 ? `${stats.tp1WinRatePct}%` : '—'}
                          </td>
                          <td
                            className={`py-3 px-4 text-right font-semibold ${
                              stats.netExpectancyR >= 0 ? 'text-[#00C261]' : 'text-amber-300'
                            }`}
                          >
                            {stats.sampleTrades > 0
                              ? `${stats.netExpectancyR >= 0 ? '+' : ''}${stats.netExpectancyR.toFixed(2)}R`
                              : '—'}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <span
                              className={`text-[11px] font-semibold ${
                                stats.sampleTrades === 0
                                  ? 'text-slate-500'
                                  : stats.sampleTrades < 3
                                  ? 'text-slate-400'
                                  : isCaution
                                  ? 'text-amber-300'
                                  : 'text-[#00C261]'
                              }`}
                            >
                              {stats.sampleTrades === 0
                                ? 'No Signal'
                                : stats.sampleTrades < 3
                                ? 'Low Sample'
                                : isCaution
                                ? 'Caution'
                                : 'Positive Edge'}
                            </span>
                          </td>
                        </tr>

                        {isOpen && (
                          <tr className="bg-[#090E18]">
                            <td colSpan={6} className="px-4 sm:px-6 py-4 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-sans text-slate-300">
                                  {stats.summary}
                                </p>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSharePairProof(market, stats);
                                    }}
                                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#0C1220] hover:bg-slate-800 border border-slate-700 hover:border-[#D4AF37]/40 text-[11px] font-mono text-[#D4AF37] hover:text-white inline-flex items-center gap-1 transition whitespace-nowrap"
                                  >
                                    <Share2 className="w-3 h-3" />
                                    <span>Share Proof</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onInspectPair(market.pair);
                                    }}
                                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37] border border-[#D4AF37]/40 text-[11px] font-mono font-semibold text-[#F3D36B] hover:text-black inline-flex items-center gap-1 transition whitespace-nowrap"
                                  >
                                    <span>Inspect Chart</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {signals.length === 0 ? (
                                <p className="text-[11px] font-mono text-slate-500">
                                  No breakout triggers closed in this {auditTf} window. Try switching timeframe above.
                                </p>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                  {signals.map((sig, idx) => {
                                    const badge = formatOutcomeBadge(sig.outcome);
                                    return (
                                      <div
                                        key={`${market.pair}-${sig.time}-${idx}`}
                                        className="px-3 py-2 rounded-xl bg-[#0C1220] border border-slate-800/80 flex items-center justify-between gap-2 text-[11px]"
                                      >
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-1.5">
                                            <span
                                              className={`font-bold ${
                                                sig.direction === 'BUY'
                                                  ? 'text-[#00C261]'
                                                  : 'text-rose-400'
                                              }`}
                                            >
                                              {sig.direction}
                                            </span>
                                            <span className="text-slate-200">
                                              @ {sig.price.toFixed(specs.decimals)}
                                            </span>
                                          </div>
                                          <span className="text-[10px] text-slate-500 block truncate">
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
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <ShareMessageModal
          open={sharePayload !== null}
          onClose={() => setSharePayload(null)}
          title={sharePayload?.title || 'Share Report'}
          subject={sharePayload?.subject || 'PivotFX Report'}
          defaultMessage={sharePayload?.message || ''}
        />
      </section>
    );
  }
);
