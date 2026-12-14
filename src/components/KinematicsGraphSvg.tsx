import React, { useState } from 'react';
import type { GraphSpec } from '../types/kinematics';

interface Props {
  spec: GraphSpec;
  showSolutionHighlight?: boolean;
}

export const KinematicsGraphSvg: React.FC<Props> = ({ spec, showSolutionHighlight = false }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 580;
  const height = 270;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 42;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxT = Math.max(...spec.points.map((p) => p.t), 1);
  const rawMinY = Math.min(0, ...spec.points.map((p) => p.value));
  const rawMaxY = Math.max(0, ...spec.points.map((p) => p.value));
  const ySpan = Math.max(rawMaxY - rawMinY, 10);
  const minY = rawMinY < 0 ? Math.floor(rawMinY - ySpan * 0.1) : 0;
  const maxY = Math.ceil(rawMaxY + ySpan * 0.12);

  const xScale = (t: number) => padLeft + (t / maxT) * plotW;
  const yScale = (val: number) => padTop + plotH - ((val - minY) / (maxY - minY)) * plotH;

  const zeroY = yScale(0);

  const polylinePoints = spec.points.map((p) => `${xScale(p.t)},${yScale(p.value)}`).join(' ');

  // Area polygon for velocity-time graphs when solution highlight is enabled
  const areaPoints = [
    `${xScale(spec.points[0].t)},${zeroY}`,
    ...spec.points.map((p) => `${xScale(p.t)},${yScale(p.value)}`),
    `${xScale(spec.points[spec.points.length - 1].t)},${zeroY}`,
  ].join(' ');

  // Clean horizontal grid ticks
  const yTicksCount = 5;
  const yTicks = Array.from({ length: yTicksCount + 1 }, (_, i) => {
    const val = minY + ((maxY - minY) * i) / yTicksCount;
    return Math.round(val * 10) / 10;
  });

  // Unique x ticks from points + evenly spaced
  const xTicks = Array.from(new Set(spec.points.map((p) => p.t)));

  // Highlighted segment for x-t graph
  const highlightSeg =
    showSolutionHighlight && spec.highlightInterval
      ? spec.points.filter(
          (p) => p.t >= spec.highlightInterval![0] && p.t <= spec.highlightInterval![1]
        )
      : [];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#070E23] p-4">
      <div className="mb-2 flex items-center justify-between gap-4">
        <h4 className="font-display text-sm font-semibold text-slate-200">{spec.title}</h4>
        <span className="font-mono text-xs text-slate-400">Hover points to inspect coordinates</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full select-none overflow-visible"
        role="img"
        aria-label={spec.title}
      >
        {/* Horizontal gridlines */}
        {yTicks.map((tick, i) => {
          const y = yScale(tick);
          return (
            <g key={`yt-${i}`}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={tick === 0 ? '#475569' : '#1E293B'}
                strokeWidth={tick === 0 ? 1.5 : 1}
                strokeDasharray={tick === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 font-mono text-[11px] tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Vertical gridlines at key time stamps */}
        {xTicks.map((t) => {
          const x = xScale(t);
          return (
            <g key={`xt-${t}`}>
              <line
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + plotH}
                stroke="#1E293B"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <text
                x={x}
                y={padTop + plotH + 18}
                textAnchor="middle"
                className="fill-slate-400 font-mono text-[11px] tabular-nums"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line
          x1={padLeft}
          y1={padTop}
          x2={padLeft}
          y2={padTop + plotH}
          stroke="#64748B"
          strokeWidth={1.5}
        />
        <line
          x1={padLeft}
          y1={padTop + plotH}
          x2={width - padRight}
          y2={padTop + plotH}
          stroke="#64748B"
          strokeWidth={1.5}
        />

        {/* Shaded area under v-t curve when solution visual is toggled */}
        {showSolutionHighlight && spec.kind === 'velocity-time' && (
          <polygon points={areaPoints} fill="rgba(16, 185, 129, 0.2)" />
        )}

        {/* Main line */}
        <polyline
          fill="none"
          stroke="#38BDF8"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polylinePoints}
        />

        {/* Highlighted gradient segment when solution visual is toggled */}
        {showSolutionHighlight && highlightSeg.length >= 2 && (
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth={4}
            strokeLinejoin="round"
            points={highlightSeg.map((p) => `${xScale(p.t)},${yScale(p.value)}`).join(' ')}
          />
        )}

        {/* Interactive Data Points */}
        {spec.points.map((pt, idx) => {
          const cx = xScale(pt.t);
          const cy = yScale(pt.value);
          const isHovered = hoverIdx === idx;
          return (
            <g
              key={`pt-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={cx} cy={cy} r={12} fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 6.5 : 4.5}
                fill={isHovered ? '#A78BFA' : '#38BDF8'}
                stroke="#060B19"
                strokeWidth={2}
              />
              {isHovered && (
                <g transform={`translate(${Math.min(cx + 8, width - 110)}, ${Math.max(cy - 30, 14)})`}>
                  <rect
                    width={98}
                    height={24}
                    rx={6}
                    fill="#0F172A"
                    stroke="#38BDF8"
                    strokeWidth={1}
                  />
                  <text
                    x={49}
                    y={15}
                    textAnchor="middle"
                    className="fill-slate-100 font-mono text-[11px] tabular-nums"
                  >
                    ({pt.t} s; {pt.value} {spec.yUnit})
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Axis Titles */}
        <text
          x={padLeft + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          className="fill-slate-300 text-xs font-medium"
        >
          {spec.xLabel}
        </text>
        <text
          x={14}
          y={padTop + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90, 14, ${padTop + plotH / 2})`}
          className="fill-slate-300 text-xs font-medium"
        >
          {spec.yLabel}
        </text>
      </svg>
    </div>
  );
};
