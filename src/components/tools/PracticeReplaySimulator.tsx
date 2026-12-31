import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair, JournalTrade } from '../../types';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Ban,
  BookOpenCheck,
  CheckCircle2,
  XCircle,
  Trophy,
  CandlestickChart,
  ShieldCheck,
} from 'lucide-react';

interface ReplayBar {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface ReplayScenario {
  id: string;
  title: string;
  pair: CurrencyPair;
  timeframe: string;
  session: string;
  setupTag: string;
  context: string;
  idealAction: 'BUY' | 'SELL' | 'SKIP';
  decisionBarIdx: number;
  slDistance: number;
  pipSize: number;
  decimals: number;
  unitLabel: string;
  pipValuePerMicroLot: number; // USD value per 1 unit of pipSize at 0.01 lot
  keyLevel?: { price: number; label: string };
  bars: ReplayBar[];
  lessonNote: string;
}

const REPLAY_STORAGE_KEY = 'pivotfx_replay_stats';

interface ReplayStats {
  wins: number;
  losses: number;
  skipsCorrect: number;
  skipsMissed: number;
  netR: number;
  completedIds: string[];
}

const DEFAULT_STATS: ReplayStats = {
  wins: 0,
  losses: 0,
  skipsCorrect: 0,
  skipsMissed: 0,
  netR: 0,
  completedIds: [],
};

const REPLAY_SCENARIOS: ReplayScenario[] = [
  {
    id: 'rp-eur-sweep-choch',
    title: 'Asian Low Sweep & Bullish CHoCH',
    pair: 'EUR/USD',
    timeframe: 'M15',
    session: 'London Open (10:15 EAT)',
    setupTag: 'Sweep + CHoCH',
    context:
      'Price drifted down through the Asian Low, swept sell-side stops with a sharp lower wick, then printed a strong body close above the minor lower high.',
    idealAction: 'BUY',
    decisionBarIdx: 6,
    slDistance: 0.0016,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 1.0842, label: 'Minor LH / Trigger' },
    bars: [
      { label: '08:45', open: 1.0848, high: 1.0850, low: 1.0841, close: 1.0843 },
      { label: '09:00', open: 1.0843, high: 1.0845, low: 1.0836, close: 1.0838 },
      { label: '09:15', open: 1.0838, high: 1.0842, low: 1.0834, close: 1.0840 },
      { label: '09:30', open: 1.0840, high: 1.0841, low: 1.0831, close: 1.0833 },
      { label: '09:45', open: 1.0833, high: 1.0837, low: 1.0823, close: 1.0835 },
      { label: '10:00', open: 1.0835, high: 1.0841, low: 1.0833, close: 1.0839 },
      { label: '10:15', open: 1.0839, high: 1.0848, low: 1.0838, close: 1.0846 },
      { label: '10:30', open: 1.0846, high: 1.0849, low: 1.0839, close: 1.0841 },
      { label: '10:45', open: 1.0841, high: 1.0854, low: 1.0840, close: 1.0852 },
      { label: '11:00', open: 1.0852, high: 1.0868, low: 1.0850, close: 1.0865 },
      { label: '11:15', open: 1.0865, high: 1.0879, low: 1.0862, close: 1.0876 },
      { label: '11:30', open: 1.0876, high: 1.0892, low: 1.0873, close: 1.0888 },
      { label: '11:45', open: 1.0888, high: 1.0898, low: 1.0883, close: 1.0895 },
    ],
    lessonNote:
      'Liquidity swept below the low + full body close above 1.0842 confirmed buyer takeover. Waiting for the pullback kept the stop safe above 1.0830 while price ran to TP.',
  },
  {
    id: 'rp-gbp-eqh-sweep',
    title: 'Equal Highs Sweep & Rejection',
    pair: 'GBP/USD',
    timeframe: 'M15',
    session: 'NY Open (15:45 EAT)',
    setupTag: 'BSL Liquidity Sweep',
    context:
      'Price built twin Equal Highs near 1.2735, wicked straight through them grabbing buy-stops, then snapped sharply back inside the range and closed bearish.',
    idealAction: 'SELL',
    decisionBarIdx: 6,
    slDistance: 0.0020,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 1.2735, label: 'Equal Highs (BSL)' },
    bars: [
      { label: '14:15', open: 1.2718, high: 1.2726, low: 1.2716, close: 1.2724 },
      { label: '14:30', open: 1.2724, high: 1.2735, low: 1.2722, close: 1.2731 },
      { label: '14:45', open: 1.2731, high: 1.2732, low: 1.2720, close: 1.2723 },
      { label: '15:00', open: 1.2723, high: 1.2735, low: 1.2721, close: 1.2733 },
      { label: '15:15', open: 1.2733, high: 1.2734, low: 1.2725, close: 1.2727 },
      { label: '15:30', open: 1.2727, high: 1.2747, low: 1.2724, close: 1.2728 },
      { label: '15:45', open: 1.2728, high: 1.2731, low: 1.2718, close: 1.2720 },
      { label: '16:00', open: 1.2720, high: 1.2729, low: 1.2714, close: 1.2716 },
      { label: '16:15', open: 1.2716, high: 1.2719, low: 1.2698, close: 1.2701 },
      { label: '16:30', open: 1.2701, high: 1.2704, low: 1.2682, close: 1.2686 },
      { label: '16:45', open: 1.2686, high: 1.2689, low: 1.2669, close: 1.2673 },
      { label: '17:00', open: 1.2673, high: 1.2677, low: 1.2654, close: 1.2658 },
      { label: '17:15', open: 1.2658, high: 1.2664, low: 1.2648, close: 1.2655 },
    ],
    lessonNote:
      'Breakout buyers jumped in above 1.2735 and got trapped immediately. Entering after the close back below the EQH gave clean downside displacement to sell-side liquidity.',
  },
  {
    id: 'rp-xau-ob-fvg',
    title: 'Gold Bullish Order Block Retest',
    pair: 'XAU/USD',
    timeframe: 'M15',
    session: 'London/NY Overlap (16:00 EAT)',
    setupTag: 'Order Block + FVG',
    context:
      'Gold broke structure upward leaving a fresh 3-candle Fair Value Gap directly above the last red Order Block candle (2636–2640). Price just tapped back into the pocket and printed a bullish rejection close.',
    idealAction: 'BUY',
    decisionBarIdx: 6,
    slDistance: 6.0,
    pipSize: 0.1,
    decimals: 2,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 2638.0, label: 'Bullish OB Midpoint' },
    bars: [
      { label: '14:30', open: 2639.0, high: 2641.2, low: 2638.2, close: 2640.5 },
      { label: '14:45', open: 2640.5, high: 2640.8, low: 2635.5, close: 2636.4 },
      { label: '15:00', open: 2636.4, high: 2646.5, low: 2636.1, close: 2645.8 },
      { label: '15:15', open: 2645.8, high: 2652.0, low: 2645.1, close: 2651.2 },
      { label: '15:30', open: 2651.2, high: 2651.5, low: 2643.8, close: 2644.6 },
      { label: '15:45', open: 2644.6, high: 2645.0, low: 2637.8, close: 2638.5 },
      { label: '16:00', open: 2638.5, high: 2641.5, low: 2637.2, close: 2640.0 },
      { label: '16:15', open: 2640.0, high: 2643.4, low: 2637.8, close: 2642.8 },
      { label: '16:30', open: 2642.8, high: 2649.2, low: 2642.0, close: 2648.5 },
      { label: '16:45', open: 2648.5, high: 2654.6, low: 2647.8, close: 2653.9 },
      { label: '17:00', open: 2653.9, high: 2660.5, low: 2653.0, close: 2659.2 },
      { label: '17:15', open: 2659.2, high: 2662.4, low: 2656.8, close: 2661.0 },
    ],
    lessonNote:
      'Instead of chasing the impulse at 2651, waiting for the retracement into the OB/FVG pocket cut the stop loss in half and captured a high-R expansion.',
  },
  {
    id: 'rp-holiday-whipsaw',
    title: 'Bank Holiday Thin-Volume Whipsaw Trap',
    pair: 'EUR/USD',
    timeframe: 'H1',
    session: 'Low Liquidity Holiday (11:00 EAT)',
    setupTag: 'No-Trade / Holiday Filter',
    context:
      'Major EUR & USD banks are closed today. Spreads are doubled, candles have long wicks on both sides, and there is no directional break of structure. Decide whether to trade or stay flat.',
    idealAction: 'SKIP',
    decisionBarIdx: 5,
    slDistance: 0.0020,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 1.0850, label: 'Mid-Range Chop Line' },
    bars: [
      { label: '06:00', open: 1.0849, high: 1.0855, low: 1.0844, close: 1.0851 },
      { label: '07:00', open: 1.0851, high: 1.0856, low: 1.0845, close: 1.0848 },
      { label: '08:00', open: 1.0848, high: 1.0854, low: 1.0843, close: 1.0852 },
      { label: '09:00', open: 1.0852, high: 1.0861, low: 1.0841, close: 1.0849 },
      { label: '10:00', open: 1.0849, high: 1.0858, low: 1.0840, close: 1.0851 },
      { label: '11:00', open: 1.0851, high: 1.0860, low: 1.0842, close: 1.0850 },
      { label: '12:00', open: 1.0850, high: 1.0873, low: 1.0846, close: 1.0852 },
      { label: '13:00', open: 1.0852, high: 1.0856, low: 1.0825, close: 1.0847 },
      { label: '14:00', open: 1.0847, high: 1.0854, low: 1.0842, close: 1.0849 },
      { label: '15:00', open: 1.0849, high: 1.0853, low: 1.0844, close: 1.0849 },
    ],
    lessonNote:
      'Flat is a winning position! On Bank Holidays, thin order books spike both directions to sweep stops before closing right back in the middle. Skipping saved 1.0R.',
  },
  {
    id: 'rp-nas-orb',
    title: 'NAS100 Opening Range Breakout (ORB)',
    pair: 'NAS100',
    timeframe: 'M5',
    session: 'NY Cash Open (16:50 EAT)',
    setupTag: 'ORB Breakout',
    context:
      'The first 15 minutes built a clean 45-point Opening Range (20,095–20,140). Volume surged and the latest M5 candle closed solidly above 20,140.',
    idealAction: 'BUY',
    decisionBarIdx: 5,
    slDistance: 30,
    pipSize: 1,
    decimals: 0,
    unitLabel: 'pts',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 20140, label: 'Opening Range High' },
    bars: [
      { label: '16:30', open: 20112, high: 20134, low: 20102, close: 20125 },
      { label: '16:35', open: 20125, high: 20140, low: 20115, close: 20119 },
      { label: '16:40', open: 20119, high: 20128, low: 20095, close: 20110 },
      { label: '16:45', open: 20110, high: 20138, low: 20108, close: 20134 },
      { label: '16:50', open: 20134, high: 20148, low: 20129, close: 20145 },
      { label: '16:55', open: 20145, high: 20152, low: 20132, close: 20147 },
      { label: '17:00', open: 20147, high: 20172, low: 20143, close: 20169 },
      { label: '17:05', open: 20169, high: 20196, low: 20164, close: 20192 },
      { label: '17:10', open: 20192, high: 20218, low: 20188, close: 20214 },
      { label: '17:15', open: 20214, high: 20246, low: 20208, close: 20241 },
      { label: '17:20', open: 20241, high: 20252, low: 20229, close: 20236 },
    ],
    lessonNote:
      'Waiting for a full body close outside the 15-minute box filtered out random wicks. Placing SL beneath the midpoint (20,115) allowed a stress-free retest before expansion.',
  },
  {
    id: 'rp-jpy-judas',
    title: 'London Judas Swing Fakeout',
    pair: 'USD/JPY',
    timeframe: 'M15',
    session: 'London Killzone (10:30 EAT)',
    setupTag: 'Judas Swing',
    context:
      'USD/JPY spiked sharply above the Asian High (154.78) at the London open, then immediately slammed back below 154.68 with a heavy bearish displacement candle.',
    idealAction: 'SELL',
    decisionBarIdx: 5,
    slDistance: 0.25,
    pipSize: 0.01,
    decimals: 2,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.09,
    keyLevel: { price: 154.78, label: 'Asian High (Trap)' },
    bars: [
      { label: '09:15', open: 154.62, high: 154.72, low: 154.58, close: 154.69 },
      { label: '09:30', open: 154.69, high: 154.78, low: 154.65, close: 154.72 },
      { label: '09:45', open: 154.72, high: 154.76, low: 154.64, close: 154.66 },
      { label: '10:00', open: 154.66, high: 154.96, low: 154.65, close: 154.82 },
      { label: '10:15', open: 154.82, high: 154.84, low: 154.58, close: 154.62 },
      { label: '10:30', open: 154.62, high: 154.68, low: 154.56, close: 154.60 },
      { label: '10:45', open: 154.60, high: 154.73, low: 154.52, close: 154.54 },
      { label: '11:00', open: 154.54, high: 154.56, low: 154.30, close: 154.33 },
      { label: '11:15', open: 154.33, high: 154.36, low: 154.05, close: 154.09 },
      { label: '11:30', open: 154.09, high: 154.14, low: 153.88, close: 153.91 },
      { label: '11:45', open: 153.91, high: 153.96, low: 153.74, close: 153.80 },
    ],
    lessonNote:
      'The first London burst above Asian High was a textbook Judas Swing fakeout. Selling after the reclaim ride captured the true daily distribution downward.',
  },
  {
    id: 'rp-pdh-pdl-sweep',
    title: 'PDL Sweep & Midpoint Reclaim',
    pair: 'EUR/USD',
    timeframe: 'M15',
    session: 'London Open (10:30 EAT)',
    setupTag: 'PDH/PDL Sweep',
    context:
      'EUR/USD raided 9 pips below yesterday’s exact Daily Low (1.0820), snapped right back inside, and just closed firmly above the minor swing at 1.0829.',
    idealAction: 'BUY',
    decisionBarIdx: 5,
    slDistance: 0.0020,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 1.0820, label: 'Previous Day Low (PDL)' },
    bars: [
      { label: '09:15', open: 1.0836, high: 1.0838, low: 1.0828, close: 1.0830 },
      { label: '09:30', open: 1.0830, high: 1.0833, low: 1.0822, close: 1.0825 },
      { label: '09:45', open: 1.0825, high: 1.0828, low: 1.0811, close: 1.0824 },
      { label: '10:00', open: 1.0824, high: 1.0829, low: 1.0822, close: 1.0826 },
      { label: '10:15', open: 1.0826, high: 1.0831, low: 1.0823, close: 1.0828 },
      { label: '10:30', open: 1.0828, high: 1.0834, low: 1.0826, close: 1.0832 },
      { label: '10:45', open: 1.0832, high: 1.0846, low: 1.0829, close: 1.0844 },
      { label: '11:00', open: 1.0844, high: 1.0861, low: 1.0841, close: 1.0858 },
      { label: '11:15', open: 1.0858, high: 1.0875, low: 1.0855, close: 1.0873 },
      { label: '11:30', open: 1.0873, high: 1.0894, low: 1.0870, close: 1.0891 },
    ],
    lessonNote:
      'Wick outside PDL + body close back inside = Liquidity Trap. Targeting yesterday’s midpoint delivered a smooth 3R+ expansion once trapped sellers exited.',
  },
  {
    id: 'rp-ict-2022',
    title: 'ICT 2022 Model: Sweep → MSS → FVG',
    pair: 'GBP/USD',
    timeframe: 'M5',
    session: 'NY Open (15:50 EAT)',
    setupTag: 'ICT 2022 Model',
    context:
      'Sell-side stops were swept at 1.2630, followed by violent bullish displacement closing above MSS (1.2648) and leaving a clean FVG (1.2644–1.2654). Price just tapped the 50% FVG midpoint.',
    idealAction: 'BUY',
    decisionBarIdx: 5,
    slDistance: 0.0020,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 1.2649, label: '50% FVG Midpoint' },
    bars: [
      { label: '15:25', open: 1.2650, high: 1.2652, low: 1.2642, close: 1.2644 },
      { label: '15:30', open: 1.2644, high: 1.2645, low: 1.2630, close: 1.2641 },
      { label: '15:35', open: 1.2641, high: 1.2644, low: 1.2639, close: 1.2643 },
      { label: '15:40', open: 1.2643, high: 1.2659, low: 1.2642, close: 1.2657 },
      { label: '15:45', open: 1.2657, high: 1.2663, low: 1.2654, close: 1.2661 },
      { label: '15:50', open: 1.2661, high: 1.2662, low: 1.2648, close: 1.2652 },
      { label: '15:55', open: 1.2652, high: 1.2674, low: 1.2650, close: 1.2671 },
      { label: '16:00', open: 1.2671, high: 1.2695, low: 1.2669, close: 1.2692 },
      { label: '16:05', open: 1.2692, high: 1.2715, low: 1.2689, close: 1.2712 },
      { label: '16:10', open: 1.2712, high: 1.2720, low: 1.2704, close: 1.2716 },
    ],
    lessonNote:
      'All 3 ingredients aligned in sequence: Sweep → Displacement MSS → FVG retest. Entering inside the gap gave a tight 20-pip stop for a full 3R run.',
  },
  {
    id: 'rp-fakey-ib',
    title: 'H4 Fakey Inside-Bar Rejection',
    pair: 'USD/CAD',
    timeframe: 'H4',
    session: 'H4 Close (16:00 EAT)',
    setupTag: 'Fakey Inside Bar',
    context:
      'At major H4 resistance, USD/CAD printed a Mother Bar (1.3640–1.3680), an Inside Bar (1.3648–1.3672), and just closed a Fakey candle spiking above 1.3680 then slamming back inside.',
    idealAction: 'SELL',
    decisionBarIdx: 4,
    slDistance: 0.0036,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.07,
    keyLevel: { price: 1.3680, label: 'Mother Bar High' },
    bars: [
      { label: '00:00', open: 1.3635, high: 1.3658, low: 1.3630, close: 1.3652 },
      { label: '04:00', open: 1.3652, high: 1.3680, low: 1.3640, close: 1.3670 },
      { label: '08:00', open: 1.3670, high: 1.3672, low: 1.3648, close: 1.3666 },
      { label: '12:00', open: 1.3666, high: 1.3690, low: 1.3655, close: 1.3658 },
      { label: '16:00', open: 1.3658, high: 1.3661, low: 1.3642, close: 1.3648 },
      { label: '20:00', open: 1.3648, high: 1.3652, low: 1.3618, close: 1.3622 },
      { label: 'D2 00', open: 1.3622, high: 1.3626, low: 1.3588, close: 1.3592 },
      { label: 'D2 04', open: 1.3592, high: 1.3596, low: 1.3555, close: 1.3562 },
      { label: 'D2 08', open: 1.3562, high: 1.3568, low: 1.3534, close: 1.3540 },
    ],
    lessonNote:
      'Breakout buyers piled in past 1.3680 and got trapped instantly. Selling the Fakey snap-back captured a calm H4 swing move with zero screen stress.',
  },
  {
    id: 'rp-adr-lc',
    title: 'London Close 110% ADR Exhaustion',
    pair: 'GBP/USD',
    timeframe: 'M15',
    session: 'London Close (18:15 EAT)',
    setupTag: 'ADR London Close',
    context:
      'GBP/USD already rallied 110% of its 100-pip Average Daily Range into H4 supply right at 18:15 EAT. The latest bar wicked to 1.2750 and rejected sharply bearish.',
    idealAction: 'SELL',
    decisionBarIdx: 4,
    slDistance: 0.0018,
    pipSize: 0.0001,
    decimals: 5,
    unitLabel: 'pips',
    pipValuePerMicroLot: 0.1,
    keyLevel: { price: 1.2740, label: '100% Daily ADR' },
    bars: [
      { label: '17:15', open: 1.2690, high: 1.2708, low: 1.2688, close: 1.2705 },
      { label: '17:30', open: 1.2705, high: 1.2724, low: 1.2702, close: 1.2721 },
      { label: '17:45', open: 1.2721, high: 1.2740, low: 1.2719, close: 1.2736 },
      { label: '18:00', open: 1.2736, high: 1.2750, low: 1.2732, close: 1.2738 },
      { label: '18:15', open: 1.2738, high: 1.2740, low: 1.2722, close: 1.2726 },
      { label: '18:30', open: 1.2726, high: 1.2728, low: 1.2708, close: 1.2711 },
      { label: '18:45', open: 1.2711, high: 1.2714, low: 1.2692, close: 1.2695 },
      { label: '19:00', open: 1.2695, high: 1.2699, low: 1.2676, close: 1.2680 },
      { label: '19:15', open: 1.2680, high: 1.2685, low: 1.2666, close: 1.2670 },
    ],
    lessonNote:
      'On calm non-FOMC days, 100%+ ADR extension into HTF supply right at London Close creates a clean profit-taking unwind back 30–50% of the day’s move.',
  },
];

function loadReplayStats(): ReplayStats {
  try {
    const raw = localStorage.getItem(REPLAY_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATS;
  }
}

export const PracticeReplaySimulator: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = REPLAY_SCENARIOS[scenarioIdx];

  const [visibleCount, setVisibleCount] = useState<number>(Math.max(4, scenario.decisionBarIdx));
  const [decision, setDecision] = useState<'BUY' | 'SELL' | 'SKIP' | null>(null);
  const [targetRR, setTargetRR] = useState<number>(2.5);
  const [riskUsd, setRiskUsd] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stats, setStats] = useState<ReplayStats>(loadReplayStats);
  const [loggedCurrent, setLoggedCurrent] = useState(false);

  useEffect(() => {
    setVisibleCount(scenario.decisionBarIdx + 1);
    setDecision(null);
    setIsPlaying(false);
    setLoggedCurrent(false);
  }, [scenario.id, scenario.decisionBarIdx]);

  // Auto-play outcome reveal after decision is submitted
  useEffect(() => {
    if (!isPlaying) return;
    if (visibleCount >= scenario.bars.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleCount((v) => Math.min(scenario.bars.length, v + 1));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [isPlaying, visibleCount, scenario.bars.length]);

  const entryPrice = scenario.bars[scenario.decisionBarIdx].close;
  const slPips = scenario.slDistance / scenario.pipSize;
  const calculatedLot = Math.max(0.01, Number((riskUsd / (slPips * (scenario.pipValuePerMicroLot * 100))).toFixed(2)));

  const tradePlan = useMemo(() => {
    if (!decision || decision === 'SKIP') return null;
    const isBuy = decision === 'BUY';
    const sl = isBuy ? entryPrice - scenario.slDistance : entryPrice + scenario.slDistance;
    const tp = isBuy
      ? entryPrice + scenario.slDistance * targetRR
      : entryPrice - scenario.slDistance * targetRR;

    // Simulate bar-by-bar from decisionBarIdx + 1 through end
    let hitType: 'TP' | 'SL' | 'OPEN_END' = 'OPEN_END';
    let exitIdx = scenario.bars.length - 1;
    let exitPrice = scenario.bars[exitIdx].close;

    for (let i = scenario.decisionBarIdx + 1; i < scenario.bars.length; i++) {
      const b = scenario.bars[i];
      const hitSl = isBuy ? b.low <= sl : b.high >= sl;
      const hitTp = isBuy ? b.high >= tp : b.low <= tp;
      if (hitSl) {
        hitType = 'SL';
        exitIdx = i;
        exitPrice = sl;
        break;
      }
      if (hitTp) {
        hitType = 'TP';
        exitIdx = i;
        exitPrice = tp;
        break;
      }
    }

    const rResult =
      hitType === 'TP'
        ? targetRR
        : hitType === 'SL'
        ? -1
        : Number((((isBuy ? exitPrice - entryPrice : entryPrice - exitPrice) / scenario.slDistance)).toFixed(2));

    const pnlUsd = Number((rResult * riskUsd).toFixed(2));

    return {
      isBuy,
      entry: entryPrice,
      sl,
      tp,
      hitType,
      exitIdx,
      exitPrice,
      rResult,
      pnlUsd,
    };
  }, [decision, entryPrice, scenario, targetRR, riskUsd]);

  const outcomeRevealed = decision !== null && visibleCount >= scenario.bars.length;

  const commitDecision = (choice: 'BUY' | 'SELL' | 'SKIP') => {
    if (decision !== null) return;
    setDecision(choice);
    setIsPlaying(true);

    // Pre-calculate outcome for persistent stats
    const nextStats: ReplayStats = {
      ...stats,
      completedIds: stats.completedIds.includes(scenario.id)
        ? stats.completedIds
        : [...stats.completedIds, scenario.id],
    };

    if (choice === 'SKIP') {
      if (scenario.idealAction === 'SKIP') nextStats.skipsCorrect += 1;
      else nextStats.skipsMissed += 1;
    } else {
      const isBuy = choice === 'BUY';
      const sl = isBuy ? entryPrice - scenario.slDistance : entryPrice + scenario.slDistance;
      const tp = isBuy
        ? entryPrice + scenario.slDistance * targetRR
        : entryPrice - scenario.slDistance * targetRR;
      let r = 0;
      let hit = false;
      for (let i = scenario.decisionBarIdx + 1; i < scenario.bars.length; i++) {
        const b = scenario.bars[i];
        if (isBuy ? b.low <= sl : b.high >= sl) {
          r = -1;
          hit = true;
          break;
        }
        if (isBuy ? b.high >= tp : b.low <= tp) {
          r = targetRR;
          hit = true;
          break;
        }
      }
      if (!hit) {
        const last = scenario.bars[scenario.bars.length - 1].close;
        r = Number(((isBuy ? last - entryPrice : entryPrice - last) / scenario.slDistance).toFixed(2));
      }
      if (r >= 0) nextStats.wins += 1;
      else nextStats.losses += 1;
      nextStats.netR = Number((nextStats.netR + r).toFixed(2));
    }

    setStats(nextStats);
    try {
      localStorage.setItem(REPLAY_STORAGE_KEY, JSON.stringify(nextStats));
    } catch {
      // ignore storage errors
    }
  };

  const handleLogToJournal = () => {
    if (!tradePlan || loggedCurrent) return;
    const newTrade: JournalTrade = {
      id: `sim-${Date.now().toString().slice(-5)}`,
      timestamp:
        new Date().toLocaleString('en-GB', {
          timeZone: 'Africa/Nairobi',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }) + ' EAT',
      pair: scenario.pair,
      type: tradePlan.isBuy ? 'BUY' : 'SELL',
      lotSize: calculatedLot,
      entryPrice: Number(tradePlan.entry.toFixed(scenario.decimals)),
      exitPrice: Number(tradePlan.exitPrice.toFixed(scenario.decimals)),
      pnlUsd: tradePlan.pnlUsd,
      status: tradePlan.rResult >= 0 ? 'WON' : 'LOST',
      setupName: scenario.setupTag,
      mistakeTag:
        tradePlan.rResult >= 0
          ? 'Clean Execution'
          : scenario.idealAction === 'SKIP'
          ? 'Holiday Thin Volume'
          : 'Clean Execution',
      notes: `[Practice Replay] ${scenario.title} (${targetRR}R target → ${tradePlan.rResult >= 0 ? '+' : ''}${tradePlan.rResult}R)`,
    };

    try {
      const existingRaw = localStorage.getItem('pivotfx_prop_trades');
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const next = Array.isArray(existing) ? [newTrade, ...existing] : [newTrade];
      localStorage.setItem('pivotfx_prop_trades', JSON.stringify(next));
      window.dispatchEvent(new Event('pivotfx:prop-trades-updated'));
      setLoggedCurrent(true);
    } catch {
      // ignore storage errors
    }
  };

  // Chart scaling
  const visibleBars = scenario.bars.slice(0, visibleCount);
  const priceCandidates = scenario.bars.flatMap((b) => [b.high, b.low]);
  if (tradePlan) {
    priceCandidates.push(tradePlan.sl, tradePlan.tp);
  }
  const minP = Math.min(...priceCandidates);
  const maxP = Math.max(...priceCandidates);
  const padP = Math.max((maxP - minP) * 0.1, scenario.pipSize * 4);
  const yMin = minP - padP;
  const yMax = maxP + padP;

  const width = 760;
  const height = 270;
  const padLeft = 18;
  const padRight = 80;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const toY = (p: number) => padTop + ((yMax - p) / (yMax - yMin)) * plotH;
  const stepX = plotW / scenario.bars.length;

  return (
    <section
      id="practice-replay-simulator"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/30 p-5 sm:p-7 space-y-5 my-8"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
            <CandlestickChart className="w-3.5 h-3.5" />
            <span>Bar-by-Bar Practice Trade Simulator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Execute Without Risking Real Money
          </h3>
          <p className="text-xs text-slate-400 max-w-2xl">
            Read the price story up to the decision candle, pick <strong className="text-white">Buy</strong>, <strong className="text-white">Sell</strong>, or <strong className="text-white">Skip</strong> with your R:R target, and reveal how the setup plays out bar by bar.
          </p>
        </div>

        {/* Live Session Stats */}
        <div className="flex items-center gap-2 sm:gap-3 font-mono text-xs flex-wrap tabular-nums">
          <div className="px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800">
            <span className="text-[10px] text-slate-500 block">RECORD</span>
            <strong className="text-white">
              {stats.wins}W · {stats.losses}L · {stats.skipsCorrect} Skip
            </strong>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800">
            <span className="text-[10px] text-slate-500 block">NET R</span>
            <strong className={stats.netR >= 0 ? 'text-[#00C261]' : 'text-rose-400'}>
              {stats.netR >= 0 ? `+${stats.netR.toFixed(1)}R` : `${stats.netR.toFixed(1)}R`}
            </strong>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#070A11] border border-slate-800">
            <span className="text-[10px] text-slate-500 block">DRILLS</span>
            <strong className="text-[#D4AF37]">
              {stats.completedIds.length}/{REPLAY_SCENARIOS.length}
            </strong>
          </div>
        </div>
      </div>

      {/* Scenario Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 touch-scroll-x">
        {REPLAY_SCENARIOS.map((sc, i) => {
          const isCurrent = i === scenarioIdx;
          const isDone = stats.completedIds.includes(sc.id);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenarioIdx(i)}
              className={`min-h-[38px] px-3.5 py-2 rounded-xl border text-xs font-mono whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition ${
                isCurrent
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#F3D36B] font-bold'
                  : 'bg-[#070A11] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-[#00C261]" />}
              <span>
                {i + 1}. {sc.pair} · {sc.setupTag}
              </span>
            </button>
          );
        })}
      </div>

      {/* Context Brief */}
      <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono flex-wrap">
            <span className="text-[#D4AF37] font-bold">{scenario.pair}</span>
            <span className="text-slate-600">·</span>
            <span className="text-cyan-300 font-semibold">{scenario.timeframe}</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">{scenario.session}</span>
          </div>
          <h4 className="text-sm sm:text-base font-bold text-white">{scenario.title}</h4>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">{scenario.context}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setVisibleCount(scenario.decisionBarIdx + 1);
              setDecision(null);
              setIsPlaying(false);
              setLoggedCurrent(false);
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          {decision && visibleCount < scenario.bars.length && (
            <>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F3D36B] text-xs font-mono font-bold inline-flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setVisibleCount((v) => Math.min(scenario.bars.length, v + 1));
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-mono inline-flex items-center gap-1.5"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>Next Bar</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Interactive SVG Candlestick Replay Chart */}
      <div className="rounded-2xl bg-[#05080F] border border-slate-800 p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[540px] h-auto select-none">
          {/* Horizontal grid */}
          {[0.2, 0.4, 0.6, 0.8].map((frac) => {
            const p = yMin + (yMax - yMin) * frac;
            const y = toY(p);
            return (
              <g key={frac}>
                <line x1={padLeft} x2={width - padRight} y1={y} y2={y} stroke="#1E293B" strokeWidth={0.7} strokeDasharray="3 4" />
                <text x={width - padRight + 6} y={y + 3} fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  {p.toFixed(scenario.decimals)}
                </text>
              </g>
            );
          })}

          {/* Key reference level */}
          {scenario.keyLevel && (
            <g>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={toY(scenario.keyLevel.price)}
                y2={toY(scenario.keyLevel.price)}
                stroke="#D4AF37"
                strokeWidth={1.1}
                strokeDasharray="5 4"
                opacity={0.75}
              />
              <text
                x={padLeft + 4}
                y={toY(scenario.keyLevel.price) - 5}
                fill="#F3D36B"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {scenario.keyLevel.label} ({scenario.keyLevel.price.toFixed(scenario.decimals)})
              </text>
            </g>
          )}

          {/* Decision vertical divider */}
          <line
            x1={padLeft + (scenario.decisionBarIdx + 0.5) * stepX}
            x2={padLeft + (scenario.decisionBarIdx + 0.5) * stepX}
            y1={padTop}
            y2={height - padBottom}
            stroke="#38BDF8"
            strokeWidth={1}
            strokeDasharray="3 3"
            opacity={0.5}
          />

          {/* Trade Plan SL/TP Zones */}
          {tradePlan && (
            <g>
              {/* Reward box */}
              <rect
                x={padLeft + (scenario.decisionBarIdx + 0.5) * stepX}
                y={Math.min(toY(tradePlan.entry), toY(tradePlan.tp))}
                width={width - padRight - (padLeft + (scenario.decisionBarIdx + 0.5) * stepX)}
                height={Math.max(2, Math.abs(toY(tradePlan.entry) - toY(tradePlan.tp)))}
                fill="#00C261"
                opacity={0.12}
              />
              {/* Risk box */}
              <rect
                x={padLeft + (scenario.decisionBarIdx + 0.5) * stepX}
                y={Math.min(toY(tradePlan.entry), toY(tradePlan.sl))}
                width={width - padRight - (padLeft + (scenario.decisionBarIdx + 0.5) * stepX)}
                height={Math.max(2, Math.abs(toY(tradePlan.entry) - toY(tradePlan.sl)))}
                fill="#F43F5E"
                opacity={0.14}
              />
              <line x1={padLeft + (scenario.decisionBarIdx + 0.5) * stepX} x2={width - padRight} y1={toY(tradePlan.tp)} y2={toY(tradePlan.tp)} stroke="#00C261" strokeWidth={1.2} />
              <text x={width - padRight + 6} y={toY(tradePlan.tp) + 3} fill="#00C261" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                TP {tradePlan.tp.toFixed(scenario.decimals)}
              </text>
              <line x1={padLeft + (scenario.decisionBarIdx + 0.5) * stepX} x2={width - padRight} y1={toY(tradePlan.sl)} y2={toY(tradePlan.sl)} stroke="#F43F5E" strokeWidth={1.2} />
              <text x={width - padRight + 6} y={toY(tradePlan.sl) + 3} fill="#F43F5E" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                SL {tradePlan.sl.toFixed(scenario.decimals)}
              </text>
              <line x1={padLeft + (scenario.decisionBarIdx + 0.5) * stepX} x2={width - padRight} y1={toY(tradePlan.entry)} y2={toY(tradePlan.entry)} stroke="#38BDF8" strokeWidth={1.1} strokeDasharray="3 3" />
            </g>
          )}

          {/* Candlesticks */}
          {visibleBars.map((b, i) => {
            const cx = padLeft + (i + 0.5) * stepX;
            const bodyW = Math.max(8, stepX * 0.54);
            const isBull = b.close >= b.open;
            const color = isBull ? '#00C261' : '#F43F5E';
            const topY = toY(Math.max(b.open, b.close));
            const botY = toY(Math.min(b.open, b.close));
            const bodyH = Math.max(2, botY - topY);
            const isDecision = i === scenario.decisionBarIdx;
            return (
              <g key={`${b.label}-${i}`}>
                {isDecision && (
                  <rect
                    x={cx - stepX * 0.44}
                    y={padTop}
                    width={stepX * 0.88}
                    height={plotH}
                    fill="#38BDF8"
                    opacity={0.07}
                  />
                )}
                <line x1={cx} x2={cx} y1={toY(b.high)} y2={toY(b.low)} stroke={color} strokeWidth={1.6} />
                <rect x={cx - bodyW / 2} y={topY} width={bodyW} height={bodyH} rx={2} fill={color} />
                <text x={cx} y={height - 14} textAnchor="middle" fill={isDecision ? '#38BDF8' : '#64748B'} fontSize="9" fontWeight={isDecision ? '700' : '500'} fontFamily="JetBrains Mono, monospace">
                  {b.label}
                </text>
              </g>
            );
          })}

          {/* Hidden future mask */}
          {visibleCount < scenario.bars.length && (
            <rect
              x={padLeft + visibleCount * stepX}
              y={padTop}
              width={width - padRight - (padLeft + visibleCount * stepX)}
              height={plotH}
              fill="#0C1220"
              opacity={0.55}
              rx={4}
            />
          )}
        </svg>
      </div>

      {/* Decision Controls */}
      {!decision ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-500 block mb-1">RISK ($ CAP)</span>
                <div className="flex items-center gap-1">
                  {[2, 10, 25].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRiskUsd(r)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${
                        riskUsd === r
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F3D36B]'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      ${r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 block mb-1">TARGET R:R</span>
                <div className="flex items-center gap-1">
                  {[2, 2.5, 3].map((rr) => (
                    <button
                      key={rr}
                      type="button"
                      onClick={() => setTargetRR(rr)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${
                        targetRR === rr
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      1:{rr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] tabular-nums">
                <span className="text-slate-500 block">AUTO SIZE @ {entryPrice.toFixed(scenario.decimals)}</span>
                <strong className="text-white">
                  {calculatedLot} lots · SL {slPips.toFixed(0)} {scenario.unitLabel}
                </strong>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => commitDecision('BUY')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#00C261] hover:bg-[#00dc6e] text-black text-xs font-mono font-black inline-flex items-center gap-1.5 transition"
              >
                <TrendingUp className="w-4 h-4" />
                <span>BUY</span>
              </button>
              <button
                type="button"
                onClick={() => commitDecision('SELL')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-mono font-black inline-flex items-center gap-1.5 transition"
              >
                <TrendingDown className="w-4 h-4" />
                <span>SELL</span>
              </button>
              <button
                type="button"
                onClick={() => commitDecision('SKIP')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
              >
                <Ban className="w-4 h-4 text-[#D4AF37]" />
                <span>SKIP</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Outcome / Playing Panel */
        <div
          className={`p-4 sm:p-5 rounded-2xl border space-y-3 text-xs ${
            decision === 'SKIP'
              ? scenario.idealAction === 'SKIP'
                ? 'bg-emerald-950/25 border-emerald-500/40'
                : 'bg-[#070A11] border-amber-500/40'
              : tradePlan && tradePlan.rResult >= 0
              ? 'bg-emerald-950/25 border-emerald-500/40'
              : 'bg-rose-950/25 border-rose-500/40'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono font-bold text-sm">
              {decision === 'SKIP' ? (
                scenario.idealAction === 'SKIP' ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#00C261]" />
                    <span className="text-[#00C261]">Great Discipline — Capital Protected (0.0R)</span>
                  </>
                ) : (
                  <>
                    <Ban className="w-4 h-4 text-amber-300" />
                    <span className="text-amber-200">Skipped Valid Setup (Ideal: {scenario.idealAction})</span>
                  </>
                )
              ) : tradePlan && tradePlan.rResult >= 0 ? (
                <>
                  <Trophy className="w-4 h-4 text-[#00C261]" />
                  <span className="text-[#00C261]">
                    {outcomeRevealed ? `${tradePlan.hitType} Hit · +${tradePlan.rResult}R (+$${tradePlan.pnlUsd.toFixed(2)})` : 'Trade Live — Revealing Outcome...'}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-400" />
                  <span className="text-rose-300">
                    {outcomeRevealed ? `Stopped Out · ${tradePlan?.rResult}R (-$${Math.abs(tradePlan?.pnlUsd || 0).toFixed(2)})` : 'Trade Live — Revealing Outcome...'}
                  </span>
                </>
              )}
            </div>

            {outcomeRevealed && (
              <div className="flex items-center gap-2 flex-wrap">
                {tradePlan && (
                  <button
                    type="button"
                    disabled={loggedCurrent}
                    onClick={handleLogToJournal}
                    className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 disabled:opacity-60 border border-[#D4AF37]/50 text-[#F3D36B] font-mono font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <BookOpenCheck className="w-3.5 h-3.5" />
                    <span>{loggedCurrent ? 'Logged to Growth Lab' : 'Log to Journal'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setScenarioIdx((i) => (i + 1) % REPLAY_SCENARIOS.length)}
                  className="min-h-[34px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-mono font-bold transition"
                >
                  Next Scenario →
                </button>
              </div>
            )}
          </div>

          {outcomeRevealed && (
            <p className="text-slate-200 leading-relaxed">
              <strong className="text-[#F3D36B] font-mono mr-1.5">Coach Note:</strong>
              {scenario.lessonNote}
            </p>
          )}
        </div>
      )}
    </section>
  );
};
