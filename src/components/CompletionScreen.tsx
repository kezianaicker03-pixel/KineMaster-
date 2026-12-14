import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Download, RotateCcw, Eye, Trophy, Award } from 'lucide-react';
import { BADGE_DEFINITIONS } from '../data/formulas';
import type { StudentProgress } from '../types/kinematics';
import { computeMetrics, formatDuration } from '../utils/storage';
import { downloadMasteryCertificate } from '../utils/certificatePdf';

interface Props {
  progress: StudentProgress;
  onStartNewChallenge: () => void;
  onReviewQuestions: () => void;
}

export const CompletionScreen: React.FC<Props> = ({
  progress,
  onStartNewChallenge,
  onReviewQuestions,
}) => {
  const metrics = computeMetrics(progress);
  const [trophyError, setTrophyError] = useState(false);

  // Fireworks & Confetti burst on arrival when 100% mastered
  useEffect(() => {
    if (!metrics.allMastered) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const end = Date.now() + 2600;
    const colors = ['#38BDF8', '#8B5CF6', '#10B981', '#FBBF24'];

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors,
      });
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    const rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [metrics.allMastered]);

  const personalisedFeedback =
    metrics.firstAttemptAccuracy === 100
      ? 'Flawless run! You mastered all 10 Grade 11 IEB kinematics concepts on your very first attempt.'
      : `Outstanding resilience! You started at ${metrics.firstAttemptAccuracy}% on first attempts, resolved ${metrics.mistakesCorrected} flagged ${
          metrics.mistakesCorrected === 1 ? 'concept' : 'concepts'
        } independently, and reached true 100% mastery.`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl border border-emerald-500/40 bg-[#0B132B] p-8 sm:p-10 text-center space-y-8 shadow-2xl"
      >
        {/* Glowing Trophy Emblem */}
        <div className="flex justify-center">
          <div className="relative h-36 w-36 overflow-hidden rounded-full border-2 border-emerald-400/60 bg-[#060B19] shadow-xl shadow-emerald-500/20 flex items-center justify-center">
            {!trophyError ? (
              <img
                src="/src/assets/images/mastery_trophy_emblem_1797241130876.jpg"
                alt="100% Kinematics Mastery Trophy"
                referrerPolicy="no-referrer"
                onError={() => setTrophyError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <Trophy className="h-16 w-16 text-emerald-400" />
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-bold tracking-widest text-emerald-400">
            100% MASTERY ACHIEVED
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-5xl text-balance">
            {progress.studentName || 'Physics Scholar'}
          </h1>
          <p className="text-base font-medium text-sky-200">
            “You didn’t just finish the quiz. You mastered kinematics.”
          </p>
          <p className="mx-auto max-w-2xl text-sm text-slate-300 leading-relaxed">
            {personalisedFeedback}
          </p>
        </div>

        {/* Metrics Summary Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 text-left">
          <SummaryBox label="Final Mastery" value="100%" accent="text-emerald-400" />
          <SummaryBox label="First-Attempt Score" value={`${metrics.firstAttemptAccuracy}%`} accent="text-sky-300" />
          <SummaryBox label="Mistakes Corrected" value={`${metrics.mistakesCorrected}`} accent="text-amber-300" />
          <SummaryBox label="Total Attempts" value={`${metrics.totalAttempts}`} accent="text-white" />
          <SummaryBox label="Time Taken" value={formatDuration(progress.elapsedSeconds)} accent="text-violet-300" />
        </div>

        {/* Achievements Earned */}
        <div className="rounded-2xl border border-slate-800 bg-[#070E23] p-5 text-left space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
            <Award className="h-4 w-4" />
            <span>Achievements Earned ({progress.unlockedBadges.length})</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {progress.unlockedBadges.map((id) => {
              const def = BADGE_DEFINITIONS.find((b) => b.id === id);
              if (!def) return null;
              return (
                <div key={id} className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
                  <div className="font-display text-xs font-bold text-white">{def.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-300">{def.description}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => downloadMasteryCertificate(progress)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg hover:from-emerald-400 hover:to-sky-400 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Download Certificate (PDF)</span>
          </button>

          <button
            type="button"
            onClick={onReviewQuestions}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:border-sky-400/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="h-4 w-4" />
            <span>Review Completed Questions</span>
          </button>

          <button
            type="button"
            onClick={onStartNewChallenge}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:border-violet-400/50 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Start New Challenge</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const SummaryBox: React.FC<{ label: string; value: string; accent: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className="rounded-xl border border-slate-800 bg-[#070E23] p-4">
    <div className="text-[11px] text-slate-400">{label}</div>
    <div className={`mt-1 font-display text-xl font-bold tabular-nums ${accent}`}>{value}</div>
  </div>
);
