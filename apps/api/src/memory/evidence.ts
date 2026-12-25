import type { MasteryLevel } from '@prisma/client';

const DAY_MS = 24 * 60 * 60 * 1000;
const MASTERY_CONFIDENCE = 0.7;
const MASTERY_ANSWERS = 3;

export type Outcome = 'correct' | 'incorrect';

export interface ConceptMemory {
  mastery: MasteryLevel;
  confidence: number;
  /** Days until the learner is expected to have half forgotten the concept. */
  stability: number;
  evidenceCount: number;
  dueAt: Date | null;
}

export const UNSEEN: ConceptMemory = {
  mastery: 'NOT_STARTED',
  confidence: 0,
  stability: 0,
  evidenceCount: 0,
  dueAt: null,
};

/**
 * Works out what one checked answer does to a concept. The model only grades
 * the answer; these rules decide when a concept counts as mastered. Repeating
 * a right answer before its review is due shows short-term recall, not lasting
 * knowledge, so only the last-reviewed date changes.
 */
export function applyEvidence(
  memory: ConceptMemory,
  outcome: Outcome,
  now: Date,
): ConceptMemory & { lastReviewedAt: Date; dueAt: Date } {
  const correct = outcome === 'correct';
  if (correct && memory.dueAt !== null && memory.dueAt > now) {
    return {
      mastery: memory.mastery,
      confidence: memory.confidence,
      stability: memory.stability,
      evidenceCount: memory.evidenceCount,
      lastReviewedAt: now,
      dueAt: memory.dueAt,
    };
  }

  const confidence = correct
    ? memory.confidence + (1 - memory.confidence) * 0.35
    : memory.confidence * 0.5;
  const stability = correct ? Math.max(1, memory.stability * 2) : 1;
  const evidenceCount = memory.evidenceCount + 1;
  const mastered =
    correct &&
    confidence >= MASTERY_CONFIDENCE &&
    evidenceCount >= MASTERY_ANSWERS;

  return {
    mastery: mastered ? 'MASTERED' : 'LEARNING',
    confidence,
    stability,
    evidenceCount,
    lastReviewedAt: now,
    dueAt: new Date(now.getTime() + stability * DAY_MS),
  };
}

/** A mastered concept fades once its review date passes. */
export function currentMastery(
  state: { mastery: MasteryLevel; dueAt: Date | null },
  now: Date,
): MasteryLevel {
  const overdue = state.dueAt !== null && state.dueAt <= now;
  return state.mastery === 'MASTERED' && overdue ? 'FADING' : state.mastery;
}

/** Checks that the model quoted something the learner really wrote. */
export function isQuotedFrom(message: string, quote: string): boolean {
  const clean = (text: string) =>
    text.toLowerCase().replace(/\s+/g, ' ').trim();
  return clean(quote).length > 0 && clean(message).includes(clean(quote));
}
