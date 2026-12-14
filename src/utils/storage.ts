import { INITIAL_CURRICULUM } from '../data/curriculum';
import type { BadgeId, SlotState, StudentProgress } from '../types/kinematics';

const STORAGE_KEY = 'kinemaster_ai_progress_v1';

export function createInitialSlots(): SlotState[] {
  return INITIAL_CURRICULUM.map((question) => ({
    slotIndex: question.slotIndex,
    topicId: question.topicId,
    topicName: question.topicName,
    status: 'unanswered',
    firstAttemptCorrect: null,
    attempts: 0,
    wrongAnswers: [],
    currentQuestion: question,
    resolvedAfterFlag: false,
  }));
}

export function createFreshProgress(
  studentName = '',
  personalBestFirstAttempt: number | null = null,
  completedRuns = 0,
  soundEnabled = true
): StudentProgress {
  return {
    studentName,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    soundEnabled,
    startedAt: null,
    elapsedSeconds: 0,
    personalBestFirstAttempt,
    completedRuns,
    currentSlotIndex: 1,
    inRecoveryRound: false,
    slots: createInitialSlots(),
    unlockedBadges: [],
    masteryHistory: [{ label: 'Start', masteryPct: 0, timestamp: Date.now() }],
    mistakePatterns: {},
  };
}

export function loadProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshProgress();
    const parsed = JSON.parse(raw) as StudentProgress;
    if (!Array.isArray(parsed.slots) || parsed.slots.length !== 10) {
      return createFreshProgress(parsed.studentName || '');
    }
    return parsed;
  } catch {
    return createFreshProgress();
  }
}

export function saveProgress(progress: StudentProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function computeMetrics(progress: StudentProgress) {
  const masteredCount = progress.slots.filter((s) => s.status === 'mastered').length;
  const flaggedCount = progress.slots.filter((s) => s.status === 'flagged' || s.status === 'practising').length;
  const unansweredCount = progress.slots.filter((s) => s.status === 'unanswered').length;
  const attemptedCount = progress.slots.filter((s) => s.attempts > 0).length;

  const firstAttemptCorrectCount = progress.slots.filter((s) => s.firstAttemptCorrect === true).length;
  const firstAttemptAccuracy = Math.round((firstAttemptCorrectCount / 10) * 100);
  const masteryPercent = Math.round((masteredCount / 10) * 100);
  const totalAttempts = progress.slots.reduce((acc, s) => acc + s.attempts, 0);
  const mistakesCorrected = progress.slots.filter((s) => s.resolvedAfterFlag && s.status === 'mastered').length;
  const allInitialAttempted = unansweredCount === 0;
  const allMastered = masteredCount === 10;

  return {
    masteredCount,
    flaggedCount,
    unansweredCount,
    attemptedCount,
    firstAttemptCorrectCount,
    firstAttemptAccuracy,
    masteryPercent,
    totalAttempts,
    mistakesCorrected,
    allInitialAttempted,
    allMastered,
  };
}

export function computeBadges(progress: StudentProgress): BadgeId[] {
  const earned = new Set<BadgeId>(progress.unlockedBadges);
  const isMastered = (slotIndex: number) =>
    progress.slots.find((s) => s.slotIndex === slotIndex)?.status === 'mastered';

  const masteredCount = progress.slots.filter((s) => s.status === 'mastered').length;
  const resolvedFlags = progress.slots.filter((s) => s.resolvedAfterFlag && s.status === 'mastered').length;

  if (masteredCount >= 1) earned.add('first_motion');
  if (isMastered(1) && isMastered(2) && isMastered(3)) earned.add('velocity_wizard');
  if (isMastered(4) && isMastered(5) && isMastered(6) && isMastered(7) && isMastered(8)) {
    earned.add('acceleration_ace');
  }
  if (isMastered(9) && isMastered(10)) earned.add('graph_genius');
  if (resolvedFlags >= 1) earned.add('comeback_champion');
  if (masteredCount === 10) earned.add('physics_master');

  return Array.from(earned);
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}
