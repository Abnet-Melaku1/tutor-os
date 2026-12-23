import { parseTutorReply } from './tutor-reply';

describe('parseTutorReply', () => {
  it('fills in empty lists when the model leaves them out', () => {
    expect(parseTutorReply('{"reply":"What do you notice?"}')).toEqual({
      reply: 'What do you notice?',
      masteredConcepts: [],
      misconceptions: [],
    });
  });

  it.each([
    ['text that is not JSON', 'Sure! Here is the answer'],
    ['a missing reply', '{"masteredConcepts":[]}'],
    ['an empty reply', '{"reply":"  "}'],
    ['lists of the wrong type', '{"reply":"Hi","misconceptions":[{"a":1}]}'],
  ])('rejects %s', (_name, content) => {
    expect(() => parseTutorReply(content)).toThrow();
  });
});
