import { parseTutorReply } from './tutor-reply';

describe('parseTutorReply', () => {
  it('fills in empty lists when the model leaves them out', () => {
    expect(parseTutorReply('{"reply":"What do you notice?"}')).toEqual({
      reply: 'What do you notice?',
      assessments: [],
      newMisconceptions: [],
      repeatedMisconceptionIds: [],
      resolvedMisconceptionIds: [],
    });
  });

  it.each([
    ['text that is not JSON', 'Sure! Here is the answer'],
    ['a missing reply', '{"assessments":[]}'],
    ['an empty reply', '{"reply":"  "}'],
    [
      'a grade that is not correct or incorrect',
      '{"reply":"Hi","assessments":[{"conceptId":"a","outcome":"mastered","quote":"x"}]}',
    ],
  ])('rejects %s', (_name, content) => {
    expect(() => parseTutorReply(content)).toThrow();
  });
});
