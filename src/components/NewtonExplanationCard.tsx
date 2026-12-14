import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Eye,
  HelpCircle,
  BookCopy,
  MessageSquare,
  RotateCw,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { PhysicsQuestion, StepByStepExplanation, VisualSimPreset } from '../types/kinematics';
import { NewtonAvatar } from './NewtonAvatar';

interface Props {
  question: PhysicsQuestion;
  submittedAnswer: string;
  explanation: StepByStepExplanation;
  isLoadingExplanation: boolean;
  onShowVisually: (preset: VisualSimPreset) => void;
  onAskNewton: () => void;
  onTryAgain: () => void;
  studentName: string;
}

export const NewtonExplanationCard: React.FC<Props> = ({
  question,
  submittedAnswer,
  explanation,
  isLoadingExplanation,
  onShowVisually,
  onAskNewton,
  onTryAgain,
  studentName,
}) => {
  const [simplerText, setSimplerText] = useState<string | null>(null);
  const [exampleText, setExampleText] = useState<string | null>(null);
  const [hintVisible, setHintVisible] = useState<boolean>(false);
  const [loadingExtra, setLoadingExtra] = useState<'simpler' | 'example' | null>(null);

  const handleExplainSimpler = async () => {
    if (simplerText) {
      setSimplerText(null);
      return;
    }
    setLoadingExtra('simpler');
    try {
      const res = await fetch('/api/newton/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'simpler',
          studentName,
          studentAnswer: submittedAnswer,
          attemptNumber: 1,
          question: {
            prompt: question.prompt,
            topicName: question.topicName,
            correctAnswerDisplay: question.correctAnswerDisplay,
            workedSolution: question.workedSolution,
          },
        }),
      });
      if (!res.ok) throw new Error('Offline fallback');
      const data = await res.json();
      setSimplerText(data.text || buildOfflineSimpler(question));
    } catch {
      setSimplerText(buildOfflineSimpler(question));
    } finally {
      setLoadingExtra(null);
    }
  };

  const handleShowAnotherExample = async () => {
    if (exampleText) {
      setExampleText(null);
      return;
    }
    setLoadingExtra('example');
    try {
      const res = await fetch('/api/newton/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'example',
          studentName,
          studentAnswer: submittedAnswer,
          attemptNumber: 1,
          question: {
            prompt: question.prompt,
            topicName: question.topicName,
            correctAnswerDisplay: question.correctAnswerDisplay,
            workedSolution: question.workedSolution,
          },
        }),
      });
      if (!res.ok) throw new Error('Offline fallback');
      const data = await res.json();
      setExampleText(data.text || buildOfflineExample(question));
    } catch {
      setExampleText(buildOfflineExample(question));
    } finally {
      setLoadingExtra(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="rounded-2xl border border-rose-500/35 bg-[#0D1631] p-6 space-y-6 shadow-xl"
    >
      {/* Supportive Flag Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start gap-3.5">
          <NewtonAvatar size="md" />
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-400">
              <AlertCircle className="h-4 w-4" />
              <span>Flagged for Mastery Recovery · Slot {question.slotIndex}</span>
            </div>
            <h3 className="mt-1 font-display text-lg font-bold text-white">
              Newton AI Step-by-Step Guide
            </h3>
            <p className="mt-1 text-sm text-slate-300">{explanation.encouragement}</p>
          </div>
        </div>

        <div className="text-right font-mono text-xs">
          <div className="text-slate-400">Your answer</div>
          <div className="font-semibold text-rose-300">{submittedAnswer}</div>
        </div>
      </div>

      {isLoadingExplanation ? (
        <div className="flex items-center gap-3 py-8 justify-center text-sm text-sky-300">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Newton AI is preparing your personalised 10-step explanation…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <StepBlock number="Step 1" title="Understand the question">
            {explanation.step1Understand}
          </StepBlock>

          <StepBlock number="Step 2" title="Identify the known information">
            <ul className="space-y-1 font-mono text-xs text-sky-200">
              {explanation.step2Known.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </StepBlock>

          <StepBlock number="Step 3" title="Identify the unknown">
            {explanation.step3Unknown}
          </StepBlock>

          <StepBlock number="Step 4" title="Select the correct formula">
            <div className="font-mono text-sm font-semibold text-violet-300 mb-1">
              {explanation.step4Formula}
            </div>
            <p className="text-xs text-slate-300">{explanation.step4Reason}</p>
          </StepBlock>

          <StepBlock number="Step 5" title="Substitute">
            <div className="font-mono text-xs text-sky-200">{explanation.step5Substitute}</div>
          </StepBlock>

          <StepBlock number="Step 6" title="Calculate">
            <ul className="space-y-1 font-mono text-xs text-slate-200">
              {explanation.step6Calculate.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          </StepBlock>

          <StepBlock number="Step 7" title="Final answer" highlight="emerald">
            <div className="font-mono text-base font-bold text-emerald-300">
              {explanation.step7FinalAnswer}
            </div>
          </StepBlock>

          <StepBlock number="Step 8" title="Understand your mistake" highlight="amber">
            {explanation.step8Mistake}
          </StepBlock>

          <StepBlock number="Step 9" title="Exam tip">
            {explanation.step9ExamTip}
          </StepBlock>

          <StepBlock number="Step 10" title="Try again">
            {explanation.step10NextNote}
          </StepBlock>
        </div>
      )}

      {/* Optional Supplemental Panes */}
      {hintVisible && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100 leading-relaxed">
          <span className="font-semibold text-amber-300">Key Hint: </span>
          {question.hint}
        </div>
      )}

      {simplerText && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs text-slate-200 leading-relaxed whitespace-pre-line">
          <div className="font-semibold text-sky-300 mb-1">Simpler Intuition</div>
          {simplerText}
        </div>
      )}

      {exampleText && (
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-xs text-slate-200 leading-relaxed whitespace-pre-line">
          <div className="font-semibold text-violet-300 mb-1">Another Worked Example</div>
          {exampleText}
        </div>
      )}

      {/* Interactive Tutoring Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-4">
        <button
          type="button"
          onClick={handleExplainSimpler}
          disabled={loadingExtra === 'simpler'}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-sky-400/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {loadingExtra === 'simpler' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-sky-400" />}
          <span>Explain More Simply</span>
        </button>

        <button
          type="button"
          onClick={() => onShowVisually(question.visualSimPreset)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-sky-400/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Eye className="h-3.5 w-3.5 text-emerald-400" />
          <span>Show Me Visually</span>
        </button>

        <button
          type="button"
          onClick={() => setHintVisible((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-amber-400/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
          <span>Give Me a Hint</span>
        </button>

        <button
          type="button"
          onClick={handleShowAnotherExample}
          disabled={loadingExtra === 'example'}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-violet-400/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {loadingExtra === 'example' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BookCopy className="h-3.5 w-3.5 text-violet-400" />}
          <span>Show Another Example</span>
        </button>

        <button
          type="button"
          onClick={onAskNewton}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-sky-400/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <MessageSquare className="h-3.5 w-3.5 text-sky-400" />
          <span>Ask Newton AI</span>
        </button>

        <button
          type="button"
          onClick={onTryAgain}
          className="ml-auto inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-md hover:from-amber-400 hover:to-orange-400 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span>Try Again (New Values)</span>
        </button>
      </div>
    </motion.div>
  );
};

interface StepBlockProps {
  number: string;
  title: string;
  highlight?: 'emerald' | 'amber';
  children: React.ReactNode;
}

const StepBlock: React.FC<StepBlockProps> = ({ number, title, highlight, children }) => {
  const borderClass =
    highlight === 'emerald'
      ? 'border-emerald-500/35 bg-emerald-500/10'
      : highlight === 'amber'
      ? 'border-amber-500/35 bg-amber-500/10'
      : 'border-slate-800 bg-[#070E23]';

  return (
    <div className={`rounded-xl border p-4 space-y-1.5 ${borderClass}`}>
      <div className="text-[11px] font-semibold text-sky-400">
        {number} · <span className="text-slate-200">{title}</span>
      </div>
      <div className="text-xs leading-relaxed text-slate-300">{children}</div>
    </div>
  );
};

function buildOfflineSimpler(q: PhysicsQuestion): string {
  return `Think of "${q.topicName}" in 3 everyday steps:
1. Picture the direction of motion first and mark + for forward and − for backwards.
2. Write down the 3 numbers you already know with their SI units (m, s, m·s⁻¹, m·s⁻²).
3. Pick the single formula from the Formula Sheet that leaves out the variable nobody mentioned: ${q.workedSolution.step4Formula}.`;
}

function buildOfflineExample(q: PhysicsQuestion): string {
  return `Quick Parallel Example (${q.topicName}):
Suppose an object moves with initial velocity v_i = 5 m·s⁻¹ and constant acceleration a = 2 m·s⁻² for Δt = 4 s.
• Final velocity: v_f = 5 + (2)(4) = 13 m·s⁻¹
• Displacement: Δx = (5)(4) + ½(2)(4)² = 20 + 16 = 36 m.
Notice how listing Knowns → Formula → Substitution → SI Unit guarantees full method marks!`;
}
