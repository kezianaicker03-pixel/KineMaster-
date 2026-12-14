import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward, ArrowRight, ArrowLeft } from 'lucide-react';
import type { VisualSimPreset } from '../types/kinematics';

interface Props {
  initialPreset?: VisualSimPreset | null;
}

type LabMode = 'accelerate' | 'brake' | 'reverse';
type GraphTab = 'all' | 'xt' | 'vt' | 'at';

export const PhysicsLab: React.FC<Props> = ({ initialPreset }) => {
  const [vi, setVi] = useState<number>(initialPreset?.vi ?? 4);
  const [a, setA] = useState<number>(initialPreset?.a ?? 3);
  const [duration, setDuration] = useState<number>(initialPreset?.dt ?? 6);
  const [t, setT] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [graphTab, setGraphTab] = useState<GraphTab>('all');
  const [showAreaHighlight, setShowAreaHighlight] = useState<boolean>(true);
  const [activeMode, setActiveMode] = useState<LabMode>('accelerate');

  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialPreset) {
      setVi(Math.max(-20, Math.min(30, Math.round(initialPreset.vi * 10) / 10)));
      setA(Math.max(-10, Math.min(10, Math.round(initialPreset.a * 10) / 10)));
      setDuration(Math.max(2, Math.min(12, Math.round(initialPreset.dt))));
      setT(0);
      setIsPlaying(true);
    }
  }, [initialPreset]);

  useEffect(() => {
    if (!isPlaying) {
      lastRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = Math.min((now - lastRef.current) / 1000, 0.08);
      lastRef.current = now;

      setT((prev) => {
        const next = prev + dt;
        if (next >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, duration]);

  const applyPreset = (mode: LabMode) => {
    setActiveMode(mode);
    setIsPlaying(false);
    setT(0);
    if (mode === 'accelerate') {
      setVi(2);
      setA(3);
      setDuration(6);
    } else if (mode === 'brake') {
      setVi(24);
      setA(-4);
      setDuration(6);
    } else {
      setVi(12);
      setA(-4);
      setDuration(7);
    }
  };

  const instantVelocity = vi + a * t;
  const instantDisp = vi * t + 0.5 * a * t * t;

  // Total distance travelled up to time t (handles direction reversal!)
  const totalDistanceAtT = useMemo(() => {
    if (a === 0 || vi * (vi + a * t) >= 0) {
      return Math.abs(instantDisp);
    }
    const tTurn = -vi / a;
    if (tTurn > 0 && tTurn < t) {
      const d1 = Math.abs(vi * tTurn + 0.5 * a * tTurn * tTurn);
      const d2 = Math.abs(instantDisp - (vi * tTurn + 0.5 * a * tTurn * tTurn));
      return d1 + d2;
    }
    return Math.abs(instantDisp);
  }, [vi, a, t, instantDisp]);

  // Sample points across [0, duration] for accurate tracks and graphs
  const samples = useMemo(() => {
    const steps = 60;
    const arr: { time: number; x: number; v: number; acc: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const st = (duration * i) / steps;
      arr.push({
        time: st,
        x: vi * st + 0.5 * a * st * st,
        v: vi + a * st,
        acc: a,
      });
    }
    return arr;
  }, [vi, a, duration]);

  // Strobe motion dots at each integer second 0..duration
  const strobeDots = useMemo(() => {
    const dots: { sec: number; x: number }[] = [];
    const maxSec = Math.floor(duration);
    for (let s = 0; s <= maxSec; s++) {
      if (s <= t + 0.001) {
        dots.push({ sec: s, x: vi * s + 0.5 * a * s * s });
      }
    }
    return dots;
  }, [vi, a, duration, t]);

  const minTrackX = Math.min(0, ...samples.map((s) => s.x));
  const maxTrackX = Math.max(20, ...samples.map((s) => s.x));
  const trackSpan = Math.max(maxTrackX - minTrackX, 10);
  const toTrackPct = (xVal: number) => 6 + ((xVal - minTrackX) / trackSpan) * 88;

  const carPct = toTrackPct(instantDisp);
  const isBraking = (instantVelocity > 0.2 && a < -0.1) || (instantVelocity < -0.2 && a > 0.1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header & Preset Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Interactive Kinematics Laboratory
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Adjust velocity, acceleration, and duration to observe real-time motion diagrams, gradients, and graph areas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0B132B] p-1">
          {(
            [
              { id: 'accelerate', label: 'Accelerating Car' },
              { id: 'brake', label: 'Braking Car' },
              { id: 'reverse', label: 'Direction Reversal' },
            ] as { id: LabMode; label: string }[]
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => applyPreset(mode.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === mode.id
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Zone (Interactive Stage + Motion Diagram + Graphs) */}
        <div className="space-y-6 lg:col-span-8">
          {/* Road & Motion Diagram Canvas */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Live Motion Track & Strobe Diagram
                </h2>
                <p className="text-xs text-slate-400">
                  Dots mark the object’s position every 1,0 s. Wider spacing = higher speed.
                </p>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-sky-300">t = {t.toFixed(2)} s</span>
                <span className="text-slate-600">|</span>
                <span className={isBraking ? 'text-rose-400 font-semibold' : 'text-emerald-300 font-semibold'}>
                  {isBraking ? 'BRAKING (a opposes v)' : a === 0 ? 'CONSTANT VELOCITY' : 'ACCELERATING'}
                </span>
              </div>
            </div>

            {/* Track Canvas */}
            <div className="relative h-40 rounded-xl border border-slate-800 bg-[#060B19] p-4 overflow-hidden">
              {/* Zero Origin Line */}
              <div
                className="absolute top-3 bottom-8 w-px border-l border-dashed border-slate-600"
                style={{ left: `${toTrackPct(0)}%` }}
              >
                <span className="ml-1 font-mono text-[10px] text-slate-400">x = 0 m</span>
              </div>

              {/* Strobe Motion Dots */}
              {strobeDots.map((dot) => (
                <div
                  key={dot.sec}
                  className="absolute bottom-14 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${toTrackPct(dot.x)}%` }}
                >
                  <span className="mb-1 font-mono text-[9px] text-violet-300 tabular-nums">{dot.sec}s</span>
                  <span className="h-2.5 w-2.5 rounded-full bg-violet-400 ring-2 ring-violet-400/20" />
                </div>
              ))}

              {/* Car + Vector Arrows */}
              <div
                className="absolute bottom-9 -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${carPct}%` }}
              >
                {/* Velocity Vector */}
                <div className="mb-1 flex items-center gap-1 whitespace-nowrap">
                  {instantVelocity < -0.05 && <ArrowLeft className="h-3.5 w-3.5 text-sky-400" />}
                  <span className="font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
                    v = {instantVelocity.toFixed(1)} m·s⁻¹
                  </span>
                  {instantVelocity > 0.05 && <ArrowRight className="h-3.5 w-3.5 text-sky-400" />}
                </div>

                <svg
                  width="68"
                  height="28"
                  viewBox="0 0 78 32"
                  className={instantVelocity < -0.1 ? 'scale-x-[-1]' : ''}
                >
                  <path
                    d="M8 20 L14 10 L32 8 L50 10 L66 15 L72 20 L70 25 L8 25 Z"
                    fill={isBraking ? '#F97316' : '#38BDF8'}
                  />
                  <path d="M20 11 L32 9.5 L47 11 L53 15 L18 15 Z" fill="#0F172A" opacity="0.85" />
                  <circle cx="20" cy="25" r="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
                  <circle cx="58" cy="25" r="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
                  {isBraking && <rect x="4" y="17" width="5" height="4" rx="1" fill="#EF4444" />}
                </svg>

                {/* Acceleration Vector */}
                {Math.abs(a) > 0.05 && (
                  <div className="mt-1 flex items-center gap-1 whitespace-nowrap">
                    {a < 0 && <ArrowLeft className="h-3 w-3 text-amber-400" />}
                    <span className="font-mono text-[10px] text-amber-300 tabular-nums">
                      a = {a > 0 ? `+${a}` : a} m·s⁻²
                    </span>
                    {a > 0 && <ArrowRight className="h-3 w-3 text-amber-400" />}
                  </div>
                )}
              </div>

              {/* Road Axis */}
              <div className="absolute inset-x-0 bottom-0 h-8 border-t border-slate-700 bg-slate-900/90 flex items-center justify-between px-4 font-mono text-[10px] text-slate-400 tabular-nums">
                <span>{Math.round(minTrackX)} m</span>
                <span>{Math.round(minTrackX + trackSpan * 0.25)} m</span>
                <span>{Math.round(minTrackX + trackSpan * 0.5)} m</span>
                <span>{Math.round(minTrackX + trackSpan * 0.75)} m</span>
                <span>{Math.round(maxTrackX)} m</span>
              </div>
            </div>

            {/* Playback & Timeline Scrubber */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (t >= duration) setT(0);
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                <span>{isPlaying ? 'Pause' : t >= duration ? 'Replay' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setT((prev) => Math.min(duration, Math.round((prev + 0.5) * 10) / 10));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>+0,5 s</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setT(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>

              <div className="flex-1 min-w-[160px] flex items-center gap-3">
                <label htmlFor="lab-time-scrub" className="text-xs text-slate-400 whitespace-nowrap">
                  Time t:
                </label>
                <input
                  id="lab-time-scrub"
                  type="range"
                  min={0}
                  max={duration}
                  step={0.05}
                  value={t}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setT(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Interactive Kinematics Graphs (x-t, v-t, a-t) */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#060B19] p-1">
                {(
                  [
                    { id: 'all', label: 'All 3 Graphs' },
                    { id: 'xt', label: 'Position–Time (x–t)' },
                    { id: 'vt', label: 'Velocity–Time (v–t)' },
                    { id: 'at', label: 'Acceleration–Time (a–t)' },
                  ] as { id: GraphTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGraphTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      graphTab === tab.id ? 'bg-slate-800 text-sky-300' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAreaHighlight}
                  onChange={(e) => setShowAreaHighlight(e.target.checked)}
                  className="accent-emerald-400 rounded cursor-pointer"
                />
                <span>Highlight v–t Area (Δx) & Gradient</span>
              </label>
            </div>

            <div className={`grid gap-4 ${graphTab === 'all' ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1'}`}>
              {(graphTab === 'all' || graphTab === 'xt') && (
                <LabMiniChart
                  title="Position–Time (x–t)"
                  subtitle="Gradient = Velocity"
                  unit="m"
                  color="#38BDF8"
                  samples={samples.map((s) => ({ time: s.time, val: s.x }))}
                  currentTime={t}
                  duration={duration}
                  highlightArea={false}
                />
              )}

              {(graphTab === 'all' || graphTab === 'vt') && (
                <LabMiniChart
                  title="Velocity–Time (v–t)"
                  subtitle="Gradient = a · Area = Δx"
                  unit="m·s⁻¹"
                  color="#A78BFA"
                  samples={samples.map((s) => ({ time: s.time, val: s.v }))}
                  currentTime={t}
                  duration={duration}
                  highlightArea={showAreaHighlight}
                />
              )}

              {(graphTab === 'all' || graphTab === 'at') && (
                <LabMiniChart
                  title="Acceleration–Time (a–t)"
                  subtitle="Area = Δv"
                  unit="m·s⁻²"
                  color="#10B981"
                  samples={samples.map((s) => ({ time: s.time, val: s.acc }))}
                  currentTime={t}
                  duration={duration}
                  highlightArea={showAreaHighlight}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right Zone: Parameter Controls & Real-Time Physics Equations */}
        <div className="space-y-6 lg:col-span-4">
          {/* Sliders */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-5 space-y-5">
            <h2 className="font-display text-base font-semibold text-white">Experiment Parameters</h2>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-vi" className="font-medium text-slate-300">
                  Initial Velocity (v_i)
                </label>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {vi.toFixed(1)} m·s⁻¹
                </span>
              </div>
              <input
                id="slider-vi"
                type="range"
                min={-20}
                max={30}
                step={0.5}
                value={vi}
                onChange={(e) => {
                  setVi(Number(e.target.value));
                  setT(0);
                }}
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>−20</span>
                <span>0</span>
                <span>+30</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-a" className="font-medium text-slate-300">
                  Acceleration (a)
                </label>
                <span className="font-mono font-semibold text-violet-300 tabular-nums">
                  {a.toFixed(1)} m·s⁻²
                </span>
              </div>
              <input
                id="slider-a"
                type="range"
                min={-10}
                max={10}
                step={0.5}
                value={a}
                onChange={(e) => {
                  setA(Number(e.target.value));
                  setT(0);
                }}
                className="w-full accent-violet-400 cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>−10</span>
                <span>0</span>
                <span>+10</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="slider-dt" className="font-medium text-slate-300">
                  Duration (Δt)
                </label>
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {duration} s
                </span>
              </div>
              <input
                id="slider-dt"
                type="range"
                min={1}
                max={12}
                step={1}
                value={duration}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setDuration(val);
                  if (t > val) setT(val);
                }}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
                <span>1 s</span>
                <span>6 s</span>
                <span>12 s</span>
              </div>
            </div>
          </div>

          {/* Live Calculated Telemetry */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B132B] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-white">
              Real-Time Calculations (at t = {t.toFixed(2)} s)
            </h2>

            <div className="space-y-3 divide-y divide-slate-800/80 text-xs">
              <div className="pt-1 flex items-center justify-between gap-2">
                <span className="text-slate-400">v(t) = v_i + a·t</span>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {instantVelocity.toFixed(2)} m·s⁻¹
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2">
                <span className="text-slate-400">Δx(t) = v_i·t + ½a·t²</span>
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {instantDisp.toFixed(2)} m
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2">
                <span className="text-slate-400">Total Distance Travelled</span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  {totalDistanceAtT.toFixed(2)} m
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2">
                <span className="text-slate-400">v–t Graph Gradient</span>
                <span className="font-mono font-semibold text-violet-300 tabular-nums">
                  {a.toFixed(2)} m·s⁻²
                </span>
              </div>

              <div className="pt-3 flex items-center justify-between gap-2">
                <span className="text-slate-400">Area under v–t (0 to {t.toFixed(1)} s)</span>
                <span className="font-mono font-semibold text-amber-300 tabular-nums">
                  {instantDisp.toFixed(2)} m
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MiniChartProps {
  title: string;
  subtitle: string;
  unit: string;
  color: string;
  samples: { time: number; val: number }[];
  currentTime: number;
  duration: number;
  highlightArea: boolean;
}

const LabMiniChart: React.FC<MiniChartProps> = ({
  title,
  subtitle,
  unit,
  color,
  samples,
  currentTime,
  duration,
  highlightArea,
}) => {
  const w = 320;
  const h = 190;
  const padL = 42;
  const padR = 14;
  const padT = 16;
  const padB = 28;

  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const vals = samples.map((s) => s.val);
  const rawMin = Math.min(0, ...vals);
  const rawMax = Math.max(0, ...vals);
  const span = Math.max(rawMax - rawMin, 4);
  const minY = rawMin < 0 ? rawMin - span * 0.1 : 0;
  const maxY = rawMax > 0 ? rawMax + span * 0.1 : span * 0.2;

  const sx = (time: number) => padL + (time / Math.max(duration, 1)) * plotW;
  const sy = (val: number) => padT + plotH - ((val - minY) / Math.max(maxY - minY, 1)) * plotH;
  const zeroY = sy(0);

  const linePts = samples.map((s) => `${sx(s.time)},${sy(s.val)}`).join(' ');

  // Area polygon up to currentTime
  const activeSamples = samples.filter((s) => s.time <= currentTime + 0.001);
  const lastActive = activeSamples[activeSamples.length - 1] ?? samples[0];
  const areaPts =
    highlightArea && activeSamples.length >= 2
      ? [
          `${sx(activeSamples[0].time)},${zeroY}`,
          ...activeSamples.map((s) => `${sx(s.time)},${sy(s.val)}`),
          `${sx(lastActive.time)},${zeroY}`,
        ].join(' ')
      : '';

  return (
    <div className="rounded-xl border border-slate-800 bg-[#060B19] p-3">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <div className="text-xs font-semibold text-white">{title}</div>
        <div className="text-[10px] text-slate-400">{subtitle}</div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full">
        {/* Zero line */}
        <line x1={padL} y1={zeroY} x2={w - padR} y2={zeroY} stroke="#334155" strokeWidth={1} />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth={1} />

        {/* Y labels */}
        <text x={padL - 5} y={padT + 8} textAnchor="end" className="fill-slate-400 font-mono text-[9px] tabular-nums">
          {Math.round(maxY)}
        </text>
        <text x={padL - 5} y={zeroY + 3} textAnchor="end" className="fill-slate-400 font-mono text-[9px] tabular-nums">
          0
        </text>
        {minY < -0.5 && (
          <text
            x={padL - 5}
            y={padT + plotH}
            textAnchor="end"
            className="fill-slate-400 font-mono text-[9px] tabular-nums"
          >
            {Math.round(minY)}
          </text>
        )}

        {/* X labels */}
        <text x={padL} y={h - 6} textAnchor="start" className="fill-slate-400 font-mono text-[9px]">
          0s
        </text>
        <text x={w - padR} y={h - 6} textAnchor="end" className="fill-slate-400 font-mono text-[9px]">
          {duration}s
        </text>

        {/* Area highlight */}
        {areaPts && <polygon points={areaPts} fill={color} opacity={0.22} />}

        {/* Curve */}
        <polyline fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" points={linePts} />

        {/* Current time cursor */}
        <line
          x1={sx(currentTime)}
          y1={padT}
          x2={sx(currentTime)}
          y2={padT + plotH}
          stroke="#E2E8F0"
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <circle
          cx={sx(lastActive.time)}
          cy={sy(lastActive.val)}
          r={4}
          fill={color}
          stroke="#060B19"
          strokeWidth={1.5}
        />
      </svg>

      <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
        <span>Value at t = {currentTime.toFixed(1)} s:</span>
        <span className="font-semibold text-slate-200">
          {lastActive.val.toFixed(1)} {unit}
        </span>
      </div>
    </div>
  );
};
