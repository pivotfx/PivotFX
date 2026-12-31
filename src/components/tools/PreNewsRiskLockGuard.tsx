import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair } from '../../types';
import {
  HighImpactEconomicEvent,
  getUpcomingEconomicEvents,
  subscribeCalendarUpdates,
} from '../../utils/liveMarketEngine';
import { getEventTypeTag, getNewsLifecycle } from '../../utils/newsLifecycle';
import { ShieldAlert, Unlock } from 'lucide-react';

interface PreNewsRiskLockGuardProps {
  pair: CurrencyPair;
  onLockChange: (locked: boolean) => void;
}

function getRelevantCurrenciesForPair(pair: CurrencyPair): string[] {
  if (pair === 'XAU/USD' || pair === 'US30' || pair === 'NAS100' || pair === 'USOIL') {
    return ['USD', 'XAU'];
  }
  if (pair === 'GER40') return ['EUR', 'USD'];
  if (pair === 'BTC/USD' || pair === 'ETH/USD') return ['USD'];
  return pair.split('/').map((s) => s.toUpperCase());
}

export const PreNewsRiskLockGuard: React.FC<PreNewsRiskLockGuardProps> = ({
  pair,
  onLockChange,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [events, setEvents] = useState<HighImpactEconomicEvent[]>(() =>
    getUpcomingEconomicEvents()
  );
  const [overrideAck, setOverrideAck] = useState<boolean>(false);

  useEffect(() => {
    const unsub = subscribeCalendarUpdates(() => setEvents(getUpcomingEconomicEvents()));
    const tick = window.setInterval(() => {
      if (!document.hidden) setNowMs(Date.now());
    }, 5_000);
    return () => {
      unsub();
      window.clearInterval(tick);
    };
  }, []);

  const blockingEvent = useMemo(() => {
    const currencies = getRelevantCurrenciesForPair(pair);
    return events.find((ev) => {
      if (ev.impact === 'HOLIDAY' || ev.impact === 'MEDIUM' || /holiday/i.test(ev.name)) return false;
      const ccy = ev.currency.toUpperCase();
      if (!currencies.includes(ccy)) return false;
      const targetMs = ev.timestampMs ?? nowMs + ev.minutesUntil * 60_000;
      const diffMins = (targetMs - nowMs) / 60_000;
      return diffMins >= -15 && diffMins <= 15;
    }) ?? null;
  }, [events, nowMs, pair]);

  useEffect(() => {
    setOverrideAck(false);
  }, [blockingEvent?.id, pair]);

  const isLocked = Boolean(blockingEvent && !overrideAck);

  useEffect(() => {
    onLockChange(isLocked);
  }, [isLocked, onLockChange]);

  if (!blockingEvent) return null;

  const targetMs = blockingEvent.timestampMs ?? nowMs + blockingEvent.minutesUntil * 60_000;
  const lifecycle = getNewsLifecycle(targetMs, nowMs, blockingEvent.currency);
  const tag = getEventTypeTag(blockingEvent.name);

  return (
    <div className="p-3.5 rounded-xl bg-[#1A0E12] border border-rose-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono tabular-nums">
      <div className="flex items-start gap-2 text-rose-200 min-w-0">
        <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-bold text-rose-300">
            PRE-NEWS RISK LOCK · {blockingEvent.currency} {tag} ({lifecycle.countdownLabel})
          </div>
          <p className="font-sans text-[11px] text-slate-300 leading-snug">
            {blockingEvent.name} at {lifecycle.eatTime}. Order buttons are soft-locked during the -15m to +15m spike window to prevent slippage on {pair}.
          </p>
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-[11px] text-slate-200 bg-slate-950/70 border border-slate-700/80 rounded-lg px-2.5 py-1.5 cursor-pointer shrink-0 whitespace-nowrap">
        <input
          type="checkbox"
          checked={overrideAck}
          onChange={(e) => setOverrideAck(e.target.checked)}
          className="accent-amber-400 w-3.5 h-3.5"
        />
        <Unlock className="w-3 h-3 text-amber-300" />
        <span>Override &amp; unlock</span>
      </label>
    </div>
  );
};
