import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { KnowledgeService } from './knowledge.service';
import { TextEmbedder } from './text-embedder';

describe('KnowledgeService', () => {
  const embedder = { embed: jest.fn() };
  const prisma = {
    $queryRaw: jest.fn(),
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
        { provide: TextEmbedder, useValue: embedder },
      ],
    }).compile();
    service = module.get(KnowledgeService);
  });

  describe('searchConcepts', () => {
    const limits = { id: 'limits', name: 'Limits', description: null };
    const chain = { id: 'chain', name: 'Chain rule', description: null };
    const power = { id: 'power', name: 'Power rule', description: null };

    beforeEach(() =>
      prisma.$queryRaw.mockImplementation((sql: TemplateStringsArray) =>
        Promise.resolve(
          sql.join('').includes('embedding') ? [chain, power] : [limits, chain],
        ),
      ),
    );

    it('lists close meanings first, then word matches, without repeats', async () => {
      embedder.embed.mockResolvedValue([[1, 0]]);

      expect(await service.searchConcepts('nested functions')).toEqual([
        chain,
        power,
        limits,
      ]);
    });

    it('still searches by words when the model cannot load', async () => {
      embedder.embed.mockRejectedValue(new Error('offline'));

      expect(await service.searchConcepts('nested functions')).toEqual([
        limits,
        chain,
      ]);
    });
  });

  it('shows an overdue mastered concept as fading in the queue', async () => {
    prisma.knowledgeState.findMany.mockResolvedValue([
      { id: 's1', mastery: 'MASTERED', dueAt: new Date('2020-01-01') },
    ]);

    const queue = await service.getReviewQueue('learner-1');

    expect(queue).toEqual([
      expect.objectContaining({ id: 's1', mastery: 'FADING' }),
    ]);
  });

  it('shows concepts the learner has not touched as not started', async () => {
    prisma.concept.findMany.mockResolvedValue([
      { id: 'limits', name: 'Limits', description: null },
      { id: 'chain', name: 'Chain rule', description: null },
    ]);
    prisma.conceptPrerequisite.findMany.mockResolvedValue([]);
    prisma.knowledgeState.findMany.mockResolvedValue([
      {
        conceptId: 'limits',
        mastery: 'MASTERED',
        confidence: 0.9,
        dueAt: null,
      },
    ]);

    const { nodes } = await service.getKnowledgeMap('learner-1');

    expect(nodes).toEqual([
      expect.objectContaining({ id: 'limits', mastery: 'MASTERED' }),
      expect.objectContaining({ id: 'chain', mastery: 'NOT_STARTED' }),
    ]);
  });
});
