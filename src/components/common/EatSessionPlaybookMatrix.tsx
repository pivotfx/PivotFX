import React, { useEffect, useState } from 'react';
import { CurrencyPair } from '../../types';
import {
  MarketScanData,
  globalLiveStream,
  evaluatePairKenyaTiming,
  getUpcomingEconomicEvents,
  getCurrentMacroContext,
} from '../../utils/liveMarketEngine';
import { Clock, ShieldAlert } from 'lucide-react';
import {
  formatDateInUserTz,
  formatTimeInUserTz,
  getActiveTimezone,
  subscribeTimezoneChange,
} from '../../utils/timezonePreference';

const NAIROBI_WEEKDAY_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Africa/Nairobi',
  weekday: 'short',
});
const NAIROBI_HMS_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Nairobi',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});
const LONDON_HM_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const NY_HM_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/New_York',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const TOKYO_HM_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tokyo',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

interface SessionCardMeta {
  id: 'asian' | 'london' | 'lull' | 'ny_overlap' | 'rollover' | 'crypto_247';
  title: string;
  eatSpanLabel: string;
  accentHex: string;
  startSec: number;
  endSec: number;
  pairKeys: CurrencyPair[];
  primeWindow: string;
  avoidNote: string;
}

const SESSION_CARDS: SessionCardMeta[] = [
  {
    id: 'asian',
    title: 'Asian · Tokyo',
    eatSpanLabel: '02:30 – 09:00 EAT',
    accentHex: '#38BDF8',
    startSec: 2.5 * 3600,
    endSec: 9 * 3600,
    pairKeys: ['USD/JPY', 'GBP/JPY', 'EUR/JPY', 'AUD/USD'],
    primeWindow: 'Wait ~45m after open for TSE liquidity to settle',
    avoidNote: 'Skip GBP/USD, EUR/USD, US30, NAS100 & Oil until London/NY.',
  },
  {
    id: 'london',
    title: 'London & Frankfurt',
    eatSpanLabel: '10:00 – 13:00 EAT',
    accentHex: '#00C261',
    startSec: 10 * 3600,
    endSec: 13 * 3600,
    pairKeys: ['GBP/USD', 'EUR/USD', 'XAU/USD', 'GER40'],
    primeWindow: 'First 2.5h after open on Asian sweep + 20 EMA retest',
    avoidNote: 'Skip USD/CAD, US30, NAS100 & Oil until NY open.',
  },
  {
    id: 'lull',
    title: 'Mid-Day Lull',
    eatSpanLabel: '13:00 – 15:30 EAT',
    accentHex: '#F59E0B',
    startSec: 13 * 3600,
    endSec: 15.5 * 3600,
    pairKeys: ['XAU/USD', 'EUR/USD', 'GBP/USD', 'USD/CHF'],
    primeWindow: 'Prep mode — mark H1 levels ahead of NY release window',
    avoidNote: 'Avoid chasing breakouts during London lunch drift.',
  },
  {
    id: 'ny_overlap',
    title: 'New York & Wall St',
    eatSpanLabel: '15:30 – 20:30 EAT',
    accentHex: '#D4AF37',
    startSec: 15.5 * 3600,
    endSec: 20.5 * 3600,
    pairKeys: ['XAU/USD', 'US30', 'NAS100', 'USOIL'],
    primeWindow: '15m after NY open through early Wall St equities overlap',
    avoidNote: 'Pause market entries -10m to +10m around Tier-1 US data.',
  },
  {
    id: 'rollover',
    title: 'Bank Rollover',
    eatSpanLabel: '20:30 – 02:30 EAT',
    accentHex: '#EF4444',
    startSec: 20.5 * 3600,
    endSec: 2.5 * 3600,
    pairKeys: ['EUR/USD', 'GBP/USD', 'XAU/USD', 'USD/JPY'],
    primeWindow: 'Stand aside on FX/Gold until Tokyo open liquidity returns',
    avoidNote: 'Wide spread trap window overnight. Only Crypto is normal.',
  },
  {
    id: 'crypto_247',
    title: 'Crypto · 24/7 Desk',
    eatSpanLabel: '00:00 – 24:00 EAT',
    accentHex: '#A78BFA',
    startSec: 0,
    endSec: 86400,
    pairKeys: ['BTC/USD', 'ETH/USD'],
    primeWindow: 'Peak impulses align with London & US equity opens',
    avoidNote: 'Thin early Sunday volume; confirm H1 structure first.',
  },
];

function formatHms(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function secondsUntilNextWeekdayTime(weekdayIdx: number, secOfDay: number, targetSec: number): number {
  for (let offset = 0; offset <= 4; offset++) {
    const dayIdx = (weekdayIdx + offset) % 7;
    if (dayIdx === 0 || dayIdx === 6) continue;
    if (offset === 0) {
      if (secOfDay < targetSec) return targetSec - secOfDay;
    } else {
      return 86400 - secOfDay + (offset - 1) * 86400 + targetSec;
    }
  }
  return 0;
}

function secondsUntilNextWeekendOpen(weekdayIdx: number, secOfDay: number): number {
  const sunOpenSec = 23 * 3600 + 55 * 60;
  if (weekdayIdx === 6) return 86400 - secOfDay + sunOpenSec;
  if (weekdayIdx === 0 && secOfDay < sunOpenSec) return sunOpenSec - secOfDay;
  if (weekdayIdx === 5 && secOfDay >= sunOpenSec) return 2 * 86400 + (86400 - secOfDay) + sunOpenSec;
  return 0;
}

interface SessionLiveEvaluation {
  isOpenNow: boolean;
  timerText: string;
  readinessCode: 'SAFE_TO_ENTER' | 'TOO_EARLY_WAIT' | 'DO_NOT_TRADE';
  statusWord: string;
  readinessReason: string;
}

function evaluateSessionLiveState(
  card: SessionCardMeta,
  weekdayIdx: number,
  secOfDay: number,
  isWeekendClosed: boolean,
  activeNewsAlertText: string | null
): SessionLiveEvaluation {
  if (card.id === 'crypto_247') {
    const isSundayQuiet = weekdayIdx === 0 && secOfDay >= 2 * 3600 && secOfDay < 6 * 3600;
    const fxTimer = isWeekendClosed
      ? `FX reopens in ${formatHms(secondsUntilNextWeekendOpen(weekdayIdx, secOfDay))}`
      : 'Always open · 24/7 liquidity';
    if (isSundayQuiet) {
      return {
        isOpenNow: true,
        timerText: fxTimer,
        readinessCode: 'TOO_EARLY_WAIT',
        statusWord: 'Wait',
        readinessReason: 'Early Sunday liquidity is thin — confirm H1 structure first.',
      };
    }
    return {
      isOpenNow: true,
      timerText: fxTimer,
      readinessCode: 'SAFE_TO_ENTER',
      statusWord: 'Open',
      readinessReason: isWeekendClosed
        ? 'FX & Metals are closed. BTC/USD and ETH/USD remain active.'
        : 'Continuous global crypto order flow active.',
    };
  }

  if (isWeekendClosed) {
    const secsToOpen = secondsUntilNextWeekdayTime(weekdayIdx, secOfDay, card.startSec);
    return {
      isOpenNow: false,
      timerText: `Opens in ${formatHms(secsToOpen)}`,
      readinessCode: 'DO_NOT_TRADE',
      statusWord: 'Closed',
      readinessReason: 'Weekend interbank closure. Study H1 levels or review Crypto.',
    };
  }

  if (card.id === 'rollover') {
    const isInRollover = secOfDay >= card.startSec || secOfDay < card.endSec;
    if (isInRollover) {
      const secsToEnd =
        secOfDay >= card.startSec ? 86400 - secOfDay + card.endSec : card.endSec - secOfDay;
      return {
        isOpenNow: false,
        timerText: `Tokyo in ${formatHms(secsToEnd)}`,
        readinessCode: 'DO_NOT_TRADE',
        statusWord: 'Avoid',
        readinessReason: 'Wide bank rollover spreads — wait for Tokyo open.',
      };
    }
    return {
      isOpenNow: false,
      timerText: `Begins in ${formatHms(card.startSec - secOfDay)}`,
      readinessCode: 'DO_NOT_TRADE',
      statusWord: 'Inactive',
      readinessReason: 'Rollover window is inactive right now.',
    };
  }

  const isWithin = secOfDay >= card.startSec && secOfDay < card.endSec;
  if (isWithin) {
    const secsToClose = card.endSec - secOfDay;
    const secsSinceOpen = secOfDay - card.startSec;

    if (card.id === 'lull') {
      return {
        isOpenNow: true,
        timerText: `NY opens in ${formatHms(secsToClose)}`,
        readinessCode: 'TOO_EARLY_WAIT',
        statusWord: 'Wait',
        readinessReason: 'Pre-US consolidation drift — prep limit orders for NY open.',
      };
    }

    if (activeNewsAlertText && (card.id === 'london' || card.id === 'ny_overlap')) {
      return {
        isOpenNow: true,
        timerText: `Closes in ${formatHms(secsToClose)}`,
        readinessCode: 'TOO_EARLY_WAIT',
        statusWord: 'Caution',
        readinessReason: `${activeNewsAlertText}. Pause fresh market entries until spikes settle.`,
      };
    }

    const settleBufferSecs = card.id === 'asian' ? 45 * 60 : 15 * 60;
    if (secsSinceOpen < settleBufferSecs) {
      const settleLeftMin = Math.ceil((settleBufferSecs - secsSinceOpen) / 60);
      return {
        isOpenNow: true,
        timerText: `Closes in ${formatHms(secsToClose)}`,
        readinessCode: 'TOO_EARLY_WAIT',
        statusWord: 'Settling',
        readinessReason: `Just opened — let spreads settle for ${settleLeftMin}m before executing.`,
      };
    }

    if (secsToClose <= 20 * 60) {
      return {
        isOpenNow: true,
        timerText: `Closing in ${formatHms(secsToClose)}`,
        readinessCode: 'TOO_EARLY_WAIT',
        statusWord: 'Closing',
        readinessReason: 'Under 20 minutes remaining — manage open risk instead of new entries.',
      };
    }

    return {
      isOpenNow: true,
      timerText: `Closes in ${formatHms(secsToClose)}`,
      readinessCode: 'SAFE_TO_ENTER',
      statusWord: 'Open',
      readinessReason: 'Prime institutional liquidity window active.',
    };
  }

  const secsToOpen = secondsUntilNextWeekdayTime(weekdayIdx, secOfDay, card.startSec);
  const openingSoon = secsToOpen <= 45 * 60;
  return {
    isOpenNow: false,
    timerText: `Opens in ${formatHms(secsToOpen)}`,
    readinessCode: openingSoon ? 'TOO_EARLY_WAIT' : 'DO_NOT_TRADE',
    statusWord: openingSoon ? 'Soon' : 'Closed',
    readinessReason: openingSoon
      ? `Opening shortly — review H1 structure and prepare limit alerts.`
      : `Outside active session hours. Focus on open desks above.`,
  };
}

export const EatSessionPlaybookMatrix: React.FC = React.memo(() => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [liveMarkets, setLiveMarkets] = useState<MarketScanData[]>(
    () => globalLiveStream.getState().markets
  );
  const [syncedAt, setSyncedAt] = useState<string>(
    () => globalLiveStream.getState().syncedAt
  );
  const [liveFeedConnected, setLiveFeedConnected] = useState<boolean>(
    () => globalLiveStream.getState().liveFeedConnected
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(new Date());
    }, 1000);
    const onVisibility = () => {
      if (!document.hidden) setNow(new Date());
    };
    document.addEventListener('visibilitychange', onVisibility);
    let lastPush = 0;
    const unsub = globalLiveStream.subscribe((streamState) => {
      if (document.hidden) return;
      const nowMs = Date.now();
      if (nowMs - lastPush >= 3000) {
        lastPush = nowMs;
        setLiveMarkets(streamState.markets);
        setSyncedAt(streamState.syncedAt);
        setLiveFeedConnected(streamState.liveFeedConnected);
      }
    });
    const unsubTz = subscribeTimezoneChange(() => setNow(new Date()));
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
      unsub();
      unsubTz();
    };
  }, []);

  const nairobiWeekdayShort = NAIROBI_WEEKDAY_FMT.format(now);
  const weekdayMap: Record<string, number> = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
  };
  const weekdayIdx = weekdayMap[nairobiWeekdayShort] ?? 1;

  const hmsParts = NAIROBI_HMS_FMT.format(now).split(':');
  const eatH = (parseInt(hmsParts[0] || '0', 10) || 0) % 24;
  const eatM = parseInt(hmsParts[1] || '0', 10) || 0;
  const eatS = parseInt(hmsParts[2] || '0', 10) || 0;
  const secOfDay = eatH * 3600 + eatM * 60 + eatS;

  const isWeekendClosed =
    weekdayIdx === 6 ||
    (weekdayIdx === 0 && secOfDay < 23 * 3600 + 55 * 60) ||
    (weekdayIdx === 5 && secOfDay >= 23 * 3600 + 55 * 60);

  const londonTime = LONDON_HM_FMT.format(now);
  const nyTime = NY_HM_FMT.format(now);
  const tokyoTime = TOKYO_HM_FMT.format(now);

  const pctMap: Partial<Record<CurrencyPair, number>> = {};
  liveMarkets.forEach((m) => {
    pctMap[m.pair] = m.change24hPct;
  });
  const macro = getCurrentMacroContext(pctMap);
  const upcomingEvents = getUpcomingEconomicEvents();
  const urgentNews = !isWeekendClosed
    ? upcomingEvents.find(
        (ev) => ev.status === 'ACTIVE_NOW' || (ev.status === 'IMMINENT' && ev.minutesUntil <= 45)
      )
    : undefined;
  const urgentNewsTimeLabel = urgentNews
    ? urgentNews.timestampMs
      ? formatTimeInUserTz(urgentNews.timestampMs, false)
      : urgentNews.timeEAT
    : '';
  const activeNewsAlertText = urgentNews
    ? `News alert: ${urgentNews.name} (${urgentNews.currency}) at ${urgentNewsTimeLabel}`
    : null;

  const gbpTiming = evaluatePairKenyaTiming('GBP/USD', now);
  const jpyTiming = evaluatePairKenyaTiming('USD/JPY', now);
  const goldTiming = evaluatePairKenyaTiming('XAU/USD', now);
  const us30Timing = evaluatePairKenyaTiming('US30', now);

  const marketByPair = new Map<CurrencyPair, MarketScanData>();
  liveMarkets.forEach((m) => marketByPair.set(m.pair, m));

  const sunReopenUtcMs = Date.UTC(2026, 0, 4, 20, 55, 0); // 20:55 UTC = 23:55 EAT
  const sunReopenLabel = formatTimeInUserTz(sunReopenUtcMs, false);
  const liveAdvisoryLine = isWeekendClosed
    ? `Weekend closure — FX, Gold & Indices reopen Sunday ${sunReopenLabel}. BTC/USD and ETH/USD remain live.`
    : urgentNews
    ? `${urgentNews.name} (${urgentNews.currency}) ${
        urgentNews.minutesUntil <= 0 ? 'active now' : `in ${urgentNews.minutesUntil}m`
      } (${urgentNewsTimeLabel}) — pause market entries until spike volatility settles.`
    : gbpTiming.windowStatusCode === 'OPEN' && !gbpTiming.isEarlySettlePhase && !gbpTiming.isClosingPhase
    ? `London/NY institutional window active · Closes in ${gbpTiming.countdownFormatted} · ${macro.riskRegime} (DXY ${
        macro.dxyPressurePct >= 0 ? `+${macro.dxyPressurePct}%` : `${macro.dxyPressurePct}%`
      }).`
    : jpyTiming.windowStatusCode === 'OPEN'
    ? jpyTiming.isEarlySettlePhase
      ? `Tokyo open settling — wait ${Math.ceil((jpyTiming.earlySettleSecondsLeft || 60) / 60)}m. London opens in ${gbpTiming.countdownFormatted}.`
      : `Asian session active (closes in ${jpyTiming.countdownFormatted}). London opens in ${gbpTiming.countdownFormatted}.`
    : `${gbpTiming.reasonText} Focus on H1 structure prep or 24/7 crypto.`;

  const keyTimingSnapshots = [
    { label: 'JPY Crosses', pair: 'USD/JPY' as CurrencyPair, info: jpyTiming },
    { label: 'EUR / GBP', pair: 'GBP/USD' as CurrencyPair, info: gbpTiming },
    { label: 'Gold', pair: 'XAU/USD' as CurrencyPair, info: goldTiming },
    { label: 'US Indices', pair: 'US30' as CurrencyPair, info: us30Timing },
  ];

  return (
    <section className="space-y-5 tabular-nums">
      {/* Header & Global Desk Clock Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>Global Session Schedule · {getActiveTimezone().label}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className={liveFeedConnected ? 'text-[#00C261]' : 'text-amber-300'}>
              {liveFeedConnected ? `Synced ${syncedAt}` : 'Live clock'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
            {formatDateInUserTz(now.getTime())}{' '}
            <span className="text-[#D4AF37] font-mono font-semibold">
              {formatTimeInUserTz(now.getTime(), true)}
            </span>
          </h2>
        </div>

        {/* Clean 4-City Desk Clocks */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2.5 text-xs font-mono shrink-0">
          <div>
            <span className="text-[11px] text-slate-500 block">{getActiveTimezone().label}</span>
            <strong className="text-sm text-[#D4AF37] font-semibold">
              {now.toLocaleTimeString('en-GB', {
                timeZone: getActiveTimezone().timeZone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
              })}
            </strong>
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block">Tokyo (JST)</span>
            <strong className="text-sm text-slate-200 font-semibold">{tokyoTime}</strong>
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block">London (UK)</span>
            <strong className="text-sm text-slate-200 font-semibold">{londonTime}</strong>
          </div>
          <div>
            <span className="text-[11px] text-slate-500 block">New York (ET)</span>
            <strong className="text-sm text-slate-200 font-semibold">{nyTime}</strong>
          </div>
        </div>
      </div>

      {/* Matching Session Opens & Closes Strip (Kenyan EAT + Local Desk Time + Live Countdown) */}
      {(() => {
        const activeTz = getActiveTimezone();
        const formatEatWindow = (startSec: number, endSec: number) => {
          const toUserHm = (eatSec: number) => {
            const deltaMs = (eatSec - secOfDay) * 1000;
            const sample = new Date(now.getTime() + deltaMs);
            return sample.toLocaleTimeString('en-GB', {
              timeZone: activeTz.timeZone,
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            });
          };
          return `${toUserHm(startSec)} – ${toUserHm(endSec)} ${activeTz.shortLabel}`;
        };
        const toLocalHourLabel = (eatSec: number, timeZone: string) => {
          const base = new Date(now);
          const eatNowSec = secOfDay;
          const deltaMs = (eatSec - eatNowSec) * 1000;
          const sample = new Date(base.getTime() + deltaMs);
          return sample.toLocaleTimeString('en-GB', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });
        };

        const deskWindows = [
          {
            id: 'tokyo',
            name: 'Tokyo Session',
            tz: 'Asia/Tokyo',
            tzAbbr: 'JST',
            startSec: 3 * 3600,
            endSec: 9 * 3600,
          },
          {
            id: 'london',
            name: 'London Session',
            tz: 'Europe/London',
            tzAbbr: 'UK',
            startSec: 10 * 3600,
            endSec: 18.5 * 3600,
          },
          {
            id: 'ny',
            name: 'New York Session',
            tz: 'America/New_York',
            tzAbbr: 'ET',
            startSec: 15.5 * 3600,
            endSec: 22.5 * 3600,
          },
          {
            id: 'overlap',
            name: 'London / NY Overlap',
            tz: 'America/New_York',
            tzAbbr: 'ET',
            startSec: 15.5 * 3600,
            endSec: 18.5 * 3600,
          },
        ];

        return (
          <div className="rounded-2xl bg-[#0C1220] border border-slate-800/80 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 font-mono tabular-nums">
            {deskWindows.map((desk) => {
              const isOpen =
                !isWeekendClosed && secOfDay >= desk.startSec && secOfDay < desk.endSec;
              const secsLeft = isOpen
                ? desk.endSec - secOfDay
                : secondsUntilNextWeekdayTime(weekdayIdx, secOfDay, desk.startSec);
              const localRange = `${toLocalHourLabel(desk.startSec, desk.tz)} – ${toLocalHourLabel(
                desk.endSec,
                desk.tz
              )} ${desk.tzAbbr}`;
              return (
                <div key={desk.id} className="px-4 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-sans font-semibold text-slate-200 truncate">
                      {desk.name}
                    </span>
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        isOpen ? 'text-[#00C261]' : 'text-slate-500'
                      }`}
                    >
                      {isOpen ? 'Active' : 'Closed'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#D4AF37]">
                    {formatEatWindow(desk.startSec, desk.endSec)}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>{localRange}</span>
                    <span className={isOpen ? 'text-slate-200' : 'text-slate-500'}>
                      {isOpen ? `Closes ${formatHms(secsLeft)}` : `Opens ${formatHms(secsLeft)}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}

      {/* Live Advisory Strip + 4 Quick Pair Readouts */}
      <div className="rounded-2xl bg-[#0C1220] border border-slate-800/80 divide-y divide-slate-800/70">
        <div className="px-4 sm:px-5 py-3.5 flex items-start gap-2.5 text-xs sm:text-sm">
          <ShieldAlert
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              urgentNews || isWeekendClosed ? 'text-amber-400' : 'text-[#D4AF37]'
            }`}
          />
          <p className="text-slate-200 leading-relaxed">
            <span className="font-mono text-xs text-slate-400 mr-2">{macro.sessionWindowName}</span>
            {liveAdvisoryLine}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/70 text-xs font-mono">
          {keyTimingSnapshots.map(({ label, pair, info }) => {
            const quote = marketByPair.get(pair);
            const pctText = quote
              ? `${quote.change24hPct >= 0 ? '+' : ''}${quote.change24hPct.toFixed(2)}%`
              : '';
            const statusColor = info.isFavorableTime
              ? 'text-[#00C261]'
              : info.windowStatusCode === 'OPENING_SOON' || info.isEarlySettlePhase || info.isClosingPhase
              ? 'text-amber-300'
              : 'text-slate-500';
            return (
              <div key={label} className="px-4 py-3 space-y-0.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400 truncate">{label}</span>
                  {quote && (
                    <span className={quote.change24hPct >= 0 ? 'text-[#00C261]' : 'text-red-400'}>
                      {pctText}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-100 font-semibold">{quote ? quote.price : '—'}</span>
                  <span className={`text-[11px] font-medium truncate ${statusColor}`}>
                    {info.isFavorableTime
                      ? 'Open'
                      : info.windowStatusCode === 'OPENING_SOON'
                      ? 'Soon'
                      : 'Closed'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6 Sleek Institutional Session Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 select-text">
        {SESSION_CARDS.map((card) => {
          const evalState = evaluateSessionLiveState(
            card,
            weekdayIdx,
            secOfDay,
            isWeekendClosed,
            activeNewsAlertText
          );
          const isPrimeActive = evalState.isOpenNow && evalState.readinessCode === 'SAFE_TO_ENTER';
          const isWaitOrStudy = evalState.readinessCode === 'TOO_EARLY_WAIT';
          const isTrapNow = card.id === 'rollover' && evalState.statusWord === 'Avoid';
          const isMuted = !isPrimeActive && !isWaitOrStudy && !isTrapNow;

          const statusClass = isPrimeActive
            ? 'text-[#00C261]'
            : isWaitOrStudy
            ? 'text-amber-300'
            : isTrapNow
            ? 'text-red-400'
            : 'text-slate-500';

          return (
            <article
              key={card.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                isPrimeActive
                  ? 'bg-[#0F1728] border-slate-700/90'
                  : isWaitOrStudy
                  ? 'bg-[#0E1422] border-amber-500/25'
                  : isTrapNow
                  ? 'bg-[#130E14] border-red-500/30'
                  : 'bg-[#0A0F1A] border-slate-800/65 opacity-75 hover:opacity-100'
              }`}
            >
              {/* Subtle 2px top accent indicator */}
              <div
                className="h-0.5 w-full"
                style={{
                  backgroundColor: isMuted ? 'rgba(148,163,184,0.18)' : card.accentHex,
                }}
              />

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {/* Zone 1: Title + EAT Window + Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: isMuted ? 'rgba(148,163,184,0.4)' : card.accentHex,
                          }}
                        />
                        <h3 className={`text-sm sm:text-[15px] font-semibold truncate ${isMuted ? 'text-slate-300' : 'text-white'}`}>
                          {card.title}
                        </h3>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 mt-1 pl-3.5">
                        {(() => {
                          if (card.id === 'crypto_247') return `00:00 – 24:00 ${getActiveTimezone().shortLabel}`;
                          const activeTz = getActiveTimezone();
                          const toUserHm = (eatSec: number) =>
                            new Date(now.getTime() + (eatSec - secOfDay) * 1000).toLocaleTimeString('en-GB', {
                              timeZone: activeTz.timeZone,
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            });
                          return `${toUserHm(card.startSec)} – ${toUserHm(card.endSec)} ${activeTz.shortLabel}`;
                        })()}
                      </p>
                    </div>
                    <span className={`text-xs font-mono font-semibold whitespace-nowrap shrink-0 ${statusClass}`}>
                      {evalState.statusWord}
                    </span>
                  </div>

                  {/* Zone 2: Live Countdown + 1-Line Guidance */}
                  <div className="space-y-1">
                    <div className={`text-xs font-mono font-medium ${isMuted ? 'text-slate-400' : 'text-slate-100'}`}>
                      {evalState.timerText}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {evalState.readinessReason}
                    </p>
                  </div>

                  {/* Live Pair Quotes (compact hairline row) */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-2.5 border-t border-slate-800/70 text-[11px] font-mono">
                    {card.pairKeys.map((pk) => {
                      const m = marketByPair.get(pk);
                      if (!m) return null;
                      const isPos = m.change24hPct >= 0;
                      return (
                        <div key={pk} className="flex items-center justify-between gap-1.5 min-w-0">
                          <span className="text-slate-400 truncate">{pk}</span>
                          <span className="shrink-0 flex items-center gap-1">
                            <span className="text-slate-200">{m.price}</span>
                            <span className={isPos ? 'text-[#00C261]' : 'text-red-400'}>
                              {isPos ? '+' : ''}{m.change24hPct.toFixed(1)}%
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Zone 3: Concise Prime Window & Rule */}
                <div className="pt-2.5 border-t border-slate-800/60 space-y-1 text-[11px] leading-snug">
                  <p className="text-slate-300">
                    <span className="text-slate-500 font-mono mr-1.5">Window</span>
                    {card.primeWindow}
                  </p>
                  <p className="text-slate-400">
                    <span className="text-slate-500 font-mono mr-1.5">Avoid</span>
                    {card.avoidNote}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
});
