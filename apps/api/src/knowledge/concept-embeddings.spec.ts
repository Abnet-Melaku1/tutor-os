import { ConceptEmbeddings } from './concept-embeddings';
import type { PrismaService } from '../prisma/prisma.service';
import type { TextEmbedder } from './text-embedder';

describe('ConceptEmbeddings', () => {
  const prisma = { $queryRaw: jest.fn(), $executeRaw: jest.fn() };
  const embedder = { embed: jest.fn() };
  const embeddings = new ConceptEmbeddings(
    prisma as unknown as PrismaService,
    embedder as unknown as TextEmbedder,
  );

  beforeEach(() => jest.resetAllMocks());

  it('saves the numbers of each concept under its own id', async () => {
    prisma.$queryRaw.mockResolvedValue([
      { id: 'limits', name: 'Limits', description: 'Getting close' },
      { id: 'chain', name: 'Chain rule', description: null },
    ]);
    embedder.embed.mockResolvedValue([
      [1, 0],
      [0, 1],
    ]);

    await embeddings.fillMissing();

    expect(embedder.embed).toHaveBeenCalledWith([
      'Limits: Getting close',
      'Chain rule',
    ]);
    const saved = prisma.$executeRaw.mock.calls.map((call: unknown[]) =>
      call.slice(1),
    );
    expect(saved).toEqual([
      ['[1,0]', 'limits'],
      ['[0,1]', 'chain'],
    ]);
  });

  it('does not load the model when nothing is missing', async () => {
    prisma.$queryRaw.mockResolvedValue([]);

    await embeddings.fillMissing();

    expect(embedder.embed).not.toHaveBeenCalled();
  });
});
