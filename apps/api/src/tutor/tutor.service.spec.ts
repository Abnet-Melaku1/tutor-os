import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { KnowledgeService } from '../knowledge/knowledge.service';
import { PrismaService } from '../prisma/prisma.service';
import { TutorService } from './tutor.service';

describe('TutorService', () => {
  const prisma = {
    turn: { create: jest.fn() },
    knowledgeState: { upsert: jest.fn() },
  };
  let service: TutorService;

  beforeEach(async () => {
    jest.resetAllMocks();
    prisma.turn.create.mockResolvedValue({ id: 'turn-1' });
    const module = await Test.createTestingModule({
      providers: [
        TutorService,
        { provide: PrismaService, useValue: prisma },
        // No API key, so the service never calls the real AI
        { provide: ConfigService, useValue: { get: () => undefined } },
        {
          provide: KnowledgeService,
          useValue: { retrieveRelevantConcepts: () => Promise.resolve([]) },
        },
      ],
    }).compile();
    service = module.get(TutorService);
  });

  it('saves the learner message, then the tutor reply', async () => {
    const result = await service.processTurn({
      sessionId: 'session-1',
      learnerId: 'learner-1',
      message: 'What is a limit?',
    });

    expect(prisma.turn.create).toHaveBeenNthCalledWith(1, {
      data: {
        sessionId: 'session-1',
        role: 'LEARNER',
        content: 'What is a limit?',
      },
    });
    expect(prisma.turn.create).toHaveBeenNthCalledWith(2, {
      data: expect.objectContaining({
        sessionId: 'session-1',
        role: 'TUTOR',
        content: result.reply,
      }) as unknown,
    });
  });

  it('does not mark anything mastered when there is no evidence', async () => {
    await service.processTurn({
      sessionId: 'session-1',
      learnerId: 'learner-1',
      message: 'What is a limit?',
    });

    expect(prisma.knowledgeState.upsert).not.toHaveBeenCalled();
  });
});
