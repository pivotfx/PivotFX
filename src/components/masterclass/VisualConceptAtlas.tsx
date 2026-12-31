import React, { useEffect, useMemo, useState } from 'react';
import { PillarLesson } from '../../types';
import {
  AtlasCandle,
  AtlasLine,
  AtlasZone,
  PILLAR_VISUAL_CONFIG,
  VisualAtlasCategory,
  VisualConceptCardData,
  getCardsForPillar,
  matchConceptsForLesson,
} from '../../data/academyVisualAtlas';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Crosshair,
  Eye,
  Layers,
  MapPin,
  Pause,
  PauseCircle,
  Play,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';

const LINE_COLORS: Record<AtlasLine['color'], string> = {
  gold: '#D4AF37',
  green: '#00C261',
  red: '#F43F5E',
  sky: '#38BDF8',
  slate: '#94A3B8',
};

const ZONE_COLORS: Record<AtlasZone['color'], { fill: string; stroke: string; text: string }> = {
  gold: { fill: 'rgba(212, 175, 55, 0.14)', stroke: 'rgba(212, 175, 55, 0.55)', text: '#F3D36B' },
  green: { fill: 'rgba(0, 194, 97, 0.14)', stroke: 'rgba(0, 194, 97, 0.50)', text: '#4ADE80' },
  red: { fill: 'rgba(244, 63, 94, 0.14)', stroke: 'rgba(244, 63, 94, 0.50)', text: '#FDA4AF' },
  sky: { fill: 'rgba(56, 189, 248, 0.14)', stroke: 'rgba(56, 189, 248, 0.50)', text: '#7DD3FC' },
};

const TAG_COLORS: Record<NonNullable<AtlasCandle['tagTone']>, { bg: string; text: string; border: string }> = {
  gold: { bg: '#261F0B', text: '#F3D36B', border: '#D4AF37' },
  green: { bg: '#082417', text: '#4ADE80', border: '#00C261' },
  red: { bg: '#2B0D14', text: '#FDA4AF', border: '#F43F5E' },
  sky: { bg: '#082032', text: '#7DD3FC', border: '#38BDF8' },
  slate: { bg: '#111827', text: '#CBD5E1', border: '#475569' },
};

interface CandleStoryMetrics {
  direction: 'Bullish' | 'Bearish' | 'Indecision';
  unit: string;
  decimals: number;
  bodyVal: string;
  upperVal: string;
  lowerVal: string;
  whoWon: string;
}

function describeCandleStory(bar: AtlasCandle, pair: string): CandleStoryMetrics {
  const isJpy = /JPY/i.test(pair);
  const isPoints = /XAU|NAS|US30|SPX/i.test(pair);
  const factor = isJpy ? 100 : isPoints ? 1 : 10000;
  const decimals = isJpy ? 2 : /NAS|US30/i.test(pair) ? 0 : isPoints ? 1 : 4;
  const unit = isPoints ? 'pts' : 'pips';

  const body = Math.abs(bar.close - bar.open);
  const range = Math.max(bar.high - bar.low, 1e-9);
  const upperWick = Math.max(0, bar.high - Math.max(bar.open, bar.close));
  const lowerWick = Math.max(0, Math.min(bar.open, bar.close) - bar.low);
  const isBull = bar.close > bar.open;
  const isDoji = body <= range * 0.14;

  let whoWon = isBull
    ? 'Buyers edged ahead by the close after steady two-way trading.'
    : 'Sellers edged ahead by the close after steady two-way trading.';

  if (lowerWick >= range * 0.45 && lowerWick >= body * 1.8 && upperWick < lowerWick * 0.7) {
    whoWon = 'Lower-wick rejection: sellers pushed down hard, then buyers absorbed it and snapped price back up.';
  } else if (upperWick >= range * 0.45 && upperWick >= body * 1.8 && lowerWick < upperWick * 0.7) {
    whoWon = 'Upper-wick rejection: buyers spiked higher, then sellers rejected it sharply back down.';
  } else if (upperWick >= range * 0.3 && lowerWick >= range * 0.3) {
    whoWon = 'Two-sided battle: sharp wicks both ways show stops swept on both sides before settling.';
  } else if (isDoji) {
    whoWon = 'Stalemate candle (Doji): neither side won control — wait for the next decisive close.';
  } else if (body >= range * 0.65) {
    whoWon = isBull
      ? 'Full-body bullish push: buyers controlled almost the entire candle from open to close.'
      : 'Full-body bearish push: sellers controlled almost the entire candle from open to close.';
  }

  return {
    direction: isDoji ? 'Indecision' : isBull ? 'Bullish' : 'Bearish',
    unit,
    decimals,
    bodyVal: (body * factor).toFixed(isPoints && !/NAS/i.test(pair) ? 1 : isPoints ? 0 : 1),
    upperVal: (upperWick * factor).toFixed(isPoints && !/NAS/i.test(pair) ? 1 : isPoints ? 0 : 1),
    lowerVal: (lowerWick * factor).toFixed(isPoints && !/NAS/i.test(pair) ? 1 : isPoints ? 0 : 1),
    whoWon,
  };
}

interface SpotDrillInfo {
  targetIdx: number;
  prompt: string;
  hint: string;
}

const DRILL_STORAGE_KEY = 'pivotfx_spot_drills_done';

const CARD_DRILL_META: Record<string, { tagMatch: string[]; prompt: string; hint: string }> = {
  bos: {
    tagMatch: ['BOS'],
    prompt: 'Tap the exact candle whose BODY close confirmed the Bullish Break of Structure (BOS).',
    hint: 'Look for the strong green candle that closes clearly above the prior swing high.',
  },
  choch: {
    tagMatch: ['CHoCH'],
    prompt: 'Tap the candle that printed the first Bullish Change of Character (CHoCH).',
    hint: 'Find the green candle closing above the last Lower High after the low sweep.',
  },
  fvg: {
    tagMatch: ['50% C.E.', 'DISP'],
    prompt: 'Tap the candle that pulled back into the 50% FVG midpoint (Consequent Encroachment).',
    hint: 'Look for the bearish retest bar dipping into the middle of the 3-candle gap.',
  },
  'liquidity-sweep': {
    tagMatch: ['SWEEP'],
    prompt: 'Tap the manipulation candle that swept Buy-Side Liquidity and closed back inside.',
    hint: 'Look for the tall upper wick poking past the Equal Highs before snapping down.',
  },
  'order-block': {
    tagMatch: ['Bull OB'],
    prompt: 'Tap the Bullish Order Block candle you should mark before the explosive rally.',
    hint: 'Find the LAST red candle immediately before the strong green displacement move.',
  },
  'top-down': {
    tagMatch: ['CHoCH'],
    prompt: 'Tap the M15 confirmation candle that aligned lower-timeframe flow with H4 demand.',
    hint: 'Find the strong bullish bar closing back above the minor M15 lower high.',
  },
  orb: {
    tagMatch: ['BREAK'],
    prompt: 'Tap the candle that confirmed a valid body-close breakout above the Opening Range High.',
    hint: 'Skip the opening box bars — pick the decisive green candle closing outside the box.',
  },
  'breaker-ifvg': {
    tagMatch: ['INVERT'],
    prompt: 'Tap the candle that broke down through the Bullish FVG and inverted it into resistance.',
    hint: 'Look for the heavy red displacement candle closing below the old green gap.',
  },
  'ote-fib': {
    tagMatch: ['70.5% OTE'],
    prompt: 'Tap the candle that dipped into the 70.5% OTE Discount sweet spot.',
    hint: 'Look below the 50% midpoint for the pullback low where buyers stepped in.',
  },
  crt: {
    tagMatch: ['PURGE'],
    prompt: 'Tap the candle that purged CRH and closed back inside the H4 Candle Range.',
    hint: 'Spot the upper wick poking above the reference high before reclaiming inside.',
  },
  'candle-anatomy': {
    tagMatch: ['PIN BAR'],
    prompt: 'Tap the Bullish Pin Bar showing the 20-pip lower-wick rejection at support.',
    hint: 'Look for the tiny body with a long lower wick rejecting the support zone.',
  },
  'sr-flip': {
    tagMatch: ['FLIP'],
    prompt: 'Tap the retest candle confirming broken support flipped into new resistance.',
    hint: 'Pick the candle right AFTER the big breakdown bar that wicks up to the line and fails.',
  },
  'amd-po3': {
    tagMatch: ['M: TRAP'],
    prompt: 'Tap the Manipulation (M) fakeout candle that swept the Asian Accumulation box.',
    hint: 'Look for the deep lower wick poking under the sideways box before snapping up.',
  },
  'judas-swing': {
    tagMatch: ['JUDAS'],
    prompt: 'Tap the London Judas Swing fakeout candle that trapped early breakout buyers.',
    hint: 'Spot the sharp upward spike clearing the Asian High right before the reversal slam.',
  },
  'asian-sweep': {
    tagMatch: ['SWEEP'],
    prompt: 'Tap the candle that swept the Asian Low and closed back inside the box.',
    hint: 'Look for the lower wick dipping beneath the overnight box before reclaiming inside.',
  },
  'ema-rsi': {
    tagMatch: ['EMA BOUNCE'],
    prompt: 'Tap the pullback candle that rejected the 20/50 EMA value pocket.',
    hint: 'Spot the hammer-like pullback wick dipping down toward the 50 EMA before closing green.',
  },
  'sl-tp-plan': {
    tagMatch: ['TP1 BE'],
    prompt: 'Tap the TP1 candle where you lock 50% profit and move Stop Loss to breakeven.',
    hint: 'Pick the first milestone bar mid-way between Entry and full TP2.',
  },
  'news-holiday-trap': {
    tagMatch: ['WHIPSAW'],
    prompt: 'Tap the extreme news release whipsaw candle where spreads explode both ways.',
    hint: 'Find the giant candle shooting sharply both down and up at once.',
  },
  'pdh-pdl-sweep': {
    tagMatch: ['PDL SWEEP'],
    prompt: 'Tap the manipulation candle that swept Previous Day Low and closed back inside.',
    hint: 'Spot the sharp lower wick poking beneath the PDL line before snapping back up.',
  },
  'ict-2022-model': {
    tagMatch: ['MSS DISP'],
    prompt: 'Tap the violent displacement candle that triggered the Market Structure Shift (MSS).',
    hint: 'Find the oversized green bar ripping upward right after the low sweep to create the FVG.',
  },
  'smt-divergence': {
    tagMatch: ['SMT LOW'],
    prompt: 'Tap the exact candle where EUR/USD swept lower while its twin GBP/USD held higher.',
    hint: 'Look for the deepest lower wick breaking below the prior equal low line.',
  },
  'fakey-inside-bar': {
    tagMatch: ['FAKEY'],
    prompt: 'Tap the Fakey candle that falsely broke above the Mother Bar and closed back inside.',
    hint: 'Pick the candle right AFTER the small Inside Bar with the tall trapping upper wick.',
  },
  'adr-london-close': {
    tagMatch: ['ADR EXHAUST'],
    prompt: 'Tap the ADR exhaustion rejection candle at the 18:15 EAT London Close high.',
    hint: 'Spot the candle stretching above 100% ADR with a long upper rejection wick.',
  },
  'vwap-pullback': {
    tagMatch: ['VWAP TAP'],
    prompt: 'Tap the value pullback candle that tapped Session VWAP and rejected upward.',
    hint: 'Look for the candle dipping cleanly into the VWAP pocket right before the rally resumes.',
  },
};

function getDrillForCard(card: VisualConceptCardData): SpotDrillInfo {
  const meta = CARD_DRILL_META[card.id];
  if (meta) {
    for (const candidate of meta.tagMatch) {
      const idx = card.bars.findIndex((b) => (b.tag || '').toLowerCase() === candidate.toLowerCase());
      if (idx >= 0) {
        return { targetIdx: idx, prompt: meta.prompt, hint: meta.hint };
      }
    }
  }
  const fallbackIdx = card.bars.findIndex((b) => Boolean(b.tag));
  return {
    targetIdx: fallbackIdx >= 0 ? fallbackIdx : Math.floor(card.bars.length / 2),
    prompt: 'Tap the key signal candle that triggered this setup.',
    hint: 'Watch for the decisive rejection wick, sweep, or body-close break.',
  };
}

function loadDrilledCards(): string[] {
  try {
    const raw = localStorage.getItem(DRILL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface AtlasChartSvgProps {
  bars: AtlasCandle[];
  lines: AtlasLine[];
  zones: AtlasZone[];
  visibleCount?: number;
  selectedIdx?: number;
  onSelectBar?: (idx: number) => void;
  hideAnnotations?: boolean;
  drillHighlight?: { idx: number; tone: 'correct' | 'wrong' } | null;
  compact?: boolean;
}

const AtlasChartSvg: React.FC<AtlasChartSvgProps> = ({
  bars,
  lines,
  zones,
  visibleCount,
  selectedIdx,
  onSelectBar,
  hideAnnotations = false,
  drillHighlight = null,
  compact = false,
}) => {
  const width = compact ? 260 : 720;
  const height = compact ? 96 : 270;
  const padLeft = compact ? 10 : 18;
  const padRight = compact ? 10 : 138;
  const padTop = compact ? 12 : 30;
  const padBottom = compact ? 10 : 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const shownCount = Math.max(1, Math.min(bars.length, visibleCount ?? bars.length));
  const shownBars = bars.slice(0, shownCount);

  const allPrices = [
    ...bars.flatMap((b) => [b.high, b.low]),
    ...lines.map((l) => l.price),
    ...zones.flatMap((z) => [z.top, z.bottom]),
  ];
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const range = Math.max(maxP - minP, 0.0001);
  const lo = minP - range * 0.08;
  const hi = maxP + range * 0.08;
  const span = hi - lo;

  const xStep = chartW / Math.max(bars.length, 1);
  const xCenter = (idx: number) => padLeft + idx * xStep + xStep * 0.5;
  const yOf = (price: number) => padTop + ((hi - price) / span) * chartH;
  const candleW = compact ? Math.max(5, xStep * 0.52) : Math.max(12, Math.min(28, xStep * 0.54));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto block select-none"
      role="img"
      aria-label="Annotated candlestick diagram"
    >
      {/* Subtle horizontal reference grid */}
      {!compact &&
        [0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={padLeft}
            y1={padTop + chartH * f}
            x2={width - padRight}
            y2={padTop + chartH * f}
            stroke="rgba(148,163,184,0.12)"
            strokeWidth={1}
          />
        ))}

      {/* Shaded Zones */}
      {zones.map((z, i) => {
        const startX = Math.max(padLeft, xCenter(z.startIdx) - xStep * 0.42);
        const endIdxClamped = Math.min(z.endIdx, shownCount - 1);
        if (z.startIdx >= shownCount && !compact) return null;
        const endX =
          z.endIdx >= bars.length - 1
            ? width - padRight
            : xCenter(Math.max(z.startIdx, endIdxClamped)) + xStep * 0.42;
        const yTop = yOf(Math.max(z.top, z.bottom));
        const yBot = yOf(Math.min(z.top, z.bottom));
        const style = ZONE_COLORS[z.color];
        return (
          <g key={`z-${i}`}>
            <rect
              x={startX}
              y={yTop}
              width={Math.max(8, endX - startX)}
              height={Math.max(4, yBot - yTop)}
              rx={compact ? 2 : 4}
              fill={style.fill}
              stroke={style.stroke}
              strokeWidth={compact ? 0.75 : 1}
              strokeDasharray={compact ? undefined : '4 3'}
            />
            {!compact && (
              <text
                x={startX + 6}
                y={yTop + 12}
                fill={style.text}
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={600}
              >
                {z.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Horizontal Key Lines */}
      {!hideAnnotations && lines.map((l, i) => {
        const sIdx = l.startIdx ?? 0;
        if (sIdx >= shownCount && !compact) return null;
        const x1 = Math.max(padLeft, xCenter(sIdx) - xStep * 0.35);
        const x2 = width - padRight;
        const y = yOf(l.price);
        const stroke = LINE_COLORS[l.color];
        return (
          <g key={`l-${i}`}>
            <line
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke={stroke}
              strokeWidth={compact ? 0.9 : 1.35}
              strokeDasharray={l.dashed ? '5 4' : undefined}
              opacity={compact ? 0.8 : 0.95}
            />
            {!compact && (
              <text
                x={x2 + 6}
                y={y + 3.5}
                fill={stroke}
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={700}
              >
                {l.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Candlesticks */}
      {shownBars.map((b, idx) => {
        const isBull = b.close >= b.open;
        const activeIdx = selectedIdx ?? shownCount - 1;
        const isLatest = !compact && idx === activeIdx;
        const isDrillCorrect = drillHighlight && drillHighlight.idx === idx && drillHighlight.tone === 'correct';
        const isDrillWrong = drillHighlight && drillHighlight.idx === idx && drillHighlight.tone === 'wrong';
        const bodyTop = yOf(Math.max(b.open, b.close));
        const bodyBot = yOf(Math.min(b.open, b.close));
        const bodyH = Math.max(compact ? 2 : 3, bodyBot - bodyTop);
        const cx = xCenter(idx);
        const color = isBull ? '#00C261' : '#F43F5E';

        return (
          <g
            key={`b-${idx}`}
            onClick={!compact && onSelectBar ? () => onSelectBar(idx) : undefined}
            className={!compact && onSelectBar ? 'cursor-pointer' : undefined}
          >
            {!compact && onSelectBar && (
              <rect
                x={cx - xStep * 0.44}
                y={padTop - 4}
                width={xStep * 0.88}
                height={chartH + 8}
                rx={6}
                fill={
                  isDrillCorrect
                    ? 'rgba(0, 194, 97, 0.18)'
                    : isDrillWrong
                    ? 'rgba(244, 63, 94, 0.18)'
                    : isLatest
                    ? 'rgba(212, 175, 55, 0.12)'
                    : 'transparent'
                }
                stroke={
                  isDrillCorrect
                    ? 'rgba(0, 194, 97, 0.75)'
                    : isDrillWrong
                    ? 'rgba(244, 63, 94, 0.75)'
                    : isLatest
                    ? 'rgba(212, 175, 55, 0.45)'
                    : 'transparent'
                }
                strokeWidth={1.2}
              />
            )}
            <line
              x1={cx}
              y1={yOf(b.high)}
              x2={cx}
              y2={yOf(b.low)}
              stroke={color}
              strokeWidth={compact ? 1.1 : 1.8}
              strokeLinecap="round"
            />
            <rect
              x={cx - candleW / 2}
              y={bodyTop}
              width={candleW}
              height={bodyH}
              rx={compact ? 1 : 2}
              fill={color}
              stroke={isLatest ? '#FFFFFF' : undefined}
              strokeWidth={isLatest ? 1.2 : 0}
            />
            {!compact && (
              <text
                x={cx}
                y={height - 9}
                textAnchor="middle"
                fill={isLatest ? '#F3D36B' : '#64748B'}
                fontSize={10}
                fontFamily="JetBrains Mono, monospace"
                fontWeight={isLatest ? 700 : 500}
              >
                {b.label}
              </text>
            )}
            {!compact && !hideAnnotations && b.tag && b.tagTone && (
              (() => {
                const tc = TAG_COLORS[b.tagTone];
                const placeAbove = isBull || b.tagTone === 'red' || b.tagTone === 'sky';
                const tagW = Math.max(38, b.tag.length * 6.4 + 12);
                const rawY = placeAbove ? yOf(b.high) - 21 : yOf(b.low) + 6;
                const tagY = Math.max(3, Math.min(height - 42, rawY));
                const tagX = Math.max(padLeft, Math.min(width - padRight - tagW, cx - tagW / 2));
                return (
                  <g>
                    <rect
                      x={tagX}
                      y={tagY}
                      width={tagW}
                      height={16}
                      rx={4}
                      fill={tc.bg}
                      stroke={tc.border}
                      strokeWidth={1}
                    />
                    <text
                      x={tagX + tagW / 2}
                      y={tagY + 11}
                      textAnchor="middle"
                      fill={tc.text}
                      fontSize={9}
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={700}
                    >
                      {b.tag}
                    </text>
                  </g>
                );
              })()
            )}
          </g>
        );
      })}
    </svg>
  );
};

interface VisualConceptAtlasProps {
  mode: 'lesson' | 'chamber' | 'strategies';
  lesson?: PillarLesson;
  pillarId?: string;
}

export const VisualConceptAtlas: React.FC<VisualConceptAtlasProps> = ({
  mode,
  lesson,
  pillarId,
}) => {
  const effectivePillarId = pillarId ?? (mode === 'strategies' ? '/strategy-vault' : undefined);
  const pillarConfig = effectivePillarId ? PILLAR_VISUAL_CONFIG[effectivePillarId] : undefined;
  const pillarPool = useMemo(
    () => getCardsForPillar(effectivePillarId),
    [effectivePillarId]
  );

  const availableCategories = useMemo<('All' | VisualAtlasCategory)[]>(() => {
    const unique = Array.from(new Set(pillarPool.map((c) => c.category)));
    return unique.length > 1 ? ['All', ...unique] : unique;
  }, [pillarPool]);

  const [selectedCategory, setSelectedCategory] = useState<'All' | VisualAtlasCategory>('All');
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [visibleBars, setVisibleBars] = useState<number>(99);
  const [focusedBarIdx, setFocusedBarIdx] = useState<number>(0);
  const [isPlayingStory, setIsPlayingStory] = useState<boolean>(false);
  const [showAllInLesson, setShowAllInLesson] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [chartMode, setChartMode] = useState<'story' | 'drill'>('story');
  const [drillGuessIdx, setDrillGuessIdx] = useState<number | null>(null);
  const [drillRevealed, setDrillRevealed] = useState<boolean>(false);
  const [drilledCardIds, setDrilledCardIds] = useState<string[]>(() => loadDrilledCards());

  useEffect(() => {
    setSelectedCategory('All');
    setShowAllInLesson(false);
    setIsPlayingStory(false);
    setChartMode('story');
    let pendingCard: string | null = null;
    try {
      const candidate = window.sessionStorage.getItem('pivotfx_pending_visual_card');
      if (candidate && pillarPool.some((c) => c.id === candidate)) {
        pendingCard = candidate;
        window.sessionStorage.removeItem('pivotfx_pending_visual_card');
      }
    } catch {
      // ignore storage errors
    }
    setActiveCardId(pendingCard);
  }, [effectivePillarId, pillarPool]);

  useEffect(() => {
    const onOpenCard = (e: Event) => {
      const detail = (e as CustomEvent<{ cardId: string; pillarId?: string; openChamber?: boolean }>).detail;
      if (mode === 'strategies' && detail?.openChamber !== false) {
        return;
      }
      if (detail?.cardId && pillarPool.some((c) => c.id === detail.cardId)) {
        try {
          window.sessionStorage.removeItem('pivotfx_pending_visual_card');
        } catch {
          // ignore
        }
        setSelectedCategory('All');
        setActiveCardId(detail.cardId);
        setChartMode('story');
        setVisibleBars(99);
      }
    };
    window.addEventListener('pivotfx:open-visual-card', onOpenCard);
    return () => window.removeEventListener('pivotfx:open-visual-card', onOpenCard);
  }, [pillarPool]);

  const displayedCards = useMemo<VisualConceptCardData[]>(() => {
    if (pillarPool.length === 0) return [];
    if (mode === 'lesson' && lesson && !showAllInLesson) {
      return matchConceptsForLesson(
        lesson.title,
        lesson.summary,
        lesson.concept,
        lesson.bulletPoints,
        effectivePillarId
      );
    }
    if (selectedCategory === 'All' || availableCategories.length <= 1) return pillarPool;
    return pillarPool.filter((c) => c.category === selectedCategory);
  }, [mode, lesson, showAllInLesson, selectedCategory, pillarPool, availableCategories.length, effectivePillarId]);

  const activeCardIndex = useMemo(
    () => (activeCardId ? pillarPool.findIndex((c) => c.id === activeCardId) : -1),
    [activeCardId, pillarPool]
  );
  const activeCard = activeCardIndex >= 0 ? pillarPool[activeCardIndex] : null;

  useEffect(() => {
    if (activeCard) {
      setVisibleBars(activeCard.bars.length);
      setFocusedBarIdx(activeCard.bars.length - 1);
      setIsPlayingStory(false);
      setChartMode('story');
      setDrillGuessIdx(null);
      setDrillRevealed(false);
    }
  }, [activeCard?.id]);

  useEffect(() => {
    if (!isPlayingStory || !activeCard) return;
    if (visibleBars >= activeCard.bars.length) {
      setIsPlayingStory(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = Math.min(activeCard.bars.length, visibleBars + 1);
      setVisibleBars(next);
      setFocusedBarIdx(next - 1);
    }, 1600);
    return () => window.clearTimeout(timer);
  }, [isPlayingStory, visibleBars, activeCard]);

  useEffect(() => {
    if (!activeCard || pillarPool.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCardId(null);
      if (e.key === 'ArrowRight') {
        const next = pillarPool[(activeCardIndex + 1) % pillarPool.length];
        setActiveCardId(next.id);
      }
      if (e.key === 'ArrowLeft') {
        const prev = pillarPool[(activeCardIndex - 1 + pillarPool.length) % pillarPool.length];
        setActiveCardId(prev.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCard, activeCardIndex, pillarPool]);

  const handleCopyCheatSheet = async (card: VisualConceptCardData) => {
    const text = [
      `PivotFX Visual Study Card — ${card.title} (${card.code})`,
      `What it is: ${card.whatIsIt}`,
      `Why it works: ${card.whyItWorks}`,
      `How it forms:\n${card.howItForms.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}`,
      `Entry: ${card.tradePlan.entry}`,
      `Stop Loss: ${card.tradePlan.stopLoss}`,
      `Take Profit: ${card.tradePlan.takeProfit}`,
      `When to WAIT: ${card.tradePlan.whenToWait}`,
      `Example: ${card.realExample.pair} (${card.realExample.timeframe}) ${card.realExample.direction} @ ${card.realExample.entry} | SL ${card.realExample.sl} | TP ${card.realExample.tp} (${card.realExample.rr})`,
    ].join('\n');
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedId(card.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === card.id ? null : prev)), 2000);
    }
  };

  if (pillarPool.length === 0) {
    return null;
  }

  const sectionBadge =
    mode === 'lesson'
      ? pillarConfig?.badge || 'Visual Cheat-Sheet Cards'
      : pillarConfig?.badge || `${pillarPool.length} Interactive Visual Guides`;

  const sectionHeading =
    mode === 'lesson'
      ? showAllInLesson
        ? `All ${pillarPool.length} Visual Cards in This Pillar`
        : 'Clickable Visual Examples for This Lesson'
      : pillarConfig?.heading ||
        (mode === 'strategies'
          ? 'Strategy Vault Visual Playbook'
          : 'Interactive Visual Concept Cards');

  const sectionSubtitle =
    mode === 'lesson'
      ? 'Tap any card to open a step-by-step candlestick replay, how it forms, entry/stop/target rules, and when to WAIT.'
      : pillarConfig?.subtitle ||
        'Tap any card to replay the setup step by step with plain-English notes, real numeric examples, and risk rules.';

  const shownCount = activeCard ? Math.max(1, Math.min(activeCard.bars.length, visibleBars)) : 1;
  const activeBarIndex = activeCard
    ? Math.max(0, Math.min(shownCount - 1, focusedBarIdx))
    : 0;
  const activeStepBar = activeCard ? activeCard.bars[activeBarIndex] : null;
  const activeCandleStory =
    activeCard && activeStepBar
      ? describeCandleStory(activeStepBar, activeCard.realExample.pair)
      : null;
  const gridColsClass =
    displayedCards.length === 1
      ? 'grid-cols-1 max-w-md'
      : displayedCards.length === 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-3xl'
      : displayedCards.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : mode === 'lesson' && !showAllInLesson
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <section
      id="visual-concept-atlas"
      className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/25 p-5 sm:p-6 space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3.5 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{sectionBadge}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {sectionHeading}
          </h3>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            {sectionSubtitle}
          </p>
        </div>

        {mode === 'lesson' && pillarPool.length > displayedCards.length && !showAllInLesson && (
          <button
            type="button"
            onClick={() => setShowAllInLesson(true)}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-[#D4AF37]/45 text-xs font-mono text-[#F3D36B] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Browse All {pillarPool.length} Pillar Cards</span>
          </button>
        )}

        {mode === 'lesson' && showAllInLesson && (
          <button
            type="button"
            onClick={() => setShowAllInLesson(false)}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-[#D4AF37]/45 text-xs font-mono text-[#F3D36B] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Show Lesson Matches</span>
          </button>
        )}
      </div>

      {/* Category Filter Strip (only when this pillar has multiple categories) */}
      {(mode !== 'lesson' || showAllInLesson) && availableCategories.length > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
          {availableCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[32px] px-3 py-1 rounded-lg border transition whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/50 text-[#F3D36B] font-semibold'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Clickable Visual Cards Grid */}
      <div className={`grid gap-3.5 ${gridColsClass}`}>
        {displayedCards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setActiveCardId(card.id)}
            className="group text-left rounded-2xl bg-[#070A11] border border-slate-800/90 hover:border-[#D4AF37]/60 p-3.5 flex flex-col justify-between gap-2.5 transition-all hover:bg-[#0B111E]"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 rounded bg-[#D4AF37]/12 border border-[#D4AF37]/35 text-[#F3D36B] font-bold">
                  {card.code}
                </span>
                <span
                  className={
                    card.difficulty === 'Beginner' ? 'text-[#00C261] font-semibold' : 'text-sky-300 font-semibold'
                  }
                >
                  {card.difficulty}
                </span>
              </div>

              <div className="rounded-xl bg-[#05080E] border border-slate-800/70 p-1.5 overflow-hidden">
                <AtlasChartSvg
                  bars={card.bars}
                  lines={card.lines}
                  zones={card.zones}
                  compact
                />
              </div>

              <div>
                <h4 className="text-xs sm:text-[13px] font-bold text-white group-hover:text-[#F3D36B] transition leading-snug">
                  {card.title}
                </h4>
                <p className="text-[11px] text-slate-400 leading-snug mt-1 line-clamp-2">
                  {card.tagline}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/70 flex items-center justify-between text-[10px] font-mono text-slate-400 group-hover:text-[#D4AF37] transition">
              <span>
                {drilledCardIds.includes(card.id) ? (
                  <span className="inline-flex items-center gap-1 text-[#00C261] font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Drilled</span>
                  </span>
                ) : (
                  card.category
                )}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <Eye className="w-3 h-3" />
                <span>Open &amp; Drill</span>
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Deep-Dive Elaboration Modal */}
      {activeCard && (
        <div
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setActiveCardId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeCard.title} Visual Guide`}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0A101D] border border-[#D4AF37]/45 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Sticky Header */}
            <div className="sticky top-0 z-10 bg-[#0A101D]/95 backdrop-blur-md px-5 sm:px-7 py-4 border-b border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F3D36B] font-bold">
                    {activeCard.code}
                  </span>
                  <span className="text-slate-400">{activeCard.category}</span>
                  <span aria-hidden="true" className="text-slate-700">·</span>
                  <span
                    className={
                      activeCard.difficulty === 'Beginner' ? 'text-[#00C261] font-semibold' : 'text-sky-300 font-semibold'
                    }
                  >
                    {activeCard.difficulty}
                  </span>
                  <span aria-hidden="true" className="text-slate-700">·</span>
                  <span className="text-slate-500">
                    {activeCardIndex + 1} / {pillarPool.length}
                  </span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                  {activeCard.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyCheatSheet(activeCard)}
                  className="min-h-[34px] px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 inline-flex items-center gap-1.5 transition whitespace-nowrap"
                  title="Copy study notes"
                >
                  {copiedId === activeCard.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00C261]" />
                      <span className="text-[#00C261]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span className="hidden sm:inline">Copy Note</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCardId(null)}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition"
                  aria-label="Close guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              {/* Plain-English Intro */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800/80 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider">
                    What Is It? (Plain English)
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {activeCard.whatIsIt}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800/80 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-sky-300 uppercase tracking-wider">
                    Why Does It Work?
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeCard.whyItWorks}
                  </p>
                </div>
              </div>

              {/* Optional 3-Step Timeframe Map for Top-Down Strategy */}
              {activeCard.topDownSteps && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeCard.topDownSteps.map((step, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-[#0D1526] border border-[#D4AF37]/30 space-y-1"
                    >
                      <div className="text-xs font-mono font-bold text-[#F3D36B]">{step.tf}</div>
                      <div className="text-xs font-semibold text-white">{step.role}</div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{step.lookFor}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Annotated Static Step-by-Step Candlestick Diagram + Spot the Setup Drill */}
              {(() => {
                const drill = getDrillForCard(activeCard);
                const drillSolved = drillGuessIdx === drill.targetIdx;
                const isDrillActive = chartMode === 'drill';
                const drillVisibleBars = isDrillActive && !drillSolved && !drillRevealed
                  ? Math.min(activeCard.bars.length, Math.max(drill.targetIdx + 2, 4))
                  : shownCount;
                const drillHighlight =
                  isDrillActive && drillGuessIdx !== null
                    ? { idx: drillGuessIdx, tone: drillSolved ? ('correct' as const) : ('wrong' as const) }
                    : isDrillActive && drillRevealed
                    ? { idx: drill.targetIdx, tone: 'correct' as const }
                    : null;

                const handleDrillGuess = (idx: number) => {
                  setDrillGuessIdx(idx);
                  if (idx === drill.targetIdx) {
                    setVisibleBars(activeCard.bars.length);
                    setFocusedBarIdx(idx);
                    if (!drilledCardIds.includes(activeCard.id)) {
                      const next = [...drilledCardIds, activeCard.id];
                      setDrilledCardIds(next);
                      try {
                        localStorage.setItem(DRILL_STORAGE_KEY, JSON.stringify(next));
                      } catch {
                        // ignore storage errors
                      }
                    }
                  }
                };

                return (
                  <div className="rounded-2xl bg-[#05080F] border border-slate-800/90 p-4 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                      <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-950 border border-slate-800 self-start">
                        <button
                          type="button"
                          onClick={() => {
                            setChartMode('story');
                            setDrillGuessIdx(null);
                            setDrillRevealed(false);
                          }}
                          className={`min-h-[30px] px-3 py-1 rounded-lg text-[11px] font-semibold transition ${
                            !isDrillActive
                              ? 'bg-[#D4AF37]/15 text-[#F3D36B]'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Learn &amp; Story
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlayingStory(false);
                            setChartMode('drill');
                            setDrillGuessIdx(null);
                            setDrillRevealed(false);
                          }}
                          className={`min-h-[30px] px-3 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition ${
                            isDrillActive
                              ? 'bg-[#00C261]/15 text-[#00C261]'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          <Crosshair className="w-3 h-3" />
                          <span>Spot the Setup</span>
                        </button>
                      </div>

                      {!isDrillActive ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              if (isPlayingStory) {
                                setIsPlayingStory(false);
                              } else {
                                if (shownCount >= activeCard.bars.length) {
                                  setVisibleBars(1);
                                  setFocusedBarIdx(0);
                                }
                                setIsPlayingStory(true);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 border border-[#D4AF37]/50 text-[#F3D36B] font-bold text-[11px] inline-flex items-center gap-1 transition"
                          >
                            {isPlayingStory ? (
                              <>
                                <Pause className="w-3 h-3" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3" />
                                <span>Play Story</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsPlayingStory(false);
                              setVisibleBars(1);
                              setFocusedBarIdx(0);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px]"
                          >
                            Restart
                          </button>
                          <button
                            type="button"
                            disabled={activeBarIndex <= 0}
                            onClick={() => {
                              setIsPlayingStory(false);
                              setFocusedBarIdx(Math.max(0, activeBarIndex - 1));
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 text-[11px]"
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            disabled={activeBarIndex >= activeCard.bars.length - 1}
                            onClick={() => {
                              setIsPlayingStory(false);
                              const next = Math.min(activeCard.bars.length - 1, activeBarIndex + 1);
                              setVisibleBars((v) => Math.max(v, next + 1));
                              setFocusedBarIdx(next);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 text-[11px]"
                          >
                            Next
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsPlayingStory(false);
                              setVisibleBars(activeCard.bars.length);
                              setFocusedBarIdx(activeCard.bars.length - 1);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px]"
                          >
                            Full Setup
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400">
                            {drilledCardIds.length} mastered
                          </span>
                          {!drillSolved && !drillRevealed && (
                            <button
                              type="button"
                              onClick={() => {
                                setDrillRevealed(true);
                                setVisibleBars(activeCard.bars.length);
                                setFocusedBarIdx(drill.targetIdx);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px]"
                            >
                              Reveal Answer
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isDrillActive && (
                      <div className="px-3.5 py-2.5 rounded-xl bg-[#0C1220] border border-[#00C261]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <p className="text-slate-100 font-medium leading-relaxed">
                          <strong className="text-[#00C261] font-mono mr-1.5">DRILL:</strong>
                          {drill.prompt}
                        </p>
                      </div>
                    )}

                    <AtlasChartSvg
                      bars={activeCard.bars}
                      lines={activeCard.lines}
                      zones={activeCard.zones}
                      visibleCount={drillVisibleBars}
                      selectedIdx={isDrillActive ? undefined : activeBarIndex}
                      hideAnnotations={isDrillActive && !drillSolved && !drillRevealed}
                      drillHighlight={drillHighlight}
                      onSelectBar={(idx) => {
                        if (isDrillActive) {
                          if (!drillSolved && !drillRevealed) handleDrillGuess(idx);
                          return;
                        }
                        setIsPlayingStory(false);
                        setVisibleBars((v) => Math.max(v, idx + 1));
                        setFocusedBarIdx(idx);
                      }}
                    />

                    {isDrillActive && (drillGuessIdx !== null || drillRevealed) && (
                      <div
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                          drillSolved
                            ? 'bg-emerald-950/30 border-emerald-500/45 text-emerald-100'
                            : drillRevealed
                            ? 'bg-[#0C1220] border-[#D4AF37]/40 text-slate-200'
                            : 'bg-rose-950/25 border-rose-500/40 text-rose-100'
                        }`}
                      >
                        <div className="font-mono font-bold text-[11px]">
                          {drillSolved
                            ? `Nailed it! Candle ${drill.targetIdx + 1} (${activeCard.bars[drill.targetIdx].label}) is the exact signal.`
                            : drillRevealed
                            ? `Answer revealed: Candle ${drill.targetIdx + 1} (${activeCard.bars[drill.targetIdx].label}).`
                            : `Not Candle ${(drillGuessIdx ?? 0) + 1} — try another bar!`}
                        </div>
                        <p className="leading-relaxed">
                          {drillSolved || drillRevealed
                            ? activeCard.bars[drill.targetIdx].note
                            : `Hint: ${drill.hint}`}
                        </p>
                      </div>
                    )}

                    {(!isDrillActive || drillSolved || drillRevealed) && (
                      <>
                        {/* Clickable Chapter Timeline Strip */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 touch-scroll-x">
                          {activeCard.bars.map((bar, idx) => {
                            const isActive = idx === activeBarIndex;
                            const isBull = bar.close >= bar.open;
                            return (
                              <button
                                key={`${bar.label}-${idx}`}
                                type="button"
                                onClick={() => {
                                  setIsPlayingStory(false);
                                  setVisibleBars((v) => Math.max(v, idx + 1));
                                  setFocusedBarIdx(idx);
                                }}
                                className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[10px] font-mono inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition ${
                                  isActive
                                    ? 'bg-[#D4AF37]/15 border-[#D4AF37]/55 text-[#F3D36B] font-bold'
                                    : 'bg-[#090E19] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    isBull ? 'bg-[#00C261]' : 'bg-rose-500'
                                  }`}
                                />
                                <span>
                                  {idx + 1}. {bar.tag || bar.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Live Candle Story & OHLC Anatomy Readout */}
                        {activeStepBar && activeCandleStory && (
                          <div className="p-3.5 rounded-xl bg-[#0C1220] border border-[#D4AF37]/25 space-y-2.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap font-mono text-[11px]">
                                <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#F3D36B] font-bold">
                                  Candle {activeBarIndex + 1}: {activeStepBar.label}
                                </span>
                                <span
                                  className={
                                    activeCandleStory.direction === 'Bullish'
                                      ? 'text-[#00C261] font-semibold'
                                      : activeCandleStory.direction === 'Bearish'
                                      ? 'text-rose-400 font-semibold'
                                      : 'text-slate-300 font-semibold'
                                  }
                                >
                                  {activeCandleStory.direction}
                                </span>
                                {activeStepBar.tag && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-semibold">
                                    {activeStepBar.tag}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2.5 text-[10px] font-mono text-slate-400 tabular-nums flex-wrap">
                                <span>O <strong className="text-slate-200">{activeStepBar.open.toFixed(activeCandleStory.decimals)}</strong></span>
                                <span>H <strong className="text-slate-200">{activeStepBar.high.toFixed(activeCandleStory.decimals)}</strong></span>
                                <span>L <strong className="text-slate-200">{activeStepBar.low.toFixed(activeCandleStory.decimals)}</strong></span>
                                <span>C <strong className="text-slate-200">{activeStepBar.close.toFixed(activeCandleStory.decimals)}</strong></span>
                              </div>
                            </div>

                            <p className="text-white leading-relaxed font-medium">
                              {activeStepBar.note}
                            </p>

                            <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                              <p className="text-slate-300 leading-relaxed">
                                <strong className="text-sky-300 font-mono mr-1.5">What this candle says:</strong>
                                {activeCandleStory.whoWon}
                              </p>
                              <div className="flex items-center gap-2.5 font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                                <span>Body <strong className="text-white">{activeCandleStory.bodyVal}</strong></span>
                                <span>Up Wick <strong className="text-white">{activeCandleStory.upperVal}</strong></span>
                                <span>Low Wick <strong className="text-white">{activeCandleStory.lowerVal} {activeCandleStory.unit}</strong></span>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}

              {/* How It Forms + How It Appears */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-white uppercase">
                    <Layers className="w-4 h-4 text-[#D4AF37]" />
                    <span>How It Forms (Step by Step)</span>
                  </div>
                  <ol className="space-y-2 text-xs text-slate-300 leading-relaxed">
                    {activeCard.howItForms.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-md bg-[#D4AF37]/15 text-[#F3D36B] font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-2xl bg-[#070A11] border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-white uppercase">
                    <Eye className="w-4 h-4 text-sky-300" />
                    <span>How To Spot It On A Chart</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                    {activeCard.howItAppears.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-sky-300 font-bold mt-0.5">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* When & Where */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#D4AF37]">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Best Timeframes</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{activeCard.whenAndWhere.timeframes}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-sky-300">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Best Sessions</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{activeCard.whenAndWhere.sessions}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#070A11] border border-slate-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#00C261]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Where To Look</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{activeCard.whenAndWhere.location}</p>
                </div>
              </div>

              {/* 4-Box Execution Playbook: Entry, SL, TP, WAIT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#00C261]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>How To Enter</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{activeCard.tradePlan.entry}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-950/25 border border-rose-500/30 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-rose-400">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Exit Loss (SL)</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{activeCard.tradePlan.stopLoss}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-950/20 border border-[#D4AF37]/35 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#F3D36B]">
                    <Target className="w-3.5 h-3.5" />
                    <span>Exit Profit (TP)</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{activeCard.tradePlan.takeProfit}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-700/80 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-amber-300">
                    <PauseCircle className="w-3.5 h-3.5" />
                    <span>When To WAIT</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{activeCard.tradePlan.whenToWait}</p>
                </div>
              </div>

              {/* Worked Real Numeric Example */}
              <div className="p-4 rounded-2xl bg-[#0C1220] border border-[#D4AF37]/30 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#F3D36B] font-bold">
                    Worked Example · {activeCard.realExample.pair} ({activeCard.realExample.timeframe})
                  </span>
                  <div className="flex items-center gap-3 flex-wrap tabular-nums">
                    <span
                      className={
                        activeCard.realExample.direction === 'BUY'
                          ? 'text-[#00C261] font-bold'
                          : 'text-rose-400 font-bold'
                      }
                    >
                      {activeCard.realExample.direction} @ {activeCard.realExample.entry}
                    </span>
                    <span className="text-slate-400">SL {activeCard.realExample.sl}</span>
                    <span className="text-slate-300">TP {activeCard.realExample.tp}</span>
                    <span className="text-[#D4AF37] font-bold">{activeCard.realExample.rr} R:R</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeCard.realExample.story}
                </p>
              </div>

              {/* Beginner Mistake vs Pro Rule */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-500/25 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-rose-400">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Common Beginner Mistake</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{activeCard.beginnerMistake}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/25 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#00C261]">
                    <Check className="w-3.5 h-3.5" />
                    <span>Rule To Remember</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{activeCard.proRule}</p>
                </div>
              </div>

              {/* Bottom Prev / Next Concept Navigation */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={pillarPool.length <= 1}
                  onClick={() => {
                    const prev =
                      pillarPool[(activeCardIndex - 1 + pillarPool.length) % pillarPool.length];
                    setActiveCardId(prev.id);
                  }}
                  className="min-h-[38px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-xs font-mono text-slate-200 inline-flex items-center gap-1.5 transition"
                >
                  <ChevronLeft className="w-4 h-4 text-[#D4AF37]" />
                  <span>Prev Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCardId(null)}
                  className="min-h-[38px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 transition"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={pillarPool.length <= 1}
                  onClick={() => {
                    const next = pillarPool[(activeCardIndex + 1) % pillarPool.length];
                    setActiveCardId(next.id);
                  }}
                  className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] disabled:opacity-40 text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 transition"
                >
                  <span>Next Card</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
