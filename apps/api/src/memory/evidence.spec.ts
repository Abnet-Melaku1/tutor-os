import {
  applyEvidence,
  currentMastery,
  isQuotedFrom,
  UNSEEN,
  type ConceptMemory,
  type Outcome,
} from './evidence';

const now = new Date('2026-12-23T12:00:00Z');
const after = (...outcomes: Outcome[]) =>
  outcomes.reduce<ConceptMemory>((m, o) => applyEvidence(m, o, now), UNSEEN);

describe('applyEvidence', () => {
  it('needs three correct answers before a concept is mastered', () => {
    expect(after('correct').mastery).toBe('LEARNING');
    expect(after('correct', 'correct').mastery).toBe('LEARNING');
    expect(after('correct', 'correct', 'correct').mastery).toBe('MASTERED');
  });

  it('takes mastery away after a wrong answer', () => {
    const slipped = after('correct', 'correct', 'correct', 'incorrect');

    expect(slipped.mastery).toBe('LEARNING');
    expect(slipped.confidence).toBeLessThan(0.5);
  });

  it('waits longer after each correct answer and one day after a mistake', () => {
    const days = (...o: Outcome[]) => after(...o).stability;

    expect(days('correct')).toBe(1);
    expect(days('correct', 'correct')).toBe(2);
    expect(days('correct', 'correct', 'correct')).toBe(4);
    expect(days('correct', 'correct', 'incorrect')).toBe(1);
  });

  it('sets the next review from the new interval', () => {
    const { dueAt } = applyEvidence(
      { ...UNSEEN, stability: 2 },
      'correct',
      now,
    );

    expect(dueAt).toEqual(new Date('2026-12-27T12:00:00Z'));
  });
});

describe('currentMastery', () => {
  const past = new Date('2026-12-22T12:00:00Z');

  it('fades a mastered concept once its review is due', () => {
    expect(currentMastery({ mastery: 'MASTERED', dueAt: past }, now)).toBe(
      'FADING',
    );
  });

  it('leaves everything else as it is', () => {
    expect(currentMastery({ mastery: 'MASTERED', dueAt: null }, now)).toBe(
      'MASTERED',
    );
    expect(currentMastery({ mastery: 'LEARNING', dueAt: past }, now)).toBe(
      'LEARNING',
    );
  });
});

describe('isQuotedFrom', () => {
  it('accepts a real quote whatever the spacing or case', () => {
    expect(isQuotedFrom('I think  it is 2x', 'i think it is 2X')).toBe(true);
  });

  it('rejects invented and empty quotes', () => {
    expect(isQuotedFrom('I think it is 2x', 'the slope is zero')).toBe(false);
    expect(isQuotedFrom('I think it is 2x', '  ')).toBe(false);
  });
});
