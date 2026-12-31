import React, { useEffect } from 'react';
import { Printer, X, ShieldCheck, Clock, Target, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface PrintableCheatSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrintableCheatSheetModal: React.FC<PrintableCheatSheetModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-start justify-center p-3 sm:p-6 overflow-y-auto print:static print:bg-white print:p-0 print:overflow-visible"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Printable 1-Page Strategy and EAT Killzone Cheat Sheet"
    >
      <div
        className="printable-sheet w-full max-w-4xl rounded-3xl bg-[#0B101D] border border-[#D4AF37]/45 shadow-2xl overflow-hidden print:max-w-none print:rounded-none print:border-0 print:shadow-none print:bg-white print:text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden when printing) */}
        <div className="print:hidden px-5 py-3.5 bg-[#070A11] border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="text-xs font-mono text-[#D4AF37] font-bold">
            1-Page Strategy &amp; EAT Killzone Field Guide
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
              aria-label="Close cheat sheet"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Page Body */}
        <div className="p-5 sm:p-7 space-y-5 print:p-6 print:space-y-4">
          {/* Masthead */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800 print:border-slate-300 pb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white print:text-black tracking-tight">
                PivotFx — 1-Page Trader Field Guide
              </h2>
              <p className="text-xs text-slate-400 print:text-slate-600">
                Core Setups · Nairobi (EAT / UTC+3) Killzones · News &amp; Holiday Rules · $2 Survival Math
              </p>
            </div>
            <div className="text-[11px] font-mono text-[#D4AF37] print:text-slate-700 font-bold text-left sm:text-right">
              <div>KEEP BESIDE YOUR CHART</div>
              <div className="text-[10px] font-normal text-slate-500 print:text-slate-600">
                Printed {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>

          {/* 1. Core Setups Grid */}
          <section className="space-y-2 break-inside-avoid">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#D4AF37] print:text-black uppercase">
              <Target className="w-3.5 h-3.5" />
              <span>1. Four Core High-Probability Setups</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              {[
                {
                  name: 'Sweep + CHoCH Reversal',
                  trigger: 'Wick sweeps EQH/EQL or Asian High/Low, closes back inside, then body closes past minor swing.',
                  stop: 'Beyond the sweep wick extreme (+ spread buffer).',
                  target: 'Opposing liquidity pool (min 1:2 to 1:3 R:R).',
                },
                {
                  name: 'BOS + FVG / OB Retest',
                  trigger: 'HTF trend aligns → strong displacement breaks structure leaving 3-candle FVG above/below OB.',
                  stop: 'Below/above the Order Block or 50% C.E. invalidation.',
                  target: 'TP1 at 1:1.5 (move SL to BE), TP2 at next HTF swing.',
                },
                {
                  name: 'Opening Range Breakout (ORB)',
                  trigger: 'Mark first 15m NY Cash range (16:30–16:45 EAT). Enter on full M5 body close + retest outside box.',
                  stop: 'Inside box midpoint or opposite side of breakout bar.',
                  target: '1× to 2× box height (e.g., 45-pt box → 45–90 pts).',
                },
                {
                  name: 'Candle Range Theory (CRT)',
                  trigger: 'Mark prior H4 High (CRH) & Low (CRL). Wait for purge wick past one side + reclaim inside.',
                  stop: 'Beyond the purge wick extreme.',
                  target: 'Opposite end of the H4 Candle Range.',
                },
              ].map((s) => (
                <div
                  key={s.name}
                  className="p-3 rounded-xl bg-[#070A11] border border-slate-800 print:bg-slate-50 print:border-slate-300 space-y-1"
                >
                  <div className="font-bold text-white print:text-black">{s.name}</div>
                  <p className="text-slate-300 print:text-slate-700 leading-snug">
                    <strong>Trigger:</strong> {s.trigger}
                  </p>
                  <p className="text-slate-400 print:text-slate-600 leading-snug">
                    <strong>SL:</strong> {s.stop} <span className="mx-1">·</span> <strong>TP:</strong> {s.target}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. EAT Killzones + 3. News/Holiday Rules */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 break-inside-avoid">
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300 print:text-black uppercase">
                <Clock className="w-3.5 h-3.5" />
                <span>2. Nairobi (EAT / UTC+3) Sessions</span>
              </div>
              <div className="rounded-xl border border-slate-800 print:border-slate-300 overflow-hidden text-[11px] font-mono">
                <table className="w-full text-left">
                  <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                    {[
                      ['03:00–09:00', 'Asian Range', 'Mark High & Low (Wait)'],
                      ['10:00–12:00', 'London Killzone', 'Judas Sweep / Reversal'],
                      ['15:30–17:30', 'NY Killzone', 'Overlap Peak Volume'],
                      ['16:30–16:45', 'NY Cash Open', 'NAS100/US30 ORB Box'],
                      ['17:00–18:00*', 'NY Silver Bullet', 'EDT Summer (18–19 EST)'],
                    ].map(([time, name, action]) => (
                      <tr key={name} className="bg-[#070A11] print:bg-white">
                        <td className="px-2.5 py-2 text-[#F3D36B] print:text-black font-bold whitespace-nowrap">{time}</td>
                        <td className="px-2 py-2 text-white print:text-black font-sans font-semibold">{name}</td>
                        <td className="px-2 py-2 text-slate-400 print:text-slate-600 font-sans">{action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[10px] text-slate-500 print:text-slate-600">
                *US DST shifts NY sessions +1 hour later in EAT during winter (Nov–Mar).
              </p>
            </section>

            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 print:text-black uppercase">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>3. News &amp; Bank Holiday Rules</span>
              </div>
              <div className="rounded-xl bg-[#070A11] border border-slate-800 print:bg-slate-50 print:border-slate-300 p-3 space-y-2 text-[11px]">
                <div className="flex gap-2">
                  <strong className="text-sky-300 print:text-black font-mono shrink-0 w-20">HOLIDAY</strong>
                  <span className="text-slate-300 print:text-slate-700">Thin bank liquidity &amp; wide spreads. <strong>Stand aside</strong> — fake spikes reverse instantly.</span>
                </div>
                <div className="flex gap-2">
                  <strong className="text-amber-300 print:text-black font-mono shrink-0 w-20">MEDIUM</strong>
                  <span className="text-slate-300 print:text-slate-700">Trade normally with fixed stops; watch mild spread widens around release.</span>
                </div>
                <div className="flex gap-2">
                  <strong className="text-rose-400 print:text-black font-mono shrink-0 w-20">HIGH / EXT</strong>
                  <span className="text-slate-300 print:text-slate-700">CPI, NFP, FOMC, Rate Decisions: <strong>No new orders 15m before to 15m after</strong>. Let the whipsaw clear.</span>
                </div>
              </div>
            </section>
          </div>

          {/* 4. Risk Math + 5. 6-Point Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 break-inside-avoid">
            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#00C261] print:text-black uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>4. $2 Survival Rule &amp; Sizing (20-Pip SL)</span>
              </div>
              <div className="rounded-xl border border-slate-800 print:border-slate-300 overflow-hidden text-[11px] font-mono tabular-nums">
                <table className="w-full text-left">
                  <thead className="bg-slate-900/90 print:bg-slate-100 text-slate-400 print:text-slate-700">
                    <tr>
                      <th className="px-2.5 py-1.5">Account</th>
                      <th className="px-2 py-1.5">Max Risk</th>
                      <th className="px-2 py-1.5">Lot (20p)</th>
                      <th className="px-2 py-1.5">Buffer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 print:divide-slate-300 bg-[#070A11] print:bg-white">
                    <tr><td className="px-2.5 py-1.5 text-white print:text-black">$38 (5K KES)</td><td className="px-2 py-1.5">$2.00</td><td className="px-2 py-1.5 text-[#D4AF37] print:text-black font-bold">0.01</td><td className="px-2 py-1.5">19 losses</td></tr>
                    <tr><td className="px-2.5 py-1.5 text-white print:text-black">$100</td><td className="px-2 py-1.5">$2.00</td><td className="px-2 py-1.5 text-[#D4AF37] print:text-black font-bold">0.01</td><td className="px-2 py-1.5">50 losses</td></tr>
                    <tr><td className="px-2.5 py-1.5 text-white print:text-black">$1,000</td><td className="px-2 py-1.5">$10 (1%)</td><td className="px-2 py-1.5 text-[#D4AF37] print:text-black font-bold">0.05</td><td className="px-2 py-1.5">100 losses</td></tr>
                    <tr><td className="px-2.5 py-1.5 text-white print:text-black">$10K Prop</td><td className="px-2 py-1.5">$50 (0.5%)</td><td className="px-2 py-1.5 text-[#D4AF37] print:text-black font-bold">0.25</td><td className="px-2 py-1.5">200 losses</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[10px] text-slate-400 print:text-slate-600 font-mono">
                Formula: Lots = Risk ($) ÷ (SL Pips × Pip Value). Breakeven WR at 1:2 = 33.3% · at 1:3 = 25%.
              </p>
            </section>

            <section className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#00C261] print:text-black uppercase">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>5. 6-Point Go / No-Go Checklist</span>
              </div>
              <ul className="rounded-xl bg-[#070A11] border border-slate-800 print:bg-slate-50 print:border-slate-300 p-3 space-y-1.5 text-[11px] text-slate-200 print:text-slate-800">
                <li>[ ] Higher-timeframe (D1/H4) bias aligned with entry</li>
                <li>[ ] Active London/NY session (not dead Asian chop)</li>
                <li>[ ] No Bank Holiday or High/Extreme news within 15m</li>
                <li>[ ] Confirmed candle body close (not chasing a wick)</li>
                <li>[ ] Minimum 1:2.0 R:R verified to clear opposing target</li>
                <li>[ ] Hard Stop Loss set &amp; mindset calm (never widen SL)</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
