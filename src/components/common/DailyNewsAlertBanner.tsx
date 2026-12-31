import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair } from '../../types';
import {
  HighImpactEconomicEvent,
  getUpcomingEconomicEvents,
  refreshLiveEconomicCalendar,
  subscribeCalendarUpdates,
} from '../../utils/liveMarketEngine';
import {
  buildDirectionalProjection,
  getCurrencyDeskMeta,
  getEventTypeTag,
  getNewsLifecycle,
  summarizeUpcomingHolidays,
} from '../../utils/newsLifecycle';
import { getActiveTimezone, subscribeTimezoneChange } from '../../utils/timezonePreference';
import {
  ArrowRight,
  CalendarOff,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

interface DailyNewsAlertBannerProps {
  onOpenNewsPillar: () => void;
  onOpenPair?: (pair: CurrencyPair) => void;
}

const DailyNewsAlertBannerInner: React.FC<DailyNewsAlertBannerProps> = ({
  onOpenNewsPillar,
  onOpenPair,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [events, setEvents] = useState<HighImpactEconomicEvent[]>(() =>
    getUpcomingEconomicEvents()
  );
  const [collapseOverride, setCollapseOverride] = useState<boolean | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setEvents(getUpcomingEconomicEvents());
    const unsub = subscribeCalendarUpdates(sync);
    const unsubTz = subscribeTimezoneChange(() => setNowMs(Date.now()));
    void refreshLiveEconomicCalendar(false);
    const tickId = window.setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 1000);
    const refreshId = window.setInterval(() => {
      if (!document.hidden) void refreshLiveEconomicCalendar(false);
    }, 10 * 60_000);
    const handleVisibility = () => {
      if (!document.hidden) {
        setNowMs(Date.now());
        void refreshLiveEconomicCalendar(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      unsub();
      unsubTz();
      window.clearInterval(tickId);
      window.clearInterval(refreshId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Lifecycle windows:
  // - IN_PROGRESS (-15m..+15m): full alert banner
  // - UPCOMING_SOON (+15m..+90m): full alert banner
  // - SCHEDULED today (>+90m): full alert banner
  // - RELEASED_RECENT (-60m..-15m): full alert banner with countdown to 1h collapse & 2h exit
  // - RELEASED_COOLING (-120m..-60m): auto-collapsed slim 1-line bar to give room to incoming alerts
  // - CLOSED (<-120m / >2hrs post-release): exits the Landing Page completely (returns null)
  const activeEntries = useMemo(() => {
    return events
      .map((ev) => {
        const targetMs = ev.timestampMs ?? nowMs + ev.minutesUntil * 60_000;
        const lifecycle = getNewsLifecycle(targetMs, nowMs, ev.currency);
        return { ev, targetMs, lifecycle };
      })
      .filter((entry) => entry.lifecycle.shouldShowInBanner)
      .sort((a, b) => {
        if (b.lifecycle.bannerPriority !== a.lifecycle.bannerPriority) {
          return b.lifecycle.bannerPriority - a.lifecycle.bannerPriority;
        }
        return a.targetMs - b.targetMs;
      });
  }, [events, nowMs]);

  // Always pick the highest-priority incoming alert if the selected event expired or none selected
  const active = useMemo(() => {
    if (activeEntries.length === 0) return null;
    if (selectedEventId) {
      const match = activeEntries.find((entry) => entry.ev.id === selectedEventId);
      if (match) return match;
    }
    return activeEntries[0];
  }, [activeEntries, selectedEventId]);

  const holidaySummary = useMemo(
    () => summarizeUpcomingHolidays(events, nowMs, 36),
    [events, nowMs]
  );

  // When 2 hours have passed and no active/upcoming-today/within-2h events exist,
  // exit the Landing Page completely to give full room to incoming news and the hero.
  if (!active) {
    if (holidaySummary.count === 0) return null;
    return (
      <div className="px-4 py-2.5 rounded-xl bg-[#0C1220] border border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-slate-200 min-w-0">
          <CalendarOff className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span className="font-semibold text-[#F3D36B] whitespace-nowrap">
            {holidaySummary.hasToday ? 'Bank Holiday Today:' : 'Upcoming Bank Holidays:'}
          </span>
          <span className="text-slate-300 truncate">
            {holidaySummary.currencies.join(', ')} — Expect thin liquidity &amp; slower breakouts
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenNewsPillar}
          className="text-[#D4AF37] hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition"
        >
          <span>View Calendar</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const { ev, lifecycle } = active;
  const isHoliday = ev.impact === 'HOLIDAY' || /holiday/i.test(ev.name);
  const desk = getCurrencyDeskMeta(ev.currency);
  const tag = getEventTypeTag(ev.name);
  const projection = buildDirectionalProjection(ev);

  // Automatically collapse between 1h and 2h post-release unless the user manually expands it
  const isCollapsed =
    collapseOverride !== null ? collapseOverride : lifecycle.phase === 'RELEASED_COOLING';

  if (isCollapsed) {
    return (
      <div
        className={`relative overflow-hidden px-4 py-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums ${lifecycle.cardBgClass} ${lifecycle.cardBorderClass}`}
      >
        <span className={`absolute left-0 top-0 bottom-0 w-1 ${lifecycle.accentBarClass}`} />
        <div className="flex items-center gap-2 min-w-0 pl-1">
          <span className={`w-2 h-2 rounded-full shrink-0 ${lifecycle.dotClass}`} />
          <span className={`font-semibold whitespace-nowrap ${lifecycle.timeTextClass}`}>
            {lifecycle.label}
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-white font-semibold truncate">
            {ev.currency} {tag} — {ev.name}
          </span>
          <span className="hidden sm:inline text-slate-500">·</span>
          <span className={`hidden sm:inline whitespace-nowrap ${lifecycle.timeTextClass}`}>
            {lifecycle.collapseNotice ?? lifecycle.countdownLabel}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCollapseOverride(false)}
            className="text-slate-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap transition"
          >
            <span>Expand</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenNewsPillar}
            className="text-[#D4AF37] hover:text-white inline-flex items-center gap-1 whitespace-nowrap transition"
          >
            <span>Calendar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const biasTextClass =
    projection.biasDirection === 'BUY'
      ? 'text-[#00C261]'
      : projection.biasDirection === 'SELL'
      ? 'text-rose-400'
      : 'text-[#F3D36B]';

  return (
    <section
      aria-label="Daily Trading News Alert Banner"
      className={`relative overflow-hidden rounded-2xl border transition-colors tabular-nums ${lifecycle.cardBgClass} ${lifecycle.cardBorderClass}`}
    >
      <span className={`absolute left-0 top-0 bottom-0 w-1.5 ${lifecycle.accentBarClass}`} />

      <div className="pl-5 pr-4 sm:pl-6 sm:pr-5 py-4 space-y-3">
        {/* Top Row: Lifecycle Phase, Event Type, Session & Timestamp */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold whitespace-nowrap ${lifecycle.badgeBgClass} ${lifecycle.badgeTextClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${lifecycle.dotClass}`} />
              <span>{lifecycle.label}</span>
            </span>

            <span className="px-2 py-1 rounded-md bg-slate-900/90 border border-slate-700/80 text-white font-semibold">
              {ev.currency} · {tag}
            </span>

            <span className="inline-flex items-center gap-1 text-slate-300">
              <Globe2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{desk.sessionName}</span>
            </span>

            {lifecycle.collapseNotice && (
              <span className="text-emerald-300/90 font-medium whitespace-nowrap">
                · {lifecycle.collapseNotice}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs font-mono shrink-0 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-slate-200">
              <Clock className={`w-3.5 h-3.5 shrink-0 ${lifecycle.timeTextClass}`} />
              <span>{lifecycle.timestampLabel}</span>
              <span className="text-slate-500">({lifecycle.localTime})</span>
            </span>
            <span className={`font-semibold whitespace-nowrap ${lifecycle.timeTextClass}`}>
              {lifecycle.countdownLabel}
            </span>
            <button
              type="button"
              onClick={() => setCollapseOverride(true)}
              className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-0.5 transition"
              aria-label="Collapse daily news alert banner"
            >
              <span>Collapse</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Middle Row: Clickable Event Title + Simplified Expectation & Forecast */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <button
              type="button"
              onClick={onOpenNewsPillar}
              className="text-left text-base sm:text-lg font-bold text-white hover:text-[#D4AF37] leading-snug transition"
            >
              {ev.name}
            </button>
            {isHoliday ? (
              <div className="flex items-start gap-2 text-xs leading-relaxed">
                <CalendarOff className="w-4 h-4 shrink-0 mt-0.5 text-[#F3D36B]" />
                <p className="text-slate-300">
                  <strong className="font-mono mr-1.5 text-[#F3D36B]">
                    Bank Holiday · Thin Liquidity
                  </strong>
                  <span className="text-slate-400">
                    Major {ev.currency} desks are closed. Expect slower ranges, occasional false breakouts &amp; wider off-hours spreads — no news blackout needed.
                  </span>
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-xs leading-relaxed">
                {projection.biasDirection === 'SELL' ? (
                  <TrendingDown className={`w-4 h-4 shrink-0 mt-0.5 ${biasTextClass}`} />
                ) : (
                  <TrendingUp className={`w-4 h-4 shrink-0 mt-0.5 ${biasTextClass}`} />
                )}
                <p className="text-slate-300">
                  <strong className={`font-mono mr-1.5 ${biasTextClass}`}>
                    {projection.expectationSummary}
                  </strong>
                  <span className="text-slate-400 hidden sm:inline">{projection.reason}</span>
                </p>
              </div>
            )}
          </div>

          {!isHoliday && (ev.forecast || ev.previous) && (
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#070A11]/70 border border-slate-800/80 text-[11px] font-mono shrink-0 self-start lg:self-auto">
              {ev.forecast && (
                <span>
                  <span className="text-slate-500 mr-1">Forecast</span>
                  <strong className="text-white">{ev.forecast}</strong>
                </span>
              )}
              {ev.previous && (
                <span>
                  <span className="text-slate-500 mr-1">Prev</span>
                  <strong className="text-slate-300">{ev.previous}</strong>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Simplified Multi-Pair Projection Strip (hidden on bank holidays) */}
        {!isHoliday ? (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider shrink-0">
              Pair Bias:
            </span>
            {projection.pairCalls.map((call) => {
              const chipClass =
                call.action === 'BUY'
                  ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/20'
                  : call.action === 'SELL'
                  ? 'bg-rose-500/12 border-rose-500/35 text-rose-300 hover:bg-rose-500/20'
                  : 'bg-slate-900/80 border-slate-700/80 text-slate-300 hover:text-white';
              return (
                <button
                  key={call.pair}
                  type="button"
                  onClick={() => onOpenPair?.(call.pair)}
                  disabled={!onOpenPair}
                  className={`min-h-[28px] px-2.5 py-1 rounded-md border text-[11px] font-mono inline-flex items-center gap-1.5 transition whitespace-nowrap ${chipClass}`}
                  title={`${call.pair} ${call.action} · ${call.note}`}
                >
                  <span className="text-white font-semibold">{call.pair}</span>
                  <span className="font-bold">{call.action}</span>
                  <span className="text-[10px] opacity-75 hidden sm:inline">· {call.note}</span>
                </button>
              );
            })}
          </div>
        ) : (
          holidaySummary.count > 0 && (
            <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] font-mono text-slate-300">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                Closed / Thin Desks ({holidaySummary.currencies.length}):
              </span>
              {holidaySummary.currencies.map((ccy) => (
                <span
                  key={ccy}
                  className="px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-700/80 text-slate-200 font-semibold"
                >
                  {ccy}
                </span>
              ))}
            </div>
          )
        )}

        {/* Secondary Live Holiday Strip when highlighting a real news event */}
        {!isHoliday && holidaySummary.count > 0 && (
          <div className="px-3 py-2 rounded-lg bg-[#070A11]/75 border border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <CalendarOff className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <strong className="text-[#F3D36B]">
                {holidaySummary.hasToday ? 'Bank Holiday Today:' : 'Upcoming Holidays:'}
              </strong>
              <span>{holidaySummary.currencies.join(', ')} (thin liquidity)</span>
            </span>
            <button
              type="button"
              onClick={onOpenNewsPillar}
              className="text-[#D4AF37] hover:text-white inline-flex items-center gap-1 transition"
            >
              <span>Details</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Bottom Switcher Row when multiple events are active/scheduled today */}
        {activeEntries.length > 1 && (
          <div className="pt-2.5 border-t border-slate-800/70 flex items-center gap-2 overflow-x-auto touch-scroll-x">
            <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap shrink-0">
              Today&apos;s Queue ({activeEntries.length}):
            </span>
            {activeEntries.slice(0, 5).map((entry) => {
              const isSelected = entry.ev.id === active.ev.id;
              const entryTag = getEventTypeTag(entry.ev.name);
              return (
                <button
                  key={entry.ev.id}
                  type="button"
                  onClick={() => {
                    setSelectedEventId(entry.ev.id);
                    setCollapseOverride(null);
                  }}
                  className={`min-h-[28px] px-2.5 py-1 rounded-md border text-[11px] font-mono inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                    isSelected
                      ? `${entry.lifecycle.badgeBgClass} ${entry.lifecycle.badgeTextClass} font-semibold`
                      : 'bg-[#070A11]/60 border-slate-800/80 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${entry.lifecycle.dotClass}`} />
                  <span>
                    {entry.ev.currency} {entryTag}
                  </span>
                  <span className="text-slate-500">
                    {entry.ev.timestampMs
                      ? new Date(entry.ev.timestampMs).toLocaleTimeString('en-GB', {
                          timeZone: getActiveTimezone().timeZone,
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: false,
                        })
                      : entry.lifecycle.eatTime.replace(' EAT', '')}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export const DailyNewsAlertBanner = React.memo(DailyNewsAlertBannerInner);
