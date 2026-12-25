import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TextEmbedder } from './text-embedder';

interface ConceptText {
  id: string;
  name: string;
  description: string | null;
}

/** Keeps every concept ready to be found by meaning. */
@Injectable()
export class ConceptEmbeddings implements OnApplicationBootstrap {
  private readonly logger = new Logger(ConceptEmbeddings.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly embedder: TextEmbedder,
  ) {}

  onApplicationBootstrap() {
    // Not awaited: a slow or failed model download must not hold up the API
    void this.fillMissing().catch((err: unknown) =>
      this.logger.warn(`Could not prepare concepts for search: ${String(err)}`),
    );
  }

  async fillMissing(): Promise<void> {
    const concepts = await this.prisma.$queryRaw<ConceptText[]>`
      SELECT id, name, description FROM "Concept" WHERE embedding IS NULL`;
    if (concepts.length === 0) return;

    const vectors = await this.embedder.embed(
      concepts.map((c) => [c.name, c.description].filter(Boolean).join(': ')),
    );
    for (const [i, { id }] of concepts.entries()) {
      await this.prisma.$executeRaw`
        UPDATE "Concept" SET embedding = ${JSON.stringify(vectors[i])}::vector
        WHERE id = ${id}`;
    }
    this.logger.log(`Prepared ${concepts.length} concepts for search`);
  }
}
