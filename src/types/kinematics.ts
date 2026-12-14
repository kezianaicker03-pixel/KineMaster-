export type SlotStatus = 'unanswered' | 'flagged' | 'practising' | 'mastered';

export type QuestionType = 'mcq' | 'numerical';

export type AppView = 'home' | 'quiz' | 'lab' | 'dashboard' | 'completion';

export interface GraphPoint {
  t: number;
  value: number;
}

export interface GraphSpec {
  kind: 'position-time' | 'velocity-time';
  title: string;
  xLabel: string;
  yLabel: string;
  yUnit: string;
  points: GraphPoint[];
  highlightInterval?: [number, number];
}

export interface StepByStepExplanation {
  encouragement: string;
  step1Understand: string;
  step2Known: string[];
  step3Unknown: string;
  step4Formula: string;
  step4Reason: string;
  step5Substitute: string;
  step6Calculate: string[];
  step7FinalAnswer: string;
  step8Mistake: string;
  step9ExamTip: string;
  step10NextNote: string;
}

export interface McqOption {
  id: string;
  label: string;
  value: string;
}

export interface VisualSimPreset {
  vi: number;
  a: number;
  dt: number;
  label: string;
}

export interface PhysicsQuestion {
  id: string;
  slotIndex: number;
  topicId: string;
  topicName: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced' | 'Exam Application';
  type: QuestionType;
  prompt: string;
  contextNote?: string;
  options?: McqOption[];
  correctOptionId?: string;
  expectedNumber?: number;
  tolerance?: number;
  unit?: string;
  requiresDirection?: boolean;
  directionOptions?: string[];
  expectedDirection?: string;
  correctAnswerDisplay: string;
  hint: string;
  visualSimPreset: VisualSimPreset;
  graphSpec?: GraphSpec;
  workedSolution: StepByStepExplanation;
  misconceptionMap?: Record<string, string>;
}

export interface SlotState {
  slotIndex: number;
  topicId: string;
  topicName: string;
  status: SlotStatus;
  firstAttemptCorrect: boolean | null;
  attempts: number;
  wrongAnswers: string[];
  lastSubmittedAnswer?: string;
  currentQuestion: PhysicsQuestion;
  lastExplanation?: StepByStepExplanation;
  resolvedAfterFlag: boolean;
}

export type BadgeId =
  | 'first_motion'
  | 'velocity_wizard'
  | 'acceleration_ace'
  | 'graph_genius'
  | 'comeback_champion'
  | 'physics_master';

export interface MasteryHistoryPoint {
  label: string;
  masteryPct: number;
  timestamp: number;
}

export interface StudentProgress {
  studentName: string;
  xp: number;
  streak: number;
  bestStreak: number;
  soundEnabled: boolean;
  startedAt: number | null;
  elapsedSeconds: number;
  personalBestFirstAttempt: number | null;
  completedRuns: number;
  currentSlotIndex: number;
  inRecoveryRound: boolean;
  slots: SlotState[];
  unlockedBadges: BadgeId[];
  masteryHistory: MasteryHistoryPoint[];
  mistakePatterns: Record<string, number>;
}

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  description: string;
  criteria: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}
