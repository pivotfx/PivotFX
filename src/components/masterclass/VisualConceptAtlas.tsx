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
  Eye,
  Layers,
  MapPin,
  PauseCircle,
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

interface AtlasChartSvgProps {
  bars: AtlasCandle[];
  lines: AtlasLine[];
  zones: AtlasZone[];
  visibleCount?: number;
  compact?: boolean;
}

const AtlasChartSvg: React.FC<AtlasChartSvgProps> = ({
  bars,
  lines,
  zones,
  visibleCount,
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
      {lines.map((l, i) => {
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
        const isLatest = !compact && idx === shownCount - 1;
        const bodyTop = yOf(Math.max(b.open, b.close));
        const bodyBot = yOf(Math.min(b.open, b.close));
        const bodyH = Math.max(compact ? 2 : 3, bodyBot - bodyTop);
        const cx = xCenter(idx);
        const color = isBull ? '#00C261' : '#F43F5E';

        return (
          <g key={`b-${idx}`}>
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
            {!compact && b.tag && b.tagTone && (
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
  const [showAllInLesson, setShowAllInLesson] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategory('All');
    setShowAllInLesson(false);
    setActiveCardId(null);
  }, [effectivePillarId]);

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
    }
  }, [activeCard?.id]);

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
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(card.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === card.id ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors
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
  const activeStepBar = activeCard ? activeCard.bars[shownCount - 1] : null;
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
    <section className="rounded-3xl bg-[#0C1220] border border-[#D4AF37]/25 p-5 sm:p-6 space-y-5">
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
              <span>{card.category}</span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <Eye className="w-3 h-3" />
                <span>Open Guide</span>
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

              {/* Annotated Static Step-by-Step Candlestick Diagram */}
              <div className="rounded-2xl bg-[#05080F] border border-slate-800/90 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-slate-300 font-semibold">
                    Visual Chart Sample · Bar {shownCount} of {activeCard.bars.length}
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setVisibleBars(1)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px]"
                    >
                      Replay
                    </button>
                    <button
                      type="button"
                      disabled={shownCount <= 1}
                      onClick={() => setVisibleBars((v) => Math.max(1, v - 1))}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 text-[11px]"
                    >
                      Prev Bar
                    </button>
                    <button
                      type="button"
                      disabled={shownCount >= activeCard.bars.length}
                      onClick={() => setVisibleBars((v) => Math.min(activeCard.bars.length, v + 1))}
                      className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 disabled:opacity-40 border border-[#D4AF37]/45 text-[#F3D36B] font-bold text-[11px]"
                    >
                      Next Bar
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleBars(activeCard.bars.length)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px]"
                    >
                      Full Setup
                    </button>
                  </div>
                </div>

                <AtlasChartSvg
                  bars={activeCard.bars}
                  lines={activeCard.lines}
                  zones={activeCard.zones}
                  visibleCount={shownCount}
                />

                {activeStepBar && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#0C1220] border border-slate-800 flex items-start gap-2 text-xs">
                    <span className="px-1.5 py-0.5 rounded bg-[#D4AF37]/15 text-[#F3D36B] font-mono font-bold text-[10px] shrink-0 mt-0.5">
                      {activeStepBar.label}
                    </span>
                    <p className="text-slate-200 leading-relaxed">{activeStepBar.note}</p>
                  </div>
                )}
              </div>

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
