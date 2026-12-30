import React, { useEffect, useMemo, useState } from 'react';
import { CurrencyPair, PillarLesson, Timeframe } from '../../types';
import {
  INITIAL_MARKETS_DATA,
  fetchPairLiveCandleSnapshot,
  getBrokerSpreadForPair,
  getPairSpecs,
  runLiveCandleBacktest,
} from '../../utils/liveMarketEngine';
import {
  formatDateInUserTz,
  formatTimeInUserTz,
  subscribeTimezoneChange,
} from '../../utils/timezonePreference';
import {
  BookOpen,
  CandlestickChart,
  ChevronLeft,
  ChevronRight,
  FileText,
  History,
  RotateCcw,
} from 'lucide-react';

interface LessonCandleIllustrationProps {
  lesson: PillarLesson;
}

interface WorkedBar {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  tag?: string;
  tagType?: 'high' | 'low' | 'break' | 'entry' | 'sweep' | 'tp' | 'sl' | 'warn';
  note: string;
}

interface WorkedExampleSpec {
  id: string;
  pair: CurrencyPair;
  timeframe: Timeframe;
  decimals: number;
  pipMultiplier: number;
  title: string;
  subtitle: string;
  direction: 'BUY' | 'SELL' | 'INFO';
  outcomeSummary: string;
  bars: WorkedBar[];
  ema?: number[];
  levels?: Array<{
    price: number;
    label: string;
    color: 'gold' | 'green' | 'red' | 'sky' | 'slate';
    dashed?: boolean;
  }>;
  zones?: Array<{
    top: number;
    bottom: number;
    startIdx: number;
    endIdx: number;
    label: string;
    color: 'green' | 'red' | 'gold' | 'sky';
  }>;
  tradePlan?: {
    entry: number;
    sl: number;
    tp1?: number;
    tp2: number;
    lotExample: string;
    riskUsd: string;
    rewardUsd: string;
    rr: string;
  };
}

function detectLessonPair(lesson: PillarLesson): CurrencyPair {
  const txt = `${lesson.title} ${lesson.summary} ${lesson.concept} ${lesson.realWorldExample?.pair || ''}`.toLowerCase();
  if (txt.includes('gold') || txt.includes('xau') || txt.includes('cpi') || txt.includes('nfp')) return 'XAU/USD';
  if (txt.includes('btc') || txt.includes('bitcoin')) return 'BTC/USD';
  if (txt.includes('eth') || txt.includes('ethereum')) return 'ETH/USD';
  if (txt.includes('jpy') || txt.includes('tokyo') || txt.includes('boj')) return 'USD/JPY';
  if (txt.includes('gbp') || txt.includes('london') || txt.includes('asian') || txt.includes('cable')) return 'GBP/USD';
  if (txt.includes('cad') || txt.includes('oil')) return 'USD/CAD';
  if (txt.includes('aud')) return 'AUD/USD';
  if (txt.includes('chf')) return 'USD/CHF';
  return 'EUR/USD';
}

function buildWorkedExampleForLesson(lesson: PillarLesson): WorkedExampleSpec {
  const id = lesson.id.toLowerCase();
  const txt = `${lesson.title} ${lesson.summary} ${lesson.concept}`.toLowerCase();

  // fx-01: Currency Pair, Bid/Ask Spread & Long Example (EUR/USD 1.12670 -> 1.13370)
  if (id === 'fx-01' || (txt.includes('bid') && txt.includes('ask') && txt.includes('base'))) {
    return {
      id: 'eurusd-basic-long',
      pair: 'EUR/USD',
      timeframe: 'H4',
      decimals: 5,
      pipMultiplier: 10000,
      title: 'EUR/USD Worked Buy Example (+70 Pips on 0.01 Micro Lot)',
      subtitle: 'Buying EUR while selling USD as ECB turns hawkish and Fed pauses.',
      direction: 'BUY',
      outcomeSummary: '0.01 lot × 70 pips = +$7.00 gain (max risk was $2.00 = 3.5R).',
      levels: [
        { price: 1.12470, label: 'SL 1.12470 (-20p)', color: 'red', dashed: true },
        { price: 1.12670, label: 'Entry 1.12670 (Ask)', color: 'gold' },
        { price: 1.13370, label: 'Target 1.13370 (+70p)', color: 'green', dashed: true },
      ],
      bars: [
        { label: 'B1', open: 1.12580, high: 1.12650, low: 1.12530, close: 1.12610, note: 'Quiet price before central bank headlines. EUR and USD are balanced.' },
        { label: 'B2', open: 1.12610, high: 1.12680, low: 1.12540, close: 1.12570, note: 'Small dip tests buyers. Spread is 1.2 pips (Bid 1.12670 / Ask 1.12682).' },
        { label: 'B3', open: 1.12570, high: 1.12710, low: 1.12550, close: 1.12670, tag: 'BUY', tagType: 'entry', note: 'ECB signals higher rates. Trader buys 0.01 micro lot at 1.12670 with SL 20 pips below at 1.12470.' },
        { label: 'B4', open: 1.12670, high: 1.12780, low: 1.12640, close: 1.12750, note: 'First bullish follow-through (+8 pips = +$0.80 floating profit).' },
        { label: 'B5', open: 1.12750, high: 1.12810, low: 1.12690, close: 1.12720, note: 'Normal small pullback. Price stays well above the Stop Loss at 1.12470.' },
        { label: 'B6', open: 1.12720, high: 1.12920, low: 1.12700, close: 1.12890, note: 'Fed hints at pausing rate hikes — USD weakens, pushing EUR/USD higher.' },
        { label: 'B7', open: 1.12890, high: 1.12960, low: 1.12830, close: 1.12940, note: 'Buyers hold gains into the close (+27 pips).' },
        { label: 'B8', open: 1.12940, high: 1.13100, low: 1.12910, close: 1.13060, note: 'Momentum expands as institutional bids enter above 1.13000 round number.' },
        { label: 'B9', open: 1.13060, high: 1.13120, low: 1.12980, close: 1.13010, note: 'Healthy pause/retest of the 1.13000 psychological level.' },
        { label: 'B10', open: 1.13010, high: 1.13210, low: 1.13000, close: 1.13180, note: 'Strong green body shows sellers cannot push back below 1.13000.' },
        { label: 'B11', open: 1.13180, high: 1.13280, low: 1.13140, close: 1.13250, note: 'Steady climb (+58 pips).' },
        { label: 'B12', open: 1.13250, high: 1.13400, low: 1.13220, close: 1.13370, tag: 'TP', tagType: 'tp', note: 'Target reached at 1.13370 (+70 pips). Closed at Bid for +$7.00 on 0.01 lot.' },
      ],
      tradePlan: {
        entry: 1.12670,
        sl: 1.12470,
        tp2: 1.13370,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$2.00',
        rewardUsd: '$7.00',
        rr: '1 : 3.5',
      },
    };
  }

  // fx-02: Central Bank Intervention / Interbank Hierarchy (USD/JPY 160.00 BOJ Drop)
  if (id === 'fx-02' || txt.includes('central bank') || txt.includes('interbank') || txt.includes('boj')) {
    return {
      id: 'usdjpy-boj-intervention',
      pair: 'USD/JPY',
      timeframe: 'H1',
      decimals: 3,
      pipMultiplier: 100,
      title: 'USD/JPY Worked Case: Bank of Japan Intervention at 160.00',
      subtitle: 'How Tier-1 central bank flow reverses over-leveraged retail chasing.',
      direction: 'SELL',
      outcomeSummary: 'Sharp 550-pip drop from 160.00 — never chase parabolic highs into central bank zones.',
      levels: [
        { price: 160.000, label: 'BOJ Defense 160.000', color: 'red' },
        { price: 156.500, label: 'Support Broken 156.500', color: 'sky', dashed: true },
        { price: 154.500, label: 'Liquidation Low 154.500', color: 'green', dashed: true },
      ],
      zones: [
        { top: 160.350, bottom: 159.700, startIdx: 2, endIdx: 5, label: 'Intervention Zone', color: 'red' },
      ],
      bars: [
        { label: 'B1', open: 157.800, high: 158.400, low: 157.600, close: 158.300, note: 'USD/JPY trends higher steadily as interest-rate gap favors the US Dollar.' },
        { label: 'B2', open: 158.300, high: 159.100, low: 158.200, close: 158.950, note: 'Retail traders see strong green candles and start chasing longs late.' },
        { label: 'B3', open: 158.950, high: 159.900, low: 158.850, close: 159.780, note: 'Price nears the historic 160.000 level where authorities warned against excessive yen weakness.' },
        { label: 'B4', open: 159.780, high: 160.220, low: 159.400, close: 159.550, tag: 'SWEEP', tagType: 'sweep', note: 'Spikes just above 160.000, triggering breakout buyers right before the wall of central bank selling.' },
        { label: 'B5', open: 159.550, high: 159.650, low: 157.900, close: 158.100, tag: 'DROP', tagType: 'break', note: 'Massive bearish institutional candle (-145 pips in 1 hour). Central bank aggressively sells USD/JPY.' },
        { label: 'B6', open: 158.100, high: 158.500, low: 156.900, close: 157.200, note: 'Retail stop losses cascade downward, fueling the liquidation.' },
        { label: 'B7', open: 157.200, high: 157.550, low: 156.300, close: 156.450, note: 'Prior support at 156.500 fails cleanly on high selling volume.' },
        { label: 'B8', open: 156.450, high: 156.900, low: 155.200, close: 155.450, note: 'Weak bounces fail immediately as Tier-1 desks keep unloading USD.' },
        { label: 'B9', open: 155.450, high: 155.800, low: 154.500, close: 154.700, tag: 'LOW', tagType: 'low', note: 'Total move: -550 pips from 160.220 to 154.500 in under 3 hours.' },
        { label: 'B10', open: 154.700, high: 155.600, low: 154.600, close: 155.250, note: 'Volatility cools off. Lesson: respect central bank policy levels and always use a hard Stop Loss.' },
      ],
    };
  }

  // fx-03 (and general Market Structure / HH-HL / BOS / CHoCH lessons)
  if (
    id === 'fx-03' ||
    txt.includes('market structure') ||
    txt.includes('higher high') ||
    txt.includes('bos') ||
    txt.includes('choch') ||
    txt.includes('trend') && txt.includes('range')
  ) {
    return {
      id: 'gbpusd-structure-choch',
      pair: 'GBP/USD',
      timeframe: 'H4',
      decimals: 4,
      pipMultiplier: 10000,
      title: 'GBP/USD H4 Worked Example: HH/HL Uptrend → CHoCH Reversal',
      subtitle: 'Exact case study: uptrend 1.2600 → 1.2850 double top → break below 1.2780 (CHoCH) → 180-pip drop.',
      direction: 'SELL',
      outcomeSummary: 'Closed cleanly below the last Higher Low (1.2780) confirming CHoCH → dropped 180 pips to 1.2600.',
      levels: [
        { price: 1.2850, label: 'Double Top 1.2850', color: 'red' },
        { price: 1.2780, label: 'Key HL / CHoCH Line 1.2780', color: 'gold' },
        { price: 1.2600, label: 'Target Low 1.2600', color: 'green', dashed: true },
      ],
      bars: [
        { label: 'B1', open: 1.2605, high: 1.2640, low: 1.2600, close: 1.2635, tag: 'START', tagType: 'low', note: 'Origin low at 1.2600. Buyers step in and push price upward.' },
        { label: 'B2', open: 1.2635, high: 1.2695, low: 1.2630, close: 1.2688, tag: 'HH', tagType: 'high', note: 'First swing peak (Higher High) at 1.2695.' },
        { label: 'B3', open: 1.2688, high: 1.2690, low: 1.2650, close: 1.2660, note: 'Pullback cools down — notice it stays ABOVE the 1.2600 start low.' },
        { label: 'B4', open: 1.2660, high: 1.2672, low: 1.2645, close: 1.2668, tag: 'HL', tagType: 'low', note: 'Higher Low (HL) holds at 1.2645. Classic uptrend staircase.' },
        { label: 'B5', open: 1.2668, high: 1.2740, low: 1.2665, close: 1.2735, note: 'Strong green bar breaks above 1.2695 = Bullish Break of Structure (BOS).' },
        { label: 'B6', open: 1.2735, high: 1.2795, low: 1.2730, close: 1.2788, note: 'Momentum builds strongly toward 1.2800.' },
        { label: 'B7', open: 1.2788, high: 1.2830, low: 1.2782, close: 1.2820, tag: 'HH', tagType: 'high', note: 'New Higher High formed near 1.2830.' },
        { label: 'B8', open: 1.2820, high: 1.2822, low: 1.2780, close: 1.2795, tag: 'HL', tagType: 'low', note: 'Key Higher Low (HL) forms at 1.2780. Draw a horizontal line here — this protects the uptrend!' },
        { label: 'B9', open: 1.2795, high: 1.2850, low: 1.2790, close: 1.2842, tag: 'TOP 1', tagType: 'high', note: 'Buyers push to 1.2850 (First Top).' },
        { label: 'B10', open: 1.2842, high: 1.2845, low: 1.2800, close: 1.2808, note: 'Sellers reject 1.2850 and test down toward 1.2800.' },
        { label: 'B11', open: 1.2808, high: 1.2850, low: 1.2805, close: 1.2822, tag: 'TOP 2', tagType: 'warn', note: 'Double Top! Price fails to close above 1.2850 — warning sign that buyers are exhausted.' },
        { label: 'B12', open: 1.2822, high: 1.2825, low: 1.2752, close: 1.2760, tag: 'CHoCH', tagType: 'break', note: 'BIG MOMENT: Red candle CLOSES below the last Higher Low (1.2780). Uptrend is officially broken (CHoCH)!' },
        { label: 'B13', open: 1.2760, high: 1.2782, low: 1.2755, close: 1.2775, tag: 'SELL', tagType: 'entry', note: 'Textbook retest of broken 1.2780 level (old support becomes resistance). Entry SELL @ 1.2780, SL 1.2855.' },
        { label: 'B14', open: 1.2775, high: 1.2780, low: 1.2715, close: 1.2722, note: 'Sellers take full control; price prints Lower Low below 1.2752.' },
        { label: 'B15', open: 1.2722, high: 1.2735, low: 1.2690, close: 1.2695, note: 'Downtrend accelerates cleanly (+85 pips).' },
        { label: 'B16', open: 1.2695, high: 1.2710, low: 1.2640, close: 1.2648, note: 'Price cuts through prior HL zone at 1.2645.' },
        { label: 'B17', open: 1.2648, high: 1.2655, low: 1.2600, close: 1.2608, tag: 'TP', tagType: 'tp', note: 'Target hit at 1.2600 origin liquidity pool (+180 pips from 1.2780 CHoCH retest).' },
      ],
      tradePlan: {
        entry: 1.2780,
        sl: 1.2855,
        tp1: 1.2690,
        tp2: 1.2600,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$7.50',
        rewardUsd: '$18.00',
        rr: '1 : 2.4',
      },
    };
  }

  // fx-06: Pending Orders / Buy Limit (XAU/USD $3,950.50 -> $3,968.00)
  if (id === 'fx-06' || txt.includes('buy limit') || txt.includes('pending order') || txt.includes('mt4') || txt.includes('mt5')) {
    return {
      id: 'xauusd-buy-limit',
      pair: 'XAU/USD',
      timeframe: 'M15',
      decimals: 2,
      pipMultiplier: 10,
      title: 'XAU/USD Worked Example: Buy Limit at Support ($3,950.50)',
      subtitle: 'Letting price dip down into your planned order instead of chasing.',
      direction: 'BUY',
      outcomeSummary: 'London wick touched $3,950.20, filled Buy Limit at $3,950.50, and rallied +$17.50/oz to TP.',
      levels: [
        { price: 3968.00, label: 'TP $3,968.00 (+$17.50/oz)', color: 'green', dashed: true },
        { price: 3950.50, label: 'Buy Limit $3,950.50', color: 'gold' },
        { price: 3944.00, label: 'SL $3,944.00 (-$6.50/oz)', color: 'red', dashed: true },
      ],
      bars: [
        { label: 'B1', open: 3954.20, high: 3957.00, low: 3952.80, close: 3956.10, note: 'Price trades above $3,950.00 support. Trader sets a Buy Limit BELOW price at $3,950.50.' },
        { label: 'B2', open: 3956.10, high: 3959.20, low: 3955.00, close: 3958.40, note: 'Wait patiently — do not chase upward candles!' },
        { label: 'B3', open: 3958.40, high: 3958.80, low: 3954.00, close: 3954.60, note: 'Pullback begins toward the support zone.' },
        { label: 'B4', open: 3954.60, high: 3955.10, low: 3951.80, close: 3952.30, note: 'Approaching the resting Buy Limit order.' },
        { label: 'B5', open: 3952.30, high: 3953.00, low: 3950.20, close: 3952.80, tag: 'FILL', tagType: 'entry', note: 'London wick dips to $3,950.20, triggers Buy Limit at $3,950.50, and immediately rejects upward!' },
        { label: 'B6', open: 3952.80, high: 3956.50, low: 3952.40, close: 3956.00, note: 'Clean buyer reaction confirms support held.' },
        { label: 'B7', open: 3956.00, high: 3960.20, low: 3955.50, close: 3959.80, note: 'Strong momentum pushes through prior M15 highs.' },
        { label: 'B8', open: 3959.80, high: 3962.00, low: 3958.50, close: 3961.40, note: 'Small pause; trader holds comfortably with SL protected at $3,944.00.' },
        { label: 'B9', open: 3961.40, high: 3965.80, low: 3961.00, close: 3965.20, note: 'Breakout extends cleanly.' },
        { label: 'B10', open: 3965.20, high: 3968.60, low: 3964.80, close: 3968.00, tag: 'TP', tagType: 'tp', note: 'Take Profit hit at $3,968.00 (+$17.50/oz = 1:2.7 Risk-to-Reward).' },
      ],
      tradePlan: {
        entry: 3950.50,
        sl: 3944.00,
        tp1: 3959.50,
        tp2: 3968.00,
        lotExample: '0.01 Lot (Gold)',
        riskUsd: '$6.50',
        rewardUsd: '$17.50',
        rr: '1 : 2.7',
      },
    };
  }

  // fx-08 / Risk Management / Lot Sizing / R:R math
  if (
    id === 'fx-08' ||
    id.startsWith('rm-') ||
    (txt.includes('lot') && txt.includes('pip')) ||
    txt.includes('risk:reward') ||
    txt.includes('position siz')
  ) {
    return {
      id: 'gbpusd-risk-rule',
      pair: 'GBP/USD',
      timeframe: 'M15',
      decimals: 4,
      pipMultiplier: 10000,
      title: 'GBP/USD Worked Risk Math: The $2 Risk Rule (20-Pip Stop)',
      subtitle: 'Even when a trade hits Stop Loss, correct lot sizing protects 99% of your account.',
      direction: 'BUY',
      outcomeSummary: 'Lot Size = $2.00 ÷ (20 pips × $10/pip) = 0.01 Micro Lot. Loss capped at exactly $2.00 (1% of $200).',
      levels: [
        { price: 1.2760, label: 'Target 1.2760 (+40p = +$4.00)', color: 'green', dashed: true },
        { price: 1.2720, label: 'Entry 1.2720 (0.01 lot)', color: 'gold' },
        { price: 1.2700, label: 'Stop Loss 1.2700 (-20p = -$2.00)', color: 'red', dashed: true },
      ],
      zones: [
        { top: 1.2760, bottom: 1.2720, startIdx: 3, endIdx: 9, label: 'Reward Zone (+40p)', color: 'green' },
        { top: 1.2720, bottom: 1.2700, startIdx: 3, endIdx: 9, label: 'Risk Zone (-20p)', color: 'red' },
      ],
      bars: [
        { label: 'B1', open: 1.2708, high: 1.2718, low: 1.2705, close: 1.2715, note: 'Price drifts upward inside a mild M15 setup.' },
        { label: 'B2', open: 1.2715, high: 1.2724, low: 1.2712, close: 1.2721, note: 'Trader measures SL distance BEFORE clicking buy: 20 pips.' },
        { label: 'B3', open: 1.2721, high: 1.2725, low: 1.2717, close: 1.2720, tag: 'ENTRY', tagType: 'entry', note: 'Formula gives 0.01 micro lot ($2 risk / 20p). Enters BUY at 1.2720.' },
        { label: 'B4', open: 1.2720, high: 1.2729, low: 1.2716, close: 1.2726, note: 'Briefly up +6 pips (+$0.60).' },
        { label: 'B5', open: 1.2726, high: 1.2728, low: 1.2714, close: 1.2717, note: 'Buyers lose steam and pull back.' },
        { label: 'B6', open: 1.2717, high: 1.2720, low: 1.2706, close: 1.2708, note: 'Down -12 pips (-$1.20). Do NOT widen your stop loss!' },
        { label: 'B7', open: 1.2708, high: 1.2711, low: 1.2698, close: 1.2701, tag: 'SL', tagType: 'sl', note: 'Stop Loss triggered at 1.2700. Exact loss = -$2.00 (1% of $200). Account has $198 left — calm and safe.' },
        { label: 'B8', open: 1.2701, high: 1.2704, low: 1.2688, close: 1.2690, note: 'Price keeps dropping. Respecting the SL saved you from a bigger drawdown!' },
      ],
      tradePlan: {
        entry: 1.2720,
        sl: 1.2700,
        tp2: 1.2760,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$2.00 (1%)',
        rewardUsd: '$4.00 (2%)',
        rr: '1 : 2.0',
      },
    };
  }

  // News / CPI / NFP / Rate Decision
  if (txt.includes('cpi') || txt.includes('nfp') || txt.includes('rate decision') || txt.includes('news') || id.startsWith('news-')) {
    return {
      id: 'xauusd-news-retest',
      pair: 'XAU/USD',
      timeframe: 'M15',
      decimals: 2,
      pipMultiplier: 10,
      title: 'XAU/USD Worked Example: High-Impact News Spike & 15m Retest',
      subtitle: 'Wait out the violent spread whipsaw — trade the clean direction AFTER dust settles.',
      direction: 'SELL',
      outcomeSummary: 'Standing aside during the first 15m avoids stops on BOTH sides; the retest sell drops $32/oz cleanly.',
      levels: [
        { price: 3966.00, label: 'News High 3966.00', color: 'red', dashed: true },
        { price: 3944.00, label: 'Retest Sell 3944.00', color: 'gold' },
        { price: 3912.00, label: 'TP 3912.00', color: 'green', dashed: true },
      ],
      zones: [
        { top: 3954.00, bottom: 3946.00, startIdx: 0, endIdx: 3, label: 'Quiet Pre-News Box', color: 'sky' },
      ],
      bars: [
        { label: 'B1', open: 3949.00, high: 3952.50, low: 3946.80, close: 3950.80, note: 'Tight pre-news range. Spreads start to widen 5 minutes before release.' },
        { label: 'B2', open: 3950.80, high: 3953.50, low: 3948.20, close: 3950.00, note: 'No trades allowed here! Keep hands off the Buy/Sell buttons.' },
        { label: 'B3', open: 3950.00, high: 3966.00, low: 3934.00, close: 3943.50, tag: 'NO TRADE', tagType: 'warn', note: 'RELEASE CANDLE: Massive $32 whipsaw both ways! Hits early buyers AND early sellers.' },
        { label: 'B4', open: 3943.50, high: 3948.00, low: 3938.50, close: 3940.00, note: 'Wait 15 minutes. True institutional direction closes decisively bearish.' },
        { label: 'B5', open: 3940.00, high: 3944.50, low: 3939.20, close: 3943.80, tag: 'SELL', tagType: 'entry', note: 'Calm retest of broken pre-news floor ($3,944). Clean SELL entry with SL above $3,955.' },
        { label: 'B6', open: 3943.80, high: 3944.20, low: 3930.00, close: 3931.50, note: 'Spreads are normal again; sellers push smoothly downward.' },
        { label: 'B7', open: 3931.50, high: 3934.00, low: 3922.00, close: 3923.50, note: 'Break below the news wick low confirms follow-through.' },
        { label: 'B8', open: 3923.50, high: 3926.00, low: 3916.00, close: 3917.50, note: 'Move Stop Loss to Breakeven after TP1.' },
        { label: 'B9', open: 3917.50, high: 3918.50, low: 3911.50, close: 3912.20, tag: 'TP', tagType: 'tp', note: 'Final target reached at $3,912.00 — calm, planned, zero gambling.' },
      ],
      tradePlan: {
        entry: 3944.00,
        sl: 3955.00,
        tp1: 3928.00,
        tp2: 3912.00,
        lotExample: '0.01 Lot (Gold)',
        riskUsd: '$11.00',
        rewardUsd: '$32.00',
        rr: '1 : 2.9',
      },
    };
  }

  // Fair Value Gap (FVG) / Order Block / Silver Bullet (GBP/USD 1.2820-1.2845 or XAU/USD)
  if (txt.includes('fvg') || txt.includes('fair value') || txt.includes('imbalance') || txt.includes('silver bullet') || txt.includes('order block')) {
    return {
      id: 'gbpusd-fvg-ce',
      pair: 'GBP/USD',
      timeframe: 'M15',
      decimals: 4,
      pipMultiplier: 10000,
      title: 'GBP/USD M15 Worked Example: 3-Candle Fair Value Gap (50% C.E.)',
      subtitle: 'Candle 1 high (1.2820) and Candle 3 low (1.2845) leave a 25-pip imbalance zone.',
      direction: 'BUY',
      outcomeSummary: 'Retest dipped precisely to 50% midpoint (1.28325) before rallying +82 pips to 1.2915.',
      levels: [
        { price: 1.2915, label: 'TP 1.2915 (+82p)', color: 'green', dashed: true },
        { price: 1.28325, label: '50% Midpoint 1.28325 (Buy)', color: 'gold' },
        { price: 1.2805, label: 'SL 1.2805 (-27p)', color: 'red', dashed: true },
      ],
      zones: [
        { top: 1.2845, bottom: 1.2820, startIdx: 2, endIdx: 9, label: 'FVG Imbalance (25 pips)', color: 'sky' },
      ],
      bars: [
        { label: 'B1', open: 1.2798, high: 1.2815, low: 1.2794, close: 1.2810, note: 'Quiet buildup just before NY Open (12:30 UTC).' },
        { label: 'C1', open: 1.2810, high: 1.2820, low: 1.2804, close: 1.2818, note: 'CANDLE 1 of the FVG: mark its HIGH at 1.2820.' },
        { label: 'C2', open: 1.2818, high: 1.2856, low: 1.2816, close: 1.2853, tag: 'DISP', tagType: 'break', note: 'CANDLE 2: Huge 35-pip displacement bar! Buyers moved too fast, leaving unfilled orders.' },
        { label: 'C3', open: 1.2853, high: 1.2866, low: 1.2845, close: 1.2861, note: 'CANDLE 3: mark its LOW at 1.2845. The gap 1.2820–1.2845 is your Fair Value Gap!' },
        { label: 'B5', open: 1.2861, high: 1.2864, low: 1.2848, close: 1.2850, note: 'Normal profit-taking begins to pull price back down toward the gap.' },
        { label: 'B6', open: 1.2850, high: 1.2852, low: 1.2832, close: 1.2843, tag: '50% C.E.', tagType: 'entry', note: 'Textbook tap into 1.28325 (exact 50% Consequent Encroachment). Long wick rejects lower prices!' },
        { label: 'B7', open: 1.2843, high: 1.2874, low: 1.2841, close: 1.2870, note: 'Strong green bar breaks above 1.2866 confirming buyers absorbed the gap.' },
        { label: 'B8', open: 1.2870, high: 1.2892, low: 1.2868, close: 1.2889, note: 'Smooth trend expansion (+56 pips).' },
        { label: 'B9', open: 1.2889, high: 1.2904, low: 1.2884, close: 1.2900, note: 'Brief pause at 1.2900 round number.' },
        { label: 'B10', open: 1.2900, high: 1.2918, low: 1.2897, close: 1.2915, tag: 'TP', tagType: 'tp', note: 'Target hit at 1.2915 (+82 pips = 1:3.0 R:R).' },
      ],
      tradePlan: {
        entry: 1.2833,
        sl: 1.2805,
        tp1: 1.2868,
        tp2: 1.2915,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$2.80',
        rewardUsd: '$8.20',
        rr: '1 : 2.9',
      },
    };
  }

  // Liquidity Sweep / Equal Highs / Asian Range Sweep (EUR/USD 1.12920 -> 1.13000 sweep -> 1.12070)
  if (txt.includes('sweep') || txt.includes('liquidity') || txt.includes('bsl') || txt.includes('session') || txt.includes('judas') || id === 'fx-10' || id === 'fx-11') {
    return {
      id: 'eurusd-bsl-sweep',
      pair: 'EUR/USD',
      timeframe: 'M15',
      decimals: 5,
      pipMultiplier: 10000,
      title: 'EUR/USD Worked Example: Asian High Liquidity Sweep (London Trap)',
      subtitle: 'Obvious Equal Highs at 1.12920 get swept to 1.13000 before plunging 70 pips.',
      direction: 'SELL',
      outcomeSummary: 'Breakout buyers above 1.12920 got trapped; displacement close back below sold cleanly to 1.12070.',
      levels: [
        { price: 1.12920, label: 'Equal Highs / BSL 1.12920', color: 'sky' },
        { price: 1.12770, label: 'Shift / Sell 1.12770', color: 'gold' },
        { price: 1.12070, label: 'TP 1.12070 (+70p)', color: 'green', dashed: true },
      ],
      bars: [
        { label: 'B1', open: 1.12760, high: 1.12860, low: 1.12720, close: 1.12830, note: 'Asian session builds a tight ceiling.' },
        { label: 'B2', open: 1.12830, high: 1.12920, low: 1.12800, close: 1.12840, tag: 'EQH 1', tagType: 'high', note: 'First high at 1.12920. Sellers start placing Stop Losses just above here.' },
        { label: 'B3', open: 1.12840, high: 1.12860, low: 1.12780, close: 1.12810, note: 'Pullback cools down inside the Asian box.' },
        { label: 'B4', open: 1.12810, high: 1.12920, low: 1.12790, close: 1.12850, tag: 'EQH 2', tagType: 'high', note: 'Second touch at 1.12920 = Equal Highs (BSL magnet!).' },
        { label: 'B5', open: 1.12850, high: 1.13000, low: 1.12830, close: 1.12860, tag: 'SWEEP', tagType: 'sweep', note: 'LONDON OPEN TRAP: Spikes +8 pips above 1.12920 to grab stops, then snaps RIGHT BACK below!' },
        { label: 'B6', open: 1.12860, high: 1.12880, low: 1.12740, close: 1.12770, tag: 'SELL', tagType: 'entry', note: 'Strong bearish close at 1.12770 confirms the fakeout. Sell @ 1.12770, SL above sweep wick (1.13040).' },
        { label: 'B7', open: 1.12770, high: 1.12810, low: 1.12580, close: 1.12600, note: 'Trapped breakout buyers exit in panic, fueling the drop.' },
        { label: 'B8', open: 1.12600, high: 1.12640, low: 1.12410, close: 1.12430, note: 'Strong downward displacement (+34 pips).' },
        { label: 'B9', open: 1.12430, high: 1.12460, low: 1.12230, close: 1.12260, note: 'Steady flow toward the opposing session low.' },
        { label: 'B10', open: 1.12260, high: 1.12290, low: 1.12060, close: 1.12070, tag: 'TP', tagType: 'tp', note: 'Target reached at 1.12070 (+70 pips = 1:2.6 R:R).' },
      ],
      tradePlan: {
        entry: 1.12770,
        sl: 1.13040,
        tp1: 1.12420,
        tp2: 1.12070,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$2.70',
        rewardUsd: '$7.00',
        rr: '1 : 2.6',
      },
    };
  }

  // Fibonacci / Golden Pocket (0.618 - 0.786 OTE)
  if (txt.includes('fib') || txt.includes('ote') || txt.includes('golden pocket') || txt.includes('retracement')) {
    return {
      id: 'eurusd-fib-ote',
      pair: 'GBP/USD',
      timeframe: 'H1',
      decimals: 4,
      pipMultiplier: 10000,
      title: 'GBP/USD Worked Example: Fibonacci Golden Pocket (0.618–0.786)',
      subtitle: 'Measuring an impulse swing and entering on discount pullback instead of chasing the peak.',
      direction: 'BUY',
      outcomeSummary: 'Pullback dipped into 0.705 OTE (1.3638) and resumed upward to 1.3720 (+82 pips).',
      levels: [
        { price: 1.3695, label: '0.0 Swing High 1.3695', color: 'sky', dashed: true },
        { price: 1.3646, label: '0.618 Fib 1.3646', color: 'gold', dashed: true },
        { price: 1.3638, label: '0.705 OTE Entry 1.3638', color: 'gold' },
        { price: 1.3615, label: '1.0 Swing Low 1.3615', color: 'red', dashed: true },
        { price: 1.3720, label: 'Extension TP 1.3720', color: 'green', dashed: true },
      ],
      zones: [
        { top: 1.3646, bottom: 1.3631, startIdx: 3, endIdx: 8, label: 'Golden Pocket (0.618–0.786)', color: 'gold' },
      ],
      bars: [
        { label: 'B1', open: 1.3619, high: 1.3638, low: 1.3615, close: 1.3634, tag: '1.0 LOW', tagType: 'low', note: 'Start of the Fibonacci anchor (1.0 level at 1.3615).' },
        { label: 'B2', open: 1.3634, high: 1.3669, low: 1.3632, close: 1.3666, note: 'Strong upward impulse bar.' },
        { label: 'B3', open: 1.3666, high: 1.3695, low: 1.3664, close: 1.3690, tag: '0.0 HIGH', tagType: 'high', note: 'End of the Fibonacci anchor (0.0 level at 1.3695). Total swing = 80 pips.' },
        { label: 'B4', open: 1.3690, high: 1.3692, low: 1.3665, close: 1.3669, note: 'Healthy pullback starts — do not buy expensive prices yet.' },
        { label: 'B5', open: 1.3669, high: 1.3672, low: 1.3648, close: 1.3652, note: 'Enters discount territory approaching 0.618 (1.3646).' },
        { label: 'B6', open: 1.3652, high: 1.3655, low: 1.3633, close: 1.3642, tag: '0.705 BUY', tagType: 'entry', note: 'Wick rejects inside the Golden Pocket (1.3638). Clean BUY entry, SL below 1.0 low (1.3610).' },
        { label: 'B7', open: 1.3642, high: 1.3675, low: 1.3640, close: 1.3671, note: 'Buyers step in aggressively at the institutional discount.' },
        { label: 'B8', open: 1.3671, high: 1.3698, low: 1.3668, close: 1.3695, note: 'Breaks back above prior 0.0 swing high (1.3695).' },
        { label: 'B9', open: 1.3695, high: 1.3724, low: 1.3693, close: 1.3720, tag: 'TP', tagType: 'tp', note: 'Extension target reached at 1.3720 (+82 pips = 1:2.9 R:R).' },
      ],
      tradePlan: {
        entry: 1.3638,
        sl: 1.3610,
        tp1: 1.3695,
        tp2: 1.3720,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$2.80',
        rewardUsd: '$8.20',
        rr: '1 : 2.9',
      },
    };
  }

  // Candlestick Rejection / Pinbar / Hammer / Engulfing / Psychology Discipline
  if (txt.includes('pinbar') || txt.includes('hammer') || txt.includes('engulfing') || txt.includes('doji') || txt.includes('candlestick') || id.startsWith('cm-')) {
    return {
      id: 'eurusd-pinbar-engulfing',
      pair: 'EUR/USD',
      timeframe: 'H1',
      decimals: 5,
      pipMultiplier: 10000,
      title: 'EUR/USD H1 Worked Example: Support Pinbar + Bullish Engulfing',
      subtitle: 'Reading real wick rejection and body momentum at a horizontal support floor.',
      direction: 'BUY',
      outcomeSummary: 'Long lower rejection wick absorbed sellers at 1.08400; engulfing close triggered a +55-pip rally.',
      levels: [
        { price: 1.09100, label: 'TP 1.09100 (+55p)', color: 'green', dashed: true },
        { price: 1.08550, label: 'Entry 1.08550', color: 'gold' },
        { price: 1.08400, label: 'Support Floor 1.08400', color: 'sky' },
        { price: 1.08320, label: 'SL 1.08320 (-23p)', color: 'red', dashed: true },
      ],
      bars: [
        { label: 'B1', open: 1.08720, high: 1.08750, low: 1.08560, close: 1.08590, note: 'Price slides back toward the tested 1.08400 support floor.' },
        { label: 'B2', open: 1.08590, high: 1.08610, low: 1.08450, close: 1.08470, note: 'Sellers push down aggressively — beginners start panic-selling.' },
        { label: 'B3', open: 1.08470, high: 1.08510, low: 1.08360, close: 1.08480, tag: 'PINBAR', tagType: 'entry', note: 'HAMMER / PINBAR: Long bottom wick rejects below 1.08400 and closes right back at the top! Buyers absorbed the drop.' },
        { label: 'B4', open: 1.08480, high: 1.08580, low: 1.08460, close: 1.08550, tag: 'ENGULF', tagType: 'break', note: 'BULLISH ENGULFING: Solid green body closes above the previous candle. Enter BUY @ 1.08550, SL below wick (1.08320).' },
        { label: 'B5', open: 1.08550, high: 1.08700, low: 1.08530, close: 1.08680, note: 'Strong continuation confirms demand at support.' },
        { label: 'B6', open: 1.08680, high: 1.08730, low: 1.08610, close: 1.08640, note: 'Calm pause; body stays small with no seller aggression.' },
        { label: 'B7', open: 1.08640, high: 1.08840, low: 1.08630, close: 1.08810, note: 'Buyers expand again (+26 pips).' },
        { label: 'B8', open: 1.08810, high: 1.08970, low: 1.08780, close: 1.08950, note: 'Halfway past TP1 — move Stop Loss to Breakeven (1.08550).' },
        { label: 'B9', open: 1.08950, high: 1.09130, low: 1.08920, close: 1.09100, tag: 'TP', tagType: 'tp', note: 'Target hit at 1.09100 (+55 pips = 1:2.4 R:R).' },
      ],
      tradePlan: {
        entry: 1.08550,
        sl: 1.08320,
        tp1: 1.08820,
        tp2: 1.09100,
        lotExample: '0.01 Micro Lot',
        riskUsd: '$2.30',
        rewardUsd: '$5.50',
        rr: '1 : 2.4',
      },
    };
  }

  // Crypto 24/7 Breakout (BTC/USD)
  if (txt.includes('btc') || txt.includes('bitcoin') || txt.includes('eth') || txt.includes('crypto')) {
    return {
      id: 'btcusd-range-breakout',
      pair: 'BTC/USD',
      timeframe: 'H1',
      decimals: 0,
      pipMultiplier: 1,
      title: 'BTC/USD H1 Worked Example: Range Breakout & Retest (24/7 Flow)',
      subtitle: 'Waiting for a clean candle close outside resistance instead of chasing weekend wicks.',
      direction: 'BUY',
      outcomeSummary: 'Clean close above $64,500 followed by retest bounce delivered +$2,100 move cleanly.',
      levels: [
        { price: 66600, label: 'TP $66,600 (+$2,100)', color: 'green', dashed: true },
        { price: 64500, label: 'Resistance / Retest $64,500', color: 'gold' },
        { price: 63600, label: 'SL $63,600 (-$900)', color: 'red', dashed: true },
      ],
      zones: [
        { top: 64500, bottom: 63700, startIdx: 0, endIdx: 4, label: 'Weekend Accumulation Box', color: 'sky' },
      ],
      bars: [
        { label: 'B1', open: 63900, high: 64420, low: 63780, close: 64310, note: 'BTC ranges tightly inside $63,700–$64,500.' },
        { label: 'B2', open: 64310, high: 64490, low: 63950, close: 64020, note: 'Rejection at $64,500 resistance.' },
        { label: 'B3', open: 64020, high: 64350, low: 63740, close: 64260, note: 'Buyers defend the bottom of the box cleanly.' },
        { label: 'B4', open: 64260, high: 65180, low: 64200, close: 65050, tag: 'BREAK', tagType: 'break', note: 'Strong green H1 candle CLOSES decisively above $64,500! Do not chase $65,050 — wait for retest.' },
        { label: 'B5', open: 65050, high: 65200, low: 64460, close: 64620, tag: 'BUY', tagType: 'entry', note: 'Clean pullback holds $64,500 as new support. Enter BUY @ $64,500, SL below box mid ($63,600).' },
        { label: 'B6', open: 64620, high: 65540, low: 64580, close: 65420, note: 'Momentum expands upward past prior breakout high.' },
        { label: 'B7', open: 65420, high: 66050, low: 65300, close: 65920, note: 'Scale partial profit & move SL to Breakeven.' },
        { label: 'B8', open: 65920, high: 66680, low: 65840, close: 66600, tag: 'TP', tagType: 'tp', note: 'Target hit at $66,600 (+$2,100 = 1:2.3 R:R).' },
      ],
      tradePlan: {
        entry: 64500,
        sl: 63600,
        tp1: 65550,
        tp2: 66600,
        lotExample: '0.01 BTC',
        riskUsd: '$9.00',
        rewardUsd: '$21.00',
        rr: '1 : 2.3',
      },
    };
  }

  // Margin Stop-Out / Over-Leveraging Warning / Spread Trap / Psychology Revenge Trade
  if (id === 'fx-07' || id === 'fx-09' || id.startsWith('psy-') || txt.includes('margin') || txt.includes('stop-out') || txt.includes('revenge') || txt.includes('overtrad')) {
    return {
      id: 'margin-blowout-lesson',
      pair: 'EUR/USD',
      timeframe: 'M15',
      decimals: 5,
      pipMultiplier: 10000,
      title: 'EUR/USD Worked Warning: Why Oversizing Blows Accounts',
      subtitle: 'Opening 0.50 lot on a $500 balance loses -$175 (-35%) in a single 35-pip spike.',
      direction: 'SELL',
      outcomeSummary: '0.50 lot × 35 pips = -$175 loss → margin drops to 42% stop-out. Using 0.01 lot would have risked just -$3.50!',
      levels: [
        { price: 1.09200, label: 'Spike / Stop-Out 1.09200', color: 'red' },
        { price: 1.08850, label: 'Oversized Sell 1.08850 (0.50 lot)', color: 'gold' },
        { price: 1.08600, label: 'Hoped Target 1.08600', color: 'sky', dashed: true },
      ],
      bars: [
        { label: 'B1', open: 1.08900, high: 1.08940, low: 1.08840, close: 1.08850, tag: '0.50 LOT', tagType: 'warn', note: 'MISTAKE: Trader gets emotional and opens 0.50 lot ($5/pip) on a $500 account — 50× too big!' },
        { label: 'B2', open: 1.08850, high: 1.08930, low: 1.08830, close: 1.08910, note: 'Just -6 pips against them = -$30 floating loss (-6% of account).' },
        { label: 'B3', open: 1.08910, high: 1.09060, low: 1.08890, close: 1.09040, note: 'News candle hits (-19 pips = -$95 loss). Margin warning flashes red!' },
        { label: 'B4', open: 1.09040, high: 1.09210, low: 1.09020, close: 1.09200, tag: 'STOP-OUT', tagType: 'sl', note: 'At -35 pips (-$175), Margin Level drops to 42%. Broker auto-liquidates the position!' },
        { label: 'B5', open: 1.09200, high: 1.09220, low: 1.08960, close: 1.08990, note: 'To make it worse, price reverses right after stop-out.' },
        { label: 'B6', open: 1.08990, high: 1.09020, low: 1.08620, close: 1.08650, note: 'Price hits the trader’s original idea — proving direction wasn’t the problem, LOT SIZE was!' },
      ],
      tradePlan: {
        entry: 1.08850,
        sl: 1.09200,
        tp2: 1.08600,
        lotExample: 'Safe: 0.01 lot',
        riskUsd: '$3.50 vs $175',
        rewardUsd: '$2.50',
        rr: 'Never oversize',
      },
    };
  }

  // Default: Clean Trend Pullback into 20 EMA / Support & Resistance Rebound (EUR/USD)
  const fallbackPair = detectLessonPair(lesson);
  return {
    id: 'eurusd-ema-pullback',
    pair: fallbackPair === 'XAU/USD' ? 'XAU/USD' : 'EUR/USD',
    timeframe: 'M15',
    decimals: 5,
    pipMultiplier: 10000,
    title: 'Worked Example: Trend Pullback & Support-Turned-Resistance',
    subtitle: 'Waiting for price to dip into a clean value zone instead of chasing green candles.',
    direction: 'BUY',
    outcomeSummary: 'Pullback bounced cleanly off broken resistance (1.12670) and climbed +52 pips to TP (+$5.20 on 0.01 lot).',
    levels: [
      { price: 1.13190, label: 'TP 1.13190 (+52p)', color: 'green', dashed: true },
      { price: 1.12670, label: 'Value Zone / Entry 1.12670', color: 'gold' },
      { price: 1.12510, label: 'SL 1.12510 (-16p)', color: 'red', dashed: true },
    ],
    ema: [1.12280, 1.12340, 1.12410, 1.12490, 1.12560, 1.12610, 1.12655, 1.12690, 1.12740, 1.12810, 1.12890, 1.12970],
    bars: [
      { label: 'B1', open: 1.12320, high: 1.12490, low: 1.12280, close: 1.12460, note: 'Price starts climbing above the rising average trend line.' },
      { label: 'B2', open: 1.12460, high: 1.12670, low: 1.12440, close: 1.12630, note: 'First push stalls briefly near 1.12670 resistance.' },
      { label: 'B3', open: 1.12630, high: 1.12660, low: 1.12520, close: 1.12550, note: 'Small pullback gathers buyers.' },
      { label: 'B4', open: 1.12550, high: 1.12840, low: 1.12540, close: 1.12810, tag: 'BOS', tagType: 'break', note: 'Strong green bar breaks cleanly ABOVE 1.12670. Old ceiling becomes potential floor!' },
      { label: 'B5', open: 1.12810, high: 1.12920, low: 1.12760, close: 1.12880, note: 'Do NOT chase up here — wait for a pullback to get a tight Stop Loss.' },
      { label: 'B6', open: 1.12880, high: 1.12890, low: 1.12700, close: 1.12730, note: 'Price pulls back calmly toward the broken 1.12670 level.' },
      { label: 'B7', open: 1.12730, high: 1.12780, low: 1.12640, close: 1.12750, tag: 'BUY', tagType: 'entry', note: 'Clean bottom wick rejection right on 1.12670! Buy @ 1.12670, SL tucked safely below at 1.12510 (-16 pips).' },
      { label: 'B8', open: 1.12750, high: 1.12900, low: 1.12730, close: 1.12880, note: 'Immediate bullish follow-through confirms the retest held.' },
      { label: 'B9', open: 1.12880, high: 1.12990, low: 1.12850, close: 1.12960, note: 'Passes prior swing high cleanly (+29 pips).' },
      { label: 'B10', open: 1.12960, high: 1.13070, low: 1.12920, close: 1.13040, note: 'Close 50% at TP1 and move Stop Loss to entry (Breakeven) for a risk-free runner.' },
      { label: 'B11', open: 1.13040, high: 1.13150, low: 1.13010, close: 1.13120, note: 'Buyers stay in steady control.' },
      { label: 'B12', open: 1.13120, high: 1.13220, low: 1.13090, close: 1.13190, tag: 'TP', tagType: 'tp', note: 'Final target hit at 1.13190 (+52 pips = 1:3.3 Risk-to-Reward).' },
    ],
    tradePlan: {
      entry: 1.12670,
      sl: 1.12510,
      tp1: 1.12950,
      tp2: 1.13190,
      lotExample: '0.01 Micro Lot',
      riskUsd: '$1.60',
      rewardUsd: '$5.20',
      rr: '1 : 3.3',
    },
  };
}

function outcomeBadgeMeta(outcome: 'TP2_WIN' | 'TP1_BE_SAVE' | 'SL_LOSS' | 'OPEN') {
  if (outcome === 'TP2_WIN') {
    return { label: 'TP2 Win', cls: 'bg-emerald-500/15 border-emerald-500/35 text-[#00C261]' };
  }
  if (outcome === 'TP1_BE_SAVE') {
    return { label: 'TP1 + BE', cls: 'bg-sky-500/15 border-sky-500/35 text-sky-300' };
  }
  if (outcome === 'SL_LOSS') {
    return { label: 'SL Loss', cls: 'bg-rose-500/15 border-rose-500/35 text-rose-300' };
  }
  return { label: 'Open', cls: 'bg-amber-500/15 border-amber-500/35 text-amber-300' };
}

export const LessonCandleIllustration: React.FC<LessonCandleIllustrationProps> = ({ lesson }) => {
  const worked = useMemo(() => buildWorkedExampleForLesson(lesson), [lesson]);
  const [activeTab, setActiveTab] = useState<'worked' | 'notes' | 'history'>('worked');
  const [visibleCount, setVisibleCount] = useState<number>(worked.bars.length);
  const [activeBarIdx, setActiveBarIdx] = useState<number>(
    Math.max(0, worked.bars.findIndex((b) => b.tagType === 'entry' || b.tagType === 'break'))
  );
  const [tzTick, setTzTick] = useState<number>(0);

  // One-shot static historical examples (no live ticking!)
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [historyBars, setHistoryBars] = useState<
    Array<{ time: number; open: number; high: number; low: number; close: number }>
  >([]);
  const historyPair = useMemo(() => detectLessonPair(lesson), [lesson]);

  useEffect(() => {
    setVisibleCount(worked.bars.length);
    const keyIdx = worked.bars.findIndex((b) => b.tagType === 'entry' || b.tagType === 'break');
    setActiveBarIdx(keyIdx >= 0 ? keyIdx : Math.max(0, worked.bars.length - 1));
    setActiveTab('worked');
  }, [worked]);

  useEffect(() => {
    const unsubTz = subscribeTimezoneChange(() => setTzTick((n) => n + 1));
    return () => unsubTz();
  }, []);

  // Load static past closed examples only when user opens Past Trades tab (zero background ticks!)
  useEffect(() => {
    if (activeTab !== 'history') return;
    let active = true;
    setHistoryLoading(true);
    fetchPairLiveCandleSnapshot(historyPair, 'H1')
      .then((snap) => {
        if (active && snap?.candles && snap.candles.length >= 60) {
          setHistoryBars(snap.candles);
        }
      })
      .catch(() => {
        // leave empty gracefully
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab, historyPair]);

  const pastBacktest = useMemo(() => {
    if (historyBars.length < 120) return null;
    const market = INITIAL_MARKETS_DATA.find((m) => m.pair === historyPair) || INITIAL_MARKETS_DATA[0];
    return runLiveCandleBacktest({
      pair: historyPair,
      candles: historyBars,
      h1Candles: historyBars,
      atrPips: market.atrPips,
      brokerSpread: getBrokerSpreadForPair(historyPair, 'fxpesa'),
    });
  }, [historyBars, historyPair]);

  const specs = useMemo(() => getPairSpecs(historyPair), [historyPair]);

  // Chart SVG dimensions & scales
  const width = 820;
  const height = 310;
  const padLeft = 18;
  const padRight = 92;
  const padTop = 28;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const shownBars = worked.bars.slice(0, visibleCount);
  const priceBounds = useMemo(() => {
    const allPrices: number[] = [];
    worked.bars.forEach((b) => allPrices.push(b.high, b.low));
    worked.levels?.forEach((l) => allPrices.push(l.price));
    worked.zones?.forEach((z) => allPrices.push(z.top, z.bottom));
    const minP = Math.min(...allPrices);
    const maxP = Math.max(...allPrices);
    const pad = (maxP - minP) * 0.14 || 0.001;
    return { min: minP - pad, max: maxP + pad };
  }, [worked]);

  const toY = (price: number) => {
    const ratio = (price - priceBounds.min) / (priceBounds.max - priceBounds.min);
    return padTop + plotH * (1 - ratio);
  };

  const slotW = plotW / Math.max(worked.bars.length, 1);
  const barBodyW = Math.max(10, Math.min(26, slotW * 0.56));
  const toX = (idx: number) => padLeft + slotW * idx + slotW / 2;

  const inspected = worked.bars[Math.min(activeBarIdx, shownBars.length - 1)] || worked.bars[0];
  const inspectedBodyPips = Math.abs(inspected.close - inspected.open) * worked.pipMultiplier;
  const inspectedUpperWick = (inspected.high - Math.max(inspected.open, inspected.close)) * worked.pipMultiplier;
  const inspectedLowerWick = (Math.min(inspected.open, inspected.close) - inspected.low) * worked.pipMultiplier;

  const gridPrices = useMemo(() => {
    const steps = 4;
    const arr: number[] = [];
    for (let i = 0; i <= steps; i++) {
      arr.push(priceBounds.min + ((priceBounds.max - priceBounds.min) / steps) * i);
    }
    return arr;
  }, [priceBounds]);

  const levelColor = (c: 'gold' | 'green' | 'red' | 'sky' | 'slate') => {
    if (c === 'gold') return '#D4AF37';
    if (c === 'green') return '#00C261';
    if (c === 'red') return '#F43F5E';
    if (c === 'sky') return '#38BDF8';
    return '#64748B';
  };

  const zoneColor = (c: 'green' | 'red' | 'gold' | 'sky') => {
    if (c === 'green') return { fill: 'rgba(0,194,97,0.08)', stroke: 'rgba(0,194,97,0.35)', text: '#4ADE80' };
    if (c === 'red') return { fill: 'rgba(244,63,94,0.09)', stroke: 'rgba(244,63,94,0.38)', text: '#FB7185' };
    if (c === 'gold') return { fill: 'rgba(212,175,55,0.10)', stroke: 'rgba(212,175,55,0.40)', text: '#F3D36B' };
    return { fill: 'rgba(56,189,248,0.10)', stroke: 'rgba(56,189,248,0.40)', text: '#7DD3FC' };
  };

  const tagStyle = (t?: WorkedBar['tagType']) => {
    if (t === 'entry') return { bg: '#D4AF37', text: '#070A11' };
    if (t === 'tp') return { bg: '#00C261', text: '#070A11' };
    if (t === 'sl' || t === 'break') return { bg: '#F43F5E', text: '#FFFFFF' };
    if (t === 'sweep' || t === 'warn') return { bg: '#F59E0B', text: '#070A11' };
    return { bg: '#1E293B', text: '#E2E8F0' };
  };

  const emaPath = useMemo(() => {
    if (!worked.ema || worked.ema.length < 2) return '';
    return worked.ema
      .slice(0, visibleCount)
      .map((val, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(val).toFixed(1)}`)
      .join(' ');
  }, [worked.ema, visibleCount, priceBounds]);

  void tzTick;

  return (
    <div className="space-y-3 tabular-nums">
      {/* Header & Clean 3-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#D4AF37]">
            <CandlestickChart className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {activeTab === 'worked'
                ? `${worked.pair} · ${worked.timeframe} Worked Chart Example`
                : activeTab === 'notes'
                ? `Study Diagram & Reference · ${lesson.illustration.title}`
                : `Past Closed Examples · ${historyPair} (H1)`}
            </span>
          </div>
          {activeTab === 'worked' && (
            <p className="text-[11px] text-slate-400">{worked.subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setActiveTab('worked')}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'worked'
                ? 'bg-[#D4AF37] text-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CandlestickChart className="w-3 h-3" />
            <span>Worked Chart</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'notes'
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>Notes / Table</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-[#00C261] text-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <History className="w-3 h-3" />
            <span>Past Trades</span>
          </button>
        </div>
      </div>

      {/* TAB 1: WORKED CHART EXAMPLE (Default — Clear, Static, Interactive Step-Through) */}
      {activeTab === 'worked' && (
        <div className="rounded-2xl bg-[#070A11] border border-slate-800 overflow-hidden">
          {/* Top Bar: Title + Step-Through Controls */}
          <div className="px-4 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 bg-[#0C1220]/70">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                  worked.direction === 'BUY'
                    ? 'bg-[#00C261]/20 text-[#00C261] border border-[#00C261]/35'
                    : worked.direction === 'SELL'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35'
                    : 'bg-sky-500/20 text-sky-300 border border-sky-500/35'
                }`}
              >
                {worked.direction} EXAMPLE
              </span>
              <span className="text-white font-semibold truncate">{worked.title}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => {
                  const next = Math.max(1, visibleCount - 1);
                  setVisibleCount(next);
                  setActiveBarIdx(next - 1);
                }}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 inline-flex items-center gap-1 transition"
                title="Previous candle"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(worked.bars.length, visibleCount + 1);
                  setVisibleCount(next);
                  setActiveBarIdx(next - 1);
                }}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 inline-flex items-center gap-1 transition"
                title="Next candle"
              >
                <span>Next</span>
                <ChevronRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (visibleCount === worked.bars.length) {
                    setVisibleCount(3);
                    setActiveBarIdx(2);
                  } else {
                    setVisibleCount(worked.bars.length);
                    setActiveBarIdx(worked.bars.length - 1);
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 text-[#F3D36B] inline-flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{visibleCount === worked.bars.length ? 'Replay' : 'Show All'}</span>
              </button>
            </div>
          </div>

          {/* Crisp Static Candlestick SVG */}
          <div className="p-2 sm:p-4 overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full min-w-[540px] h-auto select-none"
              role="img"
              aria-label={worked.title}
            >
              {/* Subtle Horizontal Grid */}
              {gridPrices.map((gp, i) => {
                const y = toY(gp);
                return (
                  <g key={i}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="rgba(148,163,184,0.08)"
                      strokeWidth="1"
                    />
                    <text
                      x={width - padRight + 8}
                      y={y + 3}
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {gp.toFixed(worked.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Highlighted Zones (FVG, Golden Pocket, Risk/Reward Box) */}
              {worked.zones?.map((z, i) => {
                const c = zoneColor(z.color);
                const x1 = toX(z.startIdx) - barBodyW * 0.6;
                const x2 = toX(Math.min(z.endIdx, worked.bars.length - 1)) + barBodyW * 0.6;
                const yTop = toY(z.top);
                const yBot = toY(z.bottom);
                return (
                  <g key={i}>
                    <rect
                      x={x1}
                      y={yTop}
                      width={Math.max(12, x2 - x1)}
                      height={Math.max(4, yBot - yTop)}
                      fill={c.fill}
                      stroke={c.stroke}
                      strokeWidth="1"
                      rx="3"
                    />
                    <text
                      x={x1 + 6}
                      y={yTop + 13}
                      fill={c.text}
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {z.label}
                    </text>
                  </g>
                );
              })}

              {/* Horizontal Key Levels */}
              {worked.levels?.map((lv, i) => {
                const y = toY(lv.price);
                const stroke = levelColor(lv.color);
                return (
                  <g key={i}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke={stroke}
                      strokeWidth="1.2"
                      strokeDasharray={lv.dashed ? '4 4' : undefined}
                      opacity="0.75"
                    />
                    <rect
                      x={width - padRight + 4}
                      y={y - 8}
                      width={padRight - 8}
                      height="16"
                      rx="4"
                      fill="#0C1220"
                      stroke={stroke}
                      strokeWidth="0.9"
                    />
                    <text
                      x={width - padRight + 9}
                      y={y + 3}
                      fill={stroke}
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {lv.price.toFixed(worked.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* Optional Trend EMA line */}
              {emaPath && (
                <path
                  d={emaPath}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.6"
                  opacity="0.85"
                />
              )}

              {/* Candlesticks */}
              {shownBars.map((bar, idx) => {
                const cx = toX(idx);
                const isBull = bar.close >= bar.open;
                const fill = isBull ? '#00C261' : '#F43F5E';
                const wickTop = toY(bar.high);
                const wickBot = toY(bar.low);
                const bodyTop = toY(Math.max(bar.open, bar.close));
                const bodyBot = toY(Math.min(bar.open, bar.close));
                const bodyH = Math.max(3, bodyBot - bodyTop);
                const isSelected = idx === Math.min(activeBarIdx, shownBars.length - 1);
                const isHighTag = bar.tagType === 'high' || bar.tagType === 'sweep' || bar.tagType === 'warn' || bar.tagType === 'tp';

                return (
                  <g
                    key={idx}
                    className="cursor-pointer"
                    onClick={() => setActiveBarIdx(idx)}
                    onMouseEnter={() => setActiveBarIdx(idx)}
                  >
                    {/* Hover/Active Column Highlight */}
                    {isSelected && (
                      <rect
                        x={cx - slotW * 0.45}
                        y={padTop - 8}
                        width={slotW * 0.9}
                        height={plotH + 14}
                        fill="rgba(212,175,55,0.08)"
                        stroke="rgba(212,175,55,0.35)"
                        strokeWidth="1"
                        rx="4"
                      />
                    )}

                    {/* Wick */}
                    <line
                      x1={cx}
                      y1={wickTop}
                      x2={cx}
                      y2={wickBot}
                      stroke={fill}
                      strokeWidth="1.6"
                    />

                    {/* Body */}
                    <rect
                      x={cx - barBodyW / 2}
                      y={bodyTop}
                      width={barBodyW}
                      height={bodyH}
                      fill={fill}
                      rx="2"
                      stroke={isSelected ? '#FFFFFF' : 'none'}
                      strokeWidth={isSelected ? '1.2' : '0'}
                    />

                    {/* Annotation Badge */}
                    {bar.tag && (() => {
                      const ts = tagStyle(bar.tagType);
                      const badgeW = Math.max(34, bar.tag.length * 6.2 + 10);
                      const by = isHighTag ? Math.max(4, wickTop - 21) : Math.min(height - padBottom - 16, wickBot + 6);
                      return (
                        <g>
                          <rect
                            x={cx - badgeW / 2}
                            y={by}
                            width={badgeW}
                            height="15"
                            rx="4"
                            fill={ts.bg}
                          />
                          <text
                            x={cx}
                            y={by + 10.5}
                            textAnchor="middle"
                            fill={ts.text}
                            fontSize="8.5"
                            fontWeight="800"
                            fontFamily="ui-monospace, SFMono-Regular, monospace"
                          >
                            {bar.tag}
                          </text>
                        </g>
                      );
                    })()}

                    {/* X-axis label */}
                    <text
                      x={cx}
                      y={height - 10}
                      textAnchor="middle"
                      fill={isSelected ? '#D4AF37' : '#64748B'}
                      fontSize="9.5"
                      fontWeight={isSelected ? '700' : '400'}
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                    >
                      {bar.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Interactive Selected-Candle Explanation Strip */}
          <div className="px-4 py-3.5 bg-[#0C1220] border-t border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#F3D36B] font-bold">
                  Candle {inspected.label} {inspected.tag ? `· ${inspected.tag}` : ''}
                </span>
                <span className="text-slate-400">
                  O <strong className="text-white">{inspected.open.toFixed(worked.decimals)}</strong>
                </span>
                <span className="text-slate-400">
                  H <strong className="text-white">{inspected.high.toFixed(worked.decimals)}</strong>
                </span>
                <span className="text-slate-400">
                  L <strong className="text-white">{inspected.low.toFixed(worked.decimals)}</strong>
                </span>
                <span className="text-slate-400">
                  C{' '}
                  <strong className={inspected.close >= inspected.open ? 'text-[#00C261]' : 'text-rose-400'}>
                    {inspected.close.toFixed(worked.decimals)}
                  </strong>
                </span>
              </div>
              <span className="text-slate-500">
                Body {inspectedBodyPips.toFixed(1)}p · Upper Wick {inspectedUpperWick.toFixed(1)}p · Lower Wick {inspectedLowerWick.toFixed(1)}p
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2">
              <BookOpen className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>{inspected.note}</span>
            </p>

            {/* Key Levels Legend */}
            {worked.levels && worked.levels.length > 0 && (
              <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono">
                {worked.levels.map((lv, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 text-slate-400">
                    <span
                      className="w-2.5 h-0.5 rounded-full inline-block"
                      style={{ backgroundColor: levelColor(lv.color) }}
                    />
                    <span>{lv.label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Worked Outcome & Trade Numbers Strip */}
          <div className="px-4 py-3 bg-[#070A11] border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <p className="text-slate-300">
              <strong className="font-mono text-[#00C261] mr-1.5">Result:</strong>
              {worked.outcomeSummary}
            </p>
            {worked.tradePlan && (
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono shrink-0">
                <span className="text-slate-400">
                  Lot <strong className="text-white">{worked.tradePlan.lotExample}</strong>
                </span>
                <span className="text-rose-400">Risk {worked.tradePlan.riskUsd}</span>
                <span className="text-[#00C261]">Target {worked.tradePlan.rewardUsd}</span>
                <span className="text-[#D4AF37] font-bold">R:R {worked.tradePlan.rr}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STRUCTURED STUDY DIAGRAM / FORMULA / TABLE FROM LESSON */}
      {activeTab === 'notes' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <h4 className="text-sm font-semibold text-white">{lesson.illustration.title}</h4>
            <span className="text-[11px] font-mono text-slate-400">{lesson.illustration.caption}</span>
          </div>
          <pre className="p-4 rounded-xl bg-[#0C1220] border border-slate-800/80 text-xs font-mono text-slate-200 whitespace-pre-wrap overflow-x-auto leading-relaxed">
            {lesson.illustration.content}
          </pre>
        </div>
      )}

      {/* TAB 3: REAL PAST CLOSED EXAMPLES (One-Shot Snapshot — Zero Live Ticking!) */}
      {activeTab === 'history' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#070A11] border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <h4 className="font-semibold text-white">
                Closed Historical Setups on {historyPair} (H1 · FXPesa Spread)
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Static snapshot of real closed trades generated by our rule set — including wins, breakevens, and stop-outs.
              </p>
            </div>
            {pastBacktest && pastBacktest.sampleTrades > 0 && (
              <div className="font-mono text-right">
                <span className="text-[#00C261] font-bold block">
                  {pastBacktest.tp1WinRatePct}% TP1+ Hit Rate
                </span>
                <span className="text-slate-400 text-[11px]">
                  {pastBacktest.sampleTrades} closed · Avg{' '}
                  {pastBacktest.netExpectancyR >= 0 ? '+' : ''}
                  {pastBacktest.netExpectancyR.toFixed(2)}R
                </span>
              </div>
            )}
          </div>

          {historyLoading ? (
            <div className="p-5 rounded-xl bg-[#0C1220] border border-slate-800 text-xs font-mono text-slate-400">
              Loading closed historical examples for {historyPair}...
            </div>
          ) : !pastBacktest || !pastBacktest.recentSignals || pastBacktest.recentSignals.length === 0 ? (
            <div className="p-5 rounded-xl bg-[#0C1220] border border-slate-800 text-xs font-mono text-slate-400">
              No closed setups qualified on {historyPair} in this historical window. Switch back to{' '}
              <strong className="text-[#D4AF37]">Worked Chart</strong> to walk through this lesson step by step.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {pastBacktest.recentSignals
                .slice(-9)
                .reverse()
                .map((sig, idx) => {
                  const badge = outcomeBadgeMeta(sig.outcome);
                  return (
                    <div
                      key={`${historyPair}-${sig.time}-${idx}`}
                      className="p-3 rounded-xl bg-[#0C1220] border border-slate-800 flex items-center justify-between gap-2 text-xs font-mono"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-bold ${
                              sig.direction === 'BUY' ? 'text-[#00C261]' : 'text-rose-400'
                            }`}
                          >
                            {sig.direction}
                          </span>
                          <span className="text-white">@ {sig.price.toFixed(specs.decimals)}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                          {formatDateInUserTz(sig.time * 1000)}{' '}
                          {formatTimeInUserTz(sig.time * 1000, false)}
                        </span>
                      </div>
                      <div className="text-right shrink-0 space-y-0.5">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span
                          className={`block text-[10px] font-semibold ${
                            sig.outcome === 'OPEN'
                              ? 'text-slate-400'
                              : sig.rMultiple >= 0
                              ? 'text-[#00C261]'
                              : 'text-rose-400'
                          }`}
                        >
                          {sig.outcome === 'OPEN'
                            ? 'Active'
                            : `${sig.rMultiple >= 0 ? '+' : ''}${sig.rMultiple.toFixed(2)}R`}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
