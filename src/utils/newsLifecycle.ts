import { CurrencyPair } from '../types';
import { HighImpactEconomicEvent } from './liveMarketEngine';
import {
  formatDateInUserTz,
  formatTimeInUserTz,
  getUserTzDateKey,
} from './timezonePreference';

export type NewsLifecyclePhase =
  | 'SCHEDULED'
  | 'UPCOMING_SOON'
  | 'IN_PROGRESS'
  | 'RELEASED_RECENT'
  | 'RELEASED_COOLING'
  | 'CLOSED';

export interface DeskMeta {
  sessionName: string;
  sessionKey: 'NY' | 'LONDON' | 'ASIA' | 'GLOBAL';
  timeZone: string;
  tzLabel: string;
  pairsLabel: string;
  primaryPairs: CurrencyPair[];
}

export interface NewsLifecycleInfo {
  phase: NewsLifecyclePhase;
  label: string;
  timestampLabel: string;
  countdownLabel: string;
  collapseNotice: string | null;
  diffMs: number;
  diffMins: number;
  eatTime: string;
  localTime: string;
  dateLabel: string;
  isTodayEat: boolean;
  shouldShowInBanner: boolean;
  bannerPriority: number;
  cardBgClass: string;
  cardBorderClass: string;
  accentBarClass: string;
  badgeTextClass: string;
  badgeBgClass: string;
  dotClass: string;
  timeTextClass: string;
  isMuted: boolean;
}

export interface PairProjectionCall {
  pair: CurrencyPair;
  action: 'BUY' | 'SELL' | 'WAIT';
  note: string;
}

export interface DirectionalProjection {
  biasDirection: 'BUY' | 'SELL' | 'CONDITIONAL' | 'NEUTRAL';
  biasHeadline: string;
  expectationSummary: string;
  reason: string;
  upsideNote: string;
  downsideNote: string;
  waitNote: string;
  primaryPair: CurrencyPair;
  pairCalls: PairProjectionCall[];
}

export function getCurrencyDeskMeta(currency: string): DeskMeta {
  const ccy = currency.toUpperCase();
  if (ccy === 'USD') {
    return {
      sessionName: 'New York Session',
      sessionKey: 'NY',
      timeZone: 'America/New_York',
      tzLabel: 'ET',
      pairsLabel: 'XAU/USD · EUR/USD · GBP/USD · USD/JPY · US30',
      primaryPairs: ['XAU/USD', 'EUR/USD', 'GBP/USD', 'USD/JPY', 'US30'],
    };
  }
  if (ccy === 'CAD') {
    return {
      sessionName: 'North America / NY',
      sessionKey: 'NY',
      timeZone: 'America/Toronto',
      tzLabel: 'ET',
      pairsLabel: 'USD/CAD · USOIL',
      primaryPairs: ['USD/CAD', 'USOIL'],
    };
  }
  if (ccy === 'GBP') {
    return {
      sessionName: 'London Session',
      sessionKey: 'LONDON',
      timeZone: 'Europe/London',
      tzLabel: 'UK',
      pairsLabel: 'GBP/USD · GBP/JPY',
      primaryPairs: ['GBP/USD', 'GBP/JPY'],
    };
  }
  if (ccy === 'EUR') {
    return {
      sessionName: 'London / Eurozone',
      sessionKey: 'LONDON',
      timeZone: 'Europe/Berlin',
      tzLabel: 'CET',
      pairsLabel: 'EUR/USD · EUR/JPY · GER40',
      primaryPairs: ['EUR/USD', 'EUR/JPY', 'GER40'],
    };
  }
  if (ccy === 'CHF') {
    return {
      sessionName: 'London / Zurich',
      sessionKey: 'LONDON',
      timeZone: 'Europe/Zurich',
      tzLabel: 'CET',
      pairsLabel: 'USD/CHF · EUR/USD',
      primaryPairs: ['USD/CHF', 'EUR/USD'],
    };
  }
  if (ccy === 'JPY') {
    return {
      sessionName: 'Tokyo Session',
      sessionKey: 'ASIA',
      timeZone: 'Asia/Tokyo',
      tzLabel: 'JST',
      pairsLabel: 'USD/JPY · GBP/JPY · EUR/JPY',
      primaryPairs: ['USD/JPY', 'GBP/JPY', 'EUR/JPY'],
    };
  }
  if (ccy === 'AUD') {
    return {
      sessionName: 'Sydney / Asian Session',
      sessionKey: 'ASIA',
      timeZone: 'Australia/Sydney',
      tzLabel: 'AET',
      pairsLabel: 'AUD/USD',
      primaryPairs: ['AUD/USD'],
    };
  }
  if (ccy.includes('XAU')) {
    return {
      sessionName: 'London / COMEX Bullion',
      sessionKey: 'GLOBAL',
      timeZone: 'Europe/London',
      tzLabel: 'UK',
      pairsLabel: 'XAU/USD',
      primaryPairs: ['XAU/USD'],
    };
  }
  return {
    sessionName: 'Global Desk',
    sessionKey: 'GLOBAL',
    timeZone: 'UTC',
    tzLabel: 'UTC',
    pairsLabel: 'Major FX & Gold',
    primaryPairs: ['XAU/USD', 'EUR/USD'],
  };
}

export function getEventTypeTag(name: string): string {
  if (/nfp|non-farm|payroll/i.test(name)) return 'NFP';
  if (/core cpi|\bcpi\b|inflation/i.test(name)) return 'CPI';
  if (/\bpce\b/i.test(name)) return 'PCE';
  if (/\bppi\b/i.test(name)) return 'PPI';
  if (/\bgdp\b/i.test(name)) return 'GDP';
  if (/unemployment|jobless|claim/i.test(name)) return 'CLAIMS';
  if (/fomc|rate decision|cash rate|policy rate|interest rate|ecb|boe|boj|rba|snb|boc/i.test(name)) return 'RATE';
  if (/\bpmi\b|\bism\b/i.test(name)) return 'PMI';
  if (/retail sales/i.test(name)) return 'RETAIL';
  if (/inventory|oil|crude/i.test(name)) return 'OIL';
  if (/speaks|speech|testimony|press|minutes|powell|lagarde|bailey/i.test(name)) return 'SPEECH';
  if (/holiday|bank holiday/i.test(name)) return 'HOLIDAY';
  return 'MACRO';
}

export function formatDurationHms(diffMs: number): string {
  const absSec = Math.max(0, Math.floor(Math.abs(diffMs) / 1000));
  const h = Math.floor(absSec / 3600);
  const m = Math.floor((absSec % 3600) / 60);
  const s = absSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function formatCompactDuration(diffMs: number): string {
  const absSec = Math.max(0, Math.floor(Math.abs(diffMs) / 1000));
  const h = Math.floor(absSec / 3600);
  const m = Math.floor((absSec % 3600) / 60);
  const s = absSec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

export function getNewsLifecycle(
  targetMs: number,
  nowMs: number,
  currency: string
): NewsLifecycleInfo {
  const desk = getCurrencyDeskMeta(currency);
  const dt = new Date(targetMs);
  const eatTime = formatTimeInUserTz(targetMs, false);
  const localTime = `${dt.toLocaleTimeString('en-GB', {
    timeZone: desk.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })} ${desk.tzLabel}`;
  const dateLabel = formatDateInUserTz(targetMs);

  const isTodayEat = getUserTzDateKey(targetMs) === getUserTzDateKey(nowMs);
  const diffMs = targetMs - nowMs;
  const diffMins = diffMs / 60_000;

  if (diffMins >= -15 && diffMins <= 15) {
    const liveCountdown =
      diffMs > 0
        ? `Releases in ${formatCompactDuration(diffMs)}`
        : `Live · ${formatCompactDuration(diffMs)} since release`;
    return {
      phase: 'IN_PROGRESS',
      label: diffMs > 0 ? 'Imminent Release' : 'In Progress',
      timestampLabel: `Release window ${eatTime}`,
      countdownLabel: liveCountdown,
      collapseNotice: null,
      diffMs,
      diffMins,
      eatTime,
      localTime,
      dateLabel,
      isTodayEat,
      shouldShowInBanner: true,
      bannerPriority: 4,
      cardBgClass: 'bg-[#190D12]',
      cardBorderClass: 'border-rose-500/45',
      accentBarClass: 'bg-rose-500',
      badgeTextClass: 'text-rose-200',
      badgeBgClass: 'bg-rose-500/20 border-rose-500/40',
      dotClass: 'bg-rose-400 animate-pulse',
      timeTextClass: 'text-rose-300',
      isMuted: false,
    };
  }

  if (diffMins > 15 && diffMins <= 90) {
    return {
      phase: 'UPCOMING_SOON',
      label: 'Happening Soon',
      timestampLabel: `To release at ${eatTime}`,
      countdownLabel: `In ${formatDurationHms(diffMs)}`,
      collapseNotice: null,
      diffMs,
      diffMins,
      eatTime,
      localTime,
      dateLabel,
      isTodayEat,
      shouldShowInBanner: true,
      bannerPriority: 3,
      cardBgClass: 'bg-[#161209]',
      cardBorderClass: 'border-amber-500/40',
      accentBarClass: 'bg-amber-400',
      badgeTextClass: 'text-amber-200',
      badgeBgClass: 'bg-amber-500/18 border-amber-500/40',
      dotClass: 'bg-amber-400',
      timeTextClass: 'text-amber-300',
      isMuted: false,
    };
  }

  if (diffMins > 90) {
    return {
      phase: 'SCHEDULED',
      label: isTodayEat ? 'Scheduled Today' : 'To Be Released',
      timestampLabel: `To release at ${eatTime}`,
      countdownLabel: `In ${formatDurationHms(diffMs)}`,
      collapseNotice: null,
      diffMs,
      diffMins,
      eatTime,
      localTime,
      dateLabel,
      isTodayEat,
      shouldShowInBanner: isTodayEat,
      bannerPriority: isTodayEat ? 2 : 0,
      cardBgClass: 'bg-[#0B1424]',
      cardBorderClass: 'border-sky-500/35',
      accentBarClass: 'bg-sky-400',
      badgeTextClass: 'text-sky-200',
      badgeBgClass: 'bg-sky-500/15 border-sky-500/35',
      dotClass: 'bg-sky-400',
      timeTextClass: 'text-sky-300',
      isMuted: false,
    };
  }

  if (diffMins >= -60) {
    const elapsedMins = Math.max(1, Math.round(Math.abs(diffMins)));
    const minsToCollapse = Math.max(1, Math.ceil(60 - Math.abs(diffMins)));
    const minsToExit = Math.max(1, Math.ceil(120 - Math.abs(diffMins)));
    return {
      phase: 'RELEASED_RECENT',
      label: `Released at ${eatTime}`,
      timestampLabel: `Released at ${eatTime}`,
      countdownLabel: `${elapsedMins}m ago`,
      collapseNotice: `Collapses in ${minsToCollapse}m · Exits in ${minsToExit}m`,
      diffMs,
      diffMins,
      eatTime,
      localTime,
      dateLabel,
      isTodayEat,
      shouldShowInBanner: true,
      bannerPriority: 1,
      cardBgClass: 'bg-[#0B1613]',
      cardBorderClass: 'border-emerald-500/35',
      accentBarClass: 'bg-emerald-400',
      badgeTextClass: 'text-emerald-200',
      badgeBgClass: 'bg-emerald-500/15 border-emerald-500/35',
      dotClass: 'bg-emerald-400',
      timeTextClass: 'text-emerald-300',
      isMuted: false,
    };
  }

  if (diffMins >= -120) {
    const elapsedMins = Math.max(60, Math.round(Math.abs(diffMins)));
    const minsToExit = Math.max(1, Math.ceil(120 - Math.abs(diffMins)));
    return {
      phase: 'RELEASED_COOLING',
      label: `Released at ${eatTime}`,
      timestampLabel: `Released at ${eatTime}`,
      countdownLabel: `${elapsedMins}m ago`,
      collapseNotice: `Collapsed · Exits page in ${minsToExit}m`,
      diffMs,
      diffMins,
      eatTime,
      localTime,
      dateLabel,
      isTodayEat,
      shouldShowInBanner: true,
      bannerPriority: 0,
      cardBgClass: 'bg-[#0B101B]',
      cardBorderClass: 'border-slate-700/70',
      accentBarClass: 'bg-slate-500',
      badgeTextClass: 'text-slate-300',
      badgeBgClass: 'bg-slate-800/70 border-slate-700/70',
      dotClass: 'bg-slate-400',
      timeTextClass: 'text-slate-300',
      isMuted: true,
    };
  }

  return {
    phase: 'CLOSED',
    label: `Closed · Released ${eatTime}`,
    timestampLabel: `Released at ${eatTime}`,
    countdownLabel: `${formatCompactDuration(diffMs)} ago`,
    collapseNotice: null,
    diffMs,
    diffMins,
    eatTime,
    localTime,
    dateLabel,
    isTodayEat,
    shouldShowInBanner: false,
    bannerPriority: -1,
    cardBgClass: 'bg-[#090D16]',
    cardBorderClass: 'border-slate-800/70',
    accentBarClass: 'bg-slate-600',
    badgeTextClass: 'text-slate-400',
    badgeBgClass: 'bg-slate-800/70 border-slate-700/70',
    dotClass: 'bg-slate-500',
    timeTextClass: 'text-slate-400',
    isMuted: true,
  };
}

function parseNumericToken(value?: string): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[^0-9.\-]/g, '');
  if (!cleaned) return null;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function buildDirectionalProjection(ev: Pick<HighImpactEconomicEvent, 'currency' | 'name' | 'forecast' | 'previous'>): DirectionalProjection {
  const ccy = ev.currency.toUpperCase();
  const title = ev.name;
  const desk = getCurrencyDeskMeta(ccy);
  const f = parseNumericToken(ev.forecast);
  const p = parseNumericToken(ev.previous);
  const isHoliday = /holiday/i.test(title);
  const isSpeech = /speaks|speech|testimony|press|minutes/i.test(title);
  const isInvertedMetric = /unemployment|jobless|claim/i.test(title);

  if (isHoliday) {
    return {
      biasDirection: 'NEUTRAL',
      biasHeadline: `${ccy} Thin Liquidity · No Directional Call`,
      expectationSummary: `Low ${ccy} bank liquidity expected — tighter ranges & occasional wider spreads.`,
      reason: `Bank holiday reduces institutional ${ccy} volume — expect slower ranges and occasional wider spreads.`,
      upsideNote: `Wait for the next full session open before trusting breakouts on ${desk.pairsLabel}.`,
      downsideNote: `Avoid tight stops around off-hour headlines in thin liquidity.`,
      waitNote: `Trade reduced size or focus on active non-${ccy} pairs.`,
      primaryPair: desk.primaryPairs[0],
      pairCalls: desk.primaryPairs.slice(0, 4).map((pair) => ({
        pair,
        action: 'WAIT',
        note: 'Thin liquidity',
      })),
    };
  }

  const pairTemplates = (() => {
    if (ccy === 'USD') {
      return {
        primaryPair: 'XAU/USD' as CurrencyPair,
        strongCcy: 'XAU/USD SELL · EUR/USD SELL · USD/JPY BUY',
        weakCcy: 'XAU/USD BUY · EUR/USD BUY · USD/JPY SELL',
        strongDir: 'SELL' as const,
        weakDir: 'BUY' as const,
        pairs: [
          { pair: 'XAU/USD' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'EUR/USD' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'GBP/USD' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'USD/JPY' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
          { pair: 'US30' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'NAS100' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
        ],
      };
    }
    if (ccy === 'EUR') {
      return {
        primaryPair: 'EUR/USD' as CurrencyPair,
        strongCcy: 'EUR/USD BUY · EUR/JPY BUY · GER40 BUY',
        weakCcy: 'EUR/USD SELL · EUR/JPY SELL · GER40 SELL',
        strongDir: 'BUY' as const,
        weakDir: 'SELL' as const,
        pairs: [
          { pair: 'EUR/USD' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
          { pair: 'EUR/JPY' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
          { pair: 'GER40' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
          { pair: 'USD/CHF' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
        ],
      };
    }
    if (ccy === 'GBP') {
      return {
        primaryPair: 'GBP/USD' as CurrencyPair,
        strongCcy: 'GBP/USD BUY · GBP/JPY BUY',
        weakCcy: 'GBP/USD SELL · GBP/JPY SELL',
        strongDir: 'BUY' as const,
        weakDir: 'SELL' as const,
        pairs: [
          { pair: 'GBP/USD' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
          { pair: 'GBP/JPY' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
        ],
      };
    }
    if (ccy === 'JPY') {
      return {
        primaryPair: 'USD/JPY' as CurrencyPair,
        strongCcy: 'USD/JPY SELL · GBP/JPY SELL · EUR/JPY SELL',
        weakCcy: 'USD/JPY BUY · GBP/JPY BUY · EUR/JPY BUY',
        strongDir: 'SELL' as const,
        weakDir: 'BUY' as const,
        pairs: [
          { pair: 'USD/JPY' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'GBP/JPY' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'EUR/JPY' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
        ],
      };
    }
    if (ccy === 'CAD') {
      return {
        primaryPair: 'USD/CAD' as CurrencyPair,
        strongCcy: 'USD/CAD SELL · USOIL BUY',
        weakCcy: 'USD/CAD BUY · USOIL SELL',
        strongDir: 'SELL' as const,
        weakDir: 'BUY' as const,
        pairs: [
          { pair: 'USD/CAD' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'USOIL' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
        ],
      };
    }
    if (ccy === 'AUD') {
      return {
        primaryPair: 'AUD/USD' as CurrencyPair,
        strongCcy: 'AUD/USD BUY · XAU/USD BUY',
        weakCcy: 'AUD/USD SELL · XAU/USD SELL',
        strongDir: 'BUY' as const,
        weakDir: 'SELL' as const,
        pairs: [
          { pair: 'AUD/USD' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
          { pair: 'XAU/USD' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
        ],
      };
    }
    if (ccy === 'CHF') {
      return {
        primaryPair: 'USD/CHF' as CurrencyPair,
        strongCcy: 'USD/CHF SELL · EUR/USD BUY',
        weakCcy: 'USD/CHF BUY · EUR/USD SELL',
        strongDir: 'SELL' as const,
        weakDir: 'BUY' as const,
        pairs: [
          { pair: 'USD/CHF' as CurrencyPair, onStrong: 'SELL' as const, onWeak: 'BUY' as const },
          { pair: 'EUR/USD' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
        ],
      };
    }
    return {
      primaryPair: 'XAU/USD' as CurrencyPair,
      strongCcy: 'XAU/USD BUY',
      weakCcy: 'XAU/USD SELL',
      strongDir: 'BUY' as const,
      weakDir: 'SELL' as const,
      pairs: [
        { pair: 'XAU/USD' as CurrencyPair, onStrong: 'BUY' as const, onWeak: 'SELL' as const },
      ],
    };
  })();

  const waitNote = `Hold fresh market orders 15m before to 15m after release; confirm candle close & spread return.`;
  const upsideNote = `If Actual beats expectation (${ccy} stronger): watch ${pairTemplates.strongCcy}.`;
  const downsideNote = `If Actual misses expectation (${ccy} softer): watch ${pairTemplates.weakCcy}.`;

  if (isSpeech) {
    return {
      biasDirection: 'CONDITIONAL',
      biasHeadline: `Two-Way Volatility · Wait for Tone`,
      expectationSummary: `Live ${ccy} speech — hawkish favors stronger ${ccy}, dovish softens ${ccy}.`,
      reason: `Headline-driven ${ccy} speech can whipsaw both sides; hawkish remarks favor ${pairTemplates.strongCcy}, dovish favor ${pairTemplates.weakCcy}.`,
      upsideNote: `Hawkish tone (${ccy} firmer): watch ${pairTemplates.strongCcy}.`,
      downsideNote: `Dovish tone (${ccy} softer): watch ${pairTemplates.weakCcy}.`,
      waitNote,
      primaryPair: pairTemplates.primaryPair,
      pairCalls: pairTemplates.pairs.map((item) => ({
        pair: item.pair,
        action: 'WAIT',
        note: 'Wait tone',
      })),
    };
  }

  if (f !== null && p !== null && f !== p) {
    const rawHigher = f > p;
    const expectsStrongerCcy = isInvertedMetric ? !rawHigher : rawHigher;
    const shortReason = expectsStrongerCcy ? `${ccy} stronger` : `${ccy} softer`;
    const metricContext = isInvertedMetric
      ? rawHigher
        ? `rising ${title} points to labor cooling`
        : `falling ${title} signals a tighter labor market`
      : rawHigher
      ? `higher reading favors firmer ${ccy} yields & policy expectations`
      : `softer reading eases ${ccy} rate expectations`;

    return {
      biasDirection: expectsStrongerCcy ? pairTemplates.strongDir : pairTemplates.weakDir,
      biasHeadline: `Projected: ${expectsStrongerCcy ? pairTemplates.strongCcy : pairTemplates.weakCcy}`,
      expectationSummary: `Expecting ${ev.forecast} vs Prev ${ev.previous} (${shortReason} bias).`,
      reason: `Forecast (${ev.forecast}) sits ${rawHigher ? 'above' : 'below'} Previous (${ev.previous}) — ${metricContext}. Confirm actual print after close.`,
      upsideNote,
      downsideNote,
      waitNote,
      primaryPair: pairTemplates.primaryPair,
      pairCalls: pairTemplates.pairs.map((item) => ({
        pair: item.pair,
        action: expectsStrongerCcy ? item.onStrong : item.onWeak,
        note: shortReason,
      })),
    };
  }

  if (ev.forecast && ev.previous) {
    return {
      biasDirection: 'CONDITIONAL',
      biasHeadline: `Neutral Consensus · Trade the Surprise`,
      expectationSummary: `Flat forecast ${ev.forecast} vs Prev ${ev.previous} — surprise sets the move.`,
      reason: `Forecast (${ev.forecast}) matches Previous (${ev.previous}) — direction on ${pairTemplates.primaryPair} depends on whether Actual beats or misses.`,
      upsideNote,
      downsideNote,
      waitNote,
      primaryPair: pairTemplates.primaryPair,
      pairCalls: pairTemplates.pairs.map((item) => ({
        pair: item.pair,
        action: 'WAIT',
        note: 'Flat forecast',
      })),
    };
  }

  return {
    biasDirection: 'CONDITIONAL',
    biasHeadline: `Wait for Actual Print · ${ccy} Catalyst`,
    expectationSummary: `No forecast delta yet — confirm the live ${ccy} number first.`,
    reason: `No consensus delta published yet — confirm the live number first (${pairTemplates.strongCcy} on beat · ${pairTemplates.weakCcy} on miss).`,
    upsideNote,
    downsideNote,
    waitNote,
    primaryPair: pairTemplates.primaryPair,
    pairCalls: pairTemplates.pairs.map((item) => ({
      pair: item.pair,
      action: 'WAIT',
      note: 'Wait print',
    })),
  };
}

export type NewsImpactTier = 'EXTREME' | 'HIGH' | 'MODERATE' | 'LOW_LIQUIDITY';

export interface NewsImpactProfile {
  tier: NewsImpactTier;
  label: string;
  expectedPips: string;
  spreadRisk: string;
  safeAction: string;
  badgeClass: string;
  isHoliday: boolean;
}

export function getNewsImpactProfile(
  name: string,
  currency: string,
  impact: 'HOLIDAY' | 'MEDIUM' | 'HIGH' | 'EXTREME' = 'HIGH'
): NewsImpactProfile {
  const ccy = currency.toUpperCase();
  const title = name || '';

  if (impact === 'HOLIDAY' || /holiday/i.test(title)) {
    return {
      tier: 'LOW_LIQUIDITY',
      label: 'Bank Holiday · Thin Liquidity',
      expectedPips: 'Slow range / low volume',
      spreadRisk: 'Wider Off-Hours',
      safeAction: `No news blackout needed — banks in ${ccy} are closed. Avoid forcing breakouts and reduce size if spreads widen.`,
      badgeClass: 'bg-slate-800/85 border-slate-600/75 text-slate-200',
      isHoliday: true,
    };
  }

  if (
    impact === 'EXTREME' ||
    /rate decision|fomc|ecb|boe|boj|rba|snb|boc|nfp|non-farm|payrolls|\bcpi\b|interest rate|federal funds/i.test(title)
  ) {
    return {
      tier: 'EXTREME',
      label: 'Extreme Impact',
      expectedPips: '80–200+ pips',
      spreadRisk: 'Severe',
      safeAction: `Strict blackout -15m to +15m around release. Wait for the first 15m candle close & spread normalization on ${ccy} pairs.`,
      badgeClass: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
      isHoliday: false,
    };
  }

  if (impact === 'MEDIUM') {
    return {
      tier: 'MODERATE',
      label: 'Medium Impact',
      expectedPips: '20–45 pips',
      spreadRisk: 'Slightly Elevated',
      safeAction: `Check broker spread just before release; avoid ultra-tight stops during the release minute on ${ccy} pairs.`,
      badgeClass: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
      isHoliday: false,
    };
  }

  if (/\bpce\b|\bppi\b|\bgdp\b|powell|testimony|speech|speaks|minutes|press conference|lagarde|bailey|ueda/i.test(title)) {
    return {
      tier: 'HIGH',
      label: 'High Impact',
      expectedPips: '50–120 pips',
      spreadRisk: 'Elevated',
      safeAction: `Avoid fresh market orders during the headline spike; wait for post-release pullback confirmation.`,
      badgeClass: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
      isHoliday: false,
    };
  }

  return {
    tier: 'MODERATE',
    label: 'Medium-High',
    expectedPips: '25–60 pips',
    spreadRisk: 'Elevated',
    safeAction: `Verify current broker spread before entry and avoid tight stop-losses directly inside the release minute.`,
    badgeClass: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
    isHoliday: false,
  };
}

export interface HolidaySummary {
  currencies: string[];
  labels: string[];
  count: number;
  hasToday: boolean;
}

export function summarizeUpcomingHolidays(
  events: Array<{ currency: string; name: string; impact?: string; timestampMs?: number }>,
  nowMs: number,
  horizonHours = 36
): HolidaySummary {
  const todayKey = getUserTzDateKey(nowMs);
  const ccySet = new Set<string>();
  const labelSet = new Set<string>();
  let hasToday = false;

  for (const ev of events) {
    const isHol = ev.impact === 'HOLIDAY' || /holiday/i.test(ev.name || '');
    if (!isHol) continue;
    const ts = ev.timestampMs ?? nowMs;
    const diffHrs = (ts - nowMs) / 3_600_000;
    if (diffHrs < -16 || diffHrs > horizonHours) continue;
    ccySet.add(ev.currency.toUpperCase());
    labelSet.add(ev.name);
    if (getUserTzDateKey(ts) === todayKey || (diffHrs >= -12 && diffHrs <= 12)) {
      hasToday = true;
    }
  }

  return {
    currencies: Array.from(ccySet),
    labels: Array.from(labelSet),
    count: labelSet.size,
    hasToday,
  };
}

