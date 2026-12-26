import { Injectable, NotFoundException } from '@nestjs/common';
import type { Concept } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { TutorReply } from '../tutor/tutor-reply';
import { CORRECTION_REASONS, type Correction } from './correction';
import {
  applyEvidence,
  currentMastery,
  isQuotedFrom,
  UNSEEN,
} from './evidence';

export interface TurnToSave {
  learnerId: string;
  sessionId: string;
  message: string;
  sentAt: Date;
  answer: TutorReply;
  concepts: Pick<Concept, 'id' | 'name'>[];
}

export interface MemoryChange {
  concept: string;
  reason: string;
}

export type LearnerMemory = Awaited<ReturnType<MemoryService['recall']>>;

@Injectable()
export class MemoryService {
  constructor(private readonly prisma: PrismaService) {}

  /** Everything the tutor should know about a learner before replying. */
  async recall(learnerId: string) {
    const now = new Date();
    const [learner, misconceptions, dismissed, states] = await Promise.all([
      this.prisma.learner.findUnique({ where: { id: learnerId } }),
      this.prisma.misconception.findMany({
        where: { learnerId, status: 'ACTIVE' },
        include: { concept: { select: { id: true, name: true } } },
        orderBy: { lastSeenAt: 'desc' },
      }),
      this.prisma.misconception.findMany({
        where: { learnerId, status: 'DISMISSED' },
        include: { concept: { select: { id: true, name: true } } },
        orderBy: { lastSeenAt: 'desc' },
      }),
      this.prisma.knowledgeState.findMany({
        where: { learnerId },
        include: { concept: { select: { id: true, name: true } } },
      }),
    ]);

    return {
      profile: learner?.profile ?? null,
      misconceptions,
      dismissed,
      states: states.map((s) => ({ ...s, mastery: currentMastery(s, now) })),
    };
  }

  /** The newest open mistake from an earlier session, with its proof. */
  async noteFromEarlier(learnerId: string, currentSessionId?: string) {
    const misconceptions = await this.prisma.misconception.findMany({
      where: { learnerId, status: 'ACTIVE' },
      include: { concept: { select: { name: true } } },
      orderBy: { lastSeenAt: 'desc' },
    });

    for (const m of misconceptions) {
      const event = await this.prisma.memoryEvent.findFirst({
        where: {
          learnerId,
          changes: { path: ['misconceptionId'], equals: m.id },
          turn: { sessionId: { not: currentSessionId } },
        },
        include: { turn: { select: { content: true } } },
        orderBy: { createdAt: 'desc' },
      });
      if (event?.turn) {
        return {
          concept: m.concept.name,
          description: m.description,
          seenAt: event.createdAt,
          quote: event.turn.content,
        };
      }
    }
    return null;
  }

  /**
   * Lets the learner overrule a remembered mistake. The concept's level stays
   * the same, because saying so is not evidence of knowing it.
   */
  async correctMistake(learnerId: string, id: string, status: Correction) {
    return this.prisma.$transaction(async (tx) => {
      const mistake = await tx.misconception.findFirst({
        where: { id, learnerId },
        select: { conceptId: true },
      });
      if (!mistake) throw new NotFoundException('Mistake not found');

      // The status check makes a double click save one event, not two
      const { count } = await tx.misconception.updateMany({
        where: { id, learnerId, status: { not: status } },
        data: { status },
      });
      if (count > 0) {
        await tx.memoryEvent.create({
          data: {
            learnerId,
            reason: CORRECTION_REASONS[status],
            changes: {
              misconceptionId: id,
              conceptId: mistake.conceptId,
              status,
            },
          },
        });
      }
      return { id, status };
    });
  }

  /**
   * Saves both sides of a turn and what it taught us, all or nothing. Anything
   * the model claims without quoting the learner is ignored, and so is anything
   * about a concept the learner has locked.
   */
  async saveTurn(turn: TurnToSave): Promise<MemoryChange[]> {
    const { learnerId, sessionId, answer, sentAt } = turn;
    const names = new Map(turn.concepts.map((c) => [c.id, c.name]));
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const learnerTurn = await tx.turn.create({
        data: {
          sessionId,
          role: 'LEARNER',
          content: turn.message,
          createdAt: sentAt,
          concepts: {
            create: turn.concepts.map(({ id }) => ({ conceptId: id })),
          },
        },
      });
      await tx.turn.create({
        data: {
          sessionId,
          role: 'TUTOR',
          content: answer.reply,
          // Keeps the two turns in order even within the same millisecond
          createdAt: new Date(Math.max(now.getTime(), sentAt.getTime() + 1)),
        },
      });

      const changes: MemoryChange[] = [];
      const record = async (
        concept: string,
        reason: string,
        detail: Record<string, string | number>,
      ) => {
        await tx.memoryEvent.create({
          data: {
            learnerId,
            turnId: learnerTurn.id,
            reason,
            changes: detail,
          },
        });
        changes.push({ concept, reason });
      };

      const lockedStates = await tx.knowledgeState.findMany({
        where: { learnerId, isLocked: true },
        select: { conceptId: true },
      });
      const locked = new Set(lockedStates.map((s) => s.conceptId));

      const graded = new Set<string>();
      const answeredWell = new Set<string>();
      for (const { conceptId, outcome, quote } of answer.assessments) {
        const name = names.get(conceptId);
        if (!name || locked.has(conceptId) || graded.has(conceptId)) continue;
        if (!isQuotedFrom(turn.message, quote)) continue;
        graded.add(conceptId);
        if (outcome === 'correct') answeredWell.add(conceptId);

        const key = { learnerId_conceptId: { learnerId, conceptId } };
        const before = await tx.knowledgeState.findUnique({ where: key });
        const after = applyEvidence(before ?? UNSEEN, outcome, now);
        await tx.knowledgeState.upsert({
          where: key,
          update: after,
          create: { learnerId, conceptId, ...after },
        });
        await record(name, `Answer was ${outcome}`, {
          conceptId,
          quote,
          from: before?.mastery ?? UNSEEN.mastery,
          to: after.mastery,
        });
      }

      const open = await tx.misconception.findMany({
        where: { learnerId, status: 'ACTIVE' },
        include: { concept: { select: { name: true } } },
      });

      for (const m of open) {
        if (locked.has(m.conceptId)) continue;
        const detail = { misconceptionId: m.id, conceptId: m.conceptId };
        const resolved = answer.resolvedMisconceptionIds.includes(m.id);
        if (resolved && answeredWell.has(m.conceptId)) {
          // The learner may have dismissed it a moment ago, and that wins
          const { count } = await tx.misconception.updateMany({
            where: { id: m.id, status: 'ACTIVE' },
            data: { status: 'RESOLVED', lastSeenAt: now },
          });
          if (count === 0) continue;
          await record(m.concept.name, 'Mistake cleared up', detail);
        } else if (answer.repeatedMisconceptionIds.includes(m.id)) {
          await tx.misconception.update({
            where: { id: m.id },
            data: { lastSeenAt: now },
          });
          await record(m.concept.name, 'Same mistake again', detail);
        }
      }

      const dismissed = await tx.misconception.findMany({
        where: { learnerId, status: 'DISMISSED' },
        select: { description: true },
      });
      const known = new Set(
        [...open, ...dismissed].map((m) => m.description.toLowerCase()),
      );
      for (const found of answer.newMisconceptions) {
        const name = names.get(found.conceptId);
        const text = found.description.toLowerCase();
        if (!name || locked.has(found.conceptId) || known.has(text)) continue;
        if (!isQuotedFrom(turn.message, found.quote)) continue;
        known.add(text);
        const saved = await tx.misconception.create({
          data: {
            learnerId,
            conceptId: found.conceptId,
            description: found.description,
          },
        });
        await record(name, `New mistake: ${found.description}`, {
          misconceptionId: saved.id,
          conceptId: found.conceptId,
          quote: found.quote,
        });
      }

      return changes;
    });
  }
}
