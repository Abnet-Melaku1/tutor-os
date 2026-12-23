import {
  BadGatewayException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  KnowledgeService,
  type FoundConcept,
} from '../knowledge/knowledge.service';
import { MemoryService } from '../memory/memory.service';
import { PrismaService } from '../prisma/prisma.service';
import type { ChatRequest } from './chat-request';
import { TutorModel, type ChatMessage } from './tutor-model';
import { buildTutorPrompt } from './tutor-prompt';
import type { TutorReply } from './tutor-reply';

const HISTORY_TURNS = 12;

@Injectable()
export class TutorService {
  private readonly logger = new Logger(TutorService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly knowledge: KnowledgeService,
    private readonly memory: MemoryService,
    private readonly model: TutorModel,
  ) {}

  async startSession(learnerId: string) {
    const learner = await this.prisma.learner.findUnique({
      where: { id: learnerId },
    });
    if (!learner) throw new NotFoundException('Learner not found');
    const session = await this.prisma.session.create({ data: { learnerId } });
    return { sessionId: session.id };
  }

  async processTurn({ sessionId, learnerId, message }: ChatRequest) {
    const sentAt = new Date();
    const session = await this.prisma.session.findFirst({
      where: { id: sessionId, learnerId },
    });
    if (!session) throw new NotFoundException('Session not found');

    const [earlier, memory, concepts] = await Promise.all([
      this.recentMessages(sessionId),
      this.memory.recall(learnerId),
      this.findConcepts(sessionId, message),
    ]);

    let answer: TutorReply;
    try {
      answer = await this.model.ask([
        { role: 'system', content: buildTutorPrompt(concepts, memory) },
        ...earlier,
        { role: 'user', content: message },
      ]);
    } catch (err) {
      if (err instanceof HttpException) throw err;
      this.logger.error(`Tutor reply failed for session ${sessionId}`, err);
      throw new BadGatewayException('The tutor could not reply. Try again.');
    }

    // Saved only after a good reply, so a retry never stores a message twice
    const changes = await this.memory.saveTurn({
      learnerId,
      sessionId,
      message,
      sentAt,
      answer,
      concepts,
    });
    return { reply: answer.reply, changes };
  }

  getHistory(sessionId: string) {
    return this.prisma.turn.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
  }

  private async findConcepts(
    sessionId: string,
    message: string,
  ): Promise<FoundConcept[]> {
    const [found, discussed] = await Promise.all([
      this.knowledge.searchConcepts(message),
      this.knowledge.conceptsInSession(sessionId),
    ]);
    const unique = new Map([...found, ...discussed].map((c) => [c.id, c]));
    return [...unique.values()].slice(0, 6);
  }

  private async recentMessages(sessionId: string): Promise<ChatMessage[]> {
    const turns = await this.prisma.turn.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      take: HISTORY_TURNS,
    });
    return turns.reverse().map((t) => ({
      role: t.role === 'TUTOR' ? 'assistant' : 'user',
      content: t.content,
    }));
  }
}
