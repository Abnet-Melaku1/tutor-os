import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

// The web app opens this learner when someone clicks "Try the demo"
const LEARNER_ID = 'c7460613-392e-48d6-8cc3-0deb1ae3e933';
const SESSION_ID = 'demo-earlier-session';

const concepts = [
  {
    id: 'concept-limits-1234',
    name: 'Limits & Continuity',
    description:
      'What value a function approaches near a point, and whether its graph has breaks.',
    needs: [],
  },
  {
    id: 'concept-derivatives-1234',
    name: 'Derivatives',
    description:
      'The rate of change of a function, or the slope of its tangent line.',
    needs: ['concept-limits-1234'],
  },
  {
    id: 'concept-powerrule-1234',
    name: 'Power Rule',
    description:
      'The derivative of x^n is n times x^(n-1). Differentiate powers like x squared or x cubed.',
    needs: ['concept-derivatives-1234'],
  },
  {
    id: 'concept-chainrule-1234',
    name: 'Chain Rule',
    description:
      'The derivative of a function inside another, such as sin(3x): outer derivative times inner derivative.',
    needs: ['concept-powerrule-1234'],
  },
  {
    id: 'concept-integrals-1234',
    name: 'Indefinite Integrals',
    description:
      'Integration reverses differentiation. The integral, or antiderivative, always includes a constant + C.',
    needs: ['concept-powerrule-1234'],
  },
];

async function main() {
  for (const { id, name, description } of concepts) {
    // New text needs new numbers; the API fills them in when it starts
    await prisma.$executeRaw`
      UPDATE "Concept" SET embedding = NULL
      WHERE id = ${id}
        AND (name, description) IS DISTINCT FROM (${name}, ${description})`;
    await prisma.concept.upsert({
      where: { id },
      update: { name, description },
      create: { id, name, description },
    });
  }
  await prisma.conceptPrerequisite.createMany({
    data: concepts.flatMap((c) =>
      c.needs.map((prerequisiteId) => ({ conceptId: c.id, prerequisiteId })),
    ),
    skipDuplicates: true,
  });

  await prisma.learner.upsert({
    where: { id: LEARNER_ID },
    update: {},
    create: {
      id: LEARNER_ID,
      name: 'Demo learner',
      profile: {
        pedagogicalPreferences: ['Prefers pictures and graphs over formulas.'],
        currentFocus: 'Getting comfortable with integrals.',
      },
    },
  });

  if (await prisma.session.findUnique({ where: { id: SESSION_ID } })) {
    console.log('Demo history already exists, nothing to add.');
    return;
  }

  // One earlier session, so the tutor has something real to remember
  const metAt = daysAgo(3);
  const integrals = 'concept-integrals-1234';
  const answer = 'The integral of 2x is x squared.';

  await prisma.$transaction(async (tx) => {
    await tx.session.create({
      data: { id: SESSION_ID, learnerId: LEARNER_ID, startedAt: metAt },
    });
    const turn = await tx.turn.create({
      data: {
        sessionId: SESSION_ID,
        role: 'LEARNER',
        content: answer,
        createdAt: metAt,
        concepts: { create: { conceptId: integrals } },
      },
    });
    await tx.turn.create({
      data: {
        sessionId: SESSION_ID,
        role: 'TUTOR',
        content:
          'Close! Now differentiate x squared + 5. What does that tell you about your answer?',
        createdAt: new Date(metAt.getTime() + 1000),
      },
    });
    const mistake = await tx.misconception.create({
      data: {
        learnerId: LEARNER_ID,
        conceptId: integrals,
        description: 'Leaves out the constant + C in indefinite integrals.',
        firstSeenAt: metAt,
        lastSeenAt: metAt,
      },
    });
    await tx.memoryEvent.create({
      data: {
        learnerId: LEARNER_ID,
        turnId: turn.id,
        createdAt: metAt,
        reason: `New mistake: ${mistake.description}`,
        changes: {
          misconceptionId: mistake.id,
          conceptId: integrals,
          quote: answer,
        },
      },
    });
    await tx.knowledgeState.createMany({
      data: [
        {
          learnerId: LEARNER_ID,
          conceptId: 'concept-limits-1234',
          mastery: 'MASTERED',
          confidence: 0.82,
          stability: 8,
          evidenceCount: 4,
          lastReviewedAt: metAt,
          dueAt: daysAgo(-5),
        },
        {
          learnerId: LEARNER_ID,
          conceptId: 'concept-powerrule-1234',
          mastery: 'MASTERED',
          confidence: 0.73,
          stability: 4,
          evidenceCount: 3,
          lastReviewedAt: daysAgo(5),
          dueAt: daysAgo(1),
        },
        {
          learnerId: LEARNER_ID,
          conceptId: integrals,
          mastery: 'LEARNING',
          confidence: 0,
          stability: 1,
          evidenceCount: 1,
          lastReviewedAt: metAt,
          dueAt: daysAgo(2),
        },
      ],
      skipDuplicates: true,
    });
  });
  console.log('Demo learner is ready.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
