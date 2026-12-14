import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play, RotateCcw, Sparkles, Compass, BarChart3 } from 'lucide-react';
import type { StudentProgress } from '../types/kinematics';
import { computeMetrics, formatDuration } from '../utils/storage';
import { NewtonAvatar } from './NewtonAvatar';

interface Props {
  progress: StudentProgress;
  onNameChange: (name: string) => void;
  onStartFresh: () => void;
  onContinue: () => void;
  onOpenLab: () => void;
  onOpenDashboard: () => void;
}

export const HomeView: React.FC<Props> = ({
  progress,
  onNameChange,
  onStartFresh,
  onContinue,
  onOpenLab,
  onOpenDashboard,
}) => {
  const metrics = computeMetrics(progress);
  const hasSavedActivity = metrics.totalAttempts > 0 || progress.elapsedSeconds > 0;
  const [nameError, setNameError] = useState('');

  // Live animated car demonstrating constant positive acceleration a = 2.4 m/s^2
  const [simTime, setSimTime] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const accel = 2.4;
    const maxTime = 6;
    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1);
      lastFrameRef.current = now;
      setSimTime((prev) => {
        const next = prev + dt;
        return next > maxTime ? 0 : next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mediaQuery.matches) {
      rafRef.current = requestAnimationFrame(tick);
    } else {
      setSimTime(3.2);
    }

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const a = 2.4;
  const vi = 2.0;
  const velocity = vi + a * simTime;
  const displacement = vi * simTime + 0.5 * a * simTime * simTime;
  const maxDisp = vi * 6 + 0.5 * a * 36; // 12 + 43.2 = 55.2 m
  const carProgressPct = Math.min(88, Math.max(4, (displacement / maxDisp) * 84 + 4));

  const handleStartClick = () => {
    if (!progress.studentName.trim()) {
      setNameError('Please enter your name so Newton AI can personalise your coaching and certificate.');
      return;
    }
    setNameError('');
    onStartFresh();
  };

  const handleContinueClick = () => {
    if (!progress.studentName.trim()) {
      onNameChange('Learner');
    }
    onContinue();
  };

  return (
    <div className="relative overflow-hidden">
      {/* Subtle atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600/20 via-sky-500/15 to-emerald-500/10 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        {/* Hero Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Branding, Challenge Pitch & Start Controls */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col justify-between gap-7 lg:col-span-6"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-300">
                <span>Grade 11 IEB Physical Sciences</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>10 Questions</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>Unlimited Attempts</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>100% Mastery</span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl text-balance leading-[1.1]">
                Master Kinematics with{' '}
                <span className="bg-gradient-to-r from-sky-300 via-violet-300 to-emerald-300 bg-clip-text text-transparent">
                  KineMaster AI
                </span>
              </h1>

              <p className="text-lg font-medium text-slate-200 max-w-xl">
                “You’re not here to pass. You’re here to master physics.”
              </p>

              <p className="text-sm leading-relaxed text-slate-300 max-w-xl">
                Solve 10 progressive IEB kinematics challenges guided by Newton AI. Any missed concept is
                flagged immediately with a personalised 10-step worked solution and independent retry practice—unlocking
                completion only once every single slot reaches green 100% mastery.
              </p>
            </div>

            {/* Name & Action Panel */}
            <div className="rounded-2xl border border-slate-800 bg-[#0B132B]/90 p-6 shadow-xl space-y-5">
              <div>
                <label htmlFor="student-name-input" className="block text-xs font-semibold text-slate-300 mb-2">
                  Learner Name (printed on your Mastery Certificate)
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  value={progress.studentName}
                  onChange={(e) => {
                    setNameError('');
                    onNameChange(e.target.value);
                  }}
                  placeholder="Enter your full name, e.g. Thabo Mokoena"
                  className="w-full rounded-xl border border-slate-700 bg-[#060B19] px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                />
                {nameError && <p className="mt-2 text-xs text-rose-400">{nameError}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {hasSavedActivity ? (
                  <>
                    <button
                      type="button"
                      onClick={handleContinueClick}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 hover:from-sky-400 hover:to-indigo-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Continue Learning ({metrics.masteryPercent}%)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleStartClick}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Start Challenge</span>
                    </button>
                  </>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleStartClick}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-sky-500 via-violet-600 to-indigo-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 hover:from-sky-400 hover:to-indigo-500 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Start Challenge</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                )}

                <button
                  type="button"
                  onClick={onOpenLab}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3.5 text-sm font-medium text-sky-300 hover:border-sky-500/40 hover:text-sky-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Compass className="h-4 w-4" />
                  <span>Explore Physics Lab</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Live Accelerating Car Simulation + Newton AI Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0B132B]/90 p-6 lg:col-span-6"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3">
                <NewtonAvatar size="md" />
                <div>
                  <h2 className="font-display text-base font-semibold text-white">Newton AI Kinematics Stage</h2>
                  <p className="text-xs text-slate-400">Live uniform acceleration demonstration · a = +2,4 m·s⁻²</p>
                </div>
              </div>
              <span className="font-mono text-xs text-sky-300 tabular-nums">
                t = {simTime.toFixed(1)} s
              </span>
            </div>

            {/* Animated Track & Floating Kinematics Equations */}
            <div className="relative my-5 rounded-xl border border-slate-800 bg-[#060B19] p-5 overflow-hidden">
              {/* Floating physics equations */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-violet-300/80">
                <span className="animate-float-slow">v_f = v_i + aΔt</span>
                <span>Δx = v_iΔt + ½a(Δt)²</span>
                <span className="animate-float-slow">v_f² = v_i² + 2aΔx</span>
              </div>

              {/* Road & Distance Markers */}
              <div className="relative h-28 flex flex-col justify-end">
                {/* Motion strobe dots */}
                <div className="absolute inset-x-4 bottom-10 flex items-center justify-between opacity-35">
                  {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                    <span key={idx} className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  ))}
                </div>

                {/* Animated Car SVG */}
                <div
                  className="absolute bottom-7 transition-none"
                  style={{ left: `${carProgressPct}%`, transform: 'translateX(-50%)' }}
                >
                  {/* Velocity arrow */}
                  <div className="mb-1 flex items-center gap-1 justify-center">
                    <span className="font-mono text-[10px] font-semibold text-emerald-300 tabular-nums">
                      v = {velocity.toFixed(1)} m·s⁻¹
                    </span>
                    <div
                      className="h-0.5 bg-emerald-400 rounded-full"
                      style={{ width: `${Math.min(54, Math.max(12, velocity * 2.6))}px` }}
                    />
                    <div className="h-0 w-0 border-y-[3px] border-y-transparent border-l-[6px] border-l-emerald-400" />
                  </div>

                  <svg width="78" height="32" viewBox="0 0 78 32" aria-label="Accelerating test car">
                    <defs>
                      <linearGradient id="heroCarBody" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M8 20 L14 10 L32 8 L50 10 L66 15 L72 20 L70 25 L8 25 Z"
                      fill="url(#heroCarBody)"
                    />
                    <path d="M20 11 L32 9.5 L47 11 L53 15 L18 15 Z" fill="#0F172A" opacity="0.85" />
                    <circle cx="20" cy="25" r="5" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
                    <circle cx="58" cy="25" r="5" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
                    <rect x="69" y="18" width="4" height="3" rx="1" fill="#FDE047" />
                  </svg>
                </div>

                {/* Asphalt Track */}
                <div className="h-6 w-full rounded-b-lg border-t border-slate-700 bg-slate-900/90 flex items-center justify-between px-4 font-mono text-[10px] text-slate-500">
                  <span>0 m</span>
                  <span>15 m</span>
                  <span>30 m</span>
                  <span>45 m</span>
                  <span>55 m</span>
                </div>
              </div>

              {/* Live Calculated Telemetry */}
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-4">
                <div>
                  <div className="text-[11px] text-slate-400">Initial Velocity (v_i)</div>
                  <div className="font-mono text-sm font-semibold text-white tabular-nums">2,0 m·s⁻¹</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Instant Velocity (v_f)</div>
                  <div className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                    {velocity.toFixed(1)} m·s⁻¹
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Displacement (Δx)</div>
                  <div className="font-mono text-sm font-semibold text-sky-300 tabular-nums">
                    {displacement.toFixed(1)} m
                  </div>
                </div>
              </div>
            </div>

            {/* Newton AI Callout */}
            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <Sparkles className="h-4 w-4 shrink-0 text-violet-400 mt-0.5" />
              <p className="text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-white">Newton AI says:</span> Notice how the spacing between strobe dots
                widens every second? That’s constant acceleration — velocity increases linearly while displacement grows
                with (Δt)².
              </p>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Performance & Mastery Overview Strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-slate-800 bg-[#0B132B]/70 p-5 sm:grid-cols-4 lg:grid-cols-5">
          <div>
            <div className="text-xs text-slate-400">Current Mastery</div>
            <div className="mt-1 font-display text-2xl font-bold text-emerald-400 tabular-nums">
              {metrics.masteryPercent}%
            </div>
            <div className="text-xs text-slate-500 tabular-nums">{metrics.masteredCount} of 10 slots</div>
          </div>

          <div>
            <div className="text-xs text-slate-400">First-Attempt Score</div>
            <div className="mt-1 font-display text-2xl font-bold text-sky-300 tabular-nums">
              {metrics.firstAttemptAccuracy}%
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {metrics.firstAttemptCorrectCount} first-try wins
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-400">Personal Best</div>
            <div className="mt-1 font-display text-2xl font-bold text-violet-300 tabular-nums">
              {progress.personalBestFirstAttempt !== null ? `${progress.personalBestFirstAttempt}%` : '—'}
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {progress.completedRuns} completed {progress.completedRuns === 1 ? 'run' : 'runs'}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-400">Total XP & Streak</div>
            <div className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
              {progress.xp} XP
            </div>
            <div className="text-xs text-slate-500 tabular-nums">Best streak: {progress.bestStreak}</div>
          </div>

          <div className="col-span-2 sm:col-span-4 lg:col-span-1 flex items-center justify-start lg:justify-end">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-sky-400/40 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BarChart3 className="h-4 w-4 text-sky-400" />
              <span>View Stats ({formatDuration(progress.elapsedSeconds)})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
