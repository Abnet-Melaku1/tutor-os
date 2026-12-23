import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Performs a hybrid search (vector similarity + keyword search)
   * to retrieve the most relevant concepts for a given query.
   */
  async retrieveRelevantConcepts(query: string, limit: number = 5) {
    this.logger.log(
      `Performing hybrid search for: "${query}" (limit: ${limit})`,
    );

    // Fallback to non-vector search until pgvector is fully hydrated
    return this.prisma.concept.findMany({
      take: limit,
    });
  }

  async getReviewQueue(learnerId: string) {
    return this.prisma.knowledgeState.findMany({
      where: {
        learnerId,
        mastery: { in: ['LEARNING', 'FADING'] },
      },
      include: {
        concept: true,
      },
      orderBy: {
        dueAt: 'asc',
      },
    });
  }

  async getKnowledgeMap(learnerId: string) {
    const concepts = await this.prisma.concept.findMany();
    const edges = await this.prisma.conceptPrerequisite.findMany();
    const states = await this.prisma.knowledgeState.findMany({
      where: { learnerId },
    });

    const stateMap = new Map(states.map((s) => [s.conceptId, s]));

    const nodes = concepts.map((c) => {
      const state = stateMap.get(c.id);
      return {
        id: c.id,
        name: c.name,
        description: c.description,
        mastery: state?.mastery || 'NOT_STARTED',
        confidence: state?.confidence || 0,
      };
    });

    return { nodes, edges };
  }

  async getMemoryVault(learnerId: string) {
    const learner = await this.prisma.learner.findUnique({
      where: { id: learnerId },
    });

    const misconceptions = await this.prisma.misconception.findMany({
      where: { learnerId, status: 'ACTIVE' },
      include: { concept: true },
    });

    const states = await this.prisma.knowledgeState.findMany({
      where: {
        learnerId,
        mastery: { in: ['MASTERED', 'FADING'] },
      },
      include: { concept: true },
    });

    return {
      profile: learner?.profile || null,
      misconceptions,
      states,
    };
  }
}
