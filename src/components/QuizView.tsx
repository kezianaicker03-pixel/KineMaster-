import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Flag,
  RefreshCw,
  Circle,
  Volume2,
  VolumeX,
  ArrowRight,
  HelpCircle,
  MessageSquare,
  Flame,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import type {
  SlotState,
  StepByStepExplanation,
  StudentProgress,
  VisualSimPreset,
} from '../types/kinematics';
import { computeMetrics } from '../utils/storage';
import { validateAnswer } from '../utils/physicsValidation';
import { KinematicsGraphSvg } from './KinematicsGraphSvg';
import { NewtonExplanationCard } from './NewtonExplanationCard';
import { NewtonAvatar } from './NewtonAvatar';

interface Props {
  progress: StudentProgress;
  onToggleSound: () => void;
  onSelectSlot: (slotIndex: number) => void;
  onSubmitAnswer: (
    slotIndex: number,
    formattedSubmitted: string,
    isCorrect: boolean,
    explanation?: StepByStepExplanation
  ) => void;
  onStartRetry: (slotIndex: number) => void;
  onAdvanceNext: () => void;
  onShowVisually: (preset: VisualSimPreset) => void;
  onAskNewton: (isSubmitted: boolean) => void;
  onUnlockCompletion: () => void;
}

export const QuizView: React.FC<Props> = ({
  progress,
  onToggleSound,
  onSelectSlot,
  onSubmitAnswer,
  onStartRetry,
  onAdvanceNext,
  onShowVisually,
  onAskNewton,
  onUnlockCompletion,
}) => {
  const metrics = computeMetrics(progress);
  const currentSlot: SlotState =
    progress.slots.find((s) => s.slotIndex === progress.currentSlotIndex) ?? progress.slots[0];
  const question = currentSlot.currentQuestion;

  const [selectedMcq, setSelectedMcq] = useState<string>('');
  const [numericInput, setNumericInput] = useState<string>('');
  const [directionInput, setDirectionInput] = useState<string>('');
  const [syntaxError, setSyntaxError] = useState<string>('');
  const [showPreHint, setShowPreHint] = useState<boolean>(false);

  // Track whether the current question instance has just been answered in this view
  const [justSubmittedState, setJustSubmittedState] = useState<{
    questionId: string;
    isCorrect: boolean;
    submittedText: string;
    wasFlagResolution: boolean;
  } | null>(null);

  const [loadingExplain, setLoadingExplain] = useState<boolean>(false);
  const [activeExplanation, setActiveExplanation] = useState<StepByStepExplanation | null>(null);

  // Reset form inputs whenever the active question instance changes
  useEffect(() => {
    setSelectedMcq('');
    setNumericInput('');
    setDirectionInput('');
    setSyntaxError('');
    setShowPreHint(false);

    if (currentSlot.status === 'flagged' && currentSlot.lastExplanation) {
      setJustSubmittedState({
        questionId: question.id,
        isCorrect: false,
        submittedText: currentSlot.lastSubmittedAnswer ?? 'Previous attempt',
        wasFlagResolution: false,
      });
      setActiveExplanation(currentSlot.lastExplanation);
    } else if (currentSlot.status === 'mastered') {
      setJustSubmittedState({
        questionId: question.id,
        isCorrect: true,
        submittedText: question.correctAnswerDisplay,
        wasFlagResolution: false,
      });
      setActiveExplanation(null);
    } else {
      setJustSubmittedState(null);
      setActiveExplanation(null);
    }
  }, [question.id, currentSlot.status, currentSlot.slotIndex]);

  const isViewingSubmitted = justSubmittedState?.questionId === question.id;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewingSubmitted) return;

    const raw = question.type === 'mcq' ? selectedMcq : numericInput;
    const result = validateAnswer(question, raw, directionInput);

    if (!result.isValidSyntax) {
      setSyntaxError(result.errorHint ?? 'Please check your input format.');
      return;
    }

    setSyntaxError('');

    if (result.isCorrect) {
      const wasFlagged = currentSlot.attempts > 0 || currentSlot.status === 'practising' || currentSlot.status === 'flagged';
      setJustSubmittedState({
        questionId: question.id,
        isCorrect: true,
        submittedText: result.formattedSubmitted,
        wasFlagResolution: wasFlagged,
      });
      if (wasFlagged) {
        confetti({ particleCount: 55, spread: 65, origin: { y: 0.65 } });
      }
      onSubmitAnswer(currentSlot.slotIndex, result.formattedSubmitted, true);
      return;
    }

    // Incorrect submission -> flag immediately and prepare 10-step Newton AI explanation
    const baseExplanation: StepByStepExplanation = {
      ...question.workedSolution,
      step8Mistake: result.misconceptionNote
        ? `${result.misconceptionNote} ${question.workedSolution.step8Mistake}`
        : question.workedSolution.step8Mistake,
    };

    setJustSubmittedState({
      questionId: question.id,
      isCorrect: false,
      submittedText: result.formattedSubmitted,
      wasFlagResolution: false,
    });
    setActiveExplanation(baseExplanation);
    setLoadingExplain(true);
    onSubmitAnswer(currentSlot.slotIndex, result.formattedSubmitted, false, baseExplanation);

    try {
      const res = await fetch('/api/newton/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'standard',
          studentName: progress.studentName,
          studentAnswer: result.formattedSubmitted,
          attemptNumber: currentSlot.attempts + 1,
          question: {
            prompt: question.prompt,
            topicName: question.topicName,
            unit: question.unit,
            expectedNumber: question.expectedNumber,
            expectedDirection: question.expectedDirection,
            correctAnswerDisplay: question.correctAnswerDisplay,
            workedSolution: question.workedSolution,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.explanation?.step1Understand) {
          setActiveExplanation(data.explanation);
          onSubmitAnswer(currentSlot.slotIndex, result.formattedSubmitted, false, data.explanation);
        }
      }
    } catch {
      // Keep verified offline explanation seamlessly
    } finally {
      setLoadingExplain(false);
    }
  };

  const statusMeta = (status: SlotState['status']) => {
    switch (status) {
      case 'mastered':
        return {
          label: 'Mastered',
          icon: CheckCircle2,
          btnClass: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300',
        };
      case 'flagged':
        return {
          label: 'Flagged',
          icon: Flag,
          btnClass: 'border-rose-500/60 bg-rose-500/15 text-rose-300',
        };
      case 'practising':
        return {
          label: 'Practising',
          icon: RefreshCw,
          btnClass: 'border-amber-500/60 bg-amber-500/15 text-amber-300',
        };
      default:
        return {
          label: 'Unanswered',
          icon: Circle,
          btnClass: 'border-slate-700 bg-slate-900/70 text-slate-400',
        };
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Mastery Telemetry Strip */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-slate-400">Mastery: </span>
              <span className="font-mono font-bold text-emerald-400 tabular-nums">
                {metrics.masteryPercent}%
              </span>
              <span className="text-slate-500 tabular-nums"> ({metrics.masteredCount}/10)</span>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">First-Attempt: </span>
              <span className="font-mono font-bold text-sky-300 tabular-nums">
                {metrics.firstAttemptAccuracy}%
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <div>
              <span className="text-slate-400">Flagged: </span>
              <span className={`font-mono font-bold tabular-nums ${metrics.flaggedCount > 0 ? 'text-rose-400' : 'text-emerald-300'}`}>
                {metrics.flaggedCount}
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="font-mono text-slate-300 tabular-nums">Target: 100%</div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-amber-300 tabular-nums">
              <Flame className="h-4 w-4 text-orange-400" />
              <span>Streak {progress.streak}</span>
            </div>
            <div className="font-mono font-semibold text-violet-300 tabular-nums">
              {progress.xp} XP
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {progress.soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-sky-400" /> : <VolumeX className="h-3.5 w-3.5 text-slate-500" />}
              <span className="hidden sm:inline">{progress.soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>
          </div>
        </div>

        {/* Animated Mastery Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-emerald-400"
            initial={false}
            animate={{ width: `${metrics.masteryPercent}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </div>

        {/* 10-Slot Interactive Question Map */}
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {progress.slots.map((slot) => {
            const meta = statusMeta(slot.status);
            const Icon = meta.icon;
            const isCurrent = slot.slotIndex === currentSlot.slotIndex;
            return (
              <button
                key={slot.slotIndex}
                type="button"
                onClick={() => onSelectSlot(slot.slotIndex)}
                title={`Slot ${slot.slotIndex}: ${slot.topicName} (${meta.label})`}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs transition-all cursor-pointer ${meta.btnClass} ${
                  isCurrent ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-[#0B132B]' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-1 font-mono font-bold tabular-nums">
                  <Icon className="h-3 w-3" />
                  <span>{slot.slotIndex}</span>
                </div>
                <span className="text-[10px] font-medium truncate max-w-full">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mastery Recovery Round Banner */}
      {progress.inRecoveryRound && !metrics.allMastered && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <RefreshCw className="h-4 w-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-amber-300">
                Mastery Recovery Round Active
              </div>
              <p className="text-xs text-slate-200">
                {metrics.flaggedCount} {metrics.flaggedCount === 1 ? 'question remains' : 'questions remain'} unresolved. Solve an independent retry question for each flagged slot to reach 100% Mastery.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Active Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl border border-slate-800 bg-[#0B132B] p-6 sm:p-8 space-y-6 shadow-xl"
        >
          {/* Question Header Metadata (Zero-Pill Text Separators) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-300">
              <span className="font-mono font-semibold text-sky-300">
                Question {currentSlot.slotIndex} of 10
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-white font-semibold">{question.topicName}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-violet-300">{question.difficulty}</span>
              {currentSlot.status === 'practising' && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-amber-300 font-semibold">Independent Retry Practice</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-slate-400 tabular-nums">
              <span>Attempts: {currentSlot.attempts}</span>
            </div>
          </div>

          {/* Prompt */}
          <div className="space-y-4">
            <h2 className="font-display text-lg font-semibold leading-relaxed text-white sm:text-xl">
              {question.prompt}
            </h2>

            {question.graphSpec && (
              <KinematicsGraphSvg
                spec={question.graphSpec}
                showSolutionHighlight={isViewingSubmitted}
              />
            )}
          </div>

          {/* Answer Input Form (when not yet submitted on this question instance) */}
          {!isViewingSubmitted && (
            <form onSubmit={handleFormSubmit} className="space-y-5">
              {question.type === 'mcq' && question.options ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {question.options.map((opt) => {
                    const selected = selectedMcq === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedMcq(opt.id);
                          setSyntaxError('');
                        }}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition-all cursor-pointer ${
                          selected
                            ? 'border-sky-400 bg-sky-500/15 text-white'
                            : 'border-slate-800 bg-[#070E23] text-slate-200 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold uppercase ${
                            selected ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {opt.id}
                        </span>
                        <span className="font-medium">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                  <div className={question.requiresDirection ? 'sm:col-span-7' : 'sm:col-span-9'}>
                    <label htmlFor="numerical-answer-input" className="block text-xs font-semibold text-slate-300 mb-2">
                      Your Numerical Answer {question.unit ? `(in ${question.unit})` : ''}
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="numerical-answer-input"
                        type="text"
                        inputMode="decimal"
                        value={numericInput}
                        onChange={(e) => {
                          setNumericInput(e.target.value);
                          setSyntaxError('');
                        }}
                        placeholder="e.g. 62,5 or 62.5 or 20/3"
                        className="w-full rounded-xl border border-slate-700 bg-[#060B19] px-4 py-3.5 pr-20 font-mono text-base text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                      />
                      {question.unit && (
                        <span className="pointer-events-none absolute right-4 font-mono text-xs font-semibold text-sky-300">
                          {question.unit}
                        </span>
                      )}
                    </div>
                  </div>

                  {question.requiresDirection && question.directionOptions && (
                    <div className="sm:col-span-5">
                      <div className="block text-xs font-semibold text-slate-300 mb-2">
                        Direction (Vector)
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {question.directionOptions.map((dir) => {
                          const active = directionInput === dir;
                          return (
                            <button
                              key={dir}
                              type="button"
                              onClick={() => {
                                setDirectionInput(dir);
                                setSyntaxError('');
                              }}
                              className={`rounded-xl border py-3.5 text-sm font-semibold transition-all cursor-pointer ${
                                active
                                  ? 'border-sky-400 bg-sky-500/20 text-white'
                                  : 'border-slate-700 bg-[#060B19] text-slate-300 hover:border-slate-500'
                              }`}
                            >
                              {dir}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {syntaxError && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>{syntaxError}</span>
                </div>
              )}

              {showPreHint && (
                <div className="flex items-start gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-xs text-slate-200 leading-relaxed">
                  <NewtonAvatar size="sm" />
                  <div>
                    <div className="font-semibold text-violet-300 mb-0.5">Newton AI Hint</div>
                    <p>{question.hint}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowPreHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-violet-400/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-violet-400" />
                    <span>{showPreHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAskNewton(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
                    <span>Ask Newton AI</span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 hover:from-sky-400 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Check Answer</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* Post-Submission: Mastered Success Card */}
          {isViewingSubmitted && justSubmittedState?.isCorrect && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-7 w-7 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-display text-lg font-bold text-white">
                      {justSubmittedState.wasFlagResolution
                        ? 'Flag Resolved — Slot Mastered!'
                        : currentSlot.status === 'mastered' && currentSlot.attempts === 1
                        ? 'First-Attempt Mastery!'
                        : 'Slot Mastered'}
                    </div>
                    <p className="text-xs text-emerald-200">
                      Verified answer: <span className="font-mono font-semibold">{question.correctAnswerDisplay}</span>
                    </p>
                  </div>
                </div>

                {metrics.allMastered ? (
                  <button
                    type="button"
                    onClick={onUnlockCompletion}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg hover:from-emerald-400 hover:to-sky-400 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trophy className="h-4 w-4" />
                    <span>View 100% Mastery Celebration</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onAdvanceNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      {metrics.allInitialAttempted
                        ? 'Next Flagged Slot'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-[#070E23]/80 p-4 text-xs text-slate-300 space-y-1">
                <div className="font-semibold text-emerald-300">Worked Formula Summary</div>
                <div className="font-mono text-sky-200">{question.workedSolution.step4Formula}</div>
                <div>{question.workedSolution.step5Substitute} → {question.workedSolution.step7FinalAnswer}</div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Post-Submission: Flagged 10-Step Newton AI Explanation Card */}
      {isViewingSubmitted && !justSubmittedState?.isCorrect && activeExplanation && (
        <NewtonExplanationCard
          question={question}
          submittedAnswer={justSubmittedState.submittedText}
          explanation={activeExplanation}
          isLoadingExplanation={loadingExplain}
          onShowVisually={onShowVisually}
          onAskNewton={() => onAskNewton(true)}
          onTryAgain={() => onStartRetry(currentSlot.slotIndex)}
          studentName={progress.studentName}
        />
      )}
    </div>
  );
};
