import React from 'react';
import {
  CheckCircle2,
  Flag,
  RefreshCw,
  Circle,
  Award,
  TrendingUp,
  Clock,
  Target,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '../data/formulas';
import type { StudentProgress } from '../types/kinematics';
import { computeMetrics, formatDuration } from '../utils/storage';
import { CircularProgress } from './CircularProgress';

interface Props {
  progress: StudentProgress;
  onJumpToSlot: (slotIndex: number) => void;
  onResumeQuiz: () => void;
}

export const PerformanceDashboard: React.FC<Props> = ({
  progress,
  onJumpToSlot,
  onResumeQuiz,
}) => {
  const metrics = computeMetrics(progress);

  const strongestTopics = progress.slots
    .filter((s) => s.firstAttemptCorrect === true)
    .map((s) => s.topicName);

  const weakestTopics = progress.slots
    .filter((s) => s.status === 'flagged' || s.status === 'practising' || s.attempts > 1)
    .sort((a, b) => b.attempts - a.attempts);

  const repeatedMistakes = Object.entries(progress.mistakePatterns)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const recommendations: string[] = [];
  if (weakestTopics.length > 0) {
    recommendations.push(
      `Focus next on "${weakestTopics[0].topicName}" — practise writing out Given, Unknown, and Formula before calculating.`
    );
  }
  if (progress.slots.some((s) => (s.slotIndex === 9 || s.slotIndex === 10) && s.status !== 'mastered')) {
    recommendations.push(
      'Open the Physics Lab to watch how gradient on an x–t graph and area under a v–t graph respond to acceleration.'
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      metrics.allMastered
        ? 'You have mastered all 10 kinematics slots! Challenge yourself with a fresh run to beat your First-Attempt Score.'
        : 'Continue solving remaining unanswered slots sequentially, and use the Formula Sheet whenever unsure which variable is missing.'
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Performance & Mastery Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Learner: <span className="text-slate-200 font-medium">{progress.studentName || 'Guest Scholar'}</span>
            <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
            <span>Time invested: {formatDuration(progress.elapsedSeconds)}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onResumeQuiz}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:from-sky-400 hover:to-violet-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{metrics.allMastered ? 'Review Quiz Slots' : 'Continue Mastery Quiz'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Top Rings + KPI Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-wrap items-center justify-around gap-6 rounded-2xl border border-slate-800 bg-[#0B132B] p-6 lg:col-span-5">
          <CircularProgress
            percent={metrics.masteryPercent}
            size={122}
            accentColor="#10B981"
            label="Current Mastery"
            sublabel={`${metrics.masteredCount} of 10 slots`}
          />
          <CircularProgress
            percent={metrics.firstAttemptAccuracy}
            size={122}
            accentColor="#38BDF8"
            label="First-Attempt Score"
            sublabel={`${metrics.firstAttemptCorrectCount} first-try`}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
          <StatTile icon={CheckCircle2} color="text-emerald-400" label="Mastered Slots" value={`${metrics.masteredCount} / 10`} />
          <StatTile icon={Flag} color="text-rose-400" label="Flagged Slots" value={`${metrics.flaggedCount}`} />
          <StatTile icon={Target} color="text-sky-400" label="Total Attempts" value={`${metrics.totalAttempts}`} />
          <StatTile icon={Clock} color="text-violet-400" label="Time Spent" value={formatDuration(progress.elapsedSeconds)} />
        </div>
      </div>

      {/* Interactive Question Map (1-10) */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Interactive 10-Slot Question Map</h2>
            <p className="text-xs text-slate-400">Click any slot to jump straight to that concept or resolve a flag.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5"><Circle className="h-3 w-3 text-slate-400" /> Unanswered</span>
            <span className="inline-flex items-center gap-1.5"><Flag className="h-3 w-3 text-rose-400" /> Flagged</span>
            <span className="inline-flex items-center gap-1.5"><RefreshCw className="h-3 w-3 text-amber-400" /> Practising</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3 w-3 text-emerald-400" /> Mastered</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {progress.slots.map((slot) => {
            const styles =
              slot.status === 'mastered'
                ? { border: 'border-emerald-500/40 bg-emerald-500/10', text: 'text-emerald-300', label: 'Mastered', Icon: CheckCircle2 }
                : slot.status === 'flagged'
                ? { border: 'border-rose-500/50 bg-rose-500/10', text: 'text-rose-300', label: 'Flagged', Icon: Flag }
                : slot.status === 'practising'
                ? { border: 'border-amber-500/50 bg-amber-500/10', text: 'text-amber-300', label: 'Practising', Icon: RefreshCw }
                : { border: 'border-slate-800 bg-[#070E23]', text: 'text-slate-400', label: 'Unanswered', Icon: Circle };

            const Icon = styles.Icon;
            return (
              <button
                key={slot.slotIndex}
                type="button"
                onClick={() => onJumpToSlot(slot.slotIndex)}
                className={`rounded-xl border p-4 text-left transition-all hover:border-sky-400/50 cursor-pointer space-y-2 ${styles.border}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-white tabular-nums">
                    Slot {slot.slotIndex}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${styles.text}`}>
                    <Icon className="h-3.5 w-3.5" />
                    <span>{styles.label}</span>
                  </span>
                </div>
                <div className="text-xs font-medium text-slate-200 line-clamp-2">{slot.topicName}</div>
                <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                  Attempts: {slot.attempts}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mastery Over Time Chart + Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Mastery Over Time SVG */}
        <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-base font-bold text-white">Mastery Progress Over Time</h2>
          </div>

          <MasteryTimelineSvg history={progress.masteryHistory} />
        </div>

        {/* Strongest / Weakest Topics & Recommendations */}
        <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-6 space-y-5 lg:col-span-6">
          <h2 className="font-display text-base font-bold text-white">Topic Analysis & Revision Advice</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-[#070E23] p-4 space-y-2">
              <div className="text-xs font-semibold text-emerald-300">Strongest Topics (1st Try)</div>
              {strongestTopics.length > 0 ? (
                <ul className="space-y-1 text-xs text-slate-300">
                  {strongestTopics.slice(0, 4).map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">Complete questions on your first attempt to highlight strengths.</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070E23] p-4 space-y-2">
              <div className="text-xs font-semibold text-rose-300">Topics Needing Focus</div>
              {weakestTopics.length > 0 ? (
                <ul className="space-y-1 text-xs text-slate-300">
                  {weakestTopics.slice(0, 4).map((s) => (
                    <li key={s.slotIndex} className="flex justify-between gap-2">
                      <span className="truncate">• {s.topicName}</span>
                      <span className="font-mono text-slate-400 tabular-nums">{s.attempts}×</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">No weak spots flagged so far!</p>
              )}
            </div>
          </div>

          {repeatedMistakes.length > 0 && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Frequently Repeated Challenges</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-200">
                {repeatedMistakes.map(([topic, count]) => (
                  <span key={topic} className="tabular-nums">
                    {topic}: {count} {count === 1 ? 'miss' : 'misses'}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-sky-300">Personalised Revision Plan</div>
            {recommendations.map((rec, i) => (
              <p key={i} className="text-xs leading-relaxed text-slate-300">
                {rec}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-violet-400" />
            <h2 className="font-display text-lg font-bold text-white">Achievement Badges</h2>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {progress.unlockedBadges.length} / {BADGE_DEFINITIONS.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 space-y-1.5 transition-colors ${
                  unlocked
                    ? 'border-violet-500/40 bg-violet-500/10'
                    : 'border-slate-800 bg-[#070E23] opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-white">{badge.title}</span>
                  <span className={`font-mono text-[11px] font-semibold ${unlocked ? 'text-emerald-300' : 'text-slate-500'}`}>
                    {unlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{badge.description}</p>
                <p className="text-[11px] text-slate-400">Criteria: {badge.criteria}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const StatTile: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  label: string;
  value: string;
}> = ({ icon: Icon, color, label, value }) => (
  <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-5 flex flex-col justify-between">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-slate-400">{label}</span>
      <Icon className={`h-4 w-4 ${color}`} />
    </div>
    <div className="mt-3 font-display text-2xl font-bold text-white tabular-nums">{value}</div>
  </div>
);

const MasteryTimelineSvg: React.FC<{ history: StudentProgress['masteryHistory'] }> = ({ history }) => {
  const points = history.length > 0 ? history : [{ label: 'Start', masteryPct: 0, timestamp: Date.now() }];
  const w = 520;
  const h = 190;
  const padL = 40;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const sx = (idx: number) =>
    points.length === 1 ? padL + plotW / 2 : padL + (idx / (points.length - 1)) * plotW;
  const sy = (pct: number) => padT + plotH - (pct / 100) * plotH;

  const poly = points.map((p, i) => `${sx(i)},${sy(p.masteryPct)}`).join(' ');
  const area = `${padL},${padT + plotH} ${poly} ${sx(points.length - 1)},${padT + plotH}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full">
      {[0, 25, 50, 75, 100].map((val) => {
        const y = sy(val);
        return (
          <g key={val}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#1E293B" strokeDasharray="3 3" />
            <text x={padL - 6} y={y + 3} textAnchor="end" className="fill-slate-400 font-mono text-[10px] tabular-nums">
              {val}%
            </text>
          </g>
        );
      })}
      {points.length > 1 && <polygon points={area} fill="rgba(16, 185, 129, 0.16)" />}
      <polyline fill="none" stroke="#10B981" strokeWidth={2.5} points={poly} />
      {points.map((p, idx) => (
        <circle key={idx} cx={sx(idx)} cy={sy(p.masteryPct)} r={3.5} fill="#38BDF8" stroke="#060B19" strokeWidth={1.5} />
      ))}
      <text x={padL} y={h - 6} className="fill-slate-400 font-mono text-[10px]">
        Start
      </text>
      <text x={w - padR} y={h - 6} textAnchor="end" className="fill-slate-400 font-mono text-[10px]">
        Latest ({points[points.length - 1].masteryPct}%)
      </text>
    </svg>
  );
};
