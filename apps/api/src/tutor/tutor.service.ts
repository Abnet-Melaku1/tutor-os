import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { KnowledgeService } from '../knowledge/knowledge.service';
import { PrismaService } from '../prisma/prisma.service';
import OpenAI from 'openai';
import { parseTutorReply, type TutorReply } from './tutor-reply';

export interface ProcessTurnDto {
  sessionId: string;
  learnerId: string;
  message: string;
}

@Injectable()
export class TutorService {
  private readonly logger = new Logger(TutorService.name);
  private openai: OpenAI | null = null;

  // Inject KnowledgeService to use our RAG pipeline
  constructor(
    private readonly knowledgeService: KnowledgeService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      this.logger.warn(
        'OPENAI_API_KEY is missing. LLM calls will fail until configured.',
      );
    }
  }

  /**
   * The core agentic loop for processing a student's message.
   */
  async processTurn(dto: ProcessTurnDto) {
    this.logger.log(
      `Processing turn for session ${dto.sessionId}: "${dto.message}"`,
    );

    // 1. Save Learner's Turn
    await this.prisma.turn.create({
      data: {
        sessionId: dto.sessionId,
        role: 'LEARNER',
        content: dto.message,
      },
    });

    // 2. Semantic Retrieval
    const relevantContext =
      await this.knowledgeService.retrieveRelevantConcepts(dto.message);
    const contextString = relevantContext
      .map((c) => `- [ID: ${c.id}] ${c.name}: ${c.description}`)
      .join('\n');

    // 3. LLM Call
    let reply =
      'This is a simulated tutor response. (LLM integration pending - OPENAI_API_KEY not set)';
    let mutations: Omit<TutorReply, 'reply'> = {
      masteredConcepts: [],
      misconceptions: [],
    };

    if (this.openai) {
      try {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4o',
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: `You are an adaptive AI tutor. You must respond in JSON format with the following structure:
{
  "reply": "Your conversational response to the student. Ask guiding questions, do not just give the answer.",
  "masteredConcepts": ["Concept ID 1", "Concept ID 2"],
  "misconceptions": ["Misconception A"]
}

Use the following relevant curriculum concepts as context. When returning masteredConcepts, provide their IDs:
${contextString}`,
            },
            {
              role: 'user',
              content: dto.message,
            },
          ],
          temperature: 0.7,
        });

        const content = response.choices[0].message.content;
        if (content) {
          const parsed = parseTutorReply(content);
          reply = parsed.reply;
          mutations = {
            masteredConcepts: parsed.masteredConcepts,
            misconceptions: parsed.misconceptions,
          };
        }
      } catch (err) {
        this.logger.error('Failed to call OpenAI API', err);
        throw new InternalServerErrorException('LLM generation failed.');
      }
    }

    // 4. Save Tutor's Turn
    const tutorTurn = await this.prisma.turn.create({
      data: {
        sessionId: dto.sessionId,
        role: 'TUTOR',
        content: reply,
        concepts: {
          create: relevantContext.map((c) => ({
            concept: { connect: { id: c.id } },
          })),
        },
      },
    });

    // 5. Memory Mutations
    // Update Mastery for masteredConcepts
    if (mutations.masteredConcepts.length > 0) {
      for (const conceptId of mutations.masteredConcepts) {
        try {
          await this.prisma.knowledgeState.upsert({
            where: {
              learnerId_conceptId: { learnerId: dto.learnerId, conceptId },
            },
            update: { mastery: 'MASTERED' },
            create: {
              learnerId: dto.learnerId,
              conceptId,
              mastery: 'MASTERED',
              confidence: 1.0,
            },
          });

          // Log memory event
          await this.prisma.memoryEvent.create({
            data: {
              learnerId: dto.learnerId,
              turnId: tutorTurn.id,
              reason: 'LLM detected mastery of concept',
              changes: { masteredConceptId: conceptId },
            },
          });
        } catch (err) {
          this.logger.warn(
            `Failed to update mastery for concept ID ${conceptId}`,
            err,
          );
        }
      }
    }

    // Insert new misconceptions
    if (mutations.misconceptions.length > 0) {
      // Just pick the first relevant concept for the misconception
      const conceptId =
        relevantContext.length > 0 ? relevantContext[0].id : null;
      if (conceptId) {
        for (const desc of mutations.misconceptions) {
          await this.prisma.misconception.create({
            data: {
              learnerId: dto.learnerId,
              conceptId,
              description: desc,
              status: 'ACTIVE',
            },
          });

          await this.prisma.memoryEvent.create({
            data: {
              learnerId: dto.learnerId,
              turnId: tutorTurn.id,
              reason: 'LLM detected misconception',
              changes: { newMisconception: desc, conceptId },
            },
          });
        }
      }
    }

    return {
      reply,
      conceptsDiscussed: relevantContext.map((c) => c.name),
      memoryMutations: mutations,
    };
  }

  async getHistory(sessionId: string) {
    return this.prisma.turn.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
