import React, { useState, useEffect, Suspense, lazy } from 'react';
import { PillarData, PageTab } from '../types';

const FxAcademyInteractiveTools = lazy(() =>
  import('../components/tools/FxAcademyInteractiveTools').then((m) => ({ default: m.FxAcademyInteractiveTools }))
);
const ChartMasteryInteractiveTools = lazy(() =>
  import('../components/tools/ChartMasteryInteractiveTools').then((m) => ({ default: m.ChartMasteryInteractiveTools }))
);
const StrategyVaultInteractiveTools = lazy(() =>
  import('../components/tools/StrategyVaultInteractiveTools').then((m) => ({ default: m.StrategyVaultInteractiveTools }))
);
const ScannerInteractiveTools = lazy(() =>
  import('../components/tools/ScannerInteractiveTools').then((m) => ({ default: m.ScannerInteractiveTools }))
);
const RiskInteractiveTools = lazy(() =>
  import('../components/tools/RiskInteractiveTools').then((m) => ({ default: m.RiskInteractiveTools }))
);
const PsychologyInteractiveTools = lazy(() =>
  import('../components/tools/PsychologyInteractiveTools').then((m) => ({ default: m.PsychologyInteractiveTools }))
);
const LivePulseInteractiveTools = lazy(() =>
  import('../components/tools/LivePulseInteractiveTools').then((m) => ({ default: m.LivePulseInteractiveTools }))
);
const GrowthLabInteractiveTools = lazy(() =>
  import('../components/tools/GrowthLabInteractiveTools').then((m) => ({ default: m.GrowthLabInteractiveTools }))
);
const MacroTradeSafetyTools = lazy(() =>
  import('../components/tools/MacroTradeSafetyTools').then((m) => ({ default: m.MacroTradeSafetyTools }))
);
const NewsPillarWorkstation = lazy(() =>
  import('../components/tools/NewsPillarWorkstation').then((m) => ({ default: m.NewsPillarWorkstation }))
);
import { PILLARS_MASTERCLASS_DATA } from '../data/pillarsMasterclassData';
import { LessonCandleIllustration } from '../components/common/LessonCandleIllustration';
import { LessonExpoundedMastery } from '../components/masterclass/LessonExpoundedMastery';
import { VisualConceptAtlas } from '../components/masterclass/VisualConceptAtlas';
import {
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
  Check,
  ChevronRight,
  Zap,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PillarMasterclassPageProps {
  pillar: PillarData;
  onBackToLanding: () => void;
  onNavigatePillar: (route: PageTab) => void;
}

export const PillarMasterclassPage: React.FC<PillarMasterclassPageProps> = ({
  pillar,
  onBackToLanding,
  onNavigatePillar,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [showCurriculumChamber, setShowCurriculumChamber] = useState<boolean>(
    pillar.id === '/fx-academy'
  );

  // Completed Lessons per pillar stored in localStorage (scoped to pillar.id to prevent cross-pillar overwrites)
  const readCompletedLessons = (pillarId: string): string[] => {
    try {
      const saved = localStorage.getItem(`pivotfx_completed_${pillarId}`);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [completedState, setCompletedState] = useState<{ pillarId: string; ids: string[] }>(() => ({
    pillarId: pillar.id,
    ids: readCompletedLessons(pillar.id),
  }));

  const completedLessons =
    completedState.pillarId === pillar.id ? completedState.ids : readCompletedLessons(pillar.id);

  useEffect(() => {
    if (completedState.pillarId !== pillar.id) return;
    try {
      localStorage.setItem(`pivotfx_completed_${pillar.id}`, JSON.stringify(completedState.ids));
    } catch {
      // ignore storage errors
    }
  }, [completedState, pillar.id]);

  // Reset sub-views and reload progress cleanly when switching pillars (or open a deep-linked lesson)
  useEffect(() => {
    let pendingLesson: string | null = null;
    try {
      const candidate = window.sessionStorage.getItem('pivotfx_pending_lesson_id');
      if (candidate && pillar.lessons.some((l) => l.id === candidate)) {
        pendingLesson = candidate;
        window.sessionStorage.removeItem('pivotfx_pending_lesson_id');
      }
    } catch {
      // ignore storage errors
    }
    let pendingCard = false;
    try {
      const cardId = window.sessionStorage.getItem('pivotfx_pending_visual_card');
      if (cardId) pendingCard = true;
    } catch {
      // ignore
    }
    let pendingWorkstation = false;
    try {
      const rawWs = window.sessionStorage.getItem('pivotfx_pending_workstation_section');
      if (rawWs) {
        const parsed = JSON.parse(rawWs) as { pillarId?: string; sectionId?: string };
        if (parsed?.pillarId === pillar.id && parsed?.sectionId) {
          pendingWorkstation = true;
          window.sessionStorage.removeItem('pivotfx_pending_workstation_section');
        }
      }
    } catch {
      // ignore
    }
    setSelectedLessonId(pendingLesson);
    setShowCurriculumChamber(
      pendingWorkstation
        ? false
        : pendingLesson || pendingCard
        ? true
        : pillar.id === '/fx-academy'
    );
    setSearchQuery('');
    setCompletedState({
      pillarId: pillar.id,
      ids: readCompletedLessons(pillar.id),
    });
  }, [pillar.id, pillar.lessons]);

  useEffect(() => {
    const onOpenLesson = (e: Event) => {
      const detail = (e as CustomEvent<{ pillarId: string; lessonId: string }>).detail;
      if (detail?.pillarId === pillar.id && pillar.lessons.some((l) => l.id === detail.lessonId)) {
        try {
          window.sessionStorage.removeItem('pivotfx_pending_lesson_id');
        } catch {
          // ignore
        }
        setShowCurriculumChamber(true);
        setSelectedLessonId(detail.lessonId);
      }
    };
    const onOpenCard = (e: Event) => {
      const detail = (e as CustomEvent<{ pillarId?: string; cardId: string; openChamber?: boolean }>).detail;
      if ((!detail?.pillarId || detail.pillarId === pillar.id) && detail?.openChamber !== false) {
        setSelectedLessonId(null);
        setShowCurriculumChamber(true);
      }
    };
    const onOpenWorkstationSection = (e: Event) => {
      const detail = (e as CustomEvent<{ pillarId?: string; sectionId?: string }>).detail;
      if (detail?.pillarId === pillar.id) {
        try {
          window.sessionStorage.removeItem('pivotfx_pending_workstation_section');
        } catch {
          // ignore
        }
        setSelectedLessonId(null);
        setShowCurriculumChamber(false);
      }
    };
    window.addEventListener('pivotfx:open-lesson', onOpenLesson);
    window.addEventListener('pivotfx:open-visual-card', onOpenCard);
    window.addEventListener('pivotfx:open-workstation-section', onOpenWorkstationSection);
    return () => {
      window.removeEventListener('pivotfx:open-lesson', onOpenLesson);
      window.removeEventListener('pivotfx:open-visual-card', onOpenCard);
      window.removeEventListener('pivotfx:open-workstation-section', onOpenWorkstationSection);
    };
  }, [pillar.id, pillar.lessons]);

  const toggleCompleteLesson = (lessonId: string) => {
    if (completedLessons.includes(lessonId)) {
      setCompletedState({
        pillarId: pillar.id,
        ids: completedLessons.filter((id) => id !== lessonId),
      });
    } else {
      const updated = [...completedLessons, lessonId];
      setCompletedState({
        pillarId: pillar.id,
        ids: updated,
      });
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#D4AF37', '#F3E5AB', '#00C261'],
      });
    }
  };

  const progressPercent = Math.min(
    100,
    Math.round((completedLessons.length / pillar.lessons.length) * 100)
  );

  const selectedLesson = pillar.lessons.find((l) => l.id === selectedLessonId) || null;
  const selectedLessonIndex = selectedLesson ? pillar.lessons.findIndex((l) => l.id === selectedLesson.id) : -1;
  const prevLesson = selectedLessonIndex > 0 ? pillar.lessons[selectedLessonIndex - 1] : null;
  const nextLesson = selectedLessonIndex >= 0 && selectedLessonIndex < pillar.lessons.length - 1 ? pillar.lessons[selectedLessonIndex + 1] : null;
  const nextUnfinishedLesson =
    pillar.lessons.find((l) => !completedLessons.includes(l.id)) || pillar.lessons[0];

  const filteredLessons = pillar.lessons.filter((l) =>
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.concept.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      {/* 1. Header with Back to Landing & Progress Bar */}
      <div className="rounded-3xl glass-panel-gold p-6 sm:p-8 lg:p-9 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={onBackToLanding}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] text-slate-300 hover:text-white border border-white/10 text-xs font-mono font-medium transition group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform text-[#D9B44A]" />
              <span>All {PILLARS_MASTERCLASS_DATA.length} Pillars</span>
            </button>

            {selectedLesson && (
              <button
                onClick={() => {
                  setSelectedLessonId(null);
                  setShowCurriculumChamber(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D9B44A]/10 hover:bg-[#D9B44A]/20 text-[#E6C766] border border-[#D9B44A]/30 text-xs font-mono font-medium transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Lessons 01–{pillar.lessons.length}</span>
              </button>
            )}

            {showCurriculumChamber && !selectedLesson && (
              <button
                onClick={() => setShowCurriculumChamber(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D9B44A]/10 hover:bg-[#D9B44A]/20 text-[#E6C766] border border-[#D9B44A]/30 text-xs font-mono font-medium transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Pillar {pillar.number} Workstation</span>
              </button>
            )}
          </div>

          {/* Mode Switcher: 100% Pillar Independent Workstation vs Dedicated Curriculum Chamber */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#06090F]/90 border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setShowCurriculumChamber(false);
                setSelectedLessonId(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                !showCurriculumChamber && !selectedLesson
                  ? 'bg-[#D9B44A] text-[#070A10]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Live Workstation</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowCurriculumChamber(true);
                setSelectedLessonId(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition flex items-center gap-1.5 whitespace-nowrap ${
                showCurriculumChamber || selectedLesson
                  ? 'bg-[#D9B44A] text-[#070A10]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Lessons ({completedLessons.length}/{pillar.lessons.length})</span>
            </button>
          </div>
        </div>

        {/* Pillar Title & Unboxed Metadata */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 flex-wrap tabular-nums">
            <span className="text-[#E6C766] font-semibold">Pillar {pillar.number}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-slate-300">{pillar.category}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span>{pillar.badge}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-slate-200 font-medium">
              {selectedLesson
                ? `Lesson ${selectedLesson.number} of ${pillar.lessons.length}`
                : showCurriculumChamber
                ? `${pillar.lessons.length} Lessons`
                : `${pillar.lessons.length} Lessons Inside`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-white tracking-[-0.025em] leading-[1.1] text-balance">
            {selectedLesson
              ? selectedLesson.title
              : showCurriculumChamber
              ? `Pillar ${pillar.number} Curriculum (Lessons 01–${pillar.lessons.length})`
              : pillar.title}
          </h1>

          <p className="text-sm sm:text-[15px] text-slate-300/90 max-w-3xl leading-[1.65]">
            {selectedLesson
              ? selectedLesson.summary
              : showCurriculumChamber
              ? `Select any independent lesson card below to study it in isolation. Return anytime to advance to the next lesson.`
              : pillar.overview}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden tabular-nums">
            <div
              className="h-full bg-gradient-to-r from-[#B89122] via-[#D9B44A] to-[#F5E3A8] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. ISOLATED FULL-WIDTH VIEW SWITCHER (1: Single Lesson | 2: Curriculum Chamber 01-10 | 3: Workstation + Curriculum Card) */}
      <div className="space-y-8">
        {selectedLesson ? (
          /* =========================================================================
             CASE A: DEDICATED SINGLE-LESSON FOCUS VIEW
             ========================================================================= */
          <div className="space-y-6">
            <div className="print:hidden p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(null);
                    setShowCurriculumChamber(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-[#D4AF37] hover:text-white border border-slate-700 text-xs font-mono font-bold transition whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>All Lessons 01–{pillar.lessons.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(null);
                    setShowCurriculumChamber(false);
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-mono font-bold transition whitespace-nowrap"
                >
                  <span>Pillar {pillar.number} Tools</span>
                </button>
              </div>

              <div className="flex items-center gap-3 tabular-nums">
                <span className="text-xs font-mono text-slate-400">
                  Lesson {selectedLesson.number} / {pillar.lessons.length}
                </span>
                <button
                  type="button"
                  onClick={() => toggleCompleteLesson(selectedLesson.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition whitespace-nowrap ${
                    completedLessons.includes(selectedLesson.id)
                      ? 'bg-[#00C261]/20 text-[#00C261] border border-[#00C261]/40'
                      : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{completedLessons.includes(selectedLesson.id) ? 'Completed' : 'Mark Done'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-[#0C1220] overflow-hidden">
              <div className="p-6 sm:p-8 space-y-7">
                <div className="space-y-3 pb-6 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-400 flex-wrap tabular-nums">
                    <span className="text-[#D4AF37] font-bold">Lesson {selectedLesson.number}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-cyan-300 font-semibold">{selectedLesson.levelTag}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{selectedLesson.duration}</span>
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {selectedLesson.title}
                  </h2>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {selectedLesson.summary}
                  </p>
                </div>

                {/* Step 1: Plain-English Concept & Rules (Single Source — No Duplication) */}
                <div className="space-y-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>Step 1 · Learn the Core Concept</span>
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {selectedLesson.concept}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedLesson.bulletPoints.map((bp, idx) => {
                      const hasColon = bp.includes(':');
                      const heading = hasColon ? bp.split(':')[0] : `Rule ${idx + 1}`;
                      const body = hasColon ? bp.split(':').slice(1).join(':').trim() : bp;
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-[#070A11] border border-slate-800/80 space-y-1.5"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-md bg-[#D4AF37]/15 text-[#F3D36B] text-[10px] font-mono font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <strong className="text-xs sm:text-sm font-semibold text-white">
                              {heading}
                            </strong>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed pl-7">
                            {body}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Step 1B: Clickable Visual Concept & Strategy Field Guide Cards */}
                <VisualConceptAtlas mode="lesson" lesson={selectedLesson} pillarId={pillar.id} />

                {/* Step 2: Static Worked Chart Example, Study Notes & Past Closed Trades */}
                <LessonCandleIllustration lesson={selectedLesson} />

                {/* Comprehensive Deep Lesson Expounded Mastery (Real-World Case Study + MT4 Ticket + Checklist) */}
                <LessonExpoundedMastery lesson={selectedLesson} pillar={pillar} />

                {/* Bottom Prev / Return / Next Navigation Bar */}
                <div className="print:hidden pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                  {prevLesson ? (
                    <button
                      onClick={() => {
                        setSelectedLessonId(prevLesson.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-mono font-bold transition flex items-center justify-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4 text-[#D4AF37]" />
                      <span>Prev: Lesson {prevLesson.number}</span>
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  <button
                    onClick={() => {
                      setSelectedLessonId(null);
                      setShowCurriculumChamber(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl btn-gold text-black text-xs font-mono font-black uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg hover:scale-105 active:scale-95"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Return to All Lessons in Pillar {pillar.number}</span>
                  </button>

                  {nextLesson ? (
                    <button
                      onClick={() => {
                        setSelectedLessonId(nextLesson.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-mono font-bold transition flex items-center justify-center gap-2"
                    >
                      <span>Next: Lesson {nextLesson.number}</span>
                      <ChevronRight className="w-4 h-4 text-[#D4AF37]" />
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : showCurriculumChamber ? (
          /* =========================================================================
             CASE B: DEDICATED CURRICULUM CHAMBER (All 01-10 Independent Lesson Cards)
             ========================================================================= */
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-[#D4AF37]/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                onClick={() => {
                  setShowCurriculumChamber(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-[#D4AF37] hover:text-white border border-[#D4AF37]/40 text-xs font-mono font-bold transition group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>Return to Pillar {pillar.number} Interactive Tools</span>
              </button>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder={`Filter lessons 01–${String(pillar.lessons.length).padStart(2, '0')}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 font-mono outline-none focus:border-[#D4AF37]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear lesson filter"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white text-xs font-mono leading-none px-1 py-0.5"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Beginner Guided Learning Path Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#0C1220] border border-[#D4AF37]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-mono font-semibold text-[#D4AF37]">
                  Step-by-Step Order · {completedLessons.length}/{pillar.lessons.length} Done
                </span>
                <p className="text-xs sm:text-sm text-slate-300">
                  Every lesson includes a step-by-step <strong className="text-white">Worked Chart Example</strong>, reference notes, practice math calculator, checklist, and a 2-question quiz.
                </p>
              </div>
              {nextUnfinishedLesson && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(nextUnfinishedLesson.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="min-h-[38px] px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F3D36B] text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                >
                  <span>
                    {completedLessons.length === 0 ? 'Start Lesson 01' : `Continue Lesson ${nextUnfinishedLesson.number}`}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Interactive 10-Card Visual Concept & Strategy Field Guide */}
            <VisualConceptAtlas mode="chamber" pillarId={pillar.id} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLessons.map((lesson) => {
                const isCompleted = completedLessons.includes(lesson.id);
                const isIct = lesson.title.toLowerCase().includes('ict');

                return (
                  <div
                    key={lesson.id}
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedLessonId(lesson.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between gap-4 cursor-pointer ${
                      isCompleted
                        ? 'bg-slate-900/50 border-[#00C261]/40 hover:border-[#00C261]'
                        : 'bg-slate-900/70 border-slate-800 hover:border-[#D4AF37]/60 hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-400 tabular-nums">
                        <span className="text-[#D4AF37] font-bold">
                          Lesson {lesson.number}{isIct ? ' · ICT' : ''}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="text-cyan-300 font-semibold">{lesson.levelTag}</span>
                          <span aria-hidden="true">·</span>
                          <Clock className="w-3 h-3 text-[#D4AF37]" />
                          <span>{lesson.duration}</span>
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                        {lesson.title}
                      </h4>

                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {lesson.summary}
                      </p>
                    </div>

                    <div
                      className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => toggleCompleteLesson(lesson.id)}
                        className={`p-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center gap-1 transition whitespace-nowrap ${
                          isCompleted
                            ? 'text-[#00C261] hover:text-[#00C261]/80'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isCompleted ? 'Done' : 'Mark'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLessonId(lesson.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-black border border-slate-700 text-xs font-mono font-bold flex items-center gap-1.5 transition whitespace-nowrap"
                      >
                        <span>Open Lesson {lesson.number}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            {filteredLessons.length === 0 && (
              <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
                <p className="text-sm text-slate-300 font-medium">
                  No lessons matched <span className="text-[#E6C766] font-mono">&ldquo;{searchQuery}&rdquo;</span> in Pillar {pillar.number}.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl bg-[#D9B44A]/15 hover:bg-[#D9B44A]/25 text-[#E6C766] border border-[#D9B44A]/40 text-xs font-mono font-bold transition"
                >
                  Clear Filter
                </button>
              </div>
            )}
          </div>
        ) : (
          /* =========================================================================
             CASE C: UNCONGESTED PILLAR WORKSTATION
             ========================================================================= */
          <div className="space-y-8">
            <Suspense
              fallback={
                <div className="p-8 rounded-2xl bg-[#0C1220] border border-slate-800 text-center text-xs font-mono text-[#D4AF37]">
                  Initializing Live Interactive Market Workstation...
                </div>
              }
            >
              {pillar.id === '/fx-academy' && (
                <div className="space-y-6">
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#0C1220] border border-[#00C261]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono font-semibold text-[#00C261]">
                        New to Forex? Start Here First
                      </span>
                      <p className="text-xs sm:text-sm text-slate-300">
                        Learn from Lesson 01 (<strong className="text-white">What is Forex</strong>) through Pips, Lots, TradingView, MT4/MT5, ICT &amp; Structure — with step-by-step worked chart examples, math practice, and quizzes inside every lesson.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCurriculumChamber(true);
                        if (pillar.lessons[0]) setSelectedLessonId(pillar.lessons[0].id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="min-h-[38px] px-4 py-2 rounded-xl bg-[#00C261] hover:bg-[#00dc6e] text-black text-xs font-mono font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Lesson 01</span>
                    </button>
                  </div>
                  <FxAcademyInteractiveTools />
                </div>
              )}
              {pillar.id === '/chart-mastery' && <ChartMasteryInteractiveTools />}
              {pillar.id === '/strategy-vault' && <StrategyVaultInteractiveTools />}
              {pillar.id === '/ai-scanner' && <ScannerInteractiveTools />}
              {pillar.id === '/risk-management' && <RiskInteractiveTools />}
              {pillar.id === '/psychology' && <PsychologyInteractiveTools />}
              {pillar.id === '/live-pulse' && <LivePulseInteractiveTools />}
              {pillar.id === '/growth-lab' && <GrowthLabInteractiveTools />}
              {pillar.id === '/macro-safety' && <MacroTradeSafetyTools onNavigatePillar={onNavigatePillar} />}
              {pillar.id === '/news-radar' && <NewsPillarWorkstation onNavigatePillar={onNavigatePillar} />}
            </Suspense>

            {/* Subtle Pillar Independence Footer */}
            <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00C261]" />
                <span>Pillar {pillar.number} Dedicated Live Workstation Active</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowCurriculumChamber(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-[#D4AF37] transition flex items-center gap-1 text-slate-400 hover:text-[#D4AF37] underline"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Access Optional Pillar {pillar.number} Curriculum Chamber ({pillar.lessons.length} Lessons)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

