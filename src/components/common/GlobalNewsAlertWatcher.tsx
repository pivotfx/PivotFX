import React, { useEffect, useRef, useState } from 'react';
import { CurrencyPair, PageTab } from '../../types';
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
} from '../../utils/newsLifecycle';
import { AlertTriangle, ArrowUpRight, Newspaper, X } from 'lucide-react';

interface GlobalNewsAlertWatcherProps {
  onOpenPair: (pair: CurrencyPair) => void;
  onNavigateTab: (tab: PageTab) => void;
}

const GLOBAL_ALERTS_KEY = 'pivotfx_news_alerts_enabled';
const ARMED_STORAGE_KEY = 'pivotfx_armed_news_ids';

function playNewsAlertChime() {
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
    gain.gain.exponentialRampToValueAtTime(0.075, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.38);
  } catch {
    // Ignore autoplay restriction silently
  }
}

export const GlobalNewsAlertWatcher: React.FC<GlobalNewsAlertWatcherProps> = ({
  onOpenPair,
  onNavigateTab,
}) => {
  const [toastEvent, setToastEvent] = useState<HighImpactEconomicEvent | null>(null);
  const alertedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const checkEvents = () => {
      if (document.hidden) return;
      const nowMs = Date.now();
      let globalEnabled = true;
      let armedIds: string[] = [];
      try {
        const savedGlobal = localStorage.getItem(GLOBAL_ALERTS_KEY);
        globalEnabled = savedGlobal === null ? true : savedGlobal === 'true';
        const savedArmed = localStorage.getItem(ARMED_STORAGE_KEY);
        armedIds = savedArmed ? (JSON.parse(savedArmed) as string[]) : [];
      } catch {
        // ignore storage errors
      }

      if (!globalEnabled && armedIds.length === 0) return;

      const list = getUpcomingEconomicEvents();
      const match = list.find((ev) => {
        if (alertedIdsRef.current.has(ev.id)) return false;
        const targetMs = ev.timestampMs ?? nowMs + ev.minutesUntil * 60_000;
        const diffMins = (targetMs - nowMs) / 60_000;
        const isArmed = armedIds.includes(ev.id);
        if (isArmed && diffMins <= 30 && diffMins >= -5) return true;
        if (globalEnabled && diffMins <= 15 && diffMins >= -5) return true;
        return false;
      });

      if (match) {
        alertedIdsRef.current.add(match.id);
        setToastEvent(match);
        playNewsAlertChime();
        window.setTimeout(() => {
          setToastEvent((prev) => (prev?.id === match.id ? null : prev));
        }, 16_000);
      }
    };

    const unsub = subscribeCalendarUpdates(checkEvents);
    void refreshLiveEconomicCalendar(false).then(checkEvents);
    const intervalId = window.setInterval(checkEvents, 15_000);
    return () => {
      unsub();
      window.clearInterval(intervalId);
    };
  }, []);

  if (!toastEvent) return null;

  const targetMs = toastEvent.timestampMs ?? Date.now() + toastEvent.minutesUntil * 60_000;
  const lifecycle = getNewsLifecycle(targetMs, Date.now(), toastEvent.currency);
  const desk = getCurrencyDeskMeta(toastEvent.currency);
  const tag = getEventTypeTag(toastEvent.name);
  const projection = buildDirectionalProjection(toastEvent);

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-5 left-3.5 md:left-5 z-[110] max-w-sm w-[calc(100%-1.75rem)] rounded-2xl bg-[#140F0A] border border-amber-500/50 shadow-2xl p-4 font-mono tabular-nums space-y-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            NEWS ALERT · {toastEvent.currency} {tag}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setToastEvent(null)}
          className="text-slate-400 hover:text-white transition"
          aria-label="Dismiss news alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-1">
        <p className="text-xs font-sans font-semibold text-white leading-snug">
          {toastEvent.name}
        </p>
        <p className="text-[11px] text-slate-300">
          {desk.sessionName} · <strong className="text-amber-300">{lifecycle.eatTime}</strong> ({lifecycle.countdownLabel})
        </p>
        <p className="text-[11px] text-slate-400 font-sans leading-snug">
          {projection.expectationSummary}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            const targetPair = projection.primaryPair;
            setToastEvent(null);
            onOpenPair(targetPair);
          }}
          className="flex-1 min-h-[34px] px-2.5 py-1.5 rounded-lg btn-gold text-black font-bold text-[11px] inline-flex items-center justify-center gap-1"
        >
          <span>Chart {projection.primaryPair}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setToastEvent(null);
            onNavigateTab('/news-radar');
          }}
          className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1"
        >
          <Newspaper className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Pillar 10</span>
        </button>
      </div>
    </div>
  );
};
