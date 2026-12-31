import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair, PageTab } from '../../types';
import {
  HighImpactEconomicEvent,
  getCalendarSyncMeta,
  getUpcomingEconomicEvents,
  refreshLiveEconomicCalendar,
  subscribeCalendarUpdates,
  globalLiveStream,
} from '../../utils/liveMarketEngine';
import {
  buildDirectionalProjection,
  getEventTypeTag,
  getNewsImpactProfile,
  getNewsLifecycle,
  summarizeUpcomingHolidays,
} from '../../utils/newsLifecycle';
import {
  formatTimeInUserTz,
  getActiveTimezone,
  subscribeTimezoneChange,
} from '../../utils/timezonePreference';
import {
  Bell,
  BellOff,
  Calendar,
  CalendarOff,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  RefreshCw,
  Share2,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ShareMessageModal } from '../common/ShareMessageModal';

interface NewsPillarWorkstationProps {
  onNavigatePillar?: (route: PageTab) => void;
}

type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
type SessionKey = 'NY' | 'LONDON' | 'ASIA' | 'GLOBAL';
type CategoryKey = 'INFLATION' | 'EMPLOYMENT' | 'CENTRAL_BANK' | 'GROWTH';
type HierarchyMode = 'DAY' | 'SESSION' | 'CATEGORY';

interface NewsSubItem {
  id: string;
  isLiveFeed: boolean;
  day: DayKey;
  dateLabel: string;
  currency: string;
  title: string;
  sessionKey: SessionKey;
  sessionLabel: string;
  categoryKey: CategoryKey;
  categoryLabel: string;
  eatTime: string;
  localTime: string;
  tzLabel: string;
  timestampMs?: number;
  impact: 'HOLIDAY' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  forecast?: string;
  previous?: string;
  affectedPairs: CurrencyPair[];
  primaryNote: string;
  bullishScenario: string;
  bearishScenario: string;
  waitRule: string;
}

const ARMED_STORAGE_KEY = 'pivotfx_armed_news_ids';

const DAY_META: Record<DayKey, { fullName: string; theme: string; summary: string }> = {
  Mon: {
    fullName: 'Monday',
    theme: 'Week Open & PMI Positioning',
    summary: 'Institutions establish weekly opening ranges; watch early European/US PMI and central bank remarks.',
  },
  Tue: {
    fullName: 'Tuesday',
    theme: 'Inflation & Confidence Prints',
    summary: 'PPI, consumer confidence, and European sentiment set mid-week directional flow across majors and gold.',
  },
  Wed: {
    fullName: 'Wednesday',
    theme: 'CPI / GDP & Central Bank Focus',
    summary: 'Highest mid-week volatility window: US GDP/PCE/CPI, Crude Oil inventories, and FOMC minutes.',
  },
  Thu: {
    fullName: 'Thursday',
    theme: 'Policy Rates & Jobless Claims',
    summary: 'ECB/BOE rate decisions, US Initial Jobless Claims, and NY follow-through breakouts.',
  },
  Fri: {
    fullName: 'Friday',
    theme: 'NFP & Weekly Close Repricing',
    summary: 'US Non-Farm Payrolls and employment releases drive heavy USD, Gold, and Index expansion before weekly settlement.',
  },
};

const SESSION_META: Record<SessionKey, { label: string; summary: string }> = {
  NY: {
    label: 'New York Session',
    summary: 'USD, CAD, US30, NAS100, USOIL, and COMEX Gold macro drivers.',
  },
  LONDON: {
    label: 'London & Eurozone',
    summary: 'GBP, EUR, CHF, and GER40 releases and London Bullion fix.',
  },
  ASIA: {
    label: 'Tokyo & Sydney',
    summary: 'BOJ, JPY crosses, RBA, and AUD liquidity windows.',
  },
  GLOBAL: {
    label: 'Global / Bullion',
    summary: 'Cross-desk energy, bullion, and macro policy releases.',
  },
};

function getSessionHoursLabel(sessionKey: SessionKey): string {
  if (sessionKey === 'GLOBAL') return 'All Sessions';
  const activeTz = getActiveTimezone();
  const fmt = (utcHour: number, utcMin: number) =>
    new Date(Date.UTC(2026, 0, 7, utcHour, utcMin)).toLocaleTimeString('en-GB', {
      timeZone: activeTz.timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  if (sessionKey === 'NY') return `${fmt(12, 30)} – ${fmt(19, 30)} ${activeTz.shortLabel}`;
  if (sessionKey === 'LONDON') return `${fmt(7, 0)} – ${fmt(15, 30)} ${activeTz.shortLabel}`;
  return `${fmt(23, 30)} – ${fmt(6, 0)} ${activeTz.shortLabel}`;
}

const CATEGORY_META: Record<CategoryKey, { label: string; summary: string }> = {
  INFLATION: {
    label: 'Inflation (CPI / PCE / PPI)',
    summary: 'Directly shifts rate expectations; upside surprises lift the currency and pressure gold/equities.',
  },
  EMPLOYMENT: {
    label: 'Employment (NFP / Claims)',
    summary: 'Strong jobs data reinforces hawkish policy; weaker jobs soften the currency and lift safe havens.',
  },
  CENTRAL_BANK: {
    label: 'Central Banks & Speeches',
    summary: 'Rate decisions and governor speeches create sharp two-way whipsaws before trend selection.',
  },
  GROWTH: {
    label: 'Growth (GDP / PMI / Retail)',
    summary: 'Measures economic momentum; beats reinforce pro-cyclical FX and index strength.',
  },
};

function getSessionForCurrency(currency: string): { key: SessionKey; label: string; tz: string; tzLabel: string } {
  const c = currency.toUpperCase();
  if (c === 'USD' || c === 'CAD') return { key: 'NY', label: c === 'USD' ? 'New York Session' : 'North America / NY', tz: 'America/New_York', tzLabel: 'ET' };
  if (c === 'GBP' || c === 'EUR' || c === 'CHF') return { key: 'LONDON', label: 'London / Eurozone', tz: c === 'GBP' ? 'Europe/London' : 'Europe/Berlin', tzLabel: c === 'GBP' ? 'UK' : 'CET' };
  if (c === 'JPY' || c === 'AUD') return { key: 'ASIA', label: c === 'JPY' ? 'Tokyo Session' : 'Sydney / Asian', tz: c === 'JPY' ? 'Asia/Tokyo' : 'Australia/Sydney', tzLabel: c === 'JPY' ? 'JST' : 'AET' };
  return { key: 'GLOBAL', label: 'Global / Bullion', tz: 'Europe/London', tzLabel: 'UK' };
}

function classifyCategory(title: string): CategoryKey {
  if (/cpi|pce|ppi|inflation|price/i.test(title)) return 'INFLATION';
  if (/nfp|payroll|employ|job|claim|wage|unemploy/i.test(title)) return 'EMPLOYMENT';
  if (/gdp|pmi|retail|sales|manufacturing|production|inventory|oil/i.test(title)) return 'GROWTH';
  return 'CENTRAL_BANK';
}

function getPairsForCurrency(currency: string): CurrencyPair[] {
  const c = currency.toUpperCase();
  if (c === 'USD') return ['EUR/USD', 'GBP/USD', 'XAU/USD', 'USD/JPY', 'US30'];
  if (c === 'EUR') return ['EUR/USD', 'EUR/JPY', 'GER40'];
  if (c === 'GBP') return ['GBP/USD', 'GBP/JPY'];
  if (c === 'JPY') return ['USD/JPY', 'GBP/JPY', 'EUR/JPY'];
  if (c === 'CAD') return ['USD/CAD', 'USOIL'];
  if (c === 'AUD') return ['AUD/USD'];
  if (c === 'CHF') return ['USD/CHF', 'EUR/USD'];
  return ['XAU/USD', 'EUR/USD'];
}

function buildScenarioPlaybook(currency: string, title: string, forecast?: string, previous?: string) {
  const c = currency.toUpperCase();
  const isHoliday = /holiday/i.test(title);
  const isSpeech = /speaks|speech|testimony|minutes|press/i.test(title);

  if (isHoliday) {
    return {
      primaryNote: `Low ${c} liquidity day — avoid forcing breakouts and protect spreads.`,
      bullishScenario: `Normal ranges resume on the next session open; stick to H1 pullback levels.`,
      bearishScenario: `Expect sudden thin-book spikes if off-hour headlines hit ${c} pairs.`,
      waitRule: `Trade reduced size or focus on active non-${c} desks (e.g., Crypto or unaffected majors).`,
    };
  }

  if (c === 'USD') {
    return {
      primaryNote: forecast && previous
        ? `Forecast ${forecast} vs Prev ${previous} — surprise deviation sets USD direction for the NY session.`
        : isSpeech
        ? `Watch hawkish vs dovish tone on rates; avoid entering on the first headline spike.`
        : `High-impact USD release driving DXY, FX majors, Gold, and US Indices.`,
      bullishScenario: `If Actual > Forecast (USD strong): watch SELL EUR/USD · SELL GBP/USD · SELL XAU/USD · BUY USD/JPY after 15m close.`,
      bearishScenario: `If Actual < Forecast (USD soft): watch BUY EUR/USD · BUY GBP/USD · BUY XAU/USD · SELL USD/JPY after 15m close.`,
      waitRule: `Hold market orders 15m before to 15m after release; confirm candle close + spread return.`,
    };
  }
  if (c === 'EUR') {
    return {
      primaryNote: forecast && previous
        ? `Forecast ${forecast} vs Prev ${previous} — drives EUR/USD, EUR/JPY, and GER40.`
        : `Key Eurozone catalyst impacting London session volatility.`,
      bullishScenario: `If Actual > Forecast (EUR strong): watch BUY EUR/USD · BUY EUR/JPY on pullback retest.`,
      bearishScenario: `If Actual < Forecast (EUR soft): watch SELL EUR/USD · SELL EUR/JPY after structure break.`,
      waitRule: `Wait for the initial 10–15m London spike to settle before placing entries.`,
    };
  }
  if (c === 'GBP') {
    return {
      primaryNote: forecast && previous
        ? `Forecast ${forecast} vs Prev ${previous} — moves GBP/USD and GBP/JPY rapidly.`
        : `UK macro print prone to sharp initial wick sweeps.`,
      bullishScenario: `If Actual > Forecast (GBP strong): watch BUY GBP/USD · BUY GBP/JPY once H1 aligns.`,
      bearishScenario: `If Actual < Forecast (GBP soft): watch SELL GBP/USD · SELL GBP/JPY on failed retest.`,
      waitRule: `Pause new market orders 15m around release; protect tight stops on GBP/JPY.`,
    };
  }
  if (c === 'JPY') {
    return {
      primaryNote: forecast && previous
        ? `Forecast ${forecast} vs Prev ${previous} — drives Yen crosses across Asian & London desks.`
        : `BOJ / JPY policy headline capable of sharp multi-pip reversals.`,
      bullishScenario: `If hawkish / JPY strong: watch SELL USD/JPY · SELL GBP/JPY · SELL EUR/JPY.`,
      bearishScenario: `If dovish / JPY weak: watch BUY USD/JPY · BUY GBP/JPY · BUY EUR/JPY.`,
      waitRule: `Avoid tight stops during Governor speeches; wait for post-event structure.`,
    };
  }
  if (c === 'CAD') {
    return {
      primaryNote: forecast && previous
        ? `Forecast ${forecast} vs Prev ${previous} — impacts USD/CAD and correlates with Oil.`
        : `Canadian macro catalyst; cross-check WTI Oil direction.`,
      bullishScenario: `If Actual > Forecast (CAD strong): watch SELL USD/CAD after confirmation close.`,
      bearishScenario: `If Actual < Forecast (CAD soft): watch BUY USD/CAD aligned with US session flow.`,
      waitRule: `Pause entries 15m before/after release, especially alongside 15:30/16:30 EAT US data.`,
    };
  }
  return {
    primaryNote: forecast && previous
      ? `Forecast ${forecast} vs Prev ${previous} — watch ${c} spread expansion.`
      : `High-impact ${c} macro release.`,
    bullishScenario: `If Actual > Forecast (${c} strong): look for continuation BUY on ${c} base pairs.`,
    bearishScenario: `If Actual < Forecast (${c} soft): look for pullback SELL on ${c} base pairs.`,
    waitRule: `Pause fresh market entries -15m to +15m around the print.`,
  };
}

const WEEKLY_PLAYBOOK_TEMPLATES: Omit<NewsSubItem, 'id' | 'isLiveFeed' | 'dateLabel'>[] = [
  {
    day: 'Mon',
    currency: 'EUR',
    title: 'Eurozone & German Flash PMI Window (Weekly Guide)',
    sessionKey: 'LONDON',
    sessionLabel: 'London / Eurozone',
    categoryKey: 'GROWTH',
    categoryLabel: 'Growth (GDP / PMI / Retail)',
    eatTime: '11:30 EAT',
    localTime: '09:30 CET',
    tzLabel: 'CET',
    impact: 'HIGH',
    affectedPairs: ['EUR/USD', 'EUR/JPY', 'GER40'],
    ...buildScenarioPlaybook('EUR', 'Eurozone Flash PMI'),
  },
  {
    day: 'Mon',
    currency: 'USD',
    title: 'NY Opening Range & ISM Manufacturing Slot',
    sessionKey: 'NY',
    sessionLabel: 'New York Session',
    categoryKey: 'GROWTH',
    categoryLabel: 'Growth (GDP / PMI / Retail)',
    eatTime: '17:00 EAT',
    localTime: '09:00 ET',
    tzLabel: 'ET',
    impact: 'HIGH',
    affectedPairs: ['EUR/USD', 'XAU/USD', 'US30', 'NAS100'],
    ...buildScenarioPlaybook('USD', 'ISM Manufacturing PMI'),
  },
  {
    day: 'Tue',
    currency: 'GBP',
    title: 'UK Claimant Count & Wage Growth Window',
    sessionKey: 'LONDON',
    sessionLabel: 'London / Eurozone',
    categoryKey: 'EMPLOYMENT',
    categoryLabel: 'Employment (NFP / Claims)',
    eatTime: '10:00 EAT',
    localTime: '07:00 UK',
    tzLabel: 'UK',
    impact: 'HIGH',
    affectedPairs: ['GBP/USD', 'GBP/JPY'],
    ...buildScenarioPlaybook('GBP', 'UK Employment'),
  },
  {
    day: 'Tue',
    currency: 'USD',
    title: 'US Consumer Confidence & JOLTS Openings Window',
    sessionKey: 'NY',
    sessionLabel: 'New York Session',
    categoryKey: 'INFLATION',
    categoryLabel: 'Inflation (CPI / PCE / PPI)',
    eatTime: '17:00 EAT',
    localTime: '09:00 ET',
    tzLabel: 'ET',
    impact: 'HIGH',
    affectedPairs: ['EUR/USD', 'GBP/USD', 'XAU/USD', 'US30'],
    ...buildScenarioPlaybook('USD', 'US Consumer Confidence'),
  },
  {
    day: 'Wed',
    currency: 'USD',
    title: 'US CPI / Core PCE / GDP Major Release Slot',
    sessionKey: 'NY',
    sessionLabel: 'New York Session',
    categoryKey: 'INFLATION',
    categoryLabel: 'Inflation (CPI / PCE / PPI)',
    eatTime: '15:30 EAT',
    localTime: '08:30 ET',
    tzLabel: 'ET',
    impact: 'EXTREME',
    affectedPairs: ['EUR/USD', 'GBP/USD', 'XAU/USD', 'USD/JPY', 'US30'],
    ...buildScenarioPlaybook('USD', 'US CPI / GDP'),
  },
  {
    day: 'Wed',
    currency: 'CAD',
    title: 'US Crude Oil Inventories (WTI / CAD Volatility)',
    sessionKey: 'NY',
    sessionLabel: 'North America / NY',
    categoryKey: 'GROWTH',
    categoryLabel: 'Growth (GDP / PMI / Retail)',
    eatTime: '17:30 EAT',
    localTime: '10:30 ET',
    tzLabel: 'ET',
    impact: 'HIGH',
    affectedPairs: ['USOIL', 'USD/CAD'],
    ...buildScenarioPlaybook('CAD', 'Crude Oil Inventories'),
  },
  {
    day: 'Thu',
    currency: 'EUR',
    title: 'ECB / BOE Policy Rate Decision Window',
    sessionKey: 'LONDON',
    sessionLabel: 'London / Eurozone',
    categoryKey: 'CENTRAL_BANK',
    categoryLabel: 'Central Banks & Speeches',
    eatTime: '15:15 EAT',
    localTime: '13:15 CET',
    tzLabel: 'CET',
    impact: 'EXTREME',
    affectedPairs: ['EUR/USD', 'GBP/USD', 'EUR/JPY', 'GER40'],
    ...buildScenarioPlaybook('EUR', 'ECB Policy Rate'),
  },
  {
    day: 'Thu',
    currency: 'USD',
    title: 'US Initial Jobless Claims & Retail Sales Slot',
    sessionKey: 'NY',
    sessionLabel: 'New York Session',
    categoryKey: 'EMPLOYMENT',
    categoryLabel: 'Employment (NFP / Claims)',
    eatTime: '15:30 EAT',
    localTime: '08:30 ET',
    tzLabel: 'ET',
    impact: 'HIGH',
    affectedPairs: ['EUR/USD', 'XAU/USD', 'US30', 'NAS100'],
    ...buildScenarioPlaybook('USD', 'Jobless Claims'),
  },
  {
    day: 'Fri',
    currency: 'JPY',
    title: 'BOJ Policy Statement / Governor Briefing Window',
    sessionKey: 'ASIA',
    sessionLabel: 'Tokyo Session',
    categoryKey: 'CENTRAL_BANK',
    categoryLabel: 'Central Banks & Speeches',
    eatTime: '06:00 EAT',
    localTime: '12:00 JST',
    tzLabel: 'JST',
    impact: 'EXTREME',
    affectedPairs: ['USD/JPY', 'GBP/JPY', 'EUR/JPY'],
    ...buildScenarioPlaybook('JPY', 'BOJ Policy Statement'),
  },
  {
    day: 'Fri',
    currency: 'USD',
    title: 'US Non-Farm Payrolls (NFP) & Unemployment Slot',
    sessionKey: 'NY',
    sessionLabel: 'New York Session',
    categoryKey: 'EMPLOYMENT',
    categoryLabel: 'Employment (NFP / Claims)',
    eatTime: '15:30 EAT',
    localTime: '08:30 ET',
    tzLabel: 'ET',
    impact: 'EXTREME',
    affectedPairs: ['EUR/USD', 'GBP/USD', 'XAU/USD', 'USD/JPY', 'US30'],
    ...buildScenarioPlaybook('USD', 'US Non-Farm Payrolls'),
  },
];

function getEatDayKey(ts: number): DayKey {
  const short = new Intl.DateTimeFormat('en-US', {
    timeZone: getActiveTimezone().timeZone,
    weekday: 'short',
  }).format(new Date(ts));
  if (short === 'Mon' || short === 'Tue' || short === 'Wed' || short === 'Thu' || short === 'Fri') {
    return short;
  }
  return 'Mon';
}

export const NewsPillarWorkstation: React.FC<NewsPillarWorkstationProps> = ({
  onNavigatePillar,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [rawEvents, setRawEvents] = useState<HighImpactEconomicEvent[]>(() =>
    getUpcomingEconomicEvents()
  );
  const [syncMeta, setSyncMeta] = useState(() => getCalendarSyncMeta());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [mode, setMode] = useState<HierarchyMode>('DAY');
  const todayKey = useMemo(() => getEatDayKey(nowMs), [nowMs]);
  const [selectedDay, setSelectedDay] = useState<DayKey>(() => getEatDayKey(Date.now()));
  const [selectedSession, setSelectedSession] = useState<SessionKey>('NY');
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('INFLATION');
  const [volatilityFilter, setVolatilityFilter] = useState<'ALL' | 'HIGH_VOL' | 'HOLIDAYS'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sharePayload, setSharePayload] = useState<{
    title: string;
    subject: string;
    message: string;
  } | null>(null);
  const [armedIds, setArmedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(ARMED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const syncFromCache = () => {
      setRawEvents(getUpcomingEconomicEvents());
      setSyncMeta(getCalendarSyncMeta());
    };
    const unsub = subscribeCalendarUpdates(syncFromCache);
    const unsubTz = subscribeTimezoneChange(() => setNowMs(Date.now()));
    void refreshLiveEconomicCalendar(false);
    const tickId = window.setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 1000);
    const onVisibility = () => {
      if (!document.hidden) {
        setNowMs(Date.now());
        void refreshLiveEconomicCalendar(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      unsub();
      unsubTz();
      window.clearInterval(tickId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    await refreshLiveEconomicCalendar(true);
    setRawEvents(getUpcomingEconomicEvents());
    setSyncMeta(getCalendarSyncMeta());
    setNowMs(Date.now());
    window.setTimeout(() => setIsSyncing(false), 350);
  };

  const toggleArmEvent = (id: string) => {
    setArmedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(ARMED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const liveSubItems: NewsSubItem[] = useMemo(() => {
    return rawEvents.map((ev) => {
      const ts = ev.timestampMs ?? nowMs + ev.minutesUntil * 60_000;
      const day = getEatDayKey(ts);
      const dt = new Date(ts);
      const dateLabel = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Nairobi',
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      }).format(dt);
      const sessionInfo = getSessionForCurrency(ev.currency);
      const localTime = `${dt.toLocaleTimeString('en-GB', {
        timeZone: sessionInfo.tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })} ${sessionInfo.tzLabel}`;
      const catKey = classifyCategory(ev.name);
      return {
        id: ev.id,
        isLiveFeed: true,
        day,
        dateLabel,
        currency: ev.currency,
        title: ev.name,
        sessionKey: sessionInfo.key,
        sessionLabel: sessionInfo.label,
        categoryKey: catKey,
        categoryLabel: CATEGORY_META[catKey].label,
        eatTime: ev.timeEAT,
        localTime,
        tzLabel: sessionInfo.tzLabel,
        timestampMs: ts,
        impact: ev.impact,
        forecast: ev.forecast,
        previous: ev.previous,
        affectedPairs: getPairsForCurrency(ev.currency),
        ...buildScenarioPlaybook(ev.currency, ev.name, ev.forecast, ev.previous),
      };
    });
  }, [rawEvents, nowMs]);

  const allItems: NewsSubItem[] = useMemo(() => {
    const liveDaysCovered = new Set(liveSubItems.map((i) => i.day));
    const supplements: NewsSubItem[] = WEEKLY_PLAYBOOK_TEMPLATES.filter(
      (tpl) => !liveDaysCovered.has(tpl.day)
    ).map((tpl, idx) => ({
      ...tpl,
      id: `guide-${tpl.day}-${idx}`,
      isLiveFeed: false,
      dateLabel: `${DAY_META[tpl.day].fullName} Schedule`,
    }));
    return [...liveSubItems, ...supplements];
  }, [liveSubItems]);

  const holidaySummary = useMemo(
    () => summarizeUpcomingHolidays(rawEvents, nowMs, 48),
    [rawEvents, nowMs]
  );

  const visibleItems = useMemo(() => {
    if (volatilityFilter === 'HOLIDAYS') {
      return allItems.filter((i) => i.impact === 'HOLIDAY' || /holiday/i.test(i.title));
    }
    const base =
      mode === 'DAY'
        ? allItems.filter((i) => i.day === selectedDay)
        : mode === 'SESSION'
        ? allItems.filter((i) => i.sessionKey === selectedSession)
        : allItems.filter((i) => i.categoryKey === selectedCategory);
    if (volatilityFilter === 'HIGH_VOL') {
      return base.filter((i) => i.impact !== 'HOLIDAY' && !/holiday/i.test(i.title));
    }
    return base;
  }, [allItems, mode, selectedDay, selectedSession, selectedCategory, volatilityFilter]);

  const handleOpenPair = (pair: CurrencyPair) => {
    globalLiveStream.requestOpenScannerView('favorable_chart', pair);
    if (onNavigatePillar) onNavigatePillar('/ai-scanner');
  };

  const eatClockNow = formatTimeInUserTz(nowMs, true);

  const dayKeys: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const sessionKeys: SessionKey[] = ['NY', 'LONDON', 'ASIA', 'GLOBAL'];
  const categoryKeys: CategoryKey[] = ['INFLATION', 'EMPLOYMENT', 'CENTRAL_BANK', 'GROWTH'];

  const activeSubPillarTitle =
    mode === 'DAY'
      ? `${DAY_META[selectedDay].fullName} · ${DAY_META[selectedDay].theme}`
      : mode === 'SESSION'
      ? `${SESSION_META[selectedSession].label} · ${getSessionHoursLabel(selectedSession)}`
      : CATEGORY_META[selectedCategory].label;

  const activeSubPillarDesc =
    mode === 'DAY'
      ? DAY_META[selectedDay].summary
      : mode === 'SESSION'
      ? SESSION_META[selectedSession].summary
      : CATEGORY_META[selectedCategory].summary;

  return (
    <div className="space-y-6 tabular-nums">
      {/* Level 1 Header: Pillar 10 Overview & Hierarchy Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 flex-wrap">
            <Calendar className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>Pillar 10 · Live Economic Calendar &amp; Macro Playbook</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-[#D4AF37]">{eatClockNow}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className={syncMeta.source === 'live-calendar' ? 'text-[#00C261]' : 'text-amber-300'}>
              {syncMeta.source === 'live-calendar'
                ? `Live Synced (${syncMeta.eventCount} events)`
                : 'Weekly Guide'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
            Trading News, Days &amp; Buy/Sell Notes
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
            Navigate from <span className="text-slate-200">Day / Session / Category</span> sub-pillars down to individual releases, live countdowns, forecast projections, and conditional BUY/SELL execution notes.
          </p>
        </div>

        {/* Hierarchy Level Switch + Single Manual Sync Button */}
        <div className="flex items-center gap-2 shrink-0 self-start lg:self-auto flex-wrap">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0C1220] border border-slate-800/80 text-xs font-mono">
            {([
              { id: 'DAY', label: 'By Day' },
              { id: 'SESSION', label: 'By Session' },
              { id: 'CATEGORY', label: 'By Type' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setExpandedId(null);
                }}
                className={`min-h-[34px] px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-[#D4AF37]/15 text-[#F3D36B] border border-[#D4AF37]/35 font-semibold'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="min-h-[42px] px-3 py-1.5 rounded-xl bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-[#D4AF37]/40 text-xs font-mono text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition whitespace-nowrap"
            title="Sync live economic calendar now"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#D4AF37]' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const lines = visibleItems.slice(0, 8).map((ev) => {
                const lc = ev.timestampMs ? getNewsLifecycle(ev.timestampMs, nowMs, ev.currency) : null;
                const proj = buildDirectionalProjection({
                  currency: ev.currency,
                  name: ev.title,
                  forecast: ev.forecast,
                  previous: ev.previous,
                });
                const pairs = proj.pairCalls.slice(0, 3).map((c) => `${c.pair} ${c.action}`).join(', ');
                return `• ${ev.currency} ${ev.title} (${lc ? lc.timestampLabel : ev.eatTime})\n  ${proj.expectationSummary}${pairs ? ` | ${pairs}` : ''}`;
              });
              setSharePayload({
                title: `Share ${activeSubPillarTitle}`,
                subject: `PivotFX News Briefing — ${activeSubPillarTitle}`,
                message: [
                  `PivotFX News Briefing: ${activeSubPillarTitle}`,
                  `Clock: ${eatClockNow}`,
                  '',
                  ...(lines.length > 0 ? lines : ['No major releases scheduled in this sub-pillar.']),
                ].join('\n'),
              });
            }}
            className="min-h-[42px] px-3 py-1.5 rounded-xl bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-[#D4AF37]/40 text-xs font-mono text-[#D4AF37] hover:text-white inline-flex items-center gap-1.5 transition whitespace-nowrap"
            title="Share this news briefing via WhatsApp or Gmail"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Level 2: Sub-Pillars (Day / Session Desk / Event Type) */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
          <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>
            Sub-Pillars · Choose a{' '}
            {mode === 'DAY' ? 'Trading Day' : mode === 'SESSION' ? 'Market Session' : 'News Category'}
          </span>
        </div>

        {mode === 'DAY' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {dayKeys.map((dk) => {
              const count = allItems.filter((i) => i.day === dk).length;
              const liveCount = liveSubItems.filter((i) => i.day === dk).length;
              const isSelected = selectedDay === dk;
              const isToday = dk === todayKey;
              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => {
                    setSelectedDay(dk);
                    setExpandedId(null);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                    isSelected
                      ? 'bg-[#0F1728] border-[#D4AF37]/50'
                      : 'bg-[#0C1220] border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className={isSelected ? 'text-[#F3D36B] font-semibold' : 'text-slate-200 font-semibold'}>
                      {DAY_META[dk].fullName}
                    </span>
                    {isToday && <span className="text-[10px] text-[#00C261] font-semibold">Today</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                    {DAY_META[dk].theme}
                  </p>
                  <div className="text-[11px] font-mono text-slate-500 pt-1">
                    {liveCount > 0 ? `${liveCount} live` : `${count} guide`} · {count} total
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {mode === 'SESSION' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {sessionKeys.map((sk) => {
              const count = allItems.filter((i) => i.sessionKey === sk).length;
              const isSelected = selectedSession === sk;
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => {
                    setSelectedSession(sk);
                    setExpandedId(null);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                    isSelected
                      ? 'bg-[#0F1728] border-[#D4AF37]/50'
                      : 'bg-[#0C1220] border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className={isSelected ? 'text-[#F3D36B] font-semibold' : 'text-slate-200 font-semibold'}>
                      {SESSION_META[sk].label}
                    </span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#D4AF37]">{getSessionHoursLabel(sk)}</div>
                  <p className="text-[11px] text-slate-400 leading-snug">{SESSION_META[sk].summary}</p>
                </button>
              );
            })}
          </div>
        )}

        {mode === 'CATEGORY' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {categoryKeys.map((ck) => {
              const count = allItems.filter((i) => i.categoryKey === ck).length;
              const isSelected = selectedCategory === ck;
              return (
                <button
                  key={ck}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(ck);
                    setExpandedId(null);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-colors space-y-1.5 ${
                    isSelected
                      ? 'bg-[#0F1728] border-[#D4AF37]/50'
                      : 'bg-[#0C1220] border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className={isSelected ? 'text-[#F3D36B] font-semibold' : 'text-slate-200 font-semibold'}>
                      {CATEGORY_META[ck].label}
                    </span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{CATEGORY_META[ck].summary}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Bank Holiday Strip (shown whenever any bank holiday falls within the next 48h) */}
      {holidaySummary.count > 0 && (
        <div className="px-4 sm:px-5 py-3 rounded-xl bg-[#0C1220] border border-[#D4AF37]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono">
          <div className="flex items-start sm:items-center gap-2 min-w-0">
            <CalendarOff className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              <strong className="text-[#F3D36B] mr-1.5">
                {holidaySummary.hasToday ? 'Bank Holiday Active Today:' : 'Upcoming Bank Holidays (48h):'}
              </strong>
              <span className="text-slate-300">
                {holidaySummary.labels.slice(0, 4).join(' · ')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setVolatilityFilter((prev) => (prev === 'HOLIDAYS' ? 'ALL' : 'HOLIDAYS'))
            }
            className="min-h-[30px] px-3 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 text-[#F3D36B] text-[11px] font-semibold whitespace-nowrap shrink-0 transition"
          >
            {volatilityFilter === 'HOLIDAYS'
              ? 'Show Normal Schedule'
              : `Filter Holidays (${holidaySummary.count})`}
          </button>
        </div>
      )}

      {/* Active Sub-Pillar Context Bar */}
      <div className="px-4 sm:px-5 py-3.5 rounded-xl bg-[#0C1220] border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-white">
            {volatilityFilter === 'HOLIDAYS'
              ? 'Bank Holidays & Thin-Liquidity Days'
              : activeSubPillarTitle}
          </h3>
          <p className="text-xs text-slate-400">
            {volatilityFilter === 'HOLIDAYS'
              ? 'No news blackout needed on bank holidays — expect slower ranges, false breakouts, and occasional wider spreads.'
              : activeSubPillarDesc}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap shrink-0">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-950/80 border border-slate-800/90 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setVolatilityFilter('ALL')}
              className={`px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                volatilityFilter === 'ALL'
                  ? 'bg-[#D4AF37]/15 text-[#F3D36B] font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Events
            </button>
            <button
              type="button"
              onClick={() => setVolatilityFilter('HIGH_VOL')}
              className={`px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                volatilityFilter === 'HIGH_VOL'
                  ? 'bg-[#D4AF37]/15 text-[#F3D36B] font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              High-Volatility
            </button>
            <button
              type="button"
              onClick={() => setVolatilityFilter('HOLIDAYS')}
              className={`px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                volatilityFilter === 'HOLIDAYS'
                  ? 'bg-[#D4AF37]/15 text-[#F3D36B] font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Holidays{holidaySummary.count > 0 ? ` (${holidaySummary.count})` : ''}
            </button>
          </div>
          <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
            {visibleItems.length} {visibleItems.length === 1 ? 'event' : 'events'}
          </span>
        </div>
      </div>

      {/* Level 3: Sub-Sub-Pillars (Individual News Releases + Conditional Buy/Sell Notes) */}
      <div className="space-y-3">
        {visibleItems.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0C1220] border border-slate-800/80 text-center text-xs font-mono text-slate-400">
            No scheduled releases matched this sub-pillar. Select another day, session, or category above.
          </div>
        ) : (
          visibleItems.map((item) => {
            const isExpanded = expandedId === item.id;
            const isArmed = armedIds.includes(item.id);
            const lifecycle = item.timestampMs
              ? getNewsLifecycle(item.timestampMs, nowMs, item.currency)
              : null;
            const tag = getEventTypeTag(item.title);
            const impactProfile = getNewsImpactProfile(item.title, item.currency, item.impact);
            const projection = buildDirectionalProjection({
              currency: item.currency,
              name: item.title,
              forecast: item.forecast,
              previous: item.previous,
            });
            const biasClass =
              projection.biasDirection === 'BUY'
                ? 'text-[#00C261]'
                : projection.biasDirection === 'SELL'
                ? 'text-rose-400'
                : 'text-[#F3D36B]';

            return (
              <article
                key={item.id}
                className={`relative rounded-2xl border overflow-hidden transition-colors ${
                  lifecycle
                    ? `${lifecycle.cardBgClass} ${lifecycle.cardBorderClass} ${lifecycle.isMuted ? 'opacity-75' : ''}`
                    : 'bg-[#0C1220] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <span
                  className={`absolute left-0 top-0 bottom-0 w-1 ${
                    lifecycle ? lifecycle.accentBarClass : 'bg-sky-500/60'
                  }`}
                />
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedId(isExpanded ? null : item.id);
                    }
                  }}
                  className="pl-5 pr-4 py-4 sm:pl-6 sm:pr-5 sm:py-5 cursor-pointer space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-mono flex-wrap">
                        {lifecycle ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-semibold whitespace-nowrap ${lifecycle.badgeBgClass} ${lifecycle.badgeTextClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${lifecycle.dotClass}`} />
                            <span>{lifecycle.label}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-semibold bg-sky-500/10 border-sky-500/30 text-sky-300 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                            <span>Weekly Guide</span>
                          </span>
                        )}
                        <span className="text-white font-semibold">{item.currency}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap ${impactProfile.badgeClass}`}
                        >
                          {impactProfile.label}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700/80 text-[10px] text-slate-200 font-semibold">
                          {tag}
                        </span>
                        <span aria-hidden="true" className="text-slate-700">·</span>
                        <span className="text-slate-400">{item.dateLabel}</span>
                        <span aria-hidden="true" className="text-slate-700">·</span>
                        <span className="text-slate-400">{item.sessionLabel}</span>
                      </div>
                      <h4 className="text-sm sm:text-base font-semibold text-white">
                        {item.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                      <div className="text-left md:text-right">
                        <div className="flex items-center gap-1.5 text-slate-200">
                          <Clock
                            className={`w-3.5 h-3.5 ${
                              lifecycle ? lifecycle.timeTextClass : 'text-sky-300'
                            }`}
                          />
                          <span>
                            {lifecycle ? lifecycle.timestampLabel : `Typical ${item.eatTime}`}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.localTime}
                          {lifecycle && (
                            <span className={`ml-2 font-semibold ${lifecycle.timeTextClass}`}>
                              {lifecycle.countdownLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const pairs = projection.pairCalls
                            .map((c) => `${c.pair}: ${c.action}`)
                            .join(' | ');
                          const msg = [
                            `PivotFX News Alert — ${item.currency} [${impactProfile.label} · ${tag}] ${item.title}`,
                            `Time: ${lifecycle ? lifecycle.timestampLabel : `Typical ${item.eatTime}`} (${item.sessionLabel})`,
                            `Expected Move: ${impactProfile.expectedPips} | Spread Risk: ${impactProfile.spreadRisk}`,
                            ...(item.forecast || item.previous
                              ? [`Forecast: ${item.forecast || '—'} | Previous: ${item.previous || '—'}`]
                              : []),
                            `Projection: ${projection.expectationSummary}`,
                            `Pairs: ${pairs}`,
                            `Reason: ${projection.reason}`,
                            `Execution Note: ${impactProfile.safeAction}`,
                          ].join('\n');
                          setSharePayload({
                            title: `Share ${item.currency} News Alert`,
                            subject: `PivotFX Alert: ${item.currency} ${item.title}`,
                            message: msg,
                          });
                        }}
                        className="min-h-[34px] w-9 flex items-center justify-center rounded-lg border bg-slate-900/60 text-slate-400 hover:text-[#D4AF37] border-slate-800 hover:border-[#D4AF37]/40 transition"
                        aria-label="Share news alert"
                        title="Share via WhatsApp or Gmail"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleArmEvent(item.id);
                        }}
                        className={`min-h-[34px] w-9 flex items-center justify-center rounded-lg border transition ${
                          isArmed
                            ? 'bg-[#D4AF37]/15 text-[#F3D36B] border-[#D4AF37]/40'
                            : 'bg-slate-900/60 text-slate-500 hover:text-white border-slate-800'
                        }`}
                        aria-label={isArmed ? 'Disarm news alert' : 'Arm news alert'}
                        title={isArmed ? 'Alert Armed' : 'Arm Release Alert'}
                      >
                        {isArmed ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                      </button>

                      <span className="text-slate-500">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </div>
                  </div>

                  {/* Neat Summary Row: Expectation + Forecast + Clickable Pair Chips */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-800/70">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className={`font-mono font-semibold text-[11px] ${biasClass}`}>
                        {projection.expectationSummary}
                      </span>
                      <div className="flex items-center gap-3 font-mono text-[11px] shrink-0 flex-wrap">
                        <span className="text-slate-400">
                          Est. <strong className="text-slate-200">{impactProfile.expectedPips}</strong>
                        </span>
                        <span className="text-slate-400">
                          Spread{' '}
                          <strong
                            className={
                              impactProfile.spreadRisk === 'Severe'
                                ? 'text-rose-300'
                                : impactProfile.isHoliday
                                ? 'text-slate-200'
                                : 'text-amber-300'
                            }
                          >
                            {impactProfile.spreadRisk}
                          </strong>
                        </span>
                      </div>
                    </div>
                    {(item.forecast || item.previous) && (
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                        {item.forecast && (
                          <span>
                            <span className="text-slate-500 mr-1">Fcst</span>
                            <strong className="text-white">{item.forecast}</strong>
                          </span>
                        )}
                        {item.previous && (
                          <span>
                            <span className="text-slate-500 mr-1">Prev</span>
                            <strong className="text-slate-300">{item.previous}</strong>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Simplified clickable pair bias chips (open chart directly) */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {projection.pairCalls.map((call) => {
                        const chipClass =
                          call.action === 'BUY'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                            : call.action === 'SELL'
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
                            : 'bg-slate-900/70 border-slate-700/70 text-slate-300 hover:text-white';
                        return (
                          <button
                            key={call.pair}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenPair(call.pair);
                            }}
                            className={`min-h-[26px] px-2 py-0.5 rounded border text-[10px] font-mono inline-flex items-center gap-1 transition whitespace-nowrap ${chipClass}`}
                            title={`${call.pair} ${call.action} · ${call.note}`}
                          >
                            <span className="text-white font-semibold">{call.pair}</span>
                            <span className="font-bold">{call.action}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Expanded Sub-Sub-Pillar Action Playbook: Full Reason + Buy / Sell / Wait Note */}
                {isExpanded && (
                  <div className="pl-5 pr-4 sm:pl-6 sm:pr-5 pb-5 pt-4 bg-[#090E18] border-t border-slate-800/70 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-mono text-slate-400 pb-2.5 border-b border-slate-800/60">
                      <span>
                        Impact Tier:{' '}
                        <strong className="text-slate-100">{impactProfile.label}</strong>
                      </span>
                      <span>
                        Typical Range:{' '}
                        <strong className="text-[#F3D36B]">{impactProfile.expectedPips}</strong>
                      </span>
                      <span>
                        Spread Risk:{' '}
                        <strong
                          className={
                            impactProfile.spreadRisk === 'Severe'
                              ? 'text-rose-300'
                              : impactProfile.isHoliday
                              ? 'text-slate-200'
                              : 'text-amber-300'
                          }
                        >
                          {impactProfile.spreadRisk}
                        </strong>
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{projection.reason}</p>

                    <div className="p-3 rounded-xl bg-[#0C1220] border border-[#D4AF37]/25 text-xs text-slate-200 leading-relaxed">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#F3D36B] font-semibold mr-2">
                        Safe Execution
                      </span>
                      {impactProfile.safeAction}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
                      <div className="p-3.5 rounded-xl bg-[#0C1220] border border-slate-800/80 space-y-1.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-300">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Before Release · WAIT</span>
                        </div>
                        <p className="text-slate-300">{item.waitRule}</p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#0C1220] border border-emerald-500/25 space-y-1.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#00C261]">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Upside Surprise · Action Note</span>
                        </div>
                        <p className="text-slate-200">{item.bullishScenario}</p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#0C1220] border border-red-500/25 space-y-1.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-red-400">
                          <TrendingDown className="w-3.5 h-3.5" />
                          <span>Downside Miss · Action Note</span>
                        </div>
                        <p className="text-slate-200">{item.bearishScenario}</p>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Click any pair bias chip above to inspect its live chart and confirm H1 structure before executing.
                    </p>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
      <ShareMessageModal
        open={sharePayload !== null}
        onClose={() => setSharePayload(null)}
        title={sharePayload?.title || 'Share News'}
        subject={sharePayload?.subject || 'PivotFX News Alert'}
        defaultMessage={sharePayload?.message || ''}
      />
    </div>
  );
};
