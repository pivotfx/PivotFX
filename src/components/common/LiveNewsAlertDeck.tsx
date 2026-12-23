import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair } from '../../types';
import {
  HighImpactEconomicEvent,
  getCalendarSyncMeta,
  getUpcomingEconomicEvents,
  refreshLiveEconomicCalendar,
  subscribeCalendarUpdates,
} from '../../utils/liveMarketEngine';
import {
  buildDirectionalProjection,
  getCurrencyDeskMeta,
  getEventTypeTag,
  getNewsLifecycle,
} from '../../utils/newsLifecycle';
import {
  formatTimeInUserTz,
  subscribeTimezoneChange,
} from '../../utils/timezonePreference';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe2,
  RefreshCw,
  Share2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ShareMessageModal } from './ShareMessageModal';

interface LiveNewsAlertDeckProps {
  onOpenNewsPillar?: () => void;
  onOpenPair?: (pair: CurrencyPair) => void;
}

const ALERTS_STORAGE_KEY = 'pivotfx_news_alerts_enabled';

function playSoftNewsChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore autoplay restriction silently
  }
}

export const LiveNewsAlertDeck: React.FC<LiveNewsAlertDeckProps> = React.memo(
  ({ onOpenNewsPillar, onOpenPair }) => {
    const [nowMs, setNowMs] = useState<number>(() => Date.now());
    const [events, setEvents] = useState<HighImpactEconomicEvent[]>(() =>
      getUpcomingEconomicEvents()
    );
    const [syncMeta, setSyncMeta] = useState(() => getCalendarSyncMeta());
    const [isSyncing, setIsSyncing] = useState<boolean>(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [sharePayload, setSharePayload] = useState<{
      title: string;
      subject: string;
      message: string;
    } | null>(null);
    const [alertsEnabled, setAlertsEnabled] = useState<boolean>(() => {
      try {
        const saved = localStorage.getItem(ALERTS_STORAGE_KEY);
        return saved === null ? true : saved === 'true';
      } catch {
        return true;
      }
    });
    const [filterSession, setFilterSession] = useState<'ALL' | 'NY' | 'LONDON' | 'ASIA'>('ALL');
    const [activeToast, setActiveToast] = useState<string | null>(null);

    useEffect(() => {
      const syncFromCache = () => {
        setEvents(getUpcomingEconomicEvents());
        setSyncMeta(getCalendarSyncMeta());
      };
      const unsub = subscribeCalendarUpdates(syncFromCache);
      const unsubTz = subscribeTimezoneChange(() => setNowMs(Date.now()));
      void refreshLiveEconomicCalendar(false);

      const tickId = window.setInterval(() => {
        if (!document.hidden) setNowMs(Date.now());
      }, 1000);
      const pollId = window.setInterval(() => {
        if (!document.hidden) void refreshLiveEconomicCalendar(false);
      }, 2 * 60_000);

      return () => {
        unsub();
        unsubTz();
        window.clearInterval(tickId);
        window.clearInterval(pollId);
      };
    }, []);

    const handleManualSync = async () => {
      setIsSyncing(true);
      await refreshLiveEconomicCalendar(true);
      setEvents(getUpcomingEconomicEvents());
      setSyncMeta(getCalendarSyncMeta());
      setNowMs(Date.now());
      window.setTimeout(() => setIsSyncing(false), 350);
    };

    const handleToggleAlerts = () => {
      const next = !alertsEnabled;
      setAlertsEnabled(next);
      try {
        localStorage.setItem(ALERTS_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      if (next) {
        playSoftNewsChime();
        setActiveToast('News release alerts enabled for events inside 15 minutes.');
        window.setTimeout(() => setActiveToast(null), 3500);
      } else {
        setActiveToast(null);
      }
    };

    const filteredEvents = useMemo(() => {
      const list = events.filter((ev) => {
        const ccy = ev.currency.toUpperCase();
        if (filterSession === 'NY') return ccy === 'USD' || ccy === 'CAD' || ccy.includes('XAU');
        if (filterSession === 'LONDON') return ccy === 'GBP' || ccy === 'EUR' || ccy === 'CHF';
        if (filterSession === 'ASIA') return ccy === 'JPY' || ccy === 'AUD';
        return true;
      });
      return list.slice(0, 6);
    }, [events, filterSession]);

    return (
      <section className="space-y-4 tabular-nums">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 flex-wrap">
              <Globe2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>Click any card for full Buy/Sell reasoning</span>
              <span aria-hidden="true" className="text-slate-700">·</span>
              <span
                className={syncMeta.source === 'live-calendar' ? 'text-[#00C261]' : 'text-amber-300'}
              >
                {syncMeta.source === 'live-calendar'
                  ? `Live Synced${
                      syncMeta.fetchedAt ? ` ${formatTimeInUserTz(syncMeta.fetchedAt, false)}` : ''
                    }`
                  : 'Schedule Guide'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
              High-Impact Trading News
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0C1220] border border-slate-800/80 text-xs font-mono">
              {([
                { id: 'ALL', label: 'All' },
                { id: 'NY', label: 'New York' },
                { id: 'LONDON', label: 'London' },
                { id: 'ASIA', label: 'Asia' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterSession(tab.id)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-md transition whitespace-nowrap ${
                    filterSession === tab.id
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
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
              className="min-h-[36px] w-9 rounded-lg bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white inline-flex items-center justify-center transition"
              title="Sync live calendar now"
              aria-label="Sync live calendar now"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#D4AF37]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleToggleAlerts}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-mono font-medium inline-flex items-center gap-1.5 transition whitespace-nowrap ${
                alertsEnabled
                  ? 'bg-[#D4AF37]/12 text-[#F3D36B] border-[#D4AF37]/35'
                  : 'bg-[#0C1220] text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {alertsEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              <span>{alertsEnabled ? 'Alerts On' : 'Alerts Off'}</span>
            </button>

            {onOpenNewsPillar && (
              <button
                type="button"
                onClick={onOpenNewsPillar}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0C1220] hover:bg-slate-800 border border-slate-800 hover:border-[#D4AF37]/40 text-xs font-mono font-medium text-[#D4AF37] hover:text-white inline-flex items-center gap-1 transition whitespace-nowrap"
              >
                <span>Full Pillar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {activeToast && (
          <div className="px-4 py-3 rounded-xl bg-[#16120B] border border-amber-500/35 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-200 min-w-0">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate font-medium">{activeToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              className="text-[11px] font-mono text-slate-400 hover:text-white shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#0C1220] border border-slate-800/80 text-center text-xs font-mono text-slate-400">
            No high-impact events scheduled for this session window right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredEvents.map((ev) => {
              const desk = getCurrencyDeskMeta(ev.currency);
              const targetMs = ev.timestampMs ?? nowMs + ev.minutesUntil * 60_000;
              const lifecycle = getNewsLifecycle(targetMs, nowMs, ev.currency);
              const tag = getEventTypeTag(ev.name);
              const projection = buildDirectionalProjection(ev);
              const isExpanded = expandedId === ev.id;
              const biasClass =
                projection.biasDirection === 'BUY'
                  ? 'text-[#00C261]'
                  : projection.biasDirection === 'SELL'
                  ? 'text-rose-400'
                  : 'text-[#F3D36B]';

              return (
                <article
                  key={ev.id}
                  className={`relative overflow-hidden rounded-2xl border flex flex-col justify-between transition-colors ${lifecycle.cardBgClass} ${lifecycle.cardBorderClass} ${
                    lifecycle.isMuted ? 'opacity-75' : 'hover:border-slate-600/80'
                  }`}
                >
                  <span className={`absolute left-0 top-0 bottom-0 w-1 ${lifecycle.accentBarClass}`} />

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setExpandedId(isExpanded ? null : ev.id);
                      }
                    }}
                    className="pl-5 pr-4 py-4 sm:pr-5 cursor-pointer space-y-2.5 flex-1 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-white font-semibold">{ev.currency}</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700/80 text-[10px] text-slate-200 font-semibold">
                            {tag}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-slate-400 truncate">{desk.sessionName}</span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-semibold whitespace-nowrap shrink-0 ${lifecycle.badgeBgClass} ${lifecycle.badgeTextClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${lifecycle.dotClass}`} />
                          <span>{lifecycle.label}</span>
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-[15px] font-semibold text-white leading-snug">
                        {ev.name}
                      </h3>

                      <div className="flex items-center justify-between gap-2 text-xs font-mono flex-wrap">
                        <span className="inline-flex items-center gap-1.5 text-slate-200">
                          <Clock className={`w-3.5 h-3.5 shrink-0 ${lifecycle.timeTextClass}`} />
                          <span>
                            {lifecycle.eatTime}{' '}
                            <span className="text-slate-500">· {lifecycle.localTime}</span>
                          </span>
                        </span>
                        <span className={`font-semibold whitespace-nowrap ${lifecycle.timeTextClass}`}>
                          {lifecycle.countdownLabel}
                        </span>
                      </div>

                      {(ev.forecast || ev.previous) && (
                        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-1">
                          {ev.forecast && (
                            <span>
                              Fcst <strong className="text-slate-100">{ev.forecast}</strong>
                            </span>
                          )}
                          {ev.previous && (
                            <span>
                              Prev <strong className="text-slate-300">{ev.previous}</strong>
                            </span>
                          )}
                          <span className="ml-auto text-slate-500">{lifecycle.dateLabel}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-slate-800/60 space-y-2">
                      {/* Simplified clickable pair chips */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {projection.pairCalls.slice(0, 4).map((call) => {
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
                                  onOpenPair?.(call.pair);
                                }}
                                disabled={!onOpenPair}
                                className={`min-h-[24px] px-1.5 py-0.5 rounded border text-[10px] font-mono inline-flex items-center gap-1 transition whitespace-nowrap ${chipClass}`}
                                title={`${call.pair} ${call.action} · ${call.note}`}
                              >
                                <span className="text-white font-semibold">{call.pair}</span>
                                <span className="font-bold">{call.action}</span>
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-slate-500 shrink-0">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </span>
                      </div>

                      {/* Expanded Details (only shown when user clicks the card) */}
                      {isExpanded && (
                        <div className="pt-2.5 border-t border-slate-800/60 space-y-2 text-[11px] leading-relaxed">
                          <div className="flex items-start gap-1.5">
                            {projection.biasDirection === 'SELL' ? (
                              <TrendingDown className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${biasClass}`} />
                            ) : (
                              <TrendingUp className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${biasClass}`} />
                            )}
                            <div>
                              <strong className={`font-mono block ${biasClass}`}>
                                {projection.expectationSummary}
                              </strong>
                              <p className="text-slate-300 mt-0.5">{projection.reason}</p>
                            </div>
                          </div>
                          <p className="text-slate-400">
                            <span className="font-mono text-amber-300 mr-1">Wait Rule:</span>
                            {projection.waitNote}
                          </p>
                          {projection.pairCalls.length > 4 && (
                            <div className="flex items-center gap-1.5 flex-wrap pt-1">
                              {projection.pairCalls.slice(4).map((call) => {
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
                                      onOpenPair?.(call.pair);
                                    }}
                                    disabled={!onOpenPair}
                                    className={`min-h-[24px] px-1.5 py-0.5 rounded border text-[10px] font-mono inline-flex items-center gap-1 transition whitespace-nowrap ${chipClass}`}
                                  >
                                    <span className="text-white font-semibold">{call.pair}</span>
                                    <span className="font-bold">{call.action}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[10px] font-mono text-slate-500">
                              {desk.sessionName}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const pairs = projection.pairCalls
                                  .map((c) => `${c.pair}: ${c.action}`)
                                  .join(' | ');
                                setSharePayload({
                                  title: `Share ${ev.currency} Alert`,
                                  subject: `PivotFX Alert: ${ev.currency} ${ev.name}`,
                                  message: [
                                    `PivotFX News Alert — ${ev.currency} [${tag}] ${ev.name}`,
                                    `Time: ${lifecycle.eatTime} (${lifecycle.localTime}) · ${lifecycle.countdownLabel}`,
                                    ...(ev.forecast || ev.previous
                                      ? [`Forecast: ${ev.forecast || '—'} | Previous: ${ev.previous || '—'}`]
                                      : []),
                                    `Projection: ${projection.expectationSummary}`,
                                    `Pairs: ${pairs}`,
                                    `Reason: ${projection.reason}`,
                                    `Wait Rule: ${projection.waitNote}`,
                                  ].join('\n'),
                                });
                              }}
                              className="min-h-[28px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-[#D4AF37]/40 text-[10px] font-mono text-[#D4AF37] hover:text-white inline-flex items-center gap-1 transition whitespace-nowrap"
                            >
                              <Share2 className="w-3 h-3" />
                              <span>Share</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <ShareMessageModal
          open={sharePayload !== null}
          onClose={() => setSharePayload(null)}
          title={sharePayload?.title || 'Share News'}
          subject={sharePayload?.subject || 'PivotFX News Alert'}
          defaultMessage={sharePayload?.message || ''}
        />
      </section>
    );
  }
);
