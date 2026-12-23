import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { KnowledgeService } from './knowledge.service';

describe('KnowledgeService', () => {
  const prisma = {
    concept: { findMany: jest.fn() },
    conceptPrerequisite: { findMany: jest.fn() },
    knowledgeState: { findMany: jest.fn() },
  };
  let service: KnowledgeService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        KnowledgeService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = module.get(KnowledgeService);
  });

  it('asks only for the given learner when loading the review queue', async () => {
    prisma.knowledgeState.findMany.mockResolvedValue([]);

    await service.getReviewQueue('learner-1');

    expect(prisma.knowledgeState.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          learnerId: 'learner-1',
          mastery: { in: ['LEARNING', 'FADING'] },
        },
        orderBy: { dueAt: 'asc' },
      }),
    );
  });

  it('shows concepts the learner has not touched as not started', async () => {
    prisma.concept.findMany.mockResolvedValue([
      { id: 'limits', name: 'Limits', description: null },
      { id: 'chain', name: 'Chain rule', description: null },
    ]);
    prisma.conceptPrerequisite.findMany.mockResolvedValue([]);
    prisma.knowledgeState.findMany.mockResolvedValue([
      { conceptId: 'limits', mastery: 'MASTERED', confidence: 0.9 },
    ]);

    const map = await service.getKnowledgeMap('learner-1');

    expect(map.nodes).toEqual([
      expect.objectContaining({
        id: 'limits',
        mastery: 'MASTERED',
        confidence: 0.9,
      }),
      expect.objectContaining({
        id: 'chain',
        mastery: 'NOT_STARTED',
        confidence: 0,
      }),
    ]);
  });
});
