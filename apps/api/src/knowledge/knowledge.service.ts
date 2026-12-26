import { Injectable, Logger } from '@nestjs/common';
import type { Concept } from '@prisma/client';
import { currentMastery } from '../memory/evidence';
import { PrismaService } from '../prisma/prisma.service';
import { TextEmbedder } from './text-embedder';

// Small talk like "thanks" scores just below this, real questions above it
const MIN_SIMILARITY = 0.2;

export type FoundConcept = Pick<Concept, 'id' | 'name' | 'description'>;

@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly embedder: TextEmbedder,
  ) {}

  /** Finds concepts close in meaning, then any others that share a word. */
  async searchConcepts(query: string, limit = 5): Promise<FoundConcept[]> {
    const [byMeaning, byWords] = await Promise.all([
      this.searchByMeaning(query, limit).catch((err: unknown) => {
        this.logger.warn(`Searching by words only: ${String(err)}`);
        return [];
      }),
      this.searchByWords(query, limit),
    ]);
    const unique = new Map([...byMeaning, ...byWords].map((c) => [c.id, c]));
    return [...unique.values()].slice(0, limit);
  }

  private async searchByMeaning(
    query: string,
    limit: number,
  ): Promise<FoundConcept[]> {
    const [vector] = await this.embedder.embed([query]);
    return this.prisma.$queryRaw<FoundConcept[]>`
      WITH search AS (SELECT ${JSON.stringify(vector)}::vector AS query)
      SELECT id, name, description
      FROM "Concept", search
      WHERE 1 - (embedding <=> query) >= ${MIN_SIMILARITY}
      ORDER BY embedding <=> query
      LIMIT ${limit}`;
  }

  private async searchByWords(
    query: string,
    limit: number,
  ): Promise<FoundConcept[]> {
    return this.prisma.$queryRaw<FoundConcept[]>`
      WITH search AS (
        SELECT replace(plainto_tsquery('english', ${query})::text, '&', '|')::tsquery AS words
      ), concepts AS (
        SELECT id, name, description,
          setweight(to_tsvector('english', name), 'A') ||
          setweight(to_tsvector('english', coalesce(description, '')), 'B') AS document
        FROM "Concept"
      )
      SELECT id, name, description
      FROM concepts, search
      WHERE document @@ words
      ORDER BY ts_rank(document, words) DESC, name
      LIMIT ${limit}`;
  }

  /** Concepts already discussed, for replies like "yes, I think so". */
  async conceptsInSession(
    sessionId: string,
    limit = 5,
  ): Promise<FoundConcept[]> {
    const turn = await this.prisma.turn.findFirst({
      where: { sessionId, concepts: { some: {} } },
      orderBy: { createdAt: 'desc' },
      include: { concepts: { include: { concept: true }, take: limit } },
    });
    return (turn?.concepts ?? []).map(({ concept }) => ({
      id: concept.id,
      name: concept.name,
      description: concept.description,
    }));
  }

  async getReviewQueue(learnerId: string) {
    const now = new Date();
    const due = await this.prisma.knowledgeState.findMany({
      where: { learnerId, dueAt: { lte: now } },
      include: { concept: true },
      orderBy: { dueAt: 'asc' },
    });
    return due.map((s) => ({ ...s, mastery: currentMastery(s, now) }));
  }

  async getKnowledgeMap(learnerId: string) {
    const now = new Date();
    const [concepts, edges, states] = await Promise.all([
      this.prisma.concept.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.conceptPrerequisite.findMany(),
      this.prisma.knowledgeState.findMany({ where: { learnerId } }),
    ]);
    const byConcept = new Map(states.map((s) => [s.conceptId, s]));

    const nodes = concepts.map((c) => {
      const state = byConcept.get(c.id);
      return {
        id: c.id,
        name: c.name,
        description: c.description,
        mastery: state ? currentMastery(state, now) : 'NOT_STARTED',
        confidence: state?.confidence ?? 0,
      };
    });

    return { nodes, edges };
  }
}
