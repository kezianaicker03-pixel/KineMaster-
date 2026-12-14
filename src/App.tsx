import { useEffect, useMemo, useState } from 'react';
import { Award, X } from 'lucide-react';
import { generateEquivalentVariant } from './data/curriculum';
import { BADGE_DEFINITIONS } from './data/formulas';
import type {
  AppView,
  BadgeId,
  StepByStepExplanation,
  StudentProgress,
  VisualSimPreset,
} from './types/kinematics';
import {
  computeBadges,
  computeMetrics,
  createFreshProgress,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { soundEngine } from './utils/sound';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { PhysicsLab } from './components/PhysicsLab';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { CompletionScreen } from './components/CompletionScreen';
import { FormulaPanel } from './components/FormulaPanel';
import { NewtonChatWidget } from './components/NewtonChatWidget';

export default function App() {
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [formulasOpen, setFormulasOpen] = useState<boolean>(false);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [isCurrentSubmittedForChat, setIsCurrentSubmittedForChat] = useState<boolean>(false);
  const [labPreset, setLabPreset] = useState<VisualSimPreset | null>(null);
  const [badgeToast, setBadgeToast] = useState<BadgeId | null>(null);

  const metrics = useMemo(() => computeMetrics(progress), [progress]);

  // Persist progress automatically after every change
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Active learning timer (pauses on home or once 100% mastered)
  useEffect(() => {
    if (activeView === 'home' || activeView === 'completion' || metrics.allMastered) {
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeView, metrics.allMastered]);

  // Enforce strict 100% completion gate
  useEffect(() => {
    if (activeView === 'completion' && !metrics.allMastered) {
      setActiveView('quiz');
    }
  }, [activeView, metrics.allMastered]);

  const handleNameChange = (name: string) => {
    setProgress((prev) => ({ ...prev, studentName: name }));
  };

  const handleStartFresh = () => {
    setProgress((prev) => ({
      ...createFreshProgress(
        prev.studentName,
        prev.personalBestFirstAttempt,
        prev.completedRuns,
        prev.soundEnabled
      ),
      startedAt: Date.now(),
    }));
    setIsCurrentSubmittedForChat(false);
    setActiveView('quiz');
  };

  const handleContinue = () => {
    setProgress((prev) => {
      const unresolved =
        prev.slots.find((s) => s.status === 'unanswered') ??
        prev.slots.find((s) => s.status === 'practising' || s.status === 'flagged') ??
        prev.slots[0];
      return {
        ...prev,
        startedAt: prev.startedAt ?? Date.now(),
        currentSlotIndex: unresolved.slotIndex,
      };
    });
    setActiveView('quiz');
  };

  const handleSelectSlot = (slotIndex: number) => {
    setProgress((prev) => {
      const target = prev.slots.find((s) => s.slotIndex === slotIndex);
      setIsCurrentSubmittedForChat(target?.status === 'mastered' || target?.status === 'flagged');
      return {
        ...prev,
        currentSlotIndex: slotIndex,
      };
    });
    setActiveView('quiz');
  };

  const handleSubmitAnswer = (
    slotIndex: number,
    formattedSubmitted: string,
    isCorrect: boolean,
    explanation?: StepByStepExplanation
  ) => {
    setIsCurrentSubmittedForChat(true);

    setProgress((prev) => {
      const targetBefore = prev.slots.find((s) => s.slotIndex === slotIndex);
      if (!targetBefore) return prev;

      // Avoid double-scoring if an async Gemini explanation update arrives for an already-flagged attempt
      const isExplanationRefinement =
        !isCorrect &&
        targetBefore.status === 'flagged' &&
        targetBefore.lastSubmittedAnswer === formattedSubmitted &&
        Boolean(explanation);

      if (isExplanationRefinement) {
        return {
          ...prev,
          slots: prev.slots.map((s) =>
            s.slotIndex === slotIndex ? { ...s, lastExplanation: explanation } : s
          ),
        };
      }

      const nextAttempts = targetBefore.attempts + 1;
      const firstAttemptVal =
        targetBefore.firstAttemptCorrect === null ? isCorrect : targetBefore.firstAttemptCorrect;

      const updatedSlots = prev.slots.map((s) => {
        if (s.slotIndex !== slotIndex) return s;
        if (isCorrect) {
          return {
            ...s,
            status: 'mastered' as const,
            firstAttemptCorrect: firstAttemptVal,
            attempts: nextAttempts,
            lastSubmittedAnswer: formattedSubmitted,
            lastExplanation: undefined,
            resolvedAfterFlag: nextAttempts > 1 || s.resolvedAfterFlag,
          };
        }
        return {
          ...s,
          status: 'flagged' as const,
          firstAttemptCorrect: firstAttemptVal,
          attempts: nextAttempts,
          wrongAnswers: [...s.wrongAnswers, formattedSubmitted],
          lastSubmittedAnswer: formattedSubmitted,
          lastExplanation: explanation ?? s.lastExplanation,
        };
      });

      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
      const xpGain = isCorrect
        ? nextAttempts === 1
          ? 100 + nextStreak * 15
          : 75
        : 0;

      const nextMistakes = { ...prev.mistakePatterns };
      if (!isCorrect) {
        nextMistakes[targetBefore.topicName] = (nextMistakes[targetBefore.topicName] ?? 0) + 1;
      }

      const draftProgress: StudentProgress = {
        ...prev,
        xp: prev.xp + xpGain,
        streak: nextStreak,
        bestStreak: nextBestStreak,
        slots: updatedSlots,
        mistakePatterns: nextMistakes,
      };

      const draftMetrics = computeMetrics(draftProgress);
      const nextHistory = [
        ...prev.masteryHistory,
        {
          label: `S${slotIndex}`,
          masteryPct: draftMetrics.masteryPercent,
          timestamp: Date.now(),
        },
      ].slice(-25);

      const nextBadges = computeBadges(draftProgress);
      const newlyUnlocked = nextBadges.find((b) => !prev.unlockedBadges.includes(b));
      if (newlyUnlocked) {
        setBadgeToast(newlyUnlocked);
      }

      if (draftMetrics.allMastered) {
        soundEngine.playMasteryFanfare(prev.soundEnabled);
      } else if (isCorrect && nextAttempts > 1) {
        soundEngine.playResolved(prev.soundEnabled);
      } else if (isCorrect) {
        soundEngine.playCorrect(prev.soundEnabled);
      } else {
        soundEngine.playFlagged(prev.soundEnabled);
      }

      const nextPersonalBest = draftMetrics.allMastered
        ? prev.personalBestFirstAttempt === null
          ? draftMetrics.firstAttemptAccuracy
          : Math.max(prev.personalBestFirstAttempt, draftMetrics.firstAttemptAccuracy)
        : prev.personalBestFirstAttempt;

      return {
        ...draftProgress,
        unlockedBadges: nextBadges,
        masteryHistory: nextHistory,
        personalBestFirstAttempt: nextPersonalBest,
        completedRuns: draftMetrics.allMastered ? prev.completedRuns + 1 : prev.completedRuns,
      };
    });
  };

  const handleStartRetry = (slotIndex: number) => {
    setIsCurrentSubmittedForChat(false);
    setProgress((prev) => {
      const updatedSlots = prev.slots.map((s) => {
        if (s.slotIndex !== slotIndex) return s;
        const freshVariant = generateEquivalentVariant(slotIndex, s.attempts);
        return {
          ...s,
          status: 'practising' as const,
          lastExplanation: undefined,
          currentQuestion: freshVariant,
        };
      });
      return {
        ...prev,
        currentSlotIndex: slotIndex,
        slots: updatedSlots,
      };
    });
  };

  const handleAdvanceNext = () => {
    setIsCurrentSubmittedForChat(false);
    setProgress((prev) => {
      const currentMetrics = computeMetrics(prev);
      if (currentMetrics.allMastered) {
        setActiveView('completion');
        return prev;
      }

      // First try remaining unanswered slots after current index, then wrap
      const afterUnanswered = prev.slots.find(
        (s) => s.slotIndex > prev.currentSlotIndex && s.status === 'unanswered'
      );
      const anyUnanswered =
        afterUnanswered ?? prev.slots.find((s) => s.status === 'unanswered');

      if (anyUnanswered) {
        return {
          ...prev,
          currentSlotIndex: anyUnanswered.slotIndex,
        };
      }

      // Enter Mastery Recovery Round for remaining flagged or practising slots
      const afterUnresolved = prev.slots.find(
        (s) =>
          s.slotIndex > prev.currentSlotIndex &&
          (s.status === 'flagged' || s.status === 'practising')
      );
      const nextUnresolved =
        afterUnresolved ??
        prev.slots.find((s) => s.status === 'flagged' || s.status === 'practising');

      if (!nextUnresolved) {
        return prev;
      }

      // If jumping into a flagged slot during recovery, generate an independent retry question
      const updatedSlots = prev.slots.map((s) => {
        if (s.slotIndex !== nextUnresolved.slotIndex || s.status !== 'flagged') return s;
        return {
          ...s,
          status: 'practising' as const,
          lastExplanation: undefined,
          currentQuestion: generateEquivalentVariant(s.slotIndex, s.attempts),
        };
      });

      return {
        ...prev,
        inRecoveryRound: true,
        currentSlotIndex: nextUnresolved.slotIndex,
        slots: updatedSlots,
      };
    });
  };

  const activeSlot = progress.slots.find((s) => s.slotIndex === progress.currentSlotIndex);
  const flaggedTopics = progress.slots
    .filter((s) => s.status === 'flagged' || s.status === 'practising')
    .map((s) => s.topicName);

  return (
    <div className="min-h-screen bg-[#060B19] text-slate-100 flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'completion' && !metrics.allMastered) {
            setActiveView('quiz');
          } else {
            setActiveView(view);
          }
        }}
        onOpenFormulas={() => setFormulasOpen(true)}
        allMastered={metrics.allMastered}
      />

      <main className="flex-1 pb-20">
        {activeView === 'home' && (
          <HomeView
            progress={progress}
            onNameChange={handleNameChange}
            onStartFresh={handleStartFresh}
            onContinue={handleContinue}
            onOpenLab={() => setActiveView('lab')}
            onOpenDashboard={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'quiz' && (
          <QuizView
            progress={progress}
            onToggleSound={() =>
              setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onSelectSlot={handleSelectSlot}
            onSubmitAnswer={handleSubmitAnswer}
            onStartRetry={handleStartRetry}
            onAdvanceNext={handleAdvanceNext}
            onShowVisually={(preset) => {
              setLabPreset(preset);
              setActiveView('lab');
            }}
            onAskNewton={(submitted) => {
              setIsCurrentSubmittedForChat(submitted);
              setChatOpen(true);
            }}
            onUnlockCompletion={() => {
              if (metrics.allMastered) {
                setActiveView('completion');
              }
            }}
          />
        )}

        {activeView === 'lab' && <PhysicsLab initialPreset={labPreset} />}

        {activeView === 'dashboard' && (
          <PerformanceDashboard
            progress={progress}
            onJumpToSlot={handleSelectSlot}
            onResumeQuiz={handleContinue}
          />
        )}

        {activeView === 'completion' && metrics.allMastered && (
          <CompletionScreen
            progress={progress}
            onStartNewChallenge={handleStartFresh}
            onReviewQuestions={() => {
              handleSelectSlot(1);
            }}
          />
        )}
      </main>

      {/* Badge Unlocked Notification Toast */}
      {badgeToast && (
        <div className="fixed bottom-20 right-5 z-40 flex items-center gap-3 rounded-2xl border border-violet-400/50 bg-[#0D1631] px-4 py-3 shadow-2xl">
          <Award className="h-5 w-5 text-violet-400 shrink-0" />
          <div className="text-xs">
            <div className="font-bold text-white">
              Badge Unlocked: {BADGE_DEFINITIONS.find((b) => b.id === badgeToast)?.title}
            </div>
            <div className="text-slate-300">
              {BADGE_DEFINITIONS.find((b) => b.id === badgeToast)?.description}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBadgeToast(null)}
            aria-label="Dismiss notification"
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Expandable Formula Reference Drawer */}
      <FormulaPanel isOpen={formulasOpen} onClose={() => setFormulasOpen(false)} />

      {/* Floating Newton AI Tutor Chat Agent */}
      <NewtonChatWidget
        isOpen={chatOpen}
        onToggle={setChatOpen}
        studentName={progress.studentName}
        activeView={activeView}
        masteryPercent={metrics.masteryPercent}
        flaggedTopics={flaggedTopics}
        activeQuestion={activeView === 'quiz' ? activeSlot?.currentQuestion ?? null : null}
        isCurrentQuestionSubmitted={isCurrentSubmittedForChat}
      />
    </div>
  );
}
