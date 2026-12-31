import React, { useMemo, useState } from 'react';
import { CurrencyPair, JournalTrade } from '../../types';
import { computeDailyMacroSafetyReport, globalLiveStream } from '../../utils/liveMarketEngine';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  BookOpenCheck,
  Ban,
  Printer,
} from 'lucide-react';

const PAIRS: CurrencyPair[] = [
  'EUR/USD',
  'GBP/USD',
  'USD/JPY',
  'GBP/JPY',
  'XAU/USD',
  'AUD/USD',
  'USD/CAD',
  'USD/CHF',
  'NAS100',
  'US30',
];

const SETUPS = [
  'Sweep + CHoCH',
  'BOS + FVG Retest',
  'Order Block Mitigation',
  'Opening Range Breakout (ORB)',
  'Candle Range Theory (CRT)',
  'Judas Swing / Silver Bullet',
  'Asian Range Sweep',
  '20/50 EMA Bounce',
];

const PAIR_DEFAULTS: Partial<Record<CurrencyPair, { price: number; slPips: number; pipSize: number; decimals: number }>> = {
  'EUR/USD': { price: 1.0846, slPips: 18, pipSize: 0.0001, decimals: 5 },
  'GBP/USD': { price: 1.265, slPips: 20, pipSize: 0.0001, decimals: 5 },
  'USD/JPY': { price: 154.2, slPips: 22, pipSize: 0.01, decimals: 2 },
  'GBP/JPY': { price: 195.1, slPips: 25, pipSize: 0.01, decimals: 2 },
  'XAU/USD': { price: 2650.0, slPips: 35, pipSize: 0.1, decimals: 2 },
  'AUD/USD': { price: 0.654, slPips: 15, pipSize: 0.0001, decimals: 5 },
  'USD/CAD': { price: 1.385, slPips: 18, pipSize: 0.0001, decimals: 5 },
  'USD/CHF': { price: 0.882, slPips: 15, pipSize: 0.0001, decimals: 5 },
  NAS100: { price: 20400, slPips: 45, pipSize: 1, decimals: 0 },
  US30: { price: 43200, slPips: 80, pipSize: 1, decimals: 0 },
};

function buildPresetPrices(pair: CurrencyPair, direction: 'BUY' | 'SELL') {
  const cfg = PAIR_DEFAULTS[pair] ?? { price: 1.0846, slPips: 18, pipSize: 0.0001, decimals: 5 };
  const live = globalLiveStream.getState().markets.find((m) => m.pair === pair)?.price;
  const base = Number.isFinite(live) && (live ?? 0) > 0 ? (live as number) : cfg.price;
  const slOffset = cfg.slPips * cfg.pipSize;
  const tpOffset = slOffset * 2.5;
  const sl = direction === 'BUY' ? base - slOffset : base + slOffset;
  const tp = direction === 'BUY' ? base + tpOffset : base - tpOffset;
  return {
    entry: base.toFixed(cfg.decimals),
    sl: sl.toFixed(cfg.decimals),
    tp: tp.toFixed(cfg.decimals),
  };
}

export const PreTradeChecklistGate: React.FC = () => {
  const [pair, setPair] = useState<CurrencyPair>('EUR/USD');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [setupName, setSetupName] = useState<string>(SETUPS[0]);
  const [entryPrice, setEntryPrice] = useState<string>('1.08460');
  const [slPrice, setSlPrice] = useState<string>('1.08280');
  const [tpPrice, setTpPrice] = useState<string>('1.08910');
  const [accountUsd, setAccountUsd] = useState<number>(100);
  const [riskUsd, setRiskUsd] = useState<number>(2);

  // 4 manual toggles + 2 automatic checks (macro safety + R:R >= 2)
  const [htfAligned, setHtfAligned] = useState(false);
  const [inKillzone, setInKillzone] = useState(false);
  const [confirmedClose, setConfirmedClose] = useState(false);
  const [mindsetCalm, setMindsetCalm] = useState(false);

  const [copied, setCopied] = useState(false);
  const [logged, setLogged] = useState(false);

  const [macroSafety, setMacroSafety] = useState(() =>
    computeDailyMacroSafetyReport(globalLiveStream.getState().markets)
  );

  React.useEffect(() => {
    const refreshMacro = () => {
      setMacroSafety(computeDailyMacroSafetyReport(globalLiveStream.getState().markets));
    };
    refreshMacro();
    const timer = window.setInterval(refreshMacro, 30000);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    setLogged(false);
  }, [pair, direction, setupName, entryPrice, slPrice, tpPrice]);

  const handlePairChange = (nextPair: CurrencyPair) => {
    setPair(nextPair);
    const preset = buildPresetPrices(nextPair, direction);
    setEntryPrice(preset.entry);
    setSlPrice(preset.sl);
    setTpPrice(preset.tp);
  };

  const handleDirectionChange = (nextDir: 'BUY' | 'SELL') => {
    setDirection(nextDir);
    const preset = buildPresetPrices(pair, nextDir);
    setEntryPrice(preset.entry);
    setSlPrice(preset.sl);
    setTpPrice(preset.tp);
  };

  const macroClear =
    macroSafety.overallDaySafety === 'SAFE_OPTIMAL' ||
    macroSafety.overallDaySafety === 'SAFE_SELECTIVE';

  const math = useMemo(() => {
    const e = parseFloat(entryPrice) || 0;
    const s = parseFloat(slPrice) || 0;
    const t = parseFloat(tpPrice) || 0;
    const isJpy = pair.includes('JPY');
    const isGold = pair === 'XAU/USD';
    const isIndex = pair === 'NAS100' || pair === 'US30';

    const pipSize = isIndex ? 1 : isGold ? 0.1 : isJpy ? 0.01 : 0.0001;
    const decimals = isIndex ? 0 : isGold || isJpy ? 2 : 5;
    const pipValPerStd = isIndex ? 10 : isJpy ? 9.2 : 10;

    const slDist = Math.abs(e - s);
    const tpDist = Math.abs(t - e);
    const slPips = pipSize > 0 ? slDist / pipSize : 0;
    const tpPips = pipSize > 0 ? tpDist / pipSize : 0;
    const rr = slDist > 0 ? tpDist / slDist : 0;

    const directionValid = direction === 'BUY' ? s < e && t > e : s > e && t < e;
    const lotRaw = slPips > 0 ? riskUsd / (slPips * pipValPerStd) : 0.01;
    const lots = Math.max(0.01, Number(lotRaw.toFixed(2)));
    const riskPct = accountUsd > 0 ? (riskUsd / accountUsd) * 100 : 0;
    const rewardUsd = riskUsd * rr;

    return {
      e,
      s,
      t,
      decimals,
      unit: isIndex ? 'pts' : 'pips',
      slPips,
      tpPips,
      rr,
      directionValid,
      lots,
      riskPct,
      rewardUsd,
      rrOk: directionValid && rr >= 2,
    };
  }, [entryPrice, slPrice, tpPrice, pair, direction, riskUsd, accountUsd]);

  const checks = [
    {
      id: 'htf',
      label: 'Higher-Timeframe Bias Aligned',
      detail: 'D1/H4 structure points in the exact same direction as this entry.',
      ok: htfAligned,
      auto: false,
      toggle: () => setHtfAligned((v) => !v),
    },
    {
      id: 'session',
      label: 'Inside Active Session Window',
      detail: 'London (10:00–13:00 EAT) or NY (15:30–18:30 EAT) — not dead Asian chop.',
      ok: inKillzone,
      auto: false,
      toggle: () => setInKillzone((v) => !v),
    },
    {
      id: 'macro',
      label: 'Live News & Bank Holiday Clear',
      detail: macroClear
        ? 'No active Bank Holiday or red-folder lock detected right now.'
        : macroSafety.overallHeadline,
      ok: macroClear,
      auto: true,
    },
    {
      id: 'confirm',
      label: 'Confirmed Candle Close Trigger',
      detail: 'Body-close BOS/CHoCH, sweep reclaim, or pin bar — not chasing momentum.',
      ok: confirmedClose,
      auto: false,
      toggle: () => setConfirmedClose((v) => !v),
    },
    {
      id: 'rr',
      label: 'Minimum 1:2.0 Risk-to-Reward Verified',
      detail: math.directionValid
        ? `Live ratio 1:${math.rr.toFixed(2)} (${math.slPips.toFixed(1)} ${math.unit} SL / ${math.tpPips.toFixed(1)} ${math.unit} TP)`
        : `Check SL/TP sides for a valid ${direction} order.`,
      ok: math.rrOk,
      auto: true,
    },
    {
      id: 'mindset',
      label: 'Risk Capped & Calm Mindset',
      detail: `Not revenge trading or rushing. Max loss fixed at $${riskUsd.toFixed(2)} (~${Math.round(riskUsd * 130)} KES).`,
      ok: mindsetCalm,
      auto: false,
      toggle: () => setMindsetCalm((v) => !v),
    },
  ];

  const passedCount = checks.filter((c) => c.ok).length;
  const verdict: 'GO' | 'CAUTION' | 'WAIT' =
    passedCount === 6 ? 'GO' : passedCount >= 5 && math.rrOk ? 'CAUTION' : 'WAIT';

  const ticketText = [
    `PIVOTFX EXECUTION TICKET (${verdict})`,
    `Pair: ${pair} | ${direction} | Setup: ${setupName}`,
    `Entry: ${math.e.toFixed(math.decimals)}`,
    `Stop Loss: ${math.s.toFixed(math.decimals)} (${math.slPips.toFixed(1)} ${math.unit})`,
    `Take Profit: ${math.t.toFixed(math.decimals)} (${math.tpPips.toFixed(1)} ${math.unit})`,
    `Lot Size: ${math.lots} | Risk: $${riskUsd.toFixed(2)} (${math.riskPct.toFixed(1)}%) | Target: +$${math.rewardUsd.toFixed(2)} (1:${math.rr.toFixed(2)})`,
    `Checklist: ${passedCount}/6 Passed | Macro: ${macroSafety.overallDaySafety}`,
  ].join('\n');

  const handleCopyTicket = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(ticketText);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = ticketText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendToJournal = () => {
    if (logged || !math.directionValid) return;
    const newTrade: JournalTrade = {
      id: `chk-${Date.now().toString().slice(-5)}`,
      timestamp:
        new Date().toLocaleString('en-GB', {
          timeZone: 'Africa/Nairobi',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }) + ' EAT',
      pair,
      type: direction,
      lotSize: math.lots,
      entryPrice: Number(math.e.toFixed(math.decimals)),
      exitPrice: Number(math.t.toFixed(math.decimals)),
      pnlUsd: 0,
      status: 'OPEN',
      setupName,
      mistakeTag: passedCount === 6 ? 'Clean Execution' : 'Impatience / Chop',
      notes: `[Checklist ${passedCount}/6 · ${verdict}] SL ${math.s.toFixed(math.decimals)} | TP ${math.t.toFixed(math.decimals)} | 1:${math.rr.toFixed(2)} R:R | Risk $${riskUsd.toFixed(2)}`,
    };
    try {
      const existingRaw = localStorage.getItem('pivotfx_prop_trades');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const next = Array.isArray(existing) ? [newTrade, ...existing] : [newTrade];
      localStorage.setItem('pivotfx_prop_trades', JSON.stringify(next));
      window.dispatchEvent(new Event('pivotfx:prop-trades-updated'));
      setLogged(true);
      window.setTimeout(() => setLogged(false), 3500);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <section
      id="pre-trade-checklist-gate"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/30 p-5 sm:p-7 space-y-5 my-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#00C261] uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Pre-Trade Execution Checklist Gate</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Earn Permission Before Clicking Buy or Sell
          </h3>
          <p className="text-xs text-slate-400">
            Verify all 6 discipline checks (including live News/Holiday status and 1:2+ R:R) to generate your copy-ready MT5/FXPesa trade ticket.
          </p>
        </div>

        <div
          className={`px-4 py-2 rounded-2xl border font-mono text-xs font-black self-start sm:self-auto shrink-0 ${
            verdict === 'GO'
              ? 'bg-emerald-950/40 border-[#00C261]/60 text-[#00C261]'
              : verdict === 'CAUTION'
              ? 'bg-amber-950/40 border-amber-500/50 text-amber-300'
              : 'bg-rose-950/40 border-rose-500/50 text-rose-300'
          }`}
        >
          {verdict === 'GO' ? 'GO · 6/6 READY' : verdict === 'CAUTION' ? `CAUTION · ${passedCount}/6` : `NO TRADE · ${passedCount}/6`}
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-xs font-mono">
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">PAIR</label>
          <select
            value={pair}
            onChange={(e) => handlePairChange(e.target.value as CurrencyPair)}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          >
            {PAIRS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">SIDE</label>
          <select
            value={direction}
            onChange={(e) => handleDirectionChange(e.target.value as 'BUY' | 'SELL')}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          >
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>
        </div>
        <div className="col-span-2 sm:col-span-2 lg:col-span-1">
          <label className="text-[10px] text-slate-500 block mb-1">SETUP</label>
          <select
            value={setupName}
            onChange={(e) => setSetupName(e.target.value)}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          >
            {SETUPS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">ENTRY</label>
          <input
            type="text"
            value={entryPrice}
            onChange={(e) => setEntryPrice(e.target.value)}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">STOP LOSS</label>
          <input
            type="text"
            value={slPrice}
            onChange={(e) => setSlPrice(e.target.value)}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">TAKE PROFIT</label>
          <input
            type="text"
            value={tpPrice}
            onChange={(e) => setTpPrice(e.target.value)}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">RISK ($ USD)</label>
          <input
            type="number"
            min="1"
            step="1"
            value={riskUsd}
            onChange={(e) => setRiskUsd(Math.max(0.5, parseFloat(e.target.value) || 2))}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {/* Hidden/Secondary Account Equity input for % risk display */}
      <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 flex-wrap">
        <span>Account Equity ($):</span>
        <input
          type="number"
          min="10"
          value={accountUsd}
          onChange={(e) => setAccountUsd(Math.max(10, parseFloat(e.target.value) || 100))}
          className="w-24 px-2 py-1 rounded-lg bg-[#070A11] border border-slate-800 text-white outline-none"
        />
        <span className="tabular-nums">
          Risk: <strong className="text-white">{math.riskPct.toFixed(1)}%</strong> · Suggested Lot:{' '}
          <strong className="text-[#D4AF37]">{math.lots}</strong> · Reward:{' '}
          <strong className="text-[#00C261]">+${math.rewardUsd.toFixed(2)}</strong>
        </span>
      </div>

      {/* 6 Checklist Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {checks.map((c) => {
          const content = (
            <>
              <div className="mt-0.5 shrink-0">
                {c.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#00C261]" />
                ) : c.auto ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                ) : (
                  <span className="block w-4 h-4 rounded-full border border-slate-600" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-bold ${c.ok ? 'text-white' : 'text-slate-300'}`}>
                    {c.label}
                  </span>
                  {c.auto && (
                    <span className="text-[10px] font-mono text-cyan-300 uppercase">Auto</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{c.detail}</p>
              </div>
            </>
          );

          if (c.auto) {
            return (
              <div
                key={c.id}
                className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                  c.ok
                    ? 'bg-emerald-950/20 border-[#00C261]/35'
                    : 'bg-amber-950/20 border-amber-500/35'
                }`}
              >
                {content}
              </div>
            );
          }

          return (
            <button
              key={c.id}
              type="button"
              onClick={c.toggle}
              className={`p-3.5 rounded-2xl border flex items-start gap-3 text-left transition ${
                c.ok
                  ? 'bg-emerald-950/20 border-[#00C261]/45'
                  : 'bg-[#070A11] border-slate-800 hover:border-slate-600'
              }`}
            >
              {content}
            </button>
          );
        })}
      </div>

      {/* Output Ticket */}
      <div className="rounded-2xl bg-[#05080F] border border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
          {verdict === 'WAIT'
            ? `Stand aside — complete the checklist (${passedCount}/6) before unlocking your MT5/FXPesa ticket.`
            : ticketText}
        </pre>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {verdict === 'WAIT' ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 px-3 py-2">
              <Ban className="w-4 h-4" />
              <span>Ticket Locked</span>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopyTicket}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Ticket' : 'Copy Ticket'}</span>
              </button>
              <button
                type="button"
                onClick={handleSendToJournal}
                disabled={logged || !math.directionValid}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 border border-slate-700 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
              >
                <BookOpenCheck className="w-3.5 h-3.5 text-[#00C261]" />
                <span>{logged ? 'Saved to Journal' : 'Log to Journal'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="print:hidden min-h-[38px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-[#D4AF37] text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
                title="Print or save this ticket as PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
