import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { TextEmbedder } from '../src/knowledge/text-embedder';
import { PrismaService } from '../src/prisma/prisma.service';
import { TutorModel, type ChatMessage } from '../src/tutor/tutor-model';
import { tutorReplySchema } from '../src/tutor/tutor-reply';

// Runs on a real database with a scripted model. Everything it creates belongs
// to its own learner and concept, which are removed at the end.
describe('Tutor memory (e2e)', () => {
  const learnerId = randomUUID();
  const strangerId = randomUUID();
  const conceptId = randomUUID();
  const model = { ask: jest.fn() };
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(TutorModel)
      .useValue(model)
      // Never writes made-up numbers to the concepts already in the database
      .overrideProvider(TextEmbedder)
      .useValue({ embed: () => Promise.reject(new Error('offline')) })
      .compile();
    app = module.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
    await prisma.learner.createMany({
      data: [
        { id: learnerId, name: 'Test learner' },
        { id: strangerId, name: 'Stranger' },
      ],
    });
    await prisma.concept.create({
      data: { id: conceptId, name: 'Zorbification', description: 'A test' },
    });
  });

  afterAll(async () => {
    await prisma.learner.deleteMany({
      where: { id: { in: [learnerId, strangerId] } },
    });
    await prisma.concept.delete({ where: { id: conceptId } });
    await app.close();
  });

  beforeEach(() => model.ask.mockReset());

  const startSession = async () => {
    const res = await request(app.getHttpServer())
      .post('/tutor/sessions')
      .send({ learnerId })
      .expect(201);
    return (res.body as { sessionId: string }).sessionId;
  };

  const say = (sessionId: string, message: string, answer: object) => {
    model.ask.mockResolvedValueOnce(tutorReplySchema.parse(answer));
    return request(app.getHttpServer())
      .post('/tutor/chat')
      .send({ sessionId, learnerId, message });
  };

  const state = () =>
    prisma.knowledgeState.findUnique({
      where: { learnerId_conceptId: { learnerId, conceptId } },
    });

  it('remembers a mistake in the next session and clears it once fixed', async () => {
    const first = await startSession();
    await say(first, 'Zorbification always doubles', {
      reply: 'Does it always?',
      assessments: [
        { conceptId, outcome: 'incorrect', quote: 'always doubles' },
      ],
      newMisconceptions: [
        {
          conceptId,
          description: 'Thinks it doubles',
          quote: 'always doubles',
        },
      ],
    }).expect(200);

    const second = await startSession();
    const noteUrl = `/memory/${learnerId}/note?sessionId=`;
    const note = await request(app.getHttpServer()).get(noteUrl + second);
    expect(note.body).toEqual({
      note: expect.objectContaining({
        concept: 'Zorbification',
        description: 'Thinks it doubles',
        quote: 'Zorbification always doubles',
      }) as unknown,
    });
    // It is news only to a later session, not the one it happened in
    const same = await request(app.getHttpServer()).get(noteUrl + first);
    expect(same.body).toEqual({ note: null });

    const [mistake] = await prisma.misconception.findMany({
      where: { learnerId },
    });
    const res = await say(second, 'Zorbification only halves', {
      reply: 'Exactly.',
      assessments: [{ conceptId, outcome: 'correct', quote: 'only halves' }],
      resolvedMisconceptionIds: [mistake.id],
    }).expect(200);

    const [instructions] = model.ask.mock.calls[1] as [string];
    expect(instructions).toContain('Thinks it doubles');
    expect(res.body).toEqual({
      reply: 'Exactly.',
      changes: [
        { concept: 'Zorbification', reason: 'Answer was correct' },
        { concept: 'Zorbification', reason: 'Mistake cleared up' },
      ],
    });
    const after = await request(app.getHttpServer()).get(noteUrl);
    expect(after.body).toEqual({ note: null });
  });

  it('ignores claims the learner never made', async () => {
    const before = await state();
    const res = await say(await startSession(), 'What is zorbification?', {
      reply: 'What do you think?',
      assessments: [{ conceptId, outcome: 'correct', quote: 'it halves' }],
      newMisconceptions: [
        { conceptId, description: 'Invented', quote: 'never said' },
      ],
    }).expect(200);

    expect(res.body).toEqual({ reply: 'What do you think?', changes: [] });
    expect(await state()).toEqual(before);
  });

  it('does not touch a concept the learner has locked', async () => {
    await prisma.knowledgeState.updateMany({
      where: { learnerId },
      data: { isLocked: true },
    });
    const open = await prisma.misconception.create({
      data: { learnerId, conceptId, description: 'Thinks it shrinks' },
    });
    const mistakes = () =>
      prisma.misconception.findMany({
        where: { learnerId },
        orderBy: { id: 'asc' },
      });
    const before = [await state(), await mistakes()];
    const session = await startSession();

    const wrong = await say(session, 'Zorbification triples', {
      reply: 'Hmm.',
      assessments: [{ conceptId, outcome: 'incorrect', quote: 'triples' }],
      newMisconceptions: [
        { conceptId, description: 'Thinks it triples', quote: 'triples' },
      ],
      repeatedMisconceptionIds: [open.id],
    }).expect(200);
    const right = await say(session, 'Zorbification only halves', {
      reply: 'Yes.',
      assessments: [{ conceptId, outcome: 'correct', quote: 'only halves' }],
      resolvedMisconceptionIds: [open.id],
    }).expect(200);

    expect([wrong.body, right.body]).toEqual([
      { reply: 'Hmm.', changes: [] },
      { reply: 'Yes.', changes: [] },
    ]);
    expect([await state(), await mistakes()]).toEqual(before);
  });

  it('sends the earlier messages of the session to the model', async () => {
    const session = await startSession();
    await say(session, 'Hello', { reply: 'Hi, where shall we start?' });
    await say(session, 'With zorbification', { reply: 'Good choice.' });

    const [, messages] = model.ask.mock.calls[1] as [string, ChatMessage[]];
    expect(messages).toEqual([
      { role: 'user', content: 'Hello' },
      { role: 'assistant', content: 'Hi, where shall we start?' },
      { role: 'user', content: 'With zorbification' },
    ]);
  });

  it("refuses to write in another learner's session", async () => {
    const session = await startSession();
    await request(app.getHttpServer())
      .post('/tutor/chat')
      .send({ sessionId: session, learnerId: strangerId, message: 'Hi' })
      .expect(404);
    expect(model.ask).not.toHaveBeenCalled();
  });

  it('saves nothing when the model fails', async () => {
    const session = await startSession();
    model.ask.mockRejectedValueOnce(new Error('timeout'));
    await request(app.getHttpServer())
      .post('/tutor/chat')
      .send({ sessionId: session, learnerId, message: 'Hi' })
      .expect(502);
    expect(await prisma.turn.count({ where: { sessionId: session } })).toBe(0);
  });
});
