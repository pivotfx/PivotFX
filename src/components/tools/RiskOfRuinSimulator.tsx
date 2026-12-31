import React, { useMemo, useState } from 'react';
import { Activity, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';

interface SimRun {
  points: number[];
  maxLossStreak: number;
  maxDrawdownPct: number;
  endBalance: number;
  blown: boolean;
  wins: number;
}

function runSequence(
  startBal: number,
  winRatePct: number,
  rr: number,
  riskPct: number,
  tradesCount = 50
): SimRun {
  let bal = startBal;
  let peak = startBal;
  let maxDd = 0;
  let curLoss = 0;
  let maxLoss = 0;
  let wins = 0;
  let blown = false;
  const points = [startBal];

  for (let i = 0; i < tradesCount; i++) {
    const riskAmt = bal * (riskPct / 100);
    const won = Math.random() * 100 < winRatePct;
    if (won) {
      bal += riskAmt * rr;
      wins += 1;
      curLoss = 0;
    } else {
      bal = Math.max(0, bal - riskAmt);
      curLoss += 1;
      if (curLoss > maxLoss) maxLoss = curLoss;
    }
    if (bal > peak) peak = bal;
    const dd = peak > 0 ? ((peak - bal) / peak) * 100 : 100;
    if (dd > maxDd) maxDd = dd;
    if (bal <= startBal * 0.2) blown = true;
    points.push(Number(bal.toFixed(2)));
  }

  return {
    points,
    maxLossStreak: maxLoss,
    maxDrawdownPct: Number(maxDd.toFixed(1)),
    endBalance: Number(bal.toFixed(2)),
    blown,
    wins,
  };
}

export const RiskOfRuinSimulator: React.FC = () => {
  const [startBal, setStartBal] = useState(1000);
  const [winRate, setWinRate] = useState(45);
  const [rr, setRr] = useState(2.5);
  const [riskPct, setRiskPct] = useState(1);
  const [seed, setSeed] = useState(1);

  const sim = useMemo(() => {
    const sample = runSequence(startBal, winRate, rr, riskPct, 50);
    // 200-trial Monte Carlo for Risk of Ruin & typical losing streak
    let ruinCount = 0;
    let totalMaxStreak = 0;
    const trials = 200;
    for (let t = 0; t < trials; t++) {
      const r = runSequence(startBal, winRate, rr, riskPct, 50);
      if (r.blown || r.maxDrawdownPct >= 50) ruinCount += 1;
      totalMaxStreak += r.maxLossStreak;
    }
    const evR = (winRate / 100) * rr - (1 - winRate / 100) * 1;
    return {
      sample,
      ruinPct: Math.round((ruinCount / trials) * 100),
      avgWorstStreak: (totalMaxStreak / trials).toFixed(1),
      evR: Number(evR.toFixed(2)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startBal, winRate, rr, riskPct, seed]);

  const minP = Math.min(...sim.sample.points, startBal * 0.9);
  const maxP = Math.max(...sim.sample.points, startBal * 1.1);
  const span = Math.max(10, maxP - minP);
  const w = 680;
  const h = 150;
  const pad = 16;
  const toX = (i: number) => pad + (i / (sim.sample.points.length - 1)) * (w - pad * 2);
  const toY = (v: number) => h - pad - ((v - minP) / span) * (h - pad * 2);
  const poly = sim.sample.points.map((v, i) => `${toX(i)},${toY(v)}`).join(' ');

  return (
    <section
      id="risk-of-ruin-simulator"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/30 p-5 sm:p-7 space-y-5 my-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            <span>Losing-Streak &amp; Risk-of-Ruin Simulator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Why Sizing Kills Even Winning Strategies
          </h3>
          <p className="text-xs text-slate-400">
            Simulate 50 random trades (plus 200 background trials) to see normal losing streaks and your real odds of hitting a 50%+ drawdown.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="min-h-[38px] px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Re-Run 50 Trades</span>
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">START EQUITY ($)</label>
          <input
            type="number"
            min="50"
            value={startBal}
            onChange={(e) => setStartBal(Math.max(50, parseFloat(e.target.value) || 1000))}
            className="w-full p-2 rounded-xl bg-[#070A11] border border-slate-800 text-white outline-none focus:border-[#D4AF37]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">WIN RATE ({winRate}%)</label>
          <input
            type="range"
            min="20"
            max="80"
            value={winRate}
            onChange={(e) => setWinRate(parseInt(e.target.value, 10))}
            className="w-full mt-2 accent-[#00C261]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">REWARD:RISK (1:{rr})</label>
          <input
            type="range"
            min="1"
            max="5"
            step="0.5"
            value={rr}
            onChange={(e) => setRr(parseFloat(e.target.value))}
            className="w-full mt-2 accent-[#D4AF37]"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 block mb-1">RISK / TRADE ({riskPct}%)</label>
          <input
            type="range"
            min="0.5"
            max="10"
            step="0.5"
            value={riskPct}
            onChange={(e) => setRiskPct(parseFloat(e.target.value))}
            className="w-full mt-2 accent-rose-400"
          />
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
        <span className="text-slate-500 mr-1">Risk presets:</span>
        {[
          { label: '0.5% Prop', val: 0.5 },
          { label: '1% Safe', val: 1 },
          { label: '2% Active', val: 2 },
          { label: '5% Gamble', val: 5 },
          { label: '10% Danger', val: 10 },
        ].map((p) => (
          <button
            key={p.val}
            type="button"
            onClick={() => setRiskPct(p.val)}
            className={`px-2.5 py-1 rounded-lg border transition ${
              riskPct === p.val
                ? p.val >= 5
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold'
                  : 'bg-[#00C261]/20 border-[#00C261] text-[#00C261] font-bold'
                : 'bg-[#070A11] border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Equity Curve */}
      <div className="rounded-2xl bg-[#05080F] border border-slate-800 p-3">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-36 sm:h-44">
          <line
            x1={pad}
            x2={w - pad}
            y1={toY(startBal)}
            y2={toY(startBal)}
            stroke="#475569"
            strokeDasharray="4 4"
            strokeWidth={1}
          />
          <polyline
            points={poly}
            fill="none"
            stroke={sim.sample.endBalance >= startBal ? '#00C261' : '#F43F5E'}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 px-2 pt-1">
          <span>Trade 0 (${startBal})</span>
          <span>50-Trade Sample ({sim.sample.wins}W / {50 - sim.sample.wins}L)</span>
          <span>End: <strong className="text-white">${sim.sample.endBalance.toLocaleString()}</strong></span>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
        <div className="p-3.5 rounded-2xl bg-[#070A11] border border-slate-800">
          <span className="text-[10px] text-slate-500 block">EXPECTANCY / TRADE</span>
          <strong className={`text-lg font-black ${sim.evR >= 0 ? 'text-[#00C261]' : 'text-rose-400'}`}>
            {sim.evR >= 0 ? `+${sim.evR}R` : `${sim.evR}R`}
          </strong>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#070A11] border border-slate-800">
          <span className="text-[10px] text-slate-500 block">WORST LOSS STREAK</span>
          <strong className="text-lg font-black text-amber-300">
            {sim.sample.maxLossStreak} <span className="text-[10px] text-slate-500 font-normal">(avg {sim.avgWorstStreak})</span>
          </strong>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#070A11] border border-slate-800">
          <span className="text-[10px] text-slate-500 block">SAMPLE MAX DD</span>
          <strong className={`text-lg font-black ${sim.sample.maxDrawdownPct >= 30 ? 'text-rose-400' : 'text-white'}`}>
            {sim.sample.maxDrawdownPct}%
          </strong>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#070A11] border border-slate-800">
          <span className="text-[10px] text-slate-500 block">50%+ DD RISK (200 RUNS)</span>
          <strong className={`text-lg font-black ${sim.ruinPct >= 15 ? 'text-rose-400' : 'text-[#00C261]'}`}>
            {sim.ruinPct}%
          </strong>
        </div>
      </div>

      {/* Insight Bar */}
      <div
        className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
          sim.ruinPct >= 15 || sim.evR < 0
            ? 'bg-rose-950/25 border-rose-500/40 text-rose-100'
            : 'bg-emerald-950/20 border-[#00C261]/35 text-emerald-100'
        }`}
      >
        {sim.ruinPct >= 15 || sim.evR < 0 ? (
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-4 h-4 text-[#00C261] shrink-0 mt-0.5" />
        )}
        <p className="leading-relaxed">
          {sim.evR < 0
            ? 'Negative expectancy! Raise your Reward:Risk or win rate before risking real money.'
            : sim.ruinPct >= 15
            ? `Even with a profitable +${sim.evR}R edge, risking ${riskPct}% per trade carries a ${sim.ruinPct}% chance of a brutal 50%+ drawdown during a normal ${sim.avgWorstStreak}-loss streak. Lower risk to 0.5%–1.5%.`
            : `Strong survival profile: +${sim.evR}R edge with only ${sim.ruinPct}% chance of a 50%+ drawdown across 200 simulated 50-trade sequences.`}
        </p>
      </div>
    </section>
  );
};
