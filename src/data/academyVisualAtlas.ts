export type VisualAtlasCategory =
  | 'Structure'
  | 'Imbalance & Zones'
  | 'Liquidity & Traps'
  | 'Core Strategies'
  | 'Risk & News';

export interface AtlasCandle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  tag?: string;
  tagTone?: 'gold' | 'green' | 'red' | 'sky' | 'slate';
  note: string;
}

export interface AtlasLine {
  price: number;
  label: string;
  color: 'gold' | 'green' | 'red' | 'sky' | 'slate';
  dashed?: boolean;
  startIdx?: number;
}

export interface AtlasZone {
  top: number;
  bottom: number;
  startIdx: number;
  endIdx: number;
  label: string;
  color: 'gold' | 'green' | 'red' | 'sky';
}

export interface VisualConceptCardData {
  id: string;
  code: string;
  title: string;
  category: VisualAtlasCategory;
  difficulty: 'Beginner' | 'Intermediate';
  tagline: string;
  matchKeywords: string[];
  whatIsIt: string;
  whyItWorks: string;
  howItForms: string[];
  howItAppears: string[];
  whenAndWhere: {
    timeframes: string;
    sessions: string;
    location: string;
  };
  tradePlan: {
    entry: string;
    stopLoss: string;
    takeProfit: string;
    whenToWait: string;
  };
  topDownSteps?: {
    tf: string;
    role: string;
    lookFor: string;
  }[];
  realExample: {
    pair: string;
    timeframe: string;
    direction: 'BUY' | 'SELL';
    entry: string;
    sl: string;
    tp: string;
    rr: string;
    story: string;
  };
  beginnerMistake: string;
  proRule: string;
  bars: AtlasCandle[];
  lines: AtlasLine[];
  zones: AtlasZone[];
}

export const VISUAL_CONCEPT_ATLAS: VisualConceptCardData[] = [
  {
    id: 'bos',
    code: 'BOS',
    title: 'Break of Structure (BOS)',
    category: 'Structure',
    difficulty: 'Beginner',
    tagline: 'Confirms the current trend is healthy and continuing.',
    matchKeywords: ['bos', 'break of structure', 'structure', 'trend', 'higher high', 'lower low', 'continuation', 'market structure'],
    whatIsIt:
      'A Break of Structure (BOS) happens when price pushes past the previous swing high in an uptrend (or previous swing low in a downtrend) and closes its candle body beyond that level. It tells you big buyers (or sellers) are still in control.',
    whyItWorks:
      'Trends move in stair-steps: impulse, pullback, then another impulse breaking the old peak. When a candle closes beyond that old peak, institutions are proving they are willing to pay higher prices to keep pushing.',
    howItForms: [
      'Price forms a clear uptrend swing high (Point A), then pulls back to make a higher low (Point B).',
      'Buyers step back in with strong green candles moving back up toward Point A.',
      'A candle BODY closes firmly ABOVE Point A — that body close confirms Bullish BOS.',
      'After the break, wait for price to pull back into the discount zone before buying the next leg up.',
    ],
    howItAppears: [
      'Draw a straight horizontal line across the highest wick of the previous swing high (for uptrend) or lowest wick (for downtrend).',
      'A valid BOS requires a candle BODY close beyond the line — a wick that only pokes above and closes back inside is a Liquidity Sweep, NOT a BOS.',
      'In a bearish trend, BOS looks identical upside-down: candle closes below the prior swing low.',
    ],
    whenAndWhere: {
      timeframes: 'H4 & H1 to read the main trend; M15 to confirm entry continuation.',
      sessions: 'Most reliable during London and New York open volume (avoid thin late-night rollover).',
      location: 'Inside a clean stair-stepped trend — avoid labeling BOS inside messy sideways chop.',
    },
    tradePlan: {
      entry: 'Do NOT chase the breakout candle! Wait for price to pull back to the Order Block, Fair Value Gap, or 50%–61.8% area of the BOS leg.',
      stopLoss: 'Place SL slightly below the Higher Low (Point B) that launched the BOS move.',
      takeProfit: 'TP1 at the new swing high created by the BOS; TP2 at the next HTF liquidity pool or 1:2.5–1:3 R:R.',
      whenToWait: 'Wait if only a wick poked through the level, if ADX/volume is flat, or if a Tier-1 news release is within 15 minutes.',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'H1',
      direction: 'BUY',
      entry: '1.0842',
      sl: '1.0818',
      tp: '1.0914',
      rr: '1:3.0',
      story:
        'EUR/USD printed a swing high at 1.0858, pulled back to 1.0820, then closed an H1 body at 1.0871 confirming Bullish BOS. Entry was placed on the calm pullback to 1.0842 (~60% discount of the 1.0820–1.0875 impulse) with SL below 1.0820.',
    },
    beginnerMistake: 'Buying immediately on the giant green candle that broke the high — price pulls back and stops them out right before flying.',
    proRule: 'Treat BOS as a green light for direction, then buy the calm pullback into discount (or sell the pullback into premium).',
    bars: [
      { label: 'B1', open: 1.0810, high: 1.0832, low: 1.0806, close: 1.0828, note: 'Buyers push steadily upward forming the opening swing.' },
      { label: 'B2', open: 1.0828, high: 1.0858, low: 1.0825, close: 1.0852, tag: 'High A', tagTone: 'sky', note: 'Swing High A printed at 1.0858. Mark this horizontal level.' },
      { label: 'B3', open: 1.0852, high: 1.0854, low: 1.0834, close: 1.0838, note: 'Normal profit-taking pullback begins.' },
      { label: 'B4', open: 1.0838, high: 1.0840, low: 1.0820, close: 1.0828, tag: 'HL B', tagTone: 'green', note: 'Higher Low B holds at 1.0820 — buyers defend above 1.0806.' },
      { label: 'B5', open: 1.0828, high: 1.0854, low: 1.0826, close: 1.0850, note: 'Strong green candle drives back toward Swing High A.' },
      { label: 'B6', open: 1.0850, high: 1.0875, low: 1.0848, close: 1.0871, tag: 'BOS', tagTone: 'gold', note: 'Candle BODY closes firmly above 1.0858 — Bullish BOS confirmed!' },
      { label: 'B7', open: 1.0871, high: 1.0874, low: 1.0841, close: 1.0846, tag: 'ENTRY', tagTone: 'green', note: 'Calm pullback retests the broken area at 1.0842 — low-risk buy.' },
      { label: 'B8', open: 1.0846, high: 1.0882, low: 1.0844, close: 1.0878, note: 'Buyers resume trend cleanly in line with BOS.' },
      { label: 'B9', open: 1.0878, high: 1.0902, low: 1.0875, close: 1.0898, note: 'Expansion drives toward target liquidity.' },
      { label: 'B10', open: 1.0898, high: 1.0918, low: 1.0894, close: 1.0914, tag: 'TP', tagTone: 'green', note: 'Take Profit reached at 1.0914 (+72 pips, 1:3.0 R:R).' },
    ],
    lines: [
      { price: 1.0858, label: 'BOS Level (1.0858)', color: 'gold', dashed: true, startIdx: 1 },
      { price: 1.0842, label: 'Pullback Buy (1.0842)', color: 'green', startIdx: 6 },
      { price: 1.0818, label: 'SL (1.0818)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.0914, label: 'TP (1.0914)', color: 'green', dashed: true, startIdx: 7 },
    ],
    zones: [
      { top: 1.0858, bottom: 1.0838, startIdx: 5, endIdx: 7, label: 'Discount Retest Zone', color: 'gold' },
    ],
  },
  {
    id: 'choch',
    code: 'CHoCH',
    title: 'Change of Character (CHoCH)',
    category: 'Structure',
    difficulty: 'Beginner',
    tagline: 'Your earliest warning that a trend may be reversing.',
    matchKeywords: ['choch', 'change of character', 'reversal', 'shift', 'mss', 'market structure shift', 'structure'],
    whatIsIt:
      'A Change of Character (CHoCH) is the VERY FIRST time a trending market breaks structure in the opposite direction. In a downtrend, it occurs when price finally breaks and closes ABOVE the last Lower High that created the lowest low.',
    whyItWorks:
      'In a real downtrend, sellers protect every Lower High so price keeps falling. The moment buyers overpower sellers and close above that key Lower High, the old downtrend rule is broken — signaling a likely shift in control.',
    howItForms: [
      'Price is in a clear downtrend printing Lower Highs (LH) and Lower Lows (LL).',
      'Price dips into a strong Higher-Timeframe support zone or sweeps old lows for liquidity.',
      'Buyers surge up with momentum and close a candle BODY above the most recent Lower High.',
      'That FIRST opposite break is your CHoCH. Next, wait for a Higher Low pullback to confirm the new buyers are real.',
    ],
    howItAppears: [
      'On a downtrend chart, highlight the last Lower High RIGHT BEFORE the lowest low (not a random older peak).',
      'Wait for a full candle body close ABOVE that line — not a single spike wick.',
      'The strongest CHoCH leaves a clean green displacement candle and a small Fair Value Gap (FVG) behind.',
    ],
    whenAndWhere: {
      timeframes: 'Spot the wall on H4/H1, then drop to M15/M5 to catch the early CHoCH.',
      sessions: 'Highest probability at London Open (after sweeping Asian Low/High) or NY Open.',
      location: 'ONLY meaningful at an important HTF Support/Resistance zone or after a Liquidity Sweep. Random CHoCH in the middle of nowhere fails often.',
    },
    tradePlan: {
      entry: 'Enter on the FIRST pullback after CHoCH into the newly created Bullish Order Block or FVG (around 50%–70% retracement).',
      stopLoss: 'Place SL slightly below the new swing low that triggered the CHoCH reversal.',
      takeProfit: 'TP1 at the first opposing swing high; TP2 at the HTF range high or opposing liquidity pool.',
      whenToWait: 'Wait if CHoCH happened mid-range with NO HTF level, if there is no body close, or if price never pulls back cleanly.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '1.2664',
      sl: '1.2634',
      tp: '1.2754',
      rr: '1:3.0',
      story:
        'After falling all morning into H4 demand, GBP/USD swept 1.2640, then closed an M15 body above the last Lower High (1.2682) — printing Bullish CHoCH. Retest at 1.2664 held cleanly and rallied +90 pips.',
    },
    beginnerMistake: 'Calling every tiny 3-pip bounce a CHoCH in the middle of a strong trend — and fighting the HTF wave too early.',
    proRule: 'Always demand TWO ingredients together: HTF level or Liquidity Sweep FIRST, then the CHoCH body close.',
    bars: [
      { label: 'B1', open: 1.2718, high: 1.2722, low: 1.2695, close: 1.2698, note: 'Clear downtrend pushing lower with red momentum.' },
      { label: 'B2', open: 1.2698, high: 1.2704, low: 1.2670, close: 1.2674, tag: 'LL', tagTone: 'red', note: 'Previous Lower Low forms as sellers push down.' },
      { label: 'B3', open: 1.2674, high: 1.2682, low: 1.2672, close: 1.2678, tag: 'Last LH', tagTone: 'sky', note: 'KEY LEVEL: Last Lower High at 1.2682 before the lowest drop.' },
      { label: 'B4', open: 1.2678, high: 1.2680, low: 1.2638, close: 1.2644, tag: 'Sweep Low', tagTone: 'red', note: 'Final dip taps H4 Demand & sweeps stops at 1.2638.' },
      { label: 'B5', open: 1.2644, high: 1.2678, low: 1.2642, close: 1.2674, note: 'Sudden strong green rejection signals buyers stepped in!' },
      { label: 'B6', open: 1.2674, high: 1.2702, low: 1.2671, close: 1.2698, tag: 'CHoCH', tagTone: 'gold', note: 'Body closes firmly ABOVE 1.2682 — FIRST trend reversal sign (CHoCH)!' },
      { label: 'B7', open: 1.2698, high: 1.2700, low: 1.2662, close: 1.2669, tag: 'ENTRY', tagTone: 'green', note: 'Pullback dips neatly into the 1.2664 demand/FVG — buy entry.' },
      { label: 'B8', open: 1.2669, high: 1.2715, low: 1.2667, close: 1.2712, note: 'Higher Low confirmed — new uptrend expands swiftly.' },
      { label: 'B9', open: 1.2712, high: 1.2738, low: 1.2708, close: 1.2734, note: 'Momentum accelerates through old supply.' },
      { label: 'B10', open: 1.2734, high: 1.2758, low: 1.2730, close: 1.2754, tag: 'TP', tagTone: 'green', note: 'Target hit at 1.2754 (+90 pips, 1:3.0 R:R).' },
    ],
    lines: [
      { price: 1.2682, label: 'CHoCH Line · Last LH (1.2682)', color: 'gold', dashed: true, startIdx: 2 },
      { price: 1.2664, label: 'Retest Buy (1.2664)', color: 'green', startIdx: 6 },
      { price: 1.2634, label: 'SL (1.2634)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.2754, label: 'TP (1.2754)', color: 'green', dashed: true, startIdx: 7 },
    ],
    zones: [
      { top: 1.2672, bottom: 1.2654, startIdx: 5, endIdx: 7, label: 'CHoCH Pullback Zone', color: 'sky' },
      { top: 1.2648, bottom: 1.2636, startIdx: 3, endIdx: 6, label: 'HTF Demand', color: 'green' },
    ],
  },
  {
    id: 'fvg',
    code: 'FVG',
    title: 'Fair Value Gap (FVG)',
    category: 'Imbalance & Zones',
    difficulty: 'Beginner',
    tagline: 'A 3-candle price imbalance that acts like a magnet.',
    matchKeywords: ['fvg', 'fair value gap', 'imbalance', 'inefficiency', 'consequent encroachment', 'c.e.', 'gap', 'ict'],
    whatIsIt:
      'A Fair Value Gap (FVG) is a 3-candle pattern where the middle candle moves so fast that Candle 1 and Candle 3 do not overlap at all. That empty gap represents unfilled orders — price often returns later to fill it before continuing.',
    whyItWorks:
      'When institutions drop massive buy orders at once, price shoots up skipping normal price levels. Because there weren’t enough sellers on the way up, algorithms often pull price back to the gap to rebalance orders before moving higher.',
    howItForms: [
      'Candle 1 prints normally (mark its HIGH wick for a bullish FVG).',
      'Candle 2 explodes upward with a large green body (called Displacement).',
      'Candle 3 prints higher, leaving its LOW wick ABOVE Candle 1’s HIGH wick.',
      'The empty space between Candle 1 High and Candle 3 Low is your FVG box. Its exact 50% midpoint is called Consequent Encroachment (C.E.).',
    ],
    howItAppears: [
      'Use the TradingView Rectangle tool to connect Candle 1 High to Candle 3 Low (inverse for bearish: Candle 1 Low down to Candle 3 High).',
      'If Candle 1 and Candle 3 wicks touch or overlap even slightly, there is NO FVG.',
      'High-quality FVGs occur alongside a BOS or CHoCH — not during flat sideways ranges.',
    ],
    whenAndWhere: {
      timeframes: 'H1/M15 for crisp intraday trades; H4/D1 for swing magnets.',
      sessions: 'Strongest when formed during London Open or NY Open expansion candles.',
      location: 'Inside the Discount half (<50%) of an uptrend move, or Premium half (>50%) of a downtrend move.',
    },
    tradePlan: {
      entry: 'Place a Limit order at the FVG upper edge or 50% midpoint (C.E.) — or wait for a rejection wick inside the gap on M5.',
      stopLoss: 'Place SL slightly below Candle 1 Low (or safely outside the full Order Block underneath the gap).',
      takeProfit: 'TP1 at the swing high created by Candle 3; TP2 at the next opposing liquidity pool.',
      whenToWait: 'Wait if the gap already got filled once, if a candle CLOSES cleanly all the way through it (that flips it into an IFVG!), or during high-impact news spikes.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '1.2832',
      sl: '1.2804',
      tp: '1.2916',
      rr: '1:3.0',
      story:
        'Candle 1 High sat at 1.2820; Candle 2 exploded +35 pips; Candle 3 Low held at 1.2845 — creating a 25-pip Bullish FVG. Price dipped directly to the 50% midpoint (1.28325), rejected hard, and ran +84 pips.',
    },
    beginnerMistake: 'Trading every tiny 2-pip FVG against the main trend — tiny gaps get sliced straight through.',
    proRule: 'Only trade FVGs that ALSO broke structure (BOS/CHoCH) and sit in Discount (for buys) or Premium (for sells).',
    bars: [
      { label: 'B1', open: 1.2798, high: 1.2815, low: 1.2794, close: 1.2810, note: 'Calm base before displacement wave.' },
      { label: 'C1', open: 1.2810, high: 1.2820, low: 1.2804, close: 1.2818, tag: 'C1 High', tagTone: 'sky', note: 'CANDLE 1: Mark its upper wick at 1.2820.' },
      { label: 'C2', open: 1.2818, high: 1.2856, low: 1.2816, close: 1.2853, tag: 'DISP', tagTone: 'gold', note: 'CANDLE 2: Huge displacement candle creates the imbalance!' },
      { label: 'C3', open: 1.2853, high: 1.2866, low: 1.2845, close: 1.2861, tag: 'C3 Low', tagTone: 'sky', note: 'CANDLE 3: Low stays at 1.2845. Gap 1.2820–1.2845 = FVG!' },
      { label: 'B5', open: 1.2861, high: 1.2864, low: 1.2848, close: 1.2850, note: 'Price drifts calmly back down toward the unfilled gap.' },
      { label: 'B6', open: 1.2850, high: 1.2852, low: 1.2831, close: 1.2844, tag: '50% C.E.', tagTone: 'green', note: 'Wick taps exact 50% midpoint (1.2832) & rejects cleanly!' },
      { label: 'B7', open: 1.2844, high: 1.2874, low: 1.2842, close: 1.2871, note: 'Strong green bar confirms institutional bids absorbed the gap.' },
      { label: 'B8', open: 1.2871, high: 1.2894, low: 1.2868, close: 1.2890, note: 'Trend continues cleanly upward.' },
      { label: 'B9', open: 1.2890, high: 1.2919, low: 1.2886, close: 1.2916, tag: 'TP', tagTone: 'green', note: 'Target reached at 1.2916 (+84 pips, 1:3.0 R:R).' },
    ],
    lines: [
      { price: 1.28325, label: '50% C.E. Buy (1.2832)', color: 'gold', startIdx: 2 },
      { price: 1.2804, label: 'SL (1.2804)', color: 'red', dashed: true, startIdx: 1 },
      { price: 1.2916, label: 'TP (1.2916)', color: 'green', dashed: true, startIdx: 6 },
    ],
    zones: [
      { top: 1.2845, bottom: 1.2820, startIdx: 1, endIdx: 8, label: 'Bullish FVG (1.2820–1.2845)', color: 'sky' },
    ],
  },
  {
    id: 'liquidity-sweep',
    code: 'SWEEP',
    title: 'Liquidity Engineering & Sweep',
    category: 'Liquidity & Traps',
    difficulty: 'Beginner',
    tagline: 'Why stop-losses get tagged right before the real move.',
    matchKeywords: ['liquidity', 'sweep', 'stop hunt', 'engineering', 'equal highs', 'equal lows', 'eqh', 'eql', 'inducement', 'manipulation', 'asian high', 'asian low'],
    whatIsIt:
      'Liquidity Engineering is when price builds obvious "safe" Equal Highs (BSL) or Equal Lows (SSL) where beginners park stop-losses and breakout orders. A Liquidity Sweep happens when price briefly spikes past those levels to trigger those orders, then violently snaps back the opposite way.',
    whyItWorks:
      'Giant banks cannot fill huge buy positions at market without pushing price against themselves. By dipping briefly below obvious lows, they trigger retail sell-stops and panic sellers — giving the bank cheap sell orders to buy against!',
    howItForms: [
      'Price bounces cleanly off the same high (or low) 2–3 times, engineering obvious Equal Highs (BSL) or Equal Lows (SSL).',
      'Retail traders place Stop-Losses right beyond that line (and breakout traders place Buy/Sell Stops there).',
      'A fast manipulation spike wicks ABOVE the Equal Highs (or BELOW the Equal Lows) grabbing all those orders.',
      'Crucial clue: The candle FAILS to hold outside and snaps straight back INSIDE with a long wick + opposite close!',
    ],
    howItAppears: [
      'Look for a flat shelf of 2+ matching tops (Buy-Side Liquidity / BSL) or matching bottoms (Sell-Side Liquidity / SSL).',
      'Also watch Asian Session High/Low, Previous Day High/Low (PDH/PDL), and clean trendlines.',
      'A true sweep prints a sharp poke-and-reject wick followed quickly by an opposing displacement candle.',
    ],
    whenAndWhere: {
      timeframes: 'Mark BSL/SSL pools on D1/H4/H1; verify the sharp reclaim close on M15/M5.',
      sessions: 'Classic playbook: Asian session builds the range → London Open sweeps one side → NY continues the real direction.',
      location: 'Right at Previous Day High/Low, Asian High/Low, Equal Highs/Lows, or clean retail support/resistance shelves.',
    },
    tradePlan: {
      entry: 'NEVER blindly sell/buy while price is spiking! Wait for a candle to CLOSE back inside the range AND print an LTF CHoCH or FVG.',
      stopLoss: 'Place SL safely just beyond the tip of the sweep wick (plus broker spread cushion).',
      takeProfit: 'Target the OPPOSITE liquidity pool (e.g., after sweeping Asian High, target Asian Low).',
      whenToWait: 'Wait if the candle closes its full body cleanly BEYOND the level with follow-through — that is a real breakout/BOS, not a sweep!',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'M15',
      direction: 'SELL',
      entry: '1.0894',
      sl: '1.0916',
      tp: '1.0830',
      rr: '1:2.9',
      story:
        'Asian session built Equal Highs (BSL) at 1.0899. At London Open, a fast spike wicked to 1.0912 trapping breakout buyers, closed back inside at 1.0891, and broke M15 structure downward — dropping -64 pips straight to Asian Low.',
    },
    beginnerMistake: 'Entering a breakout BUY right above Equal Highs — literally providing exit liquidity to the bank selling into you.',
    proRule: 'Ask: "Whose stop-losses just got hit?" If you see a wick sweep + close back inside, trade WITH the reclaim toward the opposite pool.',
    bars: [
      { label: 'B1', open: 1.0868, high: 1.0899, low: 1.0864, close: 1.0890, note: 'First touch sets ceiling at 1.0899.' },
      { label: 'B2', open: 1.0890, high: 1.0893, low: 1.0870, close: 1.0875, note: 'Price pulls back; retail notices resistance.' },
      { label: 'B3', open: 1.0875, high: 1.0899, low: 1.0872, close: 1.0891, tag: 'EQH / BSL', tagTone: 'sky', note: 'Equal Highs engineered! Buy stops stack above 1.0899.' },
      { label: 'B4', open: 1.0891, high: 1.0894, low: 1.0865, close: 1.0872, note: 'Second dip builds more confidence in the ceiling.' },
      { label: 'B5', open: 1.0872, high: 1.0912, low: 1.0870, close: 1.0891, tag: 'SWEEP', tagTone: 'red', note: 'MANIPULATION: Fast spike grabs stops at 1.0912, closes BACK BELOW 1.0899!' },
      { label: 'B6', open: 1.0891, high: 1.0896, low: 1.0878, close: 1.0881, tag: 'ENTRY', tagTone: 'gold', note: 'Reclaim confirmed! Enter SELL at 1.0894 on weak bounce with SL above 1.0912.' },
      { label: 'B7', open: 1.0881, high: 1.0883, low: 1.0856, close: 1.0859, note: 'Trapped breakout buyers panic-sell, fueling drop.' },
      { label: 'B8', open: 1.0859, high: 1.0864, low: 1.0840, close: 1.0843, note: 'Clean bearish expansion toward Asian Low.' },
      { label: 'B9', open: 1.0843, high: 1.0847, low: 1.0828, close: 1.0830, tag: 'TP / SSL', tagTone: 'green', note: 'Opposing Sell-Side Liquidity swept at 1.0830 (+64 pips).' },
    ],
    lines: [
      { price: 1.0899, label: 'Equal Highs · BSL (1.0899)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.0916, label: 'SL Above Wick (1.0916)', color: 'red', dashed: true, startIdx: 4 },
      { price: 1.0894, label: 'Sell Entry (1.0894)', color: 'gold', startIdx: 5 },
      { price: 1.0830, label: 'TP · Opposing SSL (1.0830)', color: 'green', dashed: true, startIdx: 6 },
    ],
    zones: [
      { top: 1.0912, bottom: 1.0899, startIdx: 2, endIdx: 5, label: 'Liquidity Sweep Pool', color: 'red' },
    ],
  },
  {
    id: 'order-block',
    code: 'OB',
    title: 'Order Block (OB)',
    category: 'Imbalance & Zones',
    difficulty: 'Beginner',
    tagline: 'The last opposing candle where big players built their orders.',
    matchKeywords: ['order block', 'ob', 'institutional footprint', 'supply', 'demand', 'mitigation'],
    whatIsIt:
      'A Bullish Order Block is the last down (red) candle right before a huge upward move that breaks structure. A Bearish Order Block is the last up (green) candle before a sharp sell-off. It marks where big money finished loading positions.',
    whyItWorks:
      'Institutions often leave part of their positions underwater or unfilled when launching a massive impulse. When price pulls back to that exact candle’s zone, they defend it and reload — launching the next wave.',
    howItForms: [
      'A small down-close (red) candle forms near support or after a liquidity sweep.',
      'Immediately after, a strong chain of green candles explodes upward leaving an FVG.',
      'That impulse breaks a prior swing high (BOS or CHoCH).',
      'Highlight the body (or full candle) of that final red candle — that is your unmitigated Bullish Order Block.',
    ],
    howItAppears: [
      'Always look backwards from a sharp BOS/CHoCH impulse to find the LAST opposite-colored candle at the base.',
      'A valid OB is UNTESTED (fresh). Once price taps it and reacts, it becomes weaker on second/third visits.',
      'Best OBs sit right next to an FVG and directly below Discount (50%).',
    ],
    whenAndWhere: {
      timeframes: 'H4/H1 OBs define strong swing walls; M15 OBs refine tight sniper entries.',
      sessions: 'Highest probability when retested during London or NY active volume.',
      location: 'At the origin of a displacement leg that swept liquidity or broke structure.',
    },
    tradePlan: {
      entry: 'Limit order at the OB open price (top edge of Bullish OB) or wait for M5 rejection candle inside the block.',
      stopLoss: 'Place SL slightly below the OB low wick (giving 1–2 pips spread cushion).',
      takeProfit: 'TP1 at the swing high that launched the impulse; TP2 at the next opposing OB or liquidity pool.',
      whenToWait: 'Wait if the OB did NOT break structure, has already been tapped multiple times, or sits inside a tight news window.',
    },
    realExample: {
      pair: 'XAU/USD',
      timeframe: 'H1',
      direction: 'BUY',
      entry: '2642.00',
      sl: '2635.50',
      tp: '2661.50',
      rr: '1:3.0',
      story:
        'Gold printed a final red H1 candle (2636–2642) right after sweeping a low, then surged +21 points to 2657 breaking H1 structure with a real FVG. First calm retest into 2642.00 launched +19.5 points.',
    },
    beginnerMistake: 'Marking every single red candle on the chart as an Order Block — most random candles mean nothing.',
    proRule: 'An Order Block only counts if it CAUSED a real BOS/CHoCH displacement and hasn’t been tapped yet.',
    bars: [
      { label: 'B1', open: 2648, high: 2649, low: 2641, close: 2642, note: 'Price drifts softly downward into demand.' },
      { label: 'OB', open: 2642, high: 2642, low: 2636, close: 2638, tag: 'Bull OB', tagTone: 'gold', note: 'LAST RED CANDLE before explosive move — mark 2636–2642!' },
      { label: 'B3', open: 2638, high: 2650, low: 2637, close: 2649, note: 'Sharp green displacement erupts right out of the OB.' },
      { label: 'B4', open: 2649, high: 2657, low: 2648, close: 2656, tag: 'BOS', tagTone: 'sky', note: 'Breaks prior H1 high — proves this OB is institutional!' },
      { label: 'B5', open: 2656, high: 2658, low: 2649, close: 2650, note: 'Calm retracement heads back toward the fresh Order Block.' },
      { label: 'B6', open: 2650, high: 2651, low: 2641, close: 2646, tag: 'ENTRY', tagTone: 'green', note: 'First fresh tap into 2642 OB triggers buy orders cleanly!' },
      { label: 'B7', open: 2646, high: 2654, low: 2645, close: 2653, note: 'Immediate bullish defense confirms buyers held the block.' },
      { label: 'B8', open: 2653, high: 2659, low: 2652, close: 2658, note: 'Momentum runs smoothly through prior high.' },
      { label: 'B9', open: 2658, high: 2663, low: 2657, close: 2661.5, tag: 'TP', tagTone: 'green', note: 'Take Profit filled at 2661.5 (+19.5 pts, 1:3.0 R:R).' },
    ],
    lines: [
      { price: 2642, label: 'OB Mitigation Buy (2642)', color: 'green', startIdx: 1 },
      { price: 2635.5, label: 'SL Below OB (2635.5)', color: 'red', dashed: true, startIdx: 1 },
      { price: 2661.5, label: 'TP (2661.5)', color: 'green', dashed: true, startIdx: 6 },
    ],
    zones: [
      { top: 2642, bottom: 2636, startIdx: 1, endIdx: 8, label: 'Unmitigated Bullish OB', color: 'gold' },
    ],
  },
  {
    id: 'top-down',
    code: 'HTF→LTF',
    title: 'Top-Down Strategy (Multi-Timeframe)',
    category: 'Core Strategies',
    difficulty: 'Beginner',
    tagline: 'Read the big map first, then zoom in for sniper risk.',
    matchKeywords: ['top down', 'top-down', 'multi-timeframe', 'mtf', 'htf', 'ltf', 'higher timeframe', 'lower timeframe', 'alignment', 'bias'],
    whatIsIt:
      'Top-Down Analysis means reading the market from the BIG picture (Daily / H4) down to the small execution picture (M15 / M5). You never trade against the big river just because of a tiny ripple on M5.',
    whyItWorks:
      'Higher timeframes show where banks are really steering the market, while lower timeframes let you enter with a tiny, high-precision Stop Loss. Combining both gives you high win rate AND big Reward-to-Risk.',
    howItForms: [
      'Step 1 (D1 / H4): Check overall trend (HH/HL = Bullish, LH/LL = Bearish) and mark major walls + liquidity.',
      'Step 2 (H1): Wait for price to enter your HTF zone (Discount OB, FVG, or sweep of a key high/low).',
      'Step 3 (M15): Watch for confirmation — a Liquidity Sweep followed by an M15 CHoCH in the HTF direction.',
      'Step 4 (M15 / M5): Enter the pullback into the M15 FVG/OB with SL tucked behind the sweep low.',
    ],
    howItAppears: [
      'All three timeframes must tell the SAME story (e.g., H4 Bullish → H1 pulls into Discount → M15 flips Bullish via CHoCH).',
      'If H4 is strongly Bullish and M15 prints a bearish move, treat M15 simply as the PULLBACK — not an automatic sell!',
    ],
    whenAndWhere: {
      timeframes: 'Classic Swing-to-Intraday trio: D1/H4 (Bias) → H1 (Zone) → M15/M5 (Entry).',
      sessions: 'Review D1/H4 BEFORE London Open; execute M15 triggers during London or NY active windows.',
      location: 'Only drop to M15 when price actually arrives inside your pre-marked H4/H1 level.',
    },
    tradePlan: {
      entry: 'Only trigger on M15/M5 AFTER price taps the H4/H1 zone AND closes a CHoCH in the HTF direction.',
      stopLoss: 'Tight LTF stop loss tucked beyond the M15 reversal low/high — NOT a huge H4 stop!',
      takeProfit: 'TP1 at the nearest M15/H1 opposing swing; TP2 held toward the H4 external swing high/low.',
      whenToWait: 'Wait when H4 is stuck in choppy range, when price is in the middle between HTF zones, or when H4 and H1 completely disagree.',
    },
    topDownSteps: [
      { tf: '1. Daily / H4', role: 'Big Map (Bias)', lookFor: 'Trend direction, external BSL/SSL targets & major OB/Demand walls.' },
      { tf: '2. H1', role: 'Setup Zone (Where)', lookFor: 'Price pulling back into Discount (<50%), FVG, or sweeping Asian/PDL.' },
      { tf: '3. M15 / M5', role: 'Trigger (When)', lookFor: 'Clean sweep + CHoCH body close → enter pullback FVG with tight SL.' },
    ],
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'H4 → H1 → M15',
      direction: 'BUY',
      entry: '1.0840',
      sl: '1.0822',
      tp: '1.0912',
      rr: '1:4.0',
      story:
        'H4 was strongly bullish targeting 1.0920. Instead of buying randomly at 1.0880, we waited for H1 to pull down into the 1.0830–1.0845 Discount zone, dropped to M15, caught the CHoCH + FVG at 1.0840 with an 18-pip SL, and front-ran the 1.0920 high at 1.0912 (+72 pips).',
    },
    beginnerMistake: 'Staring only at the M1/M5 chart without ever zooming out — getting repeatedly trapped by normal H4 pullbacks.',
    proRule: 'H4/H1 gives you WHERE to look; M15/M5 only gives you WHEN to click.',
    bars: [
      { label: 'HTF1', open: 1.0858, high: 1.0862, low: 1.0840, close: 1.0842, note: 'H1 pullback drifts down toward H4 Demand zone.' },
      { label: 'HTF2', open: 1.0842, high: 1.0845, low: 1.0828, close: 1.0832, note: 'Price finally enters our pre-marked H4/H1 Discount box!' },
      { label: 'L1', open: 1.0832, high: 1.0846, low: 1.0829, close: 1.0842, tag: 'M15 LH', tagTone: 'sky', note: 'Zoom into M15: mark the last Lower High (1.0846).' },
      { label: 'L2', open: 1.0842, high: 1.0844, low: 1.0823, close: 1.0828, tag: 'Sweep', tagTone: 'red', note: 'M15 sweeps into H4 demand floor at 1.0823.' },
      { label: 'L3', open: 1.0828, high: 1.0856, low: 1.0826, close: 1.0853, tag: 'CHoCH', tagTone: 'gold', note: 'M15 CHoCH aligns with H4 Bullish bias! Green light!' },
      { label: 'L4', open: 1.0853, high: 1.0855, low: 1.0839, close: 1.0842, tag: 'ENTRY', tagTone: 'green', note: 'Tight M15 FVG entry at 1.0840 (tiny 18-pip SL vs H4 target!).' },
      { label: 'L5', open: 1.0842, high: 1.0872, low: 1.0840, close: 1.0868, note: 'LTF and HTF buyers push together in harmony.' },
      { label: 'L6', open: 1.0868, high: 1.0894, low: 1.0865, close: 1.0891, note: 'Smooth trend continuation.' },
      { label: 'L7', open: 1.0891, high: 1.0915, low: 1.0888, close: 1.0912, tag: 'HTF TP', tagTone: 'green', note: 'H4 target reached at 1.0912 (+72 pips = 1:4.0 R:R).' },
    ],
    lines: [
      { price: 1.0846, label: 'M15 CHoCH (1.0846)', color: 'gold', dashed: true, startIdx: 2 },
      { price: 1.0840, label: 'Sniper Buy (1.0840)', color: 'green', startIdx: 5 },
      { price: 1.0822, label: 'Tight SL (1.0822)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.0912, label: 'H4 TP (1.0912)', color: 'green', dashed: true, startIdx: 6 },
    ],
    zones: [
      { top: 1.0845, bottom: 1.0822, startIdx: 0, endIdx: 8, label: 'H4/H1 Demand Zone', color: 'sky' },
    ],
  },
  {
    id: 'orb',
    code: 'ORB',
    title: 'Opening Range Breakout (ORB)',
    category: 'Core Strategies',
    difficulty: 'Beginner',
    tagline: 'Capture the explosive first directional push of London or NY.',
    matchKeywords: ['orb', 'opening range', 'opening range breakout', 'breakout', 'session open', 'london open', 'ny open', 'range breakout'],
    whatIsIt:
      'Opening Range Breakout (ORB) marks the High (ORH) and Low (ORL) of the very first 15 or 30 minutes when a major session opens (London or New York). When price breaks cleanly outside and retests, it often trends hard for hours.',
    whyItWorks:
      'At session open, institutional desks fight to balance overnight orders, creating a tight box. The moment one side wins and breaks out with volume, trapped opposite traders cover — fueling a clean directional trend.',
    howItForms: [
      'Wait for the first 15m (or 30m) candle after London Open or New York Equity Open (e.g., 14:30 UTC / 09:30 ET for US30 & NAS100) to close.',
      'Draw two horizontal lines: ORH (Opening Range High) and ORL (Opening Range Low).',
      'Wait patiently for a M5/M15 candle BODY to close cleanly outside the box.',
      'Enter on the calm Break-and-Retest back to the broken edge (ORH for buys, ORL for sells).',
    ],
    howItAppears: [
      'A tight horizontal box hugging the first 1–2 candles of the session.',
      'Best ORB boxes are compact (not huge 80-pip spikes that already used up the day’s energy!).',
      'Avoid fakeouts: demand a body close outside the box + holding the retest line.',
    ],
    whenAndWhere: {
      timeframes: 'Mark range on M15 (or M30); confirm break & retest on M5.',
      sessions: 'Prime instruments: US30 / NAS100 at NY Open (09:30 ET); GBP/USD & GER40 at London Open (08:00 UK).',
      location: 'Clean tight box aligned with the H1/H4 trend bias — skip if high-impact news hits inside the opening 15m.',
    },
    tradePlan: {
      entry: 'Enter BUY on a clean break + retest rejection at ORH (or SELL at ORL). Confirm the retest candle closes back in breakout direction.',
      stopLoss: 'Place SL near the midpoint (50%) of the Opening Range box — or beyond the opposite edge for wider safety.',
      takeProfit: 'TP1 at 1× the height of the box; TP2 at 2× the height of the box or the nearest HTF liquidity level.',
      whenToWait: 'Wait if the opening box is abnormally huge (news spike), if price chops back-and-forth across both sides, or if there is no retest confirmation.',
    },
    realExample: {
      pair: 'NAS100',
      timeframe: 'M5',
      direction: 'BUY',
      entry: '20,145',
      sl: '20,105',
      tp: '20,245',
      rr: '1:2.5',
      story:
        'First 15m NY Equity candle ranged 20,095–20,140 (45 pts). Next M5 candle closed firmly at 20,165, dipped calmly to retest 20,145 (holding ORH as support), and expanded +100 pts.',
    },
    beginnerMistake: 'Entering blindly on the very first wick poking out of the box before the candle closes — getting trapped inside the range!',
    proRule: 'Range first → Body close outside → Calm retest → Enter. Never chase an oversized opening candle.',
    bars: [
      { label: 'OR1', open: 20108, high: 20136, low: 20095, close: 20128, note: 'First 5m opening battle defines initial bounds.' },
      { label: 'OR2', open: 20128, high: 20140, low: 20106, close: 20118, tag: 'ORH/ORL', tagTone: 'sky', note: '15m Opening Range complete: ORH 20,140 / ORL 20,095 (45 pts).' },
      { label: 'OR3', open: 20118, high: 20135, low: 20110, close: 20132, note: 'Energy compresses tightly inside the box.' },
      { label: 'B4', open: 20132, high: 20168, low: 20130, close: 20165, tag: 'BREAK', tagTone: 'gold', note: 'Strong M5 BODY closes cleanly above ORH (20,140)!' },
      { label: 'B5', open: 20165, high: 20168, low: 20142, close: 20150, tag: 'RETEST', tagTone: 'green', note: 'Calm retest holds old ceiling (20,145) as new floor — ENTRY!' },
      { label: 'B6', open: 20150, high: 20188, low: 20148, close: 20184, note: 'Buyers take full control after successful retest.' },
      { label: 'B7', open: 20184, high: 20215, low: 20180, close: 20210, note: '1× range height milestone cleared.' },
      { label: 'B8', open: 20210, high: 20248, low: 20206, close: 20245, tag: 'TP', tagTone: 'green', note: 'Target hit at 20,245 (+100 pts, 1:2.5 R:R).' },
    ],
    lines: [
      { price: 20140, label: 'ORH Breakout / Retest (20,140)', color: 'gold', dashed: true, startIdx: 0 },
      { price: 20095, label: 'ORL (20,095)', color: 'slate', dashed: true, startIdx: 0 },
      { price: 20105, label: 'SL (20,105)', color: 'red', dashed: true, startIdx: 4 },
      { price: 20245, label: 'TP (20,245)', color: 'green', dashed: true, startIdx: 5 },
    ],
    zones: [
      { top: 20140, bottom: 20095, startIdx: 0, endIdx: 2, label: '15m Opening Range Box', color: 'sky' },
    ],
  },
  {
    id: 'breaker-ifvg',
    code: 'IFVG',
    title: 'Breaker Block & Inversion FVG',
    category: 'Core Strategies',
    difficulty: 'Intermediate',
    tagline: 'When a zone fails cleanly, flip sides and ride the trap.',
    matchKeywords: ['breaker', 'ifvg', 'inversion', 'failed order block', 'polarity', 'flip'],
    whatIsIt:
      'When a Bullish Order Block or FVG gets sliced straight through with a strong bearish candle close, buyers trapped there rush to break even when price returns. That failed zone flips polarity into a Bearish Breaker / Inversion FVG (IFVG).',
    whyItWorks:
      'Trapped traders pray for "just let price get back to my entry so I can close at $0 loss." When price returns to that exact zone, their panic exits push price right back down in the new direction.',
    howItForms: [
      'A clear Bullish FVG or Order Block initially acts as support.',
      'Instead of bouncing, a powerful red displacement candle closes its BODY right THROUGH the zone.',
      'Do NOT keep trying to buy the dead zone — flip it to RESISTANCE (Bearish IFVG / Breaker).',
      'Wait for price to bounce softly back up into the broken zone and sell the rejection.',
    ],
    howItAppears: [
      'Old green/sky support box sliced cleanly downward by a full red candle body (and vice versa for bullish IFVG).',
      'Look for a clear wick rejection or small bearish engulfing candle on the retest.',
    ],
    whenAndWhere: {
      timeframes: 'M15 / H1 intraday reversals and continuations.',
      sessions: 'Frequent during London/NY session shifts after a failed fakeout push.',
      location: 'Directly after a major HTF Liquidity Sweep or failed breakout high/low.',
    },
    tradePlan: {
      entry: 'Sell the retest back into the underside / midpoint of the failed FVG/OB once rejection forms.',
      stopLoss: 'Place SL slightly above the top edge of the failed zone (plus spread buffer).',
      takeProfit: 'Target the next unmitigated opposing low / Sell-Side Liquidity pool.',
      whenToWait: 'Wait if price drifted slowly through the zone without displacement, or if it already broke back above it.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'M15',
      direction: 'SELL',
      entry: '1.2740',
      sl: '1.2762',
      tp: '1.2676',
      rr: '1:2.9',
      story:
        'A Bullish FVG (1.2732–1.2748) failed when London sellers closed an M15 body at 1.2714. On the first bounce back into 1.2740, trapped buyers exited, turning the zone into resistance and dropping -64 pips.',
    },
    beginnerMistake: 'Stubbornly re-buying a zone that just got violently broken — trying to prove your first bias was right.',
    proRule: 'When the market disproves a zone with a body close, stop defending it — flip polarity and trade the IFVG.',
    bars: [
      { label: 'B1', open: 1.2720, high: 1.2732, low: 1.2716, close: 1.2730, note: 'Initial rally creates a Bullish FVG box.' },
      { label: 'B2', open: 1.2730, high: 1.2756, low: 1.2728, close: 1.2754, note: 'Fast jump leaves old gap (1.2732–1.2748).' },
      { label: 'B3', open: 1.2754, high: 1.2766, low: 1.2748, close: 1.2762, tag: 'Old High', tagTone: 'sky', note: 'Buyers assume old gap will hold as support.' },
      { label: 'B4', open: 1.2762, high: 1.2764, low: 1.2710, close: 1.2714, tag: 'INVERT', tagTone: 'red', note: 'BIG RED BODY slices cleanly BELOW 1.2732 — zone flips to IFVG resistance!' },
      { label: 'B5', open: 1.2714, high: 1.2744, low: 1.2712, close: 1.2736, tag: 'ENTRY', tagTone: 'gold', note: 'Bounce taps 1.2740 underside — trapped buyers exit, SELL!' },
      { label: 'B6', open: 1.2736, high: 1.2738, low: 1.2702, close: 1.2706, note: 'Sharp rejection confirms flipped polarity.' },
      { label: 'B7', open: 1.2706, high: 1.2710, low: 1.2686, close: 1.2689, note: 'Clean continuation lower.' },
      { label: 'B8', open: 1.2689, high: 1.2693, low: 1.2673, close: 1.2676, tag: 'TP', tagTone: 'green', note: 'Target filled at 1.2676 (+64 pips, 1:2.9 R:R).' },
    ],
    lines: [
      { price: 1.2740, label: 'IFVG Sell Retest (1.2740)', color: 'gold', startIdx: 4 },
      { price: 1.2762, label: 'SL (1.2762)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.2676, label: 'TP (1.2676)', color: 'green', dashed: true, startIdx: 5 },
    ],
    zones: [
      { top: 1.2748, bottom: 1.2732, startIdx: 0, endIdx: 7, label: 'Failed FVG → Bearish IFVG', color: 'red' },
    ],
  },
  {
    id: 'ote-fib',
    code: 'OTE',
    title: 'Premium / Discount & OTE (61.8%–78.6%)',
    category: 'Imbalance & Zones',
    difficulty: 'Beginner',
    tagline: 'Never buy expensive highs — wait for wholesale discount.',
    matchKeywords: ['ote', 'fibonacci', 'fib', 'discount', 'premium', 'equilibrium', '61.8', '70.5', '78.6', 'pullback'],
    whatIsIt:
      'Draw a Fibonacci tool from the start of a swing (0%) to its end (100%). The top half (above 50%) is PREMIUM (expensive — only look to sell). The bottom half (below 50%) is DISCOUNT (cheap — only look to buy). The 61.8%–78.6% zone is the Optimal Trade Entry (OTE).',
    whyItWorks:
      'Profitable traders act like smart shopkeepers: buy wholesale (Discount) and sell retail (Premium). Entering at the 61.8%–78.6% pullback cuts your Stop Loss in half while dramatically boosting your Reward-to-Risk.',
    howItForms: [
      'Identify a clear impulse leg that broke structure (Swing Low → Swing High for uptrend).',
      'Draw Fibonacci from the Swing Low straight to the Swing High.',
      'Ignore the upper half (>50% Premium) — patience while price retraces!',
      'Look for an Order Block or FVG sitting right inside the 61.8%–78.6% Discount sweet spot.',
    ],
    howItAppears: [
      'A clean 50% horizontal Equilibrium midline splitting your swing in half.',
      'Golden OTE pocket between 61.8% and 78.6% (sweet spot midpoint: 70.5%).',
    ],
    whenAndWhere: {
      timeframes: 'Works cleanly on H4, H1, and M15 impulse legs.',
      sessions: 'Highest precision when pullbacks tap OTE right at London or NY session open.',
      location: 'Inside a trending market right after a fresh BOS or CHoCH impulse.',
    },
    tradePlan: {
      entry: 'Buy at 61.8%–70.5% Discount (especially where an FVG/OB overlaps). Sell at 61.8%–70.5% Premium in downtrends.',
      stopLoss: 'Place SL slightly beyond the 100% swing origin (Low for buys, High for sells).',
      takeProfit: 'TP1 at the 0% old swing high; TP2 at the -27% Fibonacci extension.',
      whenToWait: 'Wait if price only pulls back shallowly (still in Premium above 50%) or if a candle slices completely past 100% (structure broken!).',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'H1',
      direction: 'BUY',
      entry: '1.0830',
      sl: '1.0802',
      tp: '1.0914',
      rr: '1:3.0',
      story:
        'After rallying from 1.0805 to 1.0890 (+85 pips), price dipped right into the 70.5% OTE Discount pocket (1.0830) overlapping an H1 FVG, then exploded +84 pips to a fresh high.',
    },
    beginnerMistake: 'Buying at the 23.6% tiny dip in Premium where risk is huge and reward to the old high is tiny.',
    proRule: 'No buys above 50% Equilibrium. No sells below 50% Equilibrium. Patience pays for your R:R.',
    bars: [
      { label: 'Low', open: 1.0812, high: 1.0818, low: 1.0805, close: 1.0816, tag: '100% Low', tagTone: 'slate', note: 'Swing Origin (1.0805).' },
      { label: 'B2', open: 1.0816, high: 1.0852, low: 1.0814, close: 1.0849, note: 'Strong impulse breaks upward.' },
      { label: 'High', open: 1.0849, high: 1.0890, low: 1.0847, close: 1.0884, tag: '0% High', tagTone: 'sky', note: 'Swing High (1.0890). Draw Fib from 1.0805 → 1.0890.' },
      { label: 'B4', open: 1.0884, high: 1.0886, low: 1.0854, close: 1.0858, note: 'Still in expensive Premium — WAIT patiently!' },
      { label: 'B5', open: 1.0858, high: 1.0860, low: 1.0842, close: 1.0845, note: 'Crosses below 50% (1.0847) into Discount.' },
      { label: 'B6', open: 1.0845, high: 1.0847, low: 1.0826, close: 1.0834, tag: '70.5% OTE', tagTone: 'gold', note: 'Textbook tap into 61.8%–78.6% OTE Discount — BUY 1.0830!' },
      { label: 'B7', open: 1.0834, high: 1.0866, low: 1.0832, close: 1.0862, note: 'Strong buyers defend wholesale pricing.' },
      { label: 'B8', open: 1.0862, high: 1.0892, low: 1.0859, close: 1.0889, note: 'Old swing high swept (TP1).' },
      { label: 'B9', open: 1.0889, high: 1.0918, low: 1.0885, close: 1.0914, tag: 'TP2 -27%', tagTone: 'green', note: 'Extended target hit at 1.0914 (+84 pips, 1:3.0 R:R).' },
    ],
    lines: [
      { price: 1.08475, label: '50% Equilibrium (1.08475)', color: 'slate', dashed: true, startIdx: 2 },
      { price: 1.0830, label: '70.5% OTE Buy (1.0830)', color: 'gold', startIdx: 4 },
      { price: 1.0802, label: 'SL Below Origin (1.0802)', color: 'red', dashed: true, startIdx: 0 },
      { price: 1.0914, label: 'TP2 · ~-27% Ext (1.0914)', color: 'green', dashed: true, startIdx: 6 },
    ],
    zones: [
      { top: 1.0838, bottom: 1.0823, startIdx: 2, endIdx: 8, label: 'OTE Discount (61.8%–78.6%)', color: 'gold' },
    ],
  },
  {
    id: 'crt',
    code: 'CRT',
    title: 'Candle Range Theory (CRT)',
    category: 'Liquidity & Traps',
    difficulty: 'Intermediate',
    tagline: 'One HTF candle gives you high, low, trap, and target.',
    matchKeywords: ['crt', 'candle range', 'crh', 'crl', 'range high', 'range low', 'purge', 'reclaim'],
    whatIsIt:
      'Every single H4 or H1 candle forms its own mini range: High (CRH) and Low (CRL). Candle Range Theory waits for the NEXT candle to briefly spike outside one edge (sweeping stops), then close back inside — targeting the opposite edge!',
    whyItWorks:
      'This simplifies ICT Power-of-3 (Accumulation → Manipulation → Distribution) into one visual candle: if the breakout above CRH fails and reclaims inside, smart money almost always drives price across the range to CRL.',
    howItForms: [
      'Candle 1 (Range Candle on H1 or H4) closes cleanly. Mark its CRH (High) and CRL (Low).',
      'Candle 2 pokes ABOVE CRH (or below CRL) grabbing trapped liquidity.',
      'Drop to M15: confirm a candle closes firmly BACK INSIDE the CRH–CRL range.',
      'Enter on the reclaim/FVG aiming straight for the 50% midpoint (TP1) and opposite edge (TP2).',
    ],
    howItAppears: [
      'Horizontal box marking a single clean H4/H1 candle’s High and Low.',
      'One sharp manipulation wick escaping the box followed by immediate snap-back inside.',
    ],
    whenAndWhere: {
      timeframes: 'Mark CRH/CRL on H4 or H1; execute reclaim cleanly on M15/M5.',
      sessions: 'Textbook at 08:00 London H4 candle and 12:00/13:00 NY H4 candle transitions.',
      location: 'Best when the swept edge aligns with a major HTF resistance or support wall.',
    },
    tradePlan: {
      entry: 'Sell after an M15 body closes back BELOW CRH (or buy after closing back ABOVE CRL), ideally retesting an M15 FVG.',
      stopLoss: 'Place SL slightly beyond the purge wick tip.',
      takeProfit: 'TP1 at 50% Equilibrium of the Range Candle; TP2 at the opposite edge (CRL for sells / CRH for buys).',
      whenToWait: 'Wait if the candle breaks outside AND stays outside with strong bodies — that is expansion, not a purge.',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'H4 → M15',
      direction: 'SELL',
      entry: '1.1302',
      sl: '1.1322',
      tp: '1.1242',
      rr: '1:3.0',
      story:
        'An H4 candle locked CRH at 1.1310 / CRL at 1.1242. At NY Open, M15 spiked to 1.1320, snapped back below 1.1310 leaving a Bearish FVG, and dropped cleanly 60 pips straight to CRL.',
    },
    beginnerMistake: 'Entering as soon as price pokes past CRH before waiting for the close back inside the range.',
    proRule: 'No reclaim close = No trade. Wait for the range door to shut behind the trap before entering.',
    bars: [
      { label: 'C1', open: 1.1258, high: 1.1310, low: 1.1242, close: 1.1296, tag: 'CRH/CRL', tagTone: 'sky', note: 'Reference H4 Candle sets CRH (1.1310) & CRL (1.1242).' },
      { label: 'M1', open: 1.1305, high: 1.1320, low: 1.1304, close: 1.1307, tag: 'PURGE', tagTone: 'red', note: 'M15 pokes above CRH to 1.1320, then closes BACK INSIDE (1.1307)!' },
      { label: 'M2', open: 1.1307, high: 1.1309, low: 1.1286, close: 1.1288, tag: 'RECLAIM', tagTone: 'gold', note: 'Displacement bearish reclaim drives back deep inside the range.' },
      { label: 'M3', open: 1.1288, high: 1.1295, low: 1.1280, close: 1.1283, note: 'Confirms a real 9-pip Bearish FVG (1.1295–1.1304) between M1 & M3!' },
      { label: 'M4', open: 1.1283, high: 1.1303, low: 1.1282, close: 1.1290, tag: 'ENTRY', tagTone: 'green', note: 'Pullback taps 1.1302 inside the real FVG — SELL entry.' },
      { label: 'M5', open: 1.1290, high: 1.1292, low: 1.1274, close: 1.1276, note: '50% midpoint (1.1276) reached — TP1 secured!' },
      { label: 'M6', open: 1.1276, high: 1.1279, low: 1.1256, close: 1.1259, note: 'Clean distribution toward range bottom.' },
      { label: 'M7', open: 1.1259, high: 1.1262, low: 1.1240, close: 1.1242, tag: 'TP2 CRL', tagTone: 'green', note: 'Full opposite edge (CRL 1.1242) hit (+60 pips, 1:3.0 R:R).' },
    ],
    lines: [
      { price: 1.1310, label: 'CRH (1.1310)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.1276, label: '50% Eq TP1 (1.1276)', color: 'slate', dashed: true, startIdx: 0 },
      { price: 1.1242, label: 'CRL TP2 (1.1242)', color: 'green', dashed: true, startIdx: 0 },
      { price: 1.1322, label: 'SL Above Purge (1.1322)', color: 'red', dashed: true, startIdx: 1 },
    ],
    zones: [
      { top: 1.1310, bottom: 1.1242, startIdx: 0, endIdx: 2, label: 'H4 Candle Range', color: 'sky' },
      { top: 1.1304, bottom: 1.1295, startIdx: 1, endIdx: 5, label: 'Reclaim FVG', color: 'gold' },
    ],
  },
  {
    id: 'candle-anatomy',
    code: 'PA',
    title: 'Candlestick Anatomy (Pin Bar & Engulfing)',
    category: 'Structure',
    difficulty: 'Beginner',
    tagline: 'Every candle tells a story of who tried to push price — and who won before the close.',
    matchKeywords: ['candlestick', 'candle', 'pin bar', 'engulfing', 'wick', 'doji', 'rejection', 'hammer', 'ohlc', 'body', 'shooting star', 'chart mastery', 'price action'],
    whatIsIt:
      'A single candlestick compresses Open, High, Low, and Close (OHLC) into one visual bar. Long wicks show rejected prices where aggressive buyers or sellers got absorbed; full solid bodies show decisive control.',
    whyItWorks:
      'Beginners stare at live flickering wicks and panic mid-candle. Waiting for the candle close reveals whether institutions actually accepted the breakout or rejected it sharply back inside.',
    howItForms: [
      'A Pin Bar forms when price rushes far in one direction, hits heavy opposite orders, and snaps back to close near its open leaving a long rejection wick.',
      'A Bullish Engulfing forms when a green candle body completely covers the previous red candle body — proving buyers seized control.',
      'A Doji has almost no body and signals indecision — a warning to wait for the next decisive candle.',
    ],
    howItAppears: [
      'Bullish Pin Bar (Hammer): small body at the top, long lower wick (at least 2× the body length) poking beneath support.',
      'Bearish Engulfing: wide red body swallowing the prior green candle right at resistance or a sweep high.',
      'Wait for the countdown timer to hit 00:00 — an unclosed candle can flip completely in the final 30 seconds.',
    ],
    whenAndWhere: {
      timeframes: 'M15, H1 & H4 carry the cleanest rejection signals (avoid noisy M1 wicks).',
      sessions: 'Strongest during London & New York killzones when real institutional volume closes the bar.',
      location: 'Only meaningful at key levels (S/R, Order Block, FVG, or session high/low) — ignore random candles in mid-range.',
    },
    tradePlan: {
      entry: 'Enter after the Pin Bar or Engulfing candle CLOSES (or on a small 50% retrace of its wick/body for tighter risk).',
      stopLoss: 'Place SL just beyond the tip of the rejection wick (plus 2–3 pips buffer for spread).',
      takeProfit: 'Target the next opposing swing high/low or liquidity pool for at least 1:2 R:R.',
      whenToWait: 'WAIT if the candle is in the middle of a choppy range or has not closed yet.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'H1',
      direction: 'BUY',
      entry: '1.2640',
      sl: '1.2612',
      tp: '1.2696',
      rr: '1:2.0',
      story:
        'GBP/USD dipped under 1.2620 support, snapped up into an H1 Bullish Pin Bar with a 20-pip lower wick closing at 1.2636, then followed with a Bullish Engulfing candle up to 1.2696 (+56 pips).',
    },
    beginnerMistake: 'Trading every hammer or engulfing candle anywhere on the chart without checking location.',
    proRule: 'Pattern + Location + Close. A pin bar at key support is gold; a pin bar in nowhere-land is noise.',
    bars: [
      { label: 'B1', open: 1.2672, high: 1.2676, low: 1.2654, close: 1.2658, note: 'Steady sell-off into support.' },
      { label: 'B2', open: 1.2658, high: 1.2662, low: 1.2642, close: 1.2645, note: 'Sellers push toward 1.2640 zone.' },
      { label: 'B3', open: 1.2645, high: 1.2648, low: 1.2630, close: 1.2633, note: 'Red candle closes near floor — retail shorts chase.' },
      { label: 'Pin', open: 1.2634, high: 1.2640, low: 1.2614, close: 1.2636, tag: 'PIN BAR', tagTone: 'gold', note: 'Exact 20-pip lower wick rejects 1.2614 and closes at 1.2636!' },
      { label: 'Eng', open: 1.2633, high: 1.2660, low: 1.2632, close: 1.2658, tag: 'ENGULF', tagTone: 'green', note: 'Bullish Engulfing swallows prior body — buyers seized control.' },
      { label: 'B6', open: 1.2658, high: 1.2678, low: 1.2654, close: 1.2675, note: 'Momentum builds above broken minor high.' },
      { label: 'B7', open: 1.2675, high: 1.2699, low: 1.2671, close: 1.2696, tag: 'TP 1:2', tagTone: 'green', note: 'Target hit at 1.2696 (+56 pips from 1.2640).' },
    ],
    lines: [
      { price: 1.2625, label: 'Key Support (1.2625)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.2640, label: 'Entry (1.2640)', color: 'gold', startIdx: 3 },
      { price: 1.2612, label: 'SL Below Wick (1.2612)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.2696, label: 'TP (1.2696)', color: 'green', dashed: true, startIdx: 4 },
    ],
    zones: [
      { top: 1.2632, bottom: 1.2618, startIdx: 1, endIdx: 5, label: 'Support Zone', color: 'sky' },
    ],
  },
  {
    id: 'sr-flip',
    code: 'S/R',
    title: 'Support Turned Resistance (S/R Flip)',
    category: 'Structure',
    difficulty: 'Beginner',
    tagline: 'Broken floors become ceilings — the cleanest classic retest in technical analysis.',
    matchKeywords: ['support', 'resistance', 's/r flip', 'flip', 'retest', 'role reversal', 'trendline', 'channel', 'drawing', 'horizontal', 'breakout'],
    whatIsIt:
      'An S/R Flip happens when a clear horizontal support floor finally breaks downward with strength, then acts as a new resistance ceiling when price retests it from below (or broken resistance becomes new support).',
    whyItWorks:
      'Traders who bought the old support are now trapped underwater. As soon as price returns to their break-even price, they rush to close at zero loss — adding sell pressure right alongside breakout traders.',
    howItForms: [
      'Price bounces cleanly off the same horizontal floor 2–3 times (building obvious retail trust).',
      'A decisive strong-body candle closes cleanly BELOW the support floor.',
      'Price drifts weakly back up to kiss the underside of that old floor.',
      'Rejection wick / bearish engulfing confirms the flip from floor to ceiling.',
    ],
    howItAppears: [
      'Look for a crisp horizontal line with multiple touches on the left side.',
      'The break candle should be large and close well past the line — NOT a tiny poke.',
      'The pullback candle back to the line should lose momentum and wick away cleanly.',
    ],
    whenAndWhere: {
      timeframes: 'Mark major S/R levels on Daily / H4; execute the flip retest on H1 or M15.',
      sessions: 'Cleanest during London Open or NY AM when volume drives the break & follow-through.',
      location: 'At major multi-day swing highs/lows or psychological round numbers (.00 / .50).',
    },
    tradePlan: {
      entry: 'Sell the rejection retest at the broken support line once a confirmation candle closes bearish.',
      stopLoss: 'Place SL above the retest rejection wick (or safely back above the flip zone).',
      takeProfit: 'Target the next major HTF support floor below for 1:2 to 1:3 R:R.',
      whenToWait: 'WAIT if price breaks back strongly inside the old floor — that means it was a fakeout, not a flip.',
    },
    realExample: {
      pair: 'USD/CAD',
      timeframe: 'H1',
      direction: 'SELL',
      entry: '1.3620',
      sl: '1.3646',
      tp: '1.3550',
      rr: '1:2.7',
      story:
        'USD/CAD bounced twice off 1.3620 support before a strong H1 close at 1.3592 broke the floor. Price retested 1.3620, rejected with a sharp upper wick, and dropped 70 pips to 1.3550.',
    },
    beginnerMistake: 'Selling immediately as price drops under support (chasing the bottom) instead of waiting for the calm retest.',
    proRule: 'Break → Retest → Reject. Let price come back to your line and prove the old floor is now a ceiling.',
    bars: [
      { label: 'B1', open: 1.3652, high: 1.3656, low: 1.3622, close: 1.3628, note: 'First touch & bounce off 1.3620 support.' },
      { label: 'B2', open: 1.3628, high: 1.3650, low: 1.3626, close: 1.3646, note: 'Buyers push away from the floor.' },
      { label: 'B3', open: 1.3646, high: 1.3649, low: 1.3620, close: 1.3626, note: 'Second clean bounce off 1.3620 floor.' },
      { label: 'B4', open: 1.3626, high: 1.3640, low: 1.3623, close: 1.3636, note: 'Weak bounce — buyers running out of steam.' },
      { label: 'BRK', open: 1.3636, high: 1.3638, low: 1.3588, close: 1.3592, tag: 'BREAK', tagTone: 'red', note: 'Decisive full-body H1 break below 1.3620 support!' },
      { label: 'Ret', open: 1.3592, high: 1.3624, low: 1.3590, close: 1.3608, tag: 'FLIP', tagTone: 'gold', note: 'Retest rejects underside of 1.3620 — floor is now ceiling!' },
      { label: 'B7', open: 1.3608, high: 1.3612, low: 1.3574, close: 1.3578, note: 'Sellers push smoothly downward.' },
      { label: 'B8', open: 1.3578, high: 1.3582, low: 1.3548, close: 1.3550, tag: 'TP', tagTone: 'green', note: 'Next support target hit at 1.3550 (+70 pips).' },
    ],
    lines: [
      { price: 1.3620, label: 'S/R Flip Line (1.3620)', color: 'gold', startIdx: 0 },
      { price: 1.3646, label: 'SL (1.3646)', color: 'red', dashed: true, startIdx: 4 },
      { price: 1.3550, label: 'TP (1.3550)', color: 'green', dashed: true, startIdx: 5 },
    ],
    zones: [
      { top: 1.3625, bottom: 1.3616, startIdx: 0, endIdx: 7, label: 'Flip Zone', color: 'gold' },
    ],
  },
  {
    id: 'amd-po3',
    code: 'AMD',
    title: 'Power of 3 (AMD Cycle)',
    category: 'Liquidity & Traps',
    difficulty: 'Beginner',
    tagline: 'Accumulation → Manipulation → Distribution: the hidden blueprint inside every daily candle.',
    matchKeywords: ['amd', 'power of 3', 'po3', 'accumulation', 'manipulation', 'distribution', 'session', 'cycle', 'daily candle', 'judas', 'eat', 'killzone', 'bias'],
    whatIsIt:
      'Power of 3 (AMD) explains how institutions build a position in three repeating phases each day: quiet sideways Accumulation (Asian session), a fake breakout Manipulation (London open trap), and the real trend Distribution (London/NY expansion).',
    whyItWorks:
      'Banks cannot enter huge orders without pushing price against themselves. First they build orders quietly in a box, then they fake one way to trigger retail stops, and only then do they deliver the real directional move.',
    howItForms: [
      'Accumulation (A): tight sideways range (often Asian session 03:00–09:00 EAT) stacking stops above & below.',
      'Manipulation (M): sudden sharp spike outside the box opposite your true daily bias (the fakeout wick!).',
      'Distribution (D): powerful expansion back across the box to hit the opposite session target.',
    ],
    howItAppears: [
      'On a bullish daily candle, the LOWER wick is usually the Manipulation trap formed early in London.',
      'Price snaps right back inside the Asian box after grabbing stops underneath.',
      'True expansion rarely starts before the fake move completes first.',
    ],
    whenAndWhere: {
      timeframes: 'View the daily narrative on D1/H4; spot the box & trap on M15 / M5.',
      sessions: 'A = Asian (03:00–09:00 EAT) · M = London Open (10:00–11:30 EAT) · D = NY Killzone (15:00–18:00 EAT).',
      location: 'Directly above/below the Asian range edges or the Midnight Open price line.',
    },
    tradePlan: {
      entry: 'Enter on the reclaim back into the Accumulation box (or FVG/CHoCH) immediately after the Manipulation sweep.',
      stopLoss: 'Place SL slightly beyond the extreme tip of the Manipulation wick.',
      takeProfit: 'TP1 at the opposite side of the Accumulation box; TP2 at 1.5×–2× the box range (Daily expansion).',
      whenToWait: 'WAIT during the first boring Asian range AND never chase the first sudden spike out of the box!',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '1.0846',
      sl: '1.0825',
      tp: '1.0909',
      rr: '1:3.0',
      story:
        'Asian session held tightly between 1.0840–1.0862. At 10:15 EAT, London spiked down to 1.0828 (Manipulation wick), reclaimed 1.0840, and ran +63 pips to 1.0909 during NY Distribution.',
    },
    beginnerMistake: 'Buying or selling the very first breakout candle leaving the Asian box — you are literally joining the Manipulation trap.',
    proRule: 'Ask: "Did we see Accumulation and Manipulation yet?" Only trade the Distribution leg.',
    bars: [
      { label: 'A1', open: 1.0848, high: 1.0858, low: 1.0842, close: 1.0854, note: 'Accumulation: quiet Asian range.' },
      { label: 'A2', open: 1.0854, high: 1.0862, low: 1.0846, close: 1.0849, note: 'Orders stack above & below the box.' },
      { label: 'A3', open: 1.0849, high: 1.0859, low: 1.0840, close: 1.0852, tag: 'A: BOX', tagTone: 'sky', note: 'Tight box locks retail stops below 1.0840.' },
      { label: 'M1', open: 1.0852, high: 1.0853, low: 1.0828, close: 1.0844, tag: 'M: TRAP', tagTone: 'red', note: 'Manipulation! London spikes under 1.0840 then snaps back inside.' },
      { label: 'D1', open: 1.0844, high: 1.0864, low: 1.0842, close: 1.0861, tag: 'ENTRY', tagTone: 'gold', note: 'Reclaim & bullish displacement — Distribution begins!' },
      { label: 'D2', open: 1.0861, high: 1.0884, low: 1.0858, close: 1.0881, note: 'Clean expansion clears Asian High (TP1).' },
      { label: 'D3', open: 1.0881, high: 1.0911, low: 1.0877, close: 1.0909, tag: 'D: TP2', tagTone: 'green', note: 'True daily trend expansion hits 1.0909 (1:3.0 R:R).' },
    ],
    lines: [
      { price: 1.0862, label: 'Asian High / TP1 (1.0862)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.0840, label: 'Asian Low (1.0840)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.0825, label: 'SL Below Trap (1.0825)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.0909, label: 'Distribution TP2 (1.0909)', color: 'green', dashed: true, startIdx: 4 },
    ],
    zones: [
      { top: 1.0862, bottom: 1.0840, startIdx: 0, endIdx: 2, label: 'Accumulation Box', color: 'sky' },
    ],
  },
  {
    id: 'judas-swing',
    code: 'JUDAS',
    title: 'London Judas Swing & NY Silver Bullet',
    category: 'Core Strategies',
    difficulty: 'Intermediate',
    tagline: 'Wait for the fake opening thrust, then ride the true time-window algorithmic move.',
    matchKeywords: ['judas', 'silver bullet', 'london open', '10:00', '15:30', 'killzone', 'time window', 'fake move', 'opening thrust', 'ict strategy'],
    whatIsIt:
      'The Judas Swing is a deceptive false move right after London Open (10:00–11:30 EAT) that tricks breakout traders the wrong way. The NY Silver Bullet (10:00–11:00 AM NY — 17:00–18:00 EAT in US Summer / 18:00–19:00 EAT in US Winter) uses the first clean FVG formed inside that 60-minute window.',
    whyItWorks:
      'Volume surges dramatically at session opens. Algorithms first purge nearby resting liquidity in the wrong direction to pair institutional orders before committing to the real session drive.',
    howItForms: [
      'Confirm your HTF bias (e.g., bullish) before London or NY opens.',
      'Mark the closest opposing liquidity pool (Asian Low or prior session high/low).',
      'Watch the sudden fake thrust sweep that level right inside the killzone window.',
      'Enter the first displaced MSS + FVG moving back in your HTF direction.',
    ],
    howItAppears: [
      'Sharp, emotional opening spike against your daily bias that fails to hold.',
      'Fast opposite displacement candle leaving a crisp 3-candle Fair Value Gap.',
      'Price returns gently into the FVG before accelerating to the opposing liquidity target.',
    ],
    whenAndWhere: {
      timeframes: 'H1/M15 for bias & liquidity levels; M5 or M1 for the FVG entry inside the window.',
      sessions: 'Judas Swing: 10:00–11:30 EAT · NY Silver Bullet: 10:00–11:00 AM NY (17:00–18:00 EAT EDT / 18:00–19:00 EAT EST).',
      location: 'Directly beyond the Asian Low/High (Judas) or first liquidity sweep of the NY hour (Silver Bullet).',
    },
    tradePlan: {
      entry: 'Limit or market entry at the 50% FVG midpoint created immediately after the Judas sweep + MSS.',
      stopLoss: 'Just beyond the Judas sweep wick extreme (strict invalidation).',
      takeProfit: 'Minimum 1:2 R:R or the opposing session liquidity pool (usually 20–40 pips on FX / 100+ on Gold).',
      whenToWait: 'WAIT if the killzone window passes with NO clean sweep or NO clear FVG — one good window beats forced trades.',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'M5',
      direction: 'SELL',
      entry: '1.0894',
      sl: '1.0912',
      tp: '1.0840',
      rr: '1:3.0',
      story:
        'With bearish H4 bias, London spiked above the Asian High to 1.0910 (Judas Swing), snapped down with displacement leaving a 9-pip M5 FVG (1.0887–1.0896), tapped 1.0894 cleanly, and dropped 54 pips to 1.0840.',
    },
    beginnerMistake: 'Entering randomly at 10:00 EAT on the dot before the fake sweep and MSS confirm the trap is complete.',
    proRule: 'Time window + Sweep + FVG = Silver Bullet. Never skip the sweep.',
    bars: [
      { label: 'Pre', open: 1.0882, high: 1.0892, low: 1.0878, close: 1.0888, note: 'Asian High sits cleanly at 1.0896.' },
      { label: 'J1', open: 1.0897, high: 1.0910, low: 1.0896, close: 1.0904, tag: 'JUDAS', tagTone: 'red', note: 'Fake London pump sweeps 1.0896 — retail chases buys!' },
      { label: 'MSS', open: 1.0904, high: 1.0906, low: 1.0879, close: 1.0881, tag: 'MSS', tagTone: 'gold', note: 'Aggressive displacement slams back down through prior structure.' },
      { label: 'B3', open: 1.0881, high: 1.0887, low: 1.0874, close: 1.0877, note: 'Locks a real 9-pip Bearish FVG (1.0887–1.0896) between J1 & B3.' },
      { label: 'Tap', open: 1.0877, high: 1.0895, low: 1.0876, close: 1.0885, tag: 'FVG IN', tagTone: 'sky', note: 'Clean pullback fills FVG at 1.0894 — SELL trigger!' },
      { label: 'B5', open: 1.0885, high: 1.0887, low: 1.0865, close: 1.0868, note: 'True London/NY bearish drive accelerates.' },
      { label: 'B6', open: 1.0868, high: 1.0871, low: 1.0850, close: 1.0854, note: 'Steady sell delivery toward session low.' },
      { label: 'B7', open: 1.0854, high: 1.0856, low: 1.0838, close: 1.0840, tag: 'TP 1:3', tagTone: 'green', note: 'Opposing liquidity pool cleared at 1.0840 (+54 pips).' },
    ],
    lines: [
      { price: 1.0896, label: 'Asian High Swept (1.0896)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.0912, label: 'SL Above Judas (1.0912)', color: 'red', dashed: true, startIdx: 1 },
      { price: 1.0840, label: 'TP Session Low (1.0840)', color: 'green', dashed: true, startIdx: 4 },
    ],
    zones: [
      { top: 1.0896, bottom: 1.0887, startIdx: 1, endIdx: 5, label: 'Silver Bullet FVG', color: 'gold' },
    ],
  },
  {
    id: 'asian-sweep',
    code: 'ASIA',
    title: 'Asian Range Sweep & NY Reversal',
    category: 'Core Strategies',
    difficulty: 'Intermediate',
    tagline: 'Draw the quiet Tokyo box — trade the reversal after one edge gets purged and reclaimed.',
    matchKeywords: ['asian range', 'asian sweep', 'tokyo', 'ny reversal', 'range sweep', 'box', 'midnight'],
    whatIsIt:
      'A repeatable daily framework where you box the overnight Asian session high & low (03:00–09:00 EAT). Instead of chasing breakouts from that box, you wait for London or early NY to sweep ONE edge and reverse back across the full range to clear the opposite edge.',
    whyItWorks:
      'Overnight orders pile up neatly at both boundaries of the quiet Tokyo range. Clearing one side delivers fuel for the institutional move directly toward the untouched liquidity sitting on the opposite side.',
    howItForms: [
      'Box the exact High and Low between 03:00 and 09:00 EAT (ideal range: 15–40 pips on FX majors).',
      'Watch London sweep the Asian High (or Low) and fail to continue.',
      'Confirm an M15/M5 CHoCH closing back inside the box.',
      'Target the 50% midpoint first, then the opposite untested Asian boundary.',
    ],
    howItAppears: [
      'A neat rectangular quiet box followed by a sharp fake breakout wick outside it.',
      'The reversal candle pulls right back inside the rectangle with strong body momentum.',
    ],
    whenAndWhere: {
      timeframes: 'Draw box on M15; confirm reversal & entry on M5.',
      sessions: 'Box: 03:00–09:00 EAT · Sweep & Reversal: 10:00–17:00 EAT (London → NY).',
      location: 'Directly at the Asian High (for sells) or Asian Low (for buys) when HTF structure agrees.',
    },
    tradePlan: {
      entry: 'Enter after price sweeps an edge and closes back inside with an M5 CHoCH/FVG retest.',
      stopLoss: '2–5 pips beyond the sweep wick extreme.',
      takeProfit: 'TP1 at the 50% midpoint (move SL to BE); TP2 at the opposite Asian range edge.',
      whenToWait: 'WAIT if the Asian range is already huge (>55 pips on EUR/USD) — the day’s energy is already spent.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '1.2708',
      sl: '1.2686',
      tp: '1.2768',
      rr: '1:2.7',
      story:
        'Asian box formed 1.2704–1.2746 (42 pips). London swept the low to 1.2689, reclaimed 1.2704 with a bullish engulfing candle, cleared 1.2746 (TP1), and ran to 1.2768 (+60 pips).',
    },
    beginnerMistake: 'Trading the Asian sweep on a day when price slices cleanly through the box on high-impact news and never reclaims it.',
    proRule: 'Only trade compact Asian boxes (<45 pips) after a decisive reclaim close back inside.',
    bars: [
      { label: 'As1', open: 1.2718, high: 1.2744, low: 1.2712, close: 1.2738, note: 'Asian range develops smoothly.' },
      { label: 'As2', open: 1.2738, high: 1.2746, low: 1.2704, close: 1.2716, tag: 'BOX', tagTone: 'sky', note: 'Box complete: High 1.2746 / Low 1.2704.' },
      { label: 'Swp', open: 1.2716, high: 1.2718, low: 1.2689, close: 1.2708, tag: 'SWEEP', tagTone: 'red', note: 'London purges Asian Low (1.2689) and closes BACK INSIDE!' },
      { label: 'CH', open: 1.2707, high: 1.2728, low: 1.2705, close: 1.2725, tag: 'BUY', tagTone: 'gold', note: 'Bullish engulfing reclaim confirms reversal toward Asian High.' },
      { label: 'B5', open: 1.2725, high: 1.2748, low: 1.2722, close: 1.2744, note: '50% midpoint & Asian High cleared (TP1!).' },
      { label: 'B6', open: 1.2744, high: 1.2770, low: 1.2741, close: 1.2768, tag: 'TP2', tagTone: 'green', note: 'NY continuation completes full expansion (+60 pips).' },
    ],
    lines: [
      { price: 1.2746, label: 'Asian High / TP1 (1.2746)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.2704, label: 'Asian Low (1.2704)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.2686, label: 'SL Below Sweep (1.2686)', color: 'red', dashed: true, startIdx: 2 },
      { price: 1.2768, label: 'TP2 Expansion (1.2768)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 1.2746, bottom: 1.2704, startIdx: 0, endIdx: 1, label: 'Asian Range', color: 'sky' },
    ],
  },
  {
    id: 'ema-rsi',
    code: 'EMA+RSI',
    title: '20/50 EMA Bounce & RSI Divergence',
    category: 'Core Strategies',
    difficulty: 'Beginner',
    tagline: 'Combine dynamic moving-average flow with hidden momentum exhaustion for clean confirmations.',
    matchKeywords: ['ema', 'moving average', 'rsi', 'divergence', '20/50', '50 ema', 'momentum', 'exhaustion', 'overbought', 'oversold', 'indicator', 'tower top'],
    whatIsIt:
      'In steady trends, price repeatedly pulls back to kiss the 20/50 EMA dynamic value zone before continuing. RSI Divergence spots when price pushes a slightly higher high while momentum (RSI) prints a LOWER high — signaling exhaustion.',
    whyItWorks:
      'The 20 & 50 EMAs visualize average institutional cost without guesswork. Adding RSI divergence prevents you from buying tired late-stage trends right before they snap back.',
    howItForms: [
      'EMA Bounce: confirm clean trend separation (20 EMA cleanly above 50 EMA for buys) and wait for price to pull back into the band.',
      'RSI Divergence: spot a fresh marginal price high where the RSI indicator fails to beat its previous peak.',
      'Trigger entry on a solid rejection candle closing back in your trend/reversal direction.',
    ],
    howItAppears: [
      'Smooth angled parallel EMAs fanning outward = healthy trend pullback zone.',
      'Tangled flat crossing EMAs = choppy sideways market — DO NOT trade EMA bounces!',
    ],
    whenAndWhere: {
      timeframes: 'Best on H1, H4 & Daily (cleanest smooth EMA slope and reliable RSI divergence).',
      sessions: 'London & NY trend continuations; avoid dead midnight rollover.',
      location: 'Inside the pocket between the 20 EMA and 50 EMA, ideally overlapping prior S/R or an FVG.',
    },
    tradePlan: {
      entry: 'Enter on a bullish rejection close bouncing off the 20/50 EMA band (or bearish engulfing confirming RSI divergence).',
      stopLoss: 'Place SL just beyond the 50 EMA + swing wick buffer.',
      takeProfit: 'Target the prior trend swing high for TP1, then trail under the 20 EMA for TP2.',
      whenToWait: 'WAIT when EMAs are flat and intertwined like spaghetti — indicators always fail in tight chop.',
    },
    realExample: {
      pair: 'USD/JPY',
      timeframe: 'H1',
      direction: 'BUY',
      entry: '154.20',
      sl: '153.85',
      tp: '155.10',
      rr: '1:2.6',
      story:
        'USD/JPY pulled smoothly back into the rising 20/50 EMA pocket at 154.15, held above the 50 EMA with a bullish hammer close, and rallied +90 pips cleanly past the prior high.',
    },
    beginnerMistake: 'Blindly buying every time RSI drops below 30 inside a raging downtrend (catching falling knives).',
    proRule: 'Indicators confirm structure — they never replace it. Trade EMA bounces only with clear slope + spacing.',
    bars: [
      { label: 'B1', open: 153.50, high: 153.95, low: 153.45, close: 153.88, note: 'Strong uptrend opens spacing above 20/50 EMA.' },
      { label: 'B2', open: 153.88, high: 154.38, low: 153.84, close: 154.32, note: 'Impulse high at 154.38.' },
      { label: 'B3', open: 154.32, high: 154.35, low: 154.12, close: 154.18, note: 'Calm pullback drifting down toward 20 EMA.' },
      { label: 'Tap', open: 154.18, high: 154.25, low: 153.96, close: 154.20, tag: 'EMA BOUNCE', tagTone: 'gold', note: 'Wick taps 20/50 EMA value pocket & closes bullish — BUY 154.20!' },
      { label: 'B5', open: 154.20, high: 154.62, low: 154.18, close: 154.58, note: 'Buyers resume control, breaking prior high.' },
      { label: 'B6', open: 154.58, high: 154.88, low: 154.54, close: 154.82, note: 'Trailing safely below rising 20 EMA.' },
      { label: 'B7', open: 154.82, high: 155.14, low: 154.78, close: 155.10, tag: 'TP 1:2.6', tagTone: 'green', note: 'Target hit at 155.10 (+90 pips).' },
    ],
    lines: [
      { price: 154.15, label: '20 EMA Dynamic Zone', color: 'sky', dashed: true, startIdx: 1 },
      { price: 153.95, label: '50 EMA Value Floor', color: 'slate', dashed: true, startIdx: 0 },
      { price: 153.85, label: 'SL Below 50 EMA (153.85)', color: 'red', dashed: true, startIdx: 3 },
      { price: 155.10, label: 'TP (155.10)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 154.20, bottom: 153.95, startIdx: 2, endIdx: 4, label: '20/50 EMA Pocket', color: 'sky' },
    ],
  },
  {
    id: 'sl-tp-plan',
    code: 'R:R',
    title: 'Precision Stop Loss & Multi-Target TP',
    category: 'Risk & News',
    difficulty: 'Beginner',
    tagline: 'Win rate matters less than asymmetric exits — cut wrong ideas fast and pay yourself in layers.',
    matchKeywords: ['stop loss', 'take profit', 'risk', 'lot size', 'reward', 'invalidation', 'trailing', 'breakeven', 'drawdown', 'partial', 'margin', 'leverage', 'journal', 'audit', 'expectancy', 'growth'],
    whatIsIt:
      'A disciplined execution map defining three fixed prices BEFORE clicking Buy/Sell: your logical Invalidation Stop Loss (where your idea is objectively wrong), TP1 (lock 50% + move SL to breakeven), and TP2 (full liquidity target for 1:3 R:R).',
    whyItWorks:
      'Even winning only 40% of your trades is strongly profitable when every winner makes 2.5× to 3× your loser. Tight random stops get hunted; wide emotional stops blow accounts.',
    howItForms: [
      'First identify your logical invalidation level (beyond the sweep wick, Order Block, or structure low).',
      'Calculate lot size from THAT exact SL distance so risk is always ≤ 1% of account equity.',
      'Set TP1 at the first obvious obstacle (1:1.5 or 1:2) to remove stress.',
      'Hold the remaining runner for TP2 (opposing HTF liquidity pool) with SL moved safely to breakeven.',
    ],
    howItAppears: [
      'Every high-quality setup shows a small compact red risk box stacked below a tall green reward box.',
      'If the target is blocked by a strong wall before 1:1.5 R:R, SKIP the trade.',
    ],
    whenAndWhere: {
      timeframes: 'Calculate SL & TP on the same timeframe as your entry structure + check HTF walls.',
      sessions: 'Add extra 2–5 pip spread buffer during session opens or volatile pairs like Gold (XAU/USD).',
      location: 'Stop Loss always behind structural protection — never at a random dollar amount.',
    },
    tradePlan: {
      entry: 'Only enter when exact risk (Entry → SL) matches your pre-sized 0.5%–1% dollar budget.',
      stopLoss: 'Placed beyond structural invalidation + broker spread buffer. Never widen SL after entering!',
      takeProfit: 'Close 50% at TP1 (1:1.5–1:2), move SL to entry, trail runner behind higher lows to TP2 (1:3+).',
      whenToWait: 'WAIT if your SL is too wide for minimum lot size or if Reward/Risk is below 1:1.5.',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'H1',
      direction: 'BUY',
      entry: '1.0840',
      sl: '1.0820',
      tp: '1.0900',
      rr: '1:3.0',
      story:
        'Risking 1% ($100 on $10k) with a 20-pip SL = 0.50 lots. Closed half (0.25 lots) at TP1 1.0870 (+30 pips = +$75), moved SL to 1.0840, runner hit TP2 1.0900 (+60 pips = +$150). Full TP2 is 1:3.0 R:R; scaled blended result = +$225 (+2.25R) with zero stress.',
    },
    beginnerMistake: 'Moving Stop Loss further away when price approaches it hoping it will "come back," turning a 1R scratch into a blown account.',
    proRule: 'Size your lot to fit the stop — NEVER shrink your stop to fit a giant lot.',
    bars: [
      { label: 'B1', open: 1.0830, high: 1.0842, low: 1.0822, close: 1.0838, note: 'Protected swing low sits cleanly at 1.0822.' },
      { label: 'IN', open: 1.0838, high: 1.0846, low: 1.0834, close: 1.0842, tag: 'ENTRY', tagTone: 'gold', note: 'Enter 1.0840 · SL 1.0820 (20 pips = fixed 1% risk).' },
      { label: 'B3', open: 1.0842, high: 1.0862, low: 1.0840, close: 1.0859, note: 'Trade works cleanly away from risk box.' },
      { label: 'TP1', open: 1.0859, high: 1.0874, low: 1.0856, close: 1.0871, tag: 'TP1 BE', tagTone: 'sky', note: 'Take 50% off at 1.0870 (+1.5R) & move SL to Entry (risk-free!).' },
      { label: 'B5', open: 1.0871, high: 1.0888, low: 1.0868, close: 1.0884, note: 'Trail runner behind new higher low.' },
      { label: 'TP2', open: 1.0884, high: 1.0904, low: 1.0882, close: 1.0900, tag: 'TP2 +3R', tagTone: 'green', note: 'Full liquidity target hit at 1.0900 (+60 pips).' },
    ],
    lines: [
      { price: 1.0820, label: 'SL Invalidation (1.0820 · -1R)', color: 'red', dashed: true, startIdx: 0 },
      { price: 1.0840, label: 'Entry / Breakeven (1.0840)', color: 'gold', startIdx: 1 },
      { price: 1.0870, label: 'TP1 Partial 50% (1.0870 · +1.5R)', color: 'sky', dashed: true, startIdx: 1 },
      { price: 1.0900, label: 'TP2 Full Exit (1.0900 · +3R)', color: 'green', dashed: true, startIdx: 1 },
    ],
    zones: [
      { top: 1.0840, bottom: 1.0820, startIdx: 1, endIdx: 5, label: 'Risk Box (1R)', color: 'red' },
      { top: 1.0900, bottom: 1.0840, startIdx: 1, endIdx: 5, label: 'Reward Box (3R)', color: 'green' },
    ],
  },
  {
    id: 'news-holiday-trap',
    code: 'MACRO',
    title: 'News Spike & Bank Holiday Trap',
    category: 'Risk & News',
    difficulty: 'Beginner',
    tagline: 'Know when spreads explode (NFP/CPI/FOMC) vs. when banks are closed (Holiday Thin Liquidity).',
    matchKeywords: ['news', 'holiday', 'bank holiday', 'nfp', 'cpi', 'fomc', 'spread', 'slippage', 'blackout', 'thin liquidity', 'macro', 'safety', 'rollover', 'rate decision', 'volatility', 'calendar', 'ecb', 'boe'],
    whatIsIt:
      'High-impact news (NFP, CPI, Rate Decisions) causes instant two-sided whip spikes and severe slippage. Bank Holidays (New Year, Christmas, Easter, Independence Days) do the opposite — liquidity vanishes, creating boring choppy fakeouts and wider off-hours spreads.',
    whyItWorks:
      'Market makers temporarily pull liquidity right before major numbers so they do not get run over. When liquidity thins out on either a news minute or a bank holiday, small orders shove price unpredictably and stop-losses suffer slippage.',
    howItForms: [
      'Extreme News (NFP/CPI/FOMC): tight freeze 10m before release → giant whipsaw candle sweeping BOTH highs & lows → true post-news trend forms 15–30m later.',
      'Bank Holiday: major banks closed (e.g., USD/EUR/JPY/AUD) → flat tiny candles drifting sideways with sudden fake poke wicks and wider broker spreads.',
    ],
    howItAppears: [
      'News whipsaw: one massive candle with long wicks shooting both up and down in seconds.',
      'Holiday chart: flat lifeless staircase with occasional odd spikes around session opens and midnight rollover.',
    ],
    whenAndWhere: {
      timeframes: 'Watch M15 post-news close for calm direction; check the Calendar Banner before opening any chart.',
      sessions: 'Extreme News: -15m to +15m strict blackout · Holidays: check which currency desk is closed (trade active pairs instead).',
      location: 'Directly around pre-news range edges or closed-market psychological levels.',
    },
    tradePlan: {
      entry: 'Post-News ONLY: wait 15 minutes after release, let spreads normalize, then trade the pullback inside the new directional FVG/break.',
      stopLoss: 'Keep SL outside the post-news stabilization swing (never inside the release minute).',
      takeProfit: 'On post-news drives, target the opposing daily high/low. On Bank Holidays, halve size or stay flat.',
      whenToWait: 'STRICT WAIT during -15m to +15m around NFP/CPI/FOMC AND whenever your broker spread doubles above normal.',
    },
    realExample: {
      pair: 'XAU/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '2642.0',
      sl: '2632.0',
      tp: '2668.0',
      rr: '1:2.6',
      story:
        'During US CPI, the first 15m candle opened at 2640.0 and whipped down $12 (2628.0) and up $12 (2652.0), stopping out early gamblers on both sides. Waiting until +15m let the dust settle into a clean pullback at 2642.0 for a calm +$26 continuation.',
    },
    beginnerMistake: 'Placing tight market orders 1 minute before NFP/CPI or forcing breakout trades on a major USD/EUR Bank Holiday.',
    proRule: 'Protect capital first: News = wait 15m for truth. Bank Holiday = low volume, smaller size or take the day off.',
    bars: [
      { label: 'Pre1', open: 2639.0, high: 2642.0, low: 2637.5, close: 2640.5, note: 'Calm freeze before release — tighten shields!' },
      { label: 'Pre2', open: 2640.5, high: 2642.5, low: 2638.0, close: 2640.0, note: 'Blackout window (-15m): DO NOT click Buy/Sell.' },
      { label: 'NEWS', open: 2640.0, high: 2652.0, low: 2628.0, close: 2647.5, tag: 'WHIPSAW', tagTone: 'red', note: 'Release candle spikes BOTH ways! Spreads explode — retail stops hit.' },
      { label: 'Wait', open: 2647.5, high: 2649.0, low: 2639.0, close: 2642.0, tag: 'CALM +15m', tagTone: 'gold', note: '+15m passed. Spreads normalize & pullback holds 2642.' },
      { label: 'B5', open: 2642.0, high: 2656.0, low: 2641.0, close: 2654.5, note: 'True institutional post-news trend begins cleanly.' },
      { label: 'B6', open: 2654.5, high: 2669.0, low: 2653.0, close: 2668.0, tag: 'TP', tagTone: 'green', note: 'Calm post-news continuation hits target without whipsaw stress.' },
    ],
    lines: [
      { price: 2642.0, label: 'Post-News Retest Entry (2642)', color: 'gold', startIdx: 3 },
      { price: 2632.0, label: 'Safe SL (2632)', color: 'red', dashed: true, startIdx: 3 },
      { price: 2668.0, label: 'TP Target (2668)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 2652.0, bottom: 2628.0, startIdx: 2, endIdx: 2, label: 'Blackout Whip Zone', color: 'red' },
    ],
  },
  {
    id: 'pdh-pdl-sweep',
    code: 'PDH/L',
    title: 'PDH / PDL Sweep & Reclaim',
    category: 'Core Strategies',
    difficulty: 'Beginner',
    tagline: 'Wait for London or NY to raid yesterday’s exact High/Low, then trade the snap back inside.',
    matchKeywords: ['pdh', 'pdl', 'previous day high', 'previous day low', 'daily sweep', 'reclaim', 'strategy', 'liquidity'],
    whatIsIt:
      'Every morning before London opens, mark yesterday’s exact Daily High (PDH) and Daily Low (PDL). Retail traders stack stops and breakout orders right behind those two lines. When price spikes past one, fails to stay outside, and reclaims back inside the range, you trade the reversal toward yesterday’s midpoint or opposite side.',
    whyItWorks:
      'Yesterday’s high and low are the two most-watched reference levels on every institutional desk. Raiding PDL/PDH unlocks massive liquidity in seconds — once those orders are absorbed and price closes back inside, trapped breakout traders fuel a clean drive the other way.',
    howItForms: [
      'Before 10:00 EAT, draw two horizontal lines: Previous Day High (PDH) and Previous Day Low (PDL).',
      'Watch London (10:00–12:00 EAT) or NY Open (15:30–17:30 EAT) push price beyond PDL or PDH.',
      'Do NOT chase the breakout — wait for a candle wick sweep followed by a full body close back INSIDE yesterday’s range.',
      'Enter on the reclaim close above/below the minor M5/M15 swing, stop behind the sweep wick, target yesterday’s midpoint (50%) or opposite boundary.',
    ],
    howItAppears: [
      'Sharp wick poking 5–15 pips past yesterday’s exact line before closing back inside.',
      'Follow-through displacement candle away from the swept level with rising body size.',
    ],
    whenAndWhere: {
      timeframes: 'Mark levels on Daily (D1) · Execute on M5 or M15.',
      sessions: 'London Open (10:00–12:30 EAT) or New York Open (15:30–18:00 EAT).',
      location: 'Directly at Previous Day High (PDH) for sells or Previous Day Low (PDL) for buys.',
    },
    tradePlan: {
      entry: 'Enter after price sweeps PDL/PDH, closes back inside the range, and breaks a minor M5/M15 swing in the reversal direction.',
      stopLoss: '2–3 pips beyond the extreme sweep wick (tight invalidation!).',
      takeProfit: 'TP1 at 50% midpoint of yesterday’s range (move SL to BE) · TP2 at opposing liquidity (min 1:2.5 R:R).',
      whenToWait: 'WAIT if a full H1 candle body closes cleanly OUTSIDE PDH/PDL and holds above/below it — that is a real breakout day, not a sweep.',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '1.0830',
      sl: '1.0810',
      tp: '1.0880',
      rr: '1:2.5',
      story:
        'PDL sat at 1.0820. At London open, EUR/USD dipped to 1.0811 sweeping sell stops, closed right back at 1.0824, then reclaimed 1.0829 with a close at 1.0830. Risking 20 pips (SL 1.0810) returned 50 pips at yesterday’s midpoint (1.0880).',
    },
    beginnerMistake: 'Buying blindly the moment price touches PDL without waiting for the reclaim body close back inside.',
    proRule: 'Wick outside + close inside = Trap (reversal). Body close + hold outside = Expansion (do not fade!).',
    bars: [
      { label: 'D1', open: 1.0832, high: 1.0838, low: 1.0821, close: 1.0825, note: 'Price approaches yesterday’s exact low (PDL 1.0820).' },
      { label: 'Swp', open: 1.0825, high: 1.0828, low: 1.0811, close: 1.0824, tag: 'PDL SWEEP', tagTone: 'red', note: 'London raids 9 pips under PDL (1.0811) & closes right back inside!' },
      { label: 'B3', open: 1.0824, high: 1.0829, low: 1.0822, close: 1.0826, note: 'Sellers lose follow-through — tight absorption coil.' },
      { label: 'Recl', open: 1.0826, high: 1.0832, low: 1.0824, close: 1.0830, tag: 'RECLAIM', tagTone: 'gold', note: 'Body closes cleanly above 1.0829 — BUY trigger confirmed (1.0830).' },
      { label: 'B5', open: 1.0830, high: 1.0846, low: 1.0828, close: 1.0843, note: 'Trapped breakout sellers cover, pushing price upward.' },
      { label: 'B6', open: 1.0843, high: 1.0864, low: 1.0841, close: 1.0861, note: 'Clean momentum expands toward yesterday’s midpoint.' },
      { label: 'TP', open: 1.0861, high: 1.0883, low: 1.0859, close: 1.0880, tag: 'PDM TP', tagTone: 'green', note: 'Hits midpoint target at 1.0880 (+50 pips · 1:2.5 R:R).' },
    ],
    lines: [
      { price: 1.0820, label: 'Yesterday Low PDL (1.0820)', color: 'red', startIdx: 0 },
      { price: 1.0830, label: 'Reclaim Entry (1.0830)', color: 'gold', startIdx: 3 },
      { price: 1.0810, label: 'SL Below Sweep (1.0810)', color: 'red', dashed: true, startIdx: 1 },
      { price: 1.0880, label: 'TP Midpoint (1.0880)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 1.0820, bottom: 1.0811, startIdx: 1, endIdx: 2, label: 'Liquidity Raid', color: 'red' },
    ],
  },
  {
    id: 'ict-2022-model',
    code: 'ICT 22',
    title: 'ICT 2022 Model (Sweep → MSS → FVG)',
    category: 'Core Strategies',
    difficulty: 'Intermediate',
    tagline: 'One of the cleanest mechanical playbooks: Sweep liquidity, confirm violent MSS, enter the FVG.',
    matchKeywords: ['ict 2022', '2022 model', 'mss', 'market structure shift', 'fvg', 'displacement', 'sweep', 'silver bullet', 'strategy'],
    whatIsIt:
      'The ICT 2022 Model combines three strict ingredients into a repeatable sequence: (1) Liquidity Sweep of an obvious high or low, (2) violent Displacement breaking structure (Market Structure Shift / MSS), and (3) a pullback entry into the fresh 3-candle Fair Value Gap (FVG) left behind by that impulse.',
    whyItWorks:
      'It refuses to guess tops or bottoms. The sweep proves smart money collected fuel; the violent MSS with an FVG proves institutions just flipped control; and the FVG retest lets you enter with a tiny stop loss instead of chasing.',
    howItForms: [
      'Identify a clear Sell-Side Liquidity (SSL) low or Buy-Side Liquidity (BSL) high during a Killzone.',
      'Wait for price to violently sweep beyond that level (taking out retail stops).',
      'Require a fast, full-body displacement move breaking the prior minor swing (MSS) that leaves an open 3-candle FVG.',
      'Place a Limit/confirmation entry at the FVG edge or 50% midpoint, SL past the displacement extreme, TP at opposing liquidity.',
    ],
    howItAppears: [
      'A sharp stop-hunt wick followed immediately by oversized candles leaving a visible empty gap between Candle 1 and Candle 3.',
      'Calm, slower retracement drifting straight back into the gap before resuming sharply.',
    ],
    whenAndWhere: {
      timeframes: 'Mark liquidity on H1/M15 · Execute the 3-step trigger on M1, M5, or M15.',
      sessions: 'London Open (10:00–12:00 EAT) or NY AM Session (15:30–18:00 EAT).',
      location: 'Directly after sweeping an Asian, London, or previous swing high/low.',
    },
    tradePlan: {
      entry: 'Limit or rejection close inside the fresh FVG (midpoint 1.2649 in this example) created by the MSS leg.',
      stopLoss: '1–2 pips past the sweep extreme (or safely behind Candle 1 of the FVG if tighter).',
      takeProfit: 'Opposing swing liquidity pool (min 1:2 to 1:3 R:R; take partial at 1:1.5 and move SL to BE).',
      whenToWait: 'WAIT if the structure break crawls slowly with overlapping tiny candles and leaves NO Fair Value Gap — that is NOT real displacement.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'M5',
      direction: 'BUY',
      entry: '1.2649',
      sl: '1.2629',
      tp: '1.2709',
      rr: '1:3.0',
      story:
        'GBP/USD swept SSL at 1.2630, then exploded upward breaking MSS (1.2648) while leaving a clean 10-pip FVG between 1.2644 and 1.2654. Entering the 50% retest (1.2649) with a 20-pip stop caught +60 pips to 1.2709.',
    },
    beginnerMistake: 'Entering on the very first green candle after the sweep before seeing BOTH a body-close MSS and a real FVG.',
    proRule: 'All three must exist in order: Sweep → Displacement MSS → Clean FVG. Missing even one = NO TRADE.',
    bars: [
      { label: 'B0', open: 1.2650, high: 1.2652, low: 1.2642, close: 1.2644, note: 'Minor swing high sits just above (MSS line 1.2648).' },
      { label: 'Swp', open: 1.2644, high: 1.2645, low: 1.2630, close: 1.2641, tag: 'SSL SWEEP', tagTone: 'red', note: 'Step 1: Sharp wick sweeps sell-side stops at 1.2630!' },
      { label: 'B2', open: 1.2641, high: 1.2644, low: 1.2639, close: 1.2643, note: 'FVG left anchor (high 1.2644).' },
      { label: 'MSS', open: 1.2643, high: 1.2659, low: 1.2642, close: 1.2657, tag: 'MSS DISP', tagTone: 'sky', note: 'Step 2: Violent green displacement closes above 1.2648!' },
      { label: 'B4', open: 1.2657, high: 1.2663, low: 1.2654, close: 1.2661, note: 'FVG right anchor (low 1.2654) leaves 10-pip gap 1.2644–1.2654.' },
      { label: 'Ret', open: 1.2661, high: 1.2662, low: 1.2648, close: 1.2655, tag: 'FVG ENTRY', tagTone: 'gold', note: 'Step 3: Retest taps 50% FVG (1.2649) & rejects upward — BUY!' },
      { label: 'B6', open: 1.2655, high: 1.2682, low: 1.2654, close: 1.2679, note: 'Institutional expansion drives away from the gap.' },
      { label: 'TP', open: 1.2679, high: 1.2712, low: 1.2678, close: 1.2709, tag: 'TP +3R', tagTone: 'green', note: 'Opposing buy-side liquidity hit at 1.2709 (+60 pips).' },
    ],
    lines: [
      { price: 1.2648, label: 'MSS Break Level (1.2648)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.2649, label: '50% FVG Entry (1.2649)', color: 'gold', startIdx: 4 },
      { price: 1.2629, label: 'SL Below Sweep (1.2629)', color: 'red', dashed: true, startIdx: 1 },
      { price: 1.2709, label: 'TP Liquidity (1.2709)', color: 'green', dashed: true, startIdx: 4 },
    ],
    zones: [
      { top: 1.2654, bottom: 1.2644, startIdx: 2, endIdx: 5, label: 'Fresh 10-pip FVG', color: 'gold' },
    ],
  },
  {
    id: 'smt-divergence',
    code: 'SMT',
    title: 'SMT Divergence (Correlated Pairs)',
    category: 'Core Strategies',
    difficulty: 'Intermediate',
    tagline: 'Spot when twin pairs disagree at a key level — exposing institutional traps before reversal.',
    matchKeywords: ['smt', 'divergence', 'correlation', 'correlated', 'eurusd', 'gbpusd', 'nas100', 'us30', 'smart money tool', 'strategy'],
    whatIsIt:
      'Smart Money Tool (SMT) Divergence compares two closely correlated markets side-by-side (like EUR/USD vs GBP/USD, or NAS100 vs US30). Normally they print lower lows together. When ONE pair sweeps below a prior low while its twin REFUSES and holds a higher low, that crack reveals institutional manipulation.',
    whyItWorks:
      'Big banks accumulate or distribute heavily enough to distort one market’s liquidity sweep while failing to push the correlated twin equally far. It acts as an X-ray telling you whether a sweep is genuine or a trap.',
    howItForms: [
      'Open two correlated charts side-by-side (EUR/USD + GBP/USD, or NAS100 + US30).',
      'Wait for price to reach a major session high/low, PDH/PDL, or HTF zone.',
      'Check if Pair A sweeps the prior low/high while Pair B stops short and holds a Higher Low (or Lower High).',
      'Confirm the reversal with a local M5/M15 shift close on the pair you want to execute.',
    ],
    howItAppears: [
      'Pair A (EUR/USD here) dips below its prior swing low (`1.0828` → `1.0818`).',
      'Pair B (GBP/USD twin) holds strictly ABOVE its corresponding low — an invisible institutional crack.',
    ],
    whenAndWhere: {
      timeframes: 'M5 / M15 / H1 (at aligned swing timestamps).',
      sessions: 'London Open (10:00–12:30 EAT) & NY AM Session (15:30–18:00 EAT).',
      location: 'Only at meaningful highs/lows (PDH/PDL, Asian High/Low, H4 zone) — ignore random mid-range noise.',
    },
    tradePlan: {
      entry: 'Trade the stronger twin (for buys, the pair holding higher low) OR enter the swept pair once it closes back above its broken swing (`1.0836`).',
      stopLoss: '2 pips beyond the swept extreme (`1.0816` in this example).',
      takeProfit: 'Opposite session range high/low or nearest H1 liquidity pool (min 1:2.5 R:R).',
      whenToWait: 'WAIT if BOTH correlated pairs break their lows cleanly with strong bodies — zero divergence means real shared momentum.',
    },
    realExample: {
      pair: 'EUR/USD',
      timeframe: 'M15',
      direction: 'BUY',
      entry: '1.0836',
      sl: '1.0816',
      tp: '1.0886',
      rr: '1:2.5',
      story:
        'At 15:45 EAT, EUR/USD undercut its prior low (1.0828 → 1.0818) while GBP/USD refused and printed a higher low. That SMT crack tipped off institutional buying — closing back at 1.0836 delivered +50 pips to 1.0886.',
    },
    beginnerMistake: 'Buying instantly the moment you spot divergence without waiting for a confirmation close back upward.',
    proRule: 'SMT is a WARNING light, never a blind entry. Always pair SMT with a key level + confirmation close.',
    bars: [
      { label: 'L1', open: 1.0838, high: 1.0842, low: 1.0828, close: 1.0832, note: 'EUR prior low 1.0828 (GBP matched low at the exact same time).' },
      { label: 'B2', open: 1.0832, high: 1.0840, low: 1.0830, close: 1.0837, note: 'Mild bounce forms swing range.' },
      { label: 'B3', open: 1.0837, high: 1.0839, low: 1.0829, close: 1.0831, note: 'Sellers push back down toward L1.' },
      { label: 'SMT', open: 1.0831, high: 1.0833, low: 1.0818, close: 1.0827, tag: 'SMT LOW', tagTone: 'sky', note: 'EUR sweeps 10p lower (1.0818) while twin GBP holds HIGHER LOW!' },
      { label: 'Conf', open: 1.0827, high: 1.0839, low: 1.0825, close: 1.0836, tag: 'CONFIRM', tagTone: 'gold', note: 'Strong green close back above 1.0833 confirms reversal — BUY!' },
      { label: 'B6', open: 1.0836, high: 1.0858, low: 1.0834, close: 1.0855, note: 'Both correlated pairs now surge higher in sync.' },
      { label: 'B7', open: 1.0855, high: 1.0874, low: 1.0852, close: 1.0871, note: 'Clean buyer control with zero pullback threat.' },
      { label: 'TP', open: 1.0871, high: 1.0889, low: 1.0869, close: 1.0886, tag: 'TP +2.5R', tagTone: 'green', note: 'Opposing swing target hit at 1.0886 (+50 pips).' },
    ],
    lines: [
      { price: 1.0828, label: 'EUR Prior Low / Twin Held Above (1.0828)', color: 'sky', dashed: true, startIdx: 0 },
      { price: 1.0836, label: 'Confirmation Entry (1.0836)', color: 'gold', startIdx: 4 },
      { price: 1.0816, label: 'SL Below Sweep (1.0816)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.0886, label: 'TP Target (1.0886)', color: 'green', dashed: true, startIdx: 4 },
    ],
    zones: [
      { top: 1.0828, bottom: 1.0818, startIdx: 3, endIdx: 3, label: 'SMT Crack Zone', color: 'sky' },
    ],
  },
  {
    id: 'fakey-inside-bar',
    code: 'FAKEY',
    title: 'Fakey Pattern (False Inside-Bar Breakout)',
    category: 'Core Strategies',
    difficulty: 'Beginner',
    tagline: 'Spot coiled energy inside a Mother Bar, then profit when the fake breakout snaps back.',
    matchKeywords: ['fakey', 'inside bar', 'mother bar', 'false breakout', 'price action', 'swing', 'h4', 'daily', 'strategy'],
    whatIsIt:
      'A Fakey forms in 3 clean candles: (1) a tall Mother Bar, (2) a smaller Inside Bar fully trapped inside the Mother Bar’s high-low range (coiled energy), and (3) a Fakey Bar that pokes outside one side to trap eager breakout traders before slamming back inside.',
    whyItWorks:
      'Breakout traders pile in the instant the Inside Bar high or low breaks. When institutional players reject that move and shove price back inside the Mother Bar, all those trapped stops fuel a fast move toward the opposite side.',
    howItForms: [
      'Find a clear Mother Bar (candle range 1.3640–1.3680 here).',
      'Wait for the next candle (Inside Bar) to stay strictly INSIDE both the high and low of the Mother Bar.',
      'Watch the 3rd candle wick past the Inside/Mother Bar edge to grab breakout orders, then close back inside.',
      'Enter right on the rejection close (or minor break of the Inside Bar opposite end), SL just past the fakeout wick.',
    ],
    howItAppears: [
      'Compact "baby candle" tucked neatly inside its parent candle.',
      'Next candle leaves a long trapping wick outside the box and finishes pointing the opposite way.',
    ],
    whenAndWhere: {
      timeframes: 'Best on H4 and Daily (great if you can’t watch charts all day!).',
      sessions: 'Check once per H4 close or Daily close (23:00–00:00 EAT).',
      location: 'Strongest when forming at clear H4/D1 resistance (for sells) or support (for buys).',
    },
    tradePlan: {
      entry: 'Sell on the close of the bearish Fakey bar (`1.3658`) back inside the Mother Bar (mirror for buys).',
      stopLoss: '3–5 pips beyond the fakeout wick tip (`1.3694` in this example).',
      takeProfit: 'Opposite end of the Mother Bar first, then next major swing for at least 1:2.0 R:R.',
      whenToWait: 'WAIT if the breakout bar closes with a thick solid body FAR outside the Mother Bar — no snap-back = no Fakey.',
    },
    realExample: {
      pair: 'USD/CAD',
      timeframe: 'H4',
      direction: 'SELL',
      entry: '1.3658',
      sl: '1.3694',
      tp: '1.3586',
      rr: '1:2.0',
      story:
        'At resistance, USD/CAD formed Mother Bar (1.3640–1.3680) followed by an Inside Bar (1.3648–1.3672). The Fakey spiked to 1.3690 trapping bulls, then closed bearish at 1.3658. Risking 36 pips delivered 72 pips cleanly to 1.3586.',
    },
    beginnerMistake: 'Counting a candle whose wick pokes outside the Mother Bar as an "Inside Bar" — it must stay strictly inside.',
    proRule: 'Only trade Fakeys at key HTF support/resistance — skip messy inside bars stuck in dead sideways chop.',
    bars: [
      { label: 'B1', open: 1.3635, high: 1.3658, low: 1.3630, close: 1.3652, note: 'Price pushes up toward H4 resistance.' },
      { label: 'M', open: 1.3652, high: 1.3680, low: 1.3640, close: 1.3670, tag: 'MOTHER', tagTone: 'sky', note: 'Mother Bar defines the range (1.3640–1.3680).' },
      { label: 'IB', open: 1.3670, high: 1.3672, low: 1.3648, close: 1.3666, tag: 'INSIDE', tagTone: 'slate', note: 'Inside Bar tucked strictly inside Mother Bar — energy coils!' },
      { label: 'FK', open: 1.3666, high: 1.3690, low: 1.3655, close: 1.3658, tag: 'FAKEY', tagTone: 'red', note: 'Fakeout wick to 1.3690 traps bulls, closes back inside at 1.3658 — SELL!' },
      { label: 'B5', open: 1.3658, high: 1.3661, low: 1.3632, close: 1.3636, note: 'Breaks below Mother Low as trapped buyers bail out.' },
      { label: 'B6', open: 1.3636, high: 1.3640, low: 1.3608, close: 1.3612, note: 'Steady H4 downside expansion.' },
      { label: 'TP', open: 1.3612, high: 1.3615, low: 1.3582, close: 1.3586, tag: 'TP +2R', tagTone: 'green', note: 'Target reached at 1.3586 (+72 pips · 1:2 R:R).' },
    ],
    lines: [
      { price: 1.3680, label: 'Mother High (1.3680)', color: 'sky', dashed: true, startIdx: 1 },
      { price: 1.3640, label: 'Mother Low (1.3640)', color: 'sky', dashed: true, startIdx: 1 },
      { price: 1.3658, label: 'Fakey Sell Entry (1.3658)', color: 'gold', startIdx: 3 },
      { price: 1.3694, label: 'SL Above Wick (1.3694)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.3586, label: 'TP Target (1.3586)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 1.3680, bottom: 1.3640, startIdx: 1, endIdx: 2, label: 'Mother Range', color: 'sky' },
    ],
  },
  {
    id: 'adr-london-close',
    code: 'ADR LC',
    title: 'ADR Exhaustion / London Close Reversal',
    category: 'Core Strategies',
    difficulty: 'Intermediate',
    tagline: 'When a pair runs out of daily fuel by 18:00 EAT, trade the bank profit-taking pullback.',
    matchKeywords: ['adr', 'average daily range', 'london close', 'exhaustion', 'reversal', '18:00 eat', 'profit taking', 'strategy'],
    whatIsIt:
      'Every currency pair has an Average Daily Range (ADR) — e.g., ~100 pips on GBP/USD. When price has already burned 100%+ of its daily fuel into a major H4/D1 level right as European banks close (18:00–20:00 EAT), dealers lock in profits, creating a high-probability 30–50% snap-back retracement.',
    whyItWorks:
      'London desks account for the largest chunk of FX volume and must flatten or trim intraday risk before going home. Late retail buyers chasing the top of an overextended day become the exit liquidity for those closing longs.',
    howItForms: [
      'Check today’s High-to-Low pip range versus the 14-day ADR (e.g., 110 pips moved vs 100-pip ADR = 110% exhausted!).',
      'Wait for price to stall at a clean HTF supply/demand zone during 18:00–20:00 EAT.',
      'Spot a long rejection wick or engulfing shift candle closing away from the daily extreme.',
      'Target a realistic 30–50% retracement of the day’s move (do NOT greedily ask for a full 100% reversal).',
    ],
    howItAppears: [
      'Steep all-day trend suddenly slows down with overlapping wicks at a round number / HTF zone.',
      'First decisive counter-trend candle breaks the most recent M15 higher low (for sells) or lower high (for buys).',
    ],
    whenAndWhere: {
      timeframes: 'Check Daily ADR · Execute on M15.',
      sessions: 'London Close Window: 18:00–20:00 EAT (BST summer) · 19:00–21:00 EAT (GMT winter).',
      location: 'At ≥95–120% ADR extension into a key H4/Daily level.',
    },
    tradePlan: {
      entry: 'Enter after the ADR exhaustion rejection wick AND a bearish/bullish M15 confirmation close (`1.2738` here).',
      stopLoss: '4–6 pips beyond the daily high/low exhaustion peak (`1.2756`).',
      takeProfit: '30–50% retracement of the day’s run (`1.2693` = ~41% pullback, 1:2.5 R:R).',
      whenToWait: 'WAIT on central bank decision days (FOMC/BOE/ECB) or major NFP surprises — macro trend days routinely blow past 180–220% ADR.',
    },
    realExample: {
      pair: 'GBP/USD',
      timeframe: 'M15',
      direction: 'SELL',
      entry: '1.2738',
      sl: '1.2756',
      tp: '1.2693',
      rr: '1:2.5',
      story:
        'From its 1.2640 daily low, GBP/USD surged 110 pips to 1.2750 (110% of its 100-pip ADR) by 18:15 EAT into H4 supply. Long upper wick rejection closed at 1.2738; SL 1.2756 (18p) yielded +45p on the London Close unwind to 1.2693.',
    },
    beginnerMistake: 'Shorting blindly just because price hit 100% ADR on a massive news catalyst day with zero rejection candle.',
    proRule: 'Only fade ADR exhaustion on calm non-FOMC days when the clock reads London Close AND price rejects an HTF level.',
    bars: [
      { label: 'B1', open: 1.2690, high: 1.2708, low: 1.2688, close: 1.2705, note: 'London drives higher toward 70% of daily ADR.' },
      { label: 'B2', open: 1.2705, high: 1.2724, low: 1.2702, close: 1.2721, note: 'NY adds momentum pushing range past 80 pips.' },
      { label: 'B3', open: 1.2721, high: 1.2740, low: 1.2719, close: 1.2736, note: '100% ADR reached (1.2740) right into H4 supply.' },
      { label: 'EXH', open: 1.2736, high: 1.2750, low: 1.2732, close: 1.2738, tag: 'ADR EXHAUST', tagTone: 'red', note: '110% ADR spike rejected sharply by 18:15 EAT — SELL on close!' },
      { label: 'B5', open: 1.2738, high: 1.2740, low: 1.2720, close: 1.2723, tag: 'SHIFT', tagTone: 'gold', note: 'London desks close intraday longs; shift candle confirms pullback.' },
      { label: 'B6', open: 1.2723, high: 1.2725, low: 1.2704, close: 1.2707, note: 'Smooth profit-taking unwind with minimal bounce.' },
      { label: 'TP', open: 1.2707, high: 1.2710, low: 1.2690, close: 1.2693, tag: 'TP 40% RET', tagTone: 'green', note: '45-pip London Close pullback complete (1.2693 · 1:2.5 R:R).' },
    ],
    lines: [
      { price: 1.2740, label: '100% ADR Line (1.2740)', color: 'red', dashed: true, startIdx: 0 },
      { price: 1.2738, label: 'Exhaustion Entry (1.2738)', color: 'gold', startIdx: 3 },
      { price: 1.2756, label: 'SL Above Peak (1.2756)', color: 'red', dashed: true, startIdx: 3 },
      { price: 1.2693, label: 'TP ~41% Pullback (1.2693)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 1.2750, bottom: 1.2740, startIdx: 2, endIdx: 4, label: '100%+ ADR Exhaustion', color: 'red' },
    ],
  },
  {
    id: 'vwap-pullback',
    code: 'VWAP',
    title: 'Session VWAP Pullback & Value Entry',
    category: 'Core Strategies',
    difficulty: 'Beginner',
    tagline: 'Buy/sell fair value where big desks benchmark their fills — never chase extended spikes.',
    matchKeywords: ['vwap', 'volume weighted average price', 'pullback', 'mean reversion', 'nas100', 'us30', 'gold', 'xauusd', 'strategy'],
    whatIsIt:
      'VWAP (Volume-Weighted Average Price) shows the true average price weighted by volume for the current session. Big funds judge their execution against it: on a trending day, pullbacks into VWAP act as a magnet where institutions reload in the trend direction.',
    whyItWorks:
      'If a desk bought too far above VWAP, they look bad against their benchmark. So whenever price stretches upward and calmly drifts back to the VWAP line, institutional algorithms step in to defend value and push higher.',
    howItForms: [
      'Turn on the Session VWAP indicator (built free into TradingView — zero clutter!).',
      'Confirm clear trend bias: price spends most candles cleanly ABOVE a rising VWAP (uptrend) or BELOW a falling VWAP (downtrend).',
      'Wait patiently for a calm pullback that dips back into VWAP without slamming through it.',
      'Enter on the rejection candle closing back in the trend direction, SL comfortably on the far side of VWAP.',
    ],
    howItAppears: [
      'Clean impulse away from VWAP followed by a slow, shrinking-body drift right onto the line.',
      'Decisive lower-wick bounce (uptrend) or upper-wick reject (downtrend) right off VWAP.',
    ],
    whenAndWhere: {
      timeframes: 'M5 or M15 (Gold XAU/USD, NAS100, US30, and high-volume FX majors).',
      sessions: 'Peak Volume: London Open (10:00–13:00 EAT) & NY Cash Session (16:30–19:30 EAT).',
      location: 'Directly on the Session VWAP line — avoid entries stretched far away from it.',
    },
    tradePlan: {
      entry: 'Enter on the bullish rejection close off VWAP (`20,125` on NAS100 here; mirror below VWAP for sells).',
      stopLoss: 'Just past the far side of the VWAP pocket (`20,100`, 25 pts risk).',
      takeProfit: 'Re-test prior session high first (move SL to BE), then extend toward 1:2.4+ R:R (`20,185`).',
      whenToWait: 'WAIT when price chops back and forth slicing through a completely FLAT horizontal VWAP — that signals a dead range day.',
    },
    realExample: {
      pair: 'NAS100',
      timeframe: 'M5',
      direction: 'BUY',
      entry: '20,125',
      sl: '20,100',
      tp: '20,185',
      rr: '1:2.4',
      story:
        'After the NY Open impulse pushed NAS100 to 20,152, chasing buyers got stopped during the dip. Waiting patiently for the tap back to Session VWAP (20,120) triggered a clean bounce at 20,125 with 25 pts risk for +60 pts to 20,185.',
    },
    beginnerMistake: 'Buying at the very top of a huge green candle stretched far above VWAP instead of waiting for value.',
    proRule: 'Slope + Side = Filter. Only buy pullbacks on a rising VWAP, and stop trading VWAP bounces when it flattens dead.',
    bars: [
      { label: 'B1', open: 20110, high: 20135, low: 20108, close: 20132, note: 'Strong push opens cleanly above Session VWAP (20,120).' },
      { label: 'B2', open: 20132, high: 20152, low: 20130, close: 20148, note: 'Extended spike above value — too expensive to chase!' },
      { label: 'B3', open: 20148, high: 20150, low: 20131, close: 20134, note: 'Healthy calm pullback drifts back toward VWAP.' },
      { label: 'VW', open: 20134, high: 20135, low: 20116, close: 20125, tag: 'VWAP TAP', tagTone: 'gold', note: 'Wick taps VWAP (20,120) & buyers defend aggressively — BUY!' },
      { label: 'B5', open: 20125, high: 20149, low: 20124, close: 20146, note: 'Institutional reload drives price back toward highs.' },
      { label: 'B6', open: 20146, high: 20168, low: 20143, close: 20164, note: 'Clears prior high (20,152) cleanly — SL moved to BE.' },
      { label: 'TP', open: 20164, high: 20189, low: 20161, close: 20185, tag: 'TP +2.4R', tagTone: 'green', note: 'Trend continuation hits 20,185 (+60 pts · 1:2.4 R:R).' },
    ],
    lines: [
      { price: 20120, label: 'Session VWAP (20,120)', color: 'sky', startIdx: 0 },
      { price: 20125, label: 'VWAP Entry (20,125)', color: 'gold', startIdx: 3 },
      { price: 20100, label: 'SL Below VWAP (20,100)', color: 'red', dashed: true, startIdx: 3 },
      { price: 20185, label: 'TP Target (20,185)', color: 'green', dashed: true, startIdx: 3 },
    ],
    zones: [
      { top: 20125, bottom: 20115, startIdx: 0, endIdx: 5, label: 'VWAP Value Pocket', color: 'sky' },
    ],
  },
];

export interface PillarAtlasConfig {
  badge: string;
  heading: string;
  subtitle: string;
  cardIds: string[];
}

export const PILLAR_VISUAL_CONFIG: Record<string, PillarAtlasConfig> = {
  '/fx-academy': {
    badge: 'Academy Core Visual Guides',
    heading: 'Academy Concept Cards (Foundations & Smart Money)',
    subtitle: 'Clickable beginner-first cards strictly for Pillar 01 Academy fundamentals — structure, imbalances, liquidity traps, and the daily AMD cycle.',
    cardIds: ['bos', 'choch', 'fvg', 'liquidity-sweep', 'order-block', 'amd-po3'],
  },
  '/chart-mastery': {
    badge: 'Chart Reading Visual Guides',
    heading: 'Chart Mastery Price Action Cards',
    subtitle: 'Spot rejection candles, support/resistance flips, market structure, and top-down timeframe alignment with clickable replay charts.',
    cardIds: ['candle-anatomy', 'sr-flip', 'bos', 'choch', 'top-down'],
  },
  '/strategy-vault': {
    badge: 'Strategy Vault Playbook Cards',
    heading: 'Complete Tradeable Strategy Field Guide',
    subtitle: 'Independent entry-to-exit visual guides for the Strategy Vault setups — how each strategy forms, when to execute, and when to WAIT.',
    cardIds: [
      'top-down',
      'orb',
      'crt',
      'judas-swing',
      'asian-sweep',
      'breaker-ifvg',
      'ote-fib',
      'ema-rsi',
      'pdh-pdl-sweep',
      'ict-2022-model',
      'smt-divergence',
      'fakey-inside-bar',
      'adr-london-close',
      'vwap-pullback',
    ],
  },
  '/ai-scanner': {
    badge: 'Scanner Signal Visuals',
    heading: 'Patterns Tracked by the Scanner Engine',
    subtitle: 'Visual references for the core institutional confluence triggers the scanner detects across live pairs.',
    cardIds: ['bos', 'fvg', 'liquidity-sweep', 'ote-fib'],
  },
  '/risk-management': {
    badge: 'Risk Execution Visuals',
    heading: 'Stop Loss & Multi-Target Exit Guide',
    subtitle: 'See exactly how logical stop-loss invalidation, partial TP1 breakeven protection, and 1:3 R:R targeting work on a real chart.',
    cardIds: ['sl-tp-plan'],
  },
  '/psychology': {
    badge: 'Mindset Pillar',
    heading: '',
    subtitle: '',
    cardIds: [],
  },
  '/live-pulse': {
    badge: 'Daily Bias & Session Visuals',
    heading: 'Macro Bias, Session Cycle & Event Hazards',
    subtitle: 'How HTF top-down bias, the daily AMD session cycle, and news/holiday volatility traps shape today’s market.',
    cardIds: ['top-down', 'amd-po3', 'news-holiday-trap'],
  },
  '/growth-lab': {
    badge: 'Execution Review Visuals',
    heading: 'Trade Review & Exit Discipline Card',
    subtitle: 'Audit every closed trade against clean stop-loss placement, partial exits, and fixed R:R math.',
    cardIds: ['sl-tp-plan'],
  },
  '/macro-safety': {
    badge: 'Macro & Holiday Safety Guide',
    heading: 'News Spikes & Bank Holiday Thin Liquidity',
    subtitle: 'Understand the exact difference between an NFP/CPI spread explosion and a quiet Bank Holiday trap before taking a trade.',
    cardIds: ['news-holiday-trap'],
  },
  '/news-radar': {
    badge: 'News & Holiday Field Guide',
    heading: 'How to Read News Spikes & Bank Holidays',
    subtitle: 'See why pros stay flat -15m/+15m around high-impact releases and adjust expectations on thin-liquidity Bank Holidays.',
    cardIds: ['news-holiday-trap'],
  },
};

export function getCardsForPillar(pillarId?: string): VisualConceptCardData[] {
  if (!pillarId) return VISUAL_CONCEPT_ATLAS;
  const config = PILLAR_VISUAL_CONFIG[pillarId];
  if (!config) return VISUAL_CONCEPT_ATLAS;
  return config.cardIds
    .map((id) => VISUAL_CONCEPT_ATLAS.find((c) => c.id === id))
    .filter((c): c is VisualConceptCardData => Boolean(c));
}

export function matchConceptsForLesson(
  title: string,
  summary: string,
  concept: string,
  bulletPoints: string[] = [],
  pillarId?: string
): VisualConceptCardData[] {
  const pool = getCardsForPillar(pillarId);
  if (pool.length === 0) return [];

  const haystack = `${title} ${summary} ${concept} ${bulletPoints.join(' ')}`.toLowerCase();
  const scored = pool
    .map((card) => {
      let score = 0;
      for (const kw of card.matchKeywords) {
        if (haystack.includes(kw)) score += kw.length > 4 ? 3 : 2;
      }
      return { card, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length >= 2) {
    return scored.slice(0, Math.min(4, pool.length)).map((x) => x.card);
  }
  if (scored.length === 1) {
    const extras = pool
      .filter((c) => c.id !== scored[0].card.id)
      .slice(0, Math.min(2, Math.max(0, pool.length - 1)));
    return [scored[0].card, ...extras];
  }
  // Never fall back to cards outside this pillar's independent pool
  return pool.slice(0, Math.min(4, pool.length));
}
