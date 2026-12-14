import type { BadgeDefinition } from '../types/kinematics';

export interface FormulaItem {
  id: string;
  equation: string;
  title: string;
  category: 'Uniform Motion' | 'Equations of Motion (Constant a)' | 'Definitions';
  missingVariable: string;
  whenToUse: string;
  variables: { symbol: string; meaning: string; unit: string }[];
  iebTip: string;
}

export const KINEMATICS_FORMULAS: FormulaItem[] = [
  {
    id: 'vf_vi_at',
    equation: 'v_f = v_i + aΔt',
    title: 'Final Velocity from Acceleration & Time',
    category: 'Equations of Motion (Constant a)',
    missingVariable: 'Δx (displacement not needed)',
    whenToUse: 'Use when you know or need initial velocity, final velocity, constant acceleration, and time — and displacement (Δx) is neither given nor asked.',
    variables: [
      { symbol: 'v_f', meaning: 'Final velocity', unit: 'm·s⁻¹' },
      { symbol: 'v_i', meaning: 'Initial velocity', unit: 'm·s⁻¹' },
      { symbol: 'a', meaning: 'Constant acceleration', unit: 'm·s⁻²' },
      { symbol: 'Δt', meaning: 'Time interval', unit: 's' },
    ],
    iebTip: 'Choose a positive direction first (e.g. East is +). Deceleration while moving positively means a is negative.',
  },
  {
    id: 'dx_vit_at2',
    equation: 'Δx = v_iΔt + ½a(Δt)²',
    title: 'Displacement from Initial Velocity, Acceleration & Time',
    category: 'Equations of Motion (Constant a)',
    missingVariable: 'v_f (final velocity not needed)',
    whenToUse: 'Use when final velocity (v_f) is unknown and not required, and you have initial velocity, acceleration, and time.',
    variables: [
      { symbol: 'Δx', meaning: 'Displacement', unit: 'm' },
      { symbol: 'v_i', meaning: 'Initial velocity', unit: 'm·s⁻¹' },
      { symbol: 'a', meaning: 'Constant acceleration', unit: 'm·s⁻²' },
      { symbol: 'Δt', meaning: 'Time interval', unit: 's' },
    ],
    iebTip: 'Remember to square ONLY Δt, not a! If the object starts from rest, v_i = 0 so the first term disappears.',
  },
  {
    id: 'vf2_vi2_2adx',
    equation: 'v_f² = v_i² + 2aΔx',
    title: 'Time-Independent Equation of Motion',
    category: 'Equations of Motion (Constant a)',
    missingVariable: 'Δt (time not needed)',
    whenToUse: 'Essential for stopping-distance and time-free problems where Δt is neither given nor asked.',
    variables: [
      { symbol: 'v_f', meaning: 'Final velocity', unit: 'm·s⁻¹' },
      { symbol: 'v_i', meaning: 'Initial velocity', unit: 'm·s⁻¹' },
      { symbol: 'a', meaning: 'Constant acceleration', unit: 'm·s⁻²' },
      { symbol: 'Δx', meaning: 'Displacement', unit: 'm' },
    ],
    iebTip: 'For braking to a stop, set v_f = 0 and use negative a (opposite to motion) so Δx works out positive.',
  },
  {
    id: 'dx_avg_t',
    equation: 'Δx = ½(v_i + v_f)Δt',
    title: 'Displacement from Average Velocity',
    category: 'Equations of Motion (Constant a)',
    missingVariable: 'a (acceleration not needed)',
    whenToUse: 'Fastest formula when acceleration is not given and you have initial velocity, final velocity, and either Δx or Δt.',
    variables: [
      { symbol: 'Δx', meaning: 'Displacement', unit: 'm' },
      { symbol: 'v_i', meaning: 'Initial velocity', unit: 'm·s⁻¹' },
      { symbol: 'v_f', meaning: 'Final velocity', unit: 'm·s⁻¹' },
      { symbol: 'Δt', meaning: 'Time interval', unit: 's' },
    ],
    iebTip: 'This formula equals the trapezoidal area under a straight-line v-t graph!',
  },
  {
    id: 'accel_def',
    equation: 'a = (v_f − v_i) / Δt',
    title: 'Definition of Uniform Acceleration',
    category: 'Definitions',
    missingVariable: 'Δx (displacement not needed)',
    whenToUse: 'Use to calculate rate of change of velocity, or find the gradient of a velocity-time (v-t) graph.',
    variables: [
      { symbol: 'a', meaning: 'Acceleration', unit: 'm·s⁻²' },
      { symbol: 'v_f', meaning: 'Final velocity', unit: 'm·s⁻¹' },
      { symbol: 'v_i', meaning: 'Initial velocity', unit: 'm·s⁻¹' },
      { symbol: 'Δt', meaning: 'Time interval', unit: 's' },
    ],
    iebTip: 'Always subtract initial from final: v_f − v_i. Reversing them flips the sign of acceleration.',
  },
  {
    id: 'avg_velocity',
    equation: 'Average velocity = Displacement ÷ Time',
    title: 'Average Velocity (Vector)',
    category: 'Uniform Motion',
    missingVariable: 'a (constant or variable motion)',
    whenToUse: 'Use for net displacement over total time (including multi-leg journeys with direction reversals). Equals gradient of an x-t graph.',
    variables: [
      { symbol: 'v_ave', meaning: 'Average velocity (vector)', unit: 'm·s⁻¹ + direction' },
      { symbol: 'Δx', meaning: 'Net displacement', unit: 'm + direction' },
      { symbol: 'Δt', meaning: 'Total elapsed time', unit: 's' },
    ],
    iebTip: 'Velocity is a vector: always include direction (e.g. East, North, or positive/negative).',
  },
  {
    id: 'avg_speed',
    equation: 'Average speed = Total distance ÷ Total time',
    title: 'Average Speed (Scalar)',
    category: 'Uniform Motion',
    missingVariable: 'Direction ignored',
    whenToUse: 'Use when path length (total distance travelled regardless of direction) and total time are needed.',
    variables: [
      { symbol: 'v', meaning: 'Average speed (scalar)', unit: 'm·s⁻¹' },
      { symbol: 'D', meaning: 'Total distance travelled', unit: 'm' },
      { symbol: 'Δt', meaning: 'Total time taken', unit: 's' },
    ],
    iebTip: 'To convert km·h⁻¹ to m·s⁻¹, divide by 3,6. To convert m·s⁻¹ to km·h⁻¹, multiply by 3,6.',
  },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_motion',
    title: 'First Motion',
    description: 'Master your very first kinematics question slot.',
    criteria: 'Master at least 1 question slot',
  },
  {
    id: 'velocity_wizard',
    title: 'Velocity Wizard',
    description: 'Master all speed, velocity, and average velocity concepts.',
    criteria: 'Master Slots 1, 2, and 3',
  },
  {
    id: 'acceleration_ace',
    title: 'Acceleration Ace',
    description: 'Conquer equations of motion, time, and braking distance.',
    criteria: 'Master Slots 4, 5, 6, 7, and 8',
  },
  {
    id: 'graph_genius',
    title: 'Graph Genius',
    description: 'Interpret gradients and areas across x-t and v-t graphs.',
    criteria: 'Master Slots 9 and 10',
  },
  {
    id: 'comeback_champion',
    title: 'Comeback Champion',
    description: 'Resolve a flagged question independently in recovery.',
    criteria: 'Clear at least 1 flagged question slot',
  },
  {
    id: 'physics_master',
    title: 'Physics Master',
    description: 'Achieve 100% Mastery across all 10 Grade 11 IEB slots.',
    criteria: 'Master all 10 question slots',
  },
];
