import type { PhysicsQuestion } from '../types/kinematics';

export interface ValidationResult {
  isValidSyntax: boolean;
  isCorrect: boolean;
  formattedSubmitted: string;
  numericParsed?: number;
  errorHint?: string;
  misconceptionNote?: string;
}

/**
 * Parses a learner's numerical input supporting:
 * - South African comma decimals (e.g. "6,67" -> 6.67)
 * - Dot decimals (e.g. "6.67")
 * - Simple fractions (e.g. "20/3", "-32/4")
 * - Optional trailing physics units (e.g. "62.5 m", "-8 m/s", "29 m·s⁻¹")
 * - Unicode minus sign (−) converted to standard minus (-)
 */
export function parseNumericalInput(rawInput: string): { valid: boolean; value: number | null; cleanText: string } {
  const trimmed = rawInput.trim().replace(/−/g, '-');
  if (!trimmed) {
    return { valid: false, value: null, cleanText: '' };
  }

  // Extract leading number or fraction before any optional unit text
  // Supports forms like "-12.5", "6,67", "20/3", "1.25e2"
  const match = trimmed.match(/^([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+-]?\d+)?(?:\s*\/\s*[+-]?\d+(?:[.,]\d+)?)?)\s*(.*)$/i);
  if (!match) {
    return { valid: false, value: null, cleanText: trimmed };
  }

  const numToken = match[1].replace(/\s+/g, '').replace(/,/g, '.');
  const trailingText = match[2].trim();

  // Reject trailing gibberish if it doesn't look like a unit (e.g., "50 apples" vs "50 m" or "50 m/s" or "50 m·s-1")
  if (trailingText.length > 0) {
    const unitLike = /^[mskmh·.\-\/^0-9¹²⁻\s]+$/i.test(trailingText);
    if (!unitLike) {
      return { valid: false, value: null, cleanText: trimmed };
    }
  }

  if (numToken.includes('/')) {
    const parts = numToken.split('/');
    if (parts.length !== 2) return { valid: false, value: null, cleanText: trimmed };
    const numerator = Number(parts[0]);
    const denominator = Number(parts[1]);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
      return { valid: false, value: null, cleanText: trimmed };
    }
    return { valid: true, value: numerator / denominator, cleanText: trimmed };
  }

  const parsed = Number(numToken);
  if (!Number.isFinite(parsed)) {
    return { valid: false, value: null, cleanText: trimmed };
  }

  return { valid: true, value: parsed, cleanText: trimmed };
}

export function validateAnswer(
  question: PhysicsQuestion,
  rawAnswer: string,
  selectedDirection?: string
): ValidationResult {
  if (question.type === 'mcq') {
    if (!rawAnswer) {
      return {
        isValidSyntax: false,
        isCorrect: false,
        formattedSubmitted: '',
        errorHint: 'Please select one of the options before submitting.',
      };
    }
    const chosen = question.options?.find((o) => o.id === rawAnswer);
    const isCorrect = rawAnswer === question.correctOptionId;
    const misconceptionNote = !isCorrect && question.misconceptionMap?.[rawAnswer]
      ? question.misconceptionMap[rawAnswer]
      : undefined;

    return {
      isValidSyntax: true,
      isCorrect,
      formattedSubmitted: chosen?.label ?? rawAnswer,
      misconceptionNote,
    };
  }

  // Numerical question
  const parsed = parseNumericalInput(rawAnswer);
  if (!parsed.valid || parsed.value === null) {
    return {
      isValidSyntax: false,
      isCorrect: false,
      formattedSubmitted: rawAnswer.trim(),
      errorHint: 'Please enter a valid number, decimal (e.g. 6,67 or 6.67), or fraction (e.g. 20/3).',
    };
  }

  if (question.requiresDirection && (!selectedDirection || selectedDirection.trim() === '')) {
    return {
      isValidSyntax: false,
      isCorrect: false,
      formattedSubmitted: parsed.cleanText,
      errorHint: 'Velocity is a vector — please also select the direction before submitting.',
    };
  }

  const expected = question.expectedNumber ?? 0;
  const tol = question.tolerance ?? Math.max(0.05, Math.abs(expected) * 0.015);
  const numberMatches = Math.abs(parsed.value - expected) <= tol;

  const directionMatches = !question.requiresDirection
    || selectedDirection?.toLowerCase() === question.expectedDirection?.toLowerCase();

  const isCorrect = numberMatches && directionMatches;

  const displaySubmitted = question.requiresDirection
    ? `${parsed.cleanText}${question.unit ? ` ${question.unit}` : ''} ${selectedDirection ?? ''}`.trim()
    : `${parsed.cleanText}${question.unit ? ` ${question.unit}` : ''}`.trim();

  let misconceptionNote: string | undefined;
  if (!isCorrect && question.misconceptionMap) {
    const key = String(Math.round(parsed.value * 100) / 100);
    misconceptionNote = question.misconceptionMap[key] ?? question.misconceptionMap[String(parsed.value)];
  }
  if (!isCorrect && numberMatches && !directionMatches) {
    misconceptionNote = `Your numerical magnitude (${parsed.cleanText}) is spot-on, but check the vector direction! Compare which displacement leg was larger.`;
  }

  return {
    isValidSyntax: true,
    isCorrect,
    formattedSubmitted: displaySubmitted,
    numericParsed: parsed.value,
    misconceptionNote,
  };
}
