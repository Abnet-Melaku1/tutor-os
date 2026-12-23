import { PrismaClient, MasteryLevel, MisconceptionStatus, Role } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...');

  const fixedLearnerId = 'c7460613-392e-48d6-8cc3-0deb1ae3e933';
  const fixedSessionId = 'session-1234-5678-9012-345678901234';

  // Create a Learner
  const learner = await prisma.learner.upsert({
    where: { id: fixedLearnerId },
    update: {},
    create: {
      id: fixedLearnerId,
      name: 'Scholar',
      profile: {
        pedagogicalPreferences: [
          'Prefers geometric explanations over algebraic formulas.',
          'Benefits from historical context before learning theories.',
          'Requires firm nudging on review schedules.'
        ],
        currentFocus: 'Mastering the foundational principles of calculus before moving to multi-variable.'
      }
    }
  });

  console.log(`Created/Found Learner: ${learner.id}`);

  // Create Concepts
  const conceptCalculus = await prisma.concept.upsert({
    where: { id: 'concept-calculus-1234' },
    update: {},
    create: {
      id: 'concept-calculus-1234',
      name: 'Calculus Fundamentals',
      description: 'The mathematical study of continuous change.',
    }
  });
  const conceptLimits = await prisma.concept.upsert({
    where: { id: 'concept-limits-1234' },
    update: {},
    create: {
      id: 'concept-limits-1234',
      name: 'Limits & Continuity',
      description: 'The foundation of calculus, describing the behavior of a function near a point.',
    }
  });
  const conceptDerivatives = await prisma.concept.upsert({
    where: { id: 'concept-derivatives-1234' },
    update: {},
    create: {
      id: 'concept-derivatives-1234',
      name: 'Derivatives',
      description: 'The rate of change of a function with respect to a variable.',
    }
  });
  const conceptChainRule = await prisma.concept.upsert({
    where: { id: 'concept-chainrule-1234' },
    update: {},
    create: {
      id: 'concept-chainrule-1234',
      name: 'Chain Rule (Trig Functions)',
      description: 'A formula for computing the derivative of the composition of two or more functions.',
    }
  });
  const conceptThermo = await prisma.concept.upsert({
    where: { id: 'concept-thermo-1234' },
    update: {},
    create: {
      id: 'concept-thermo-1234',
      name: 'Thermodynamics (First Law)',
      description: 'Energy cannot be created or destroyed, only transformed.',
    }
  });
  const conceptRhetoric = await prisma.concept.upsert({
    where: { id: 'concept-rhetoric-1234' },
    update: {},
    create: {
      id: 'concept-rhetoric-1234',
      name: 'Rhetorical Triangle',
      description: 'Ethos, Pathos, Logos.',
    }
  });

  // Create Relationships (ignore conflicts)
  try {
    await prisma.conceptPrerequisite.createMany({
      data: [
        { conceptId: conceptLimits.id, prerequisiteId: conceptCalculus.id },
        { conceptId: conceptDerivatives.id, prerequisiteId: conceptLimits.id },
        { conceptId: conceptChainRule.id, prerequisiteId: conceptDerivatives.id },
      ],
      skipDuplicates: true
    });
  } catch(e) {}

  // Create KnowledgeStates
  try {
    await prisma.knowledgeState.createMany({
      data: [
        { learnerId: learner.id, conceptId: conceptLimits.id, mastery: MasteryLevel.MASTERED },
        { learnerId: learner.id, conceptId: conceptThermo.id, mastery: MasteryLevel.MASTERED },
        { learnerId: learner.id, conceptId: conceptRhetoric.id, mastery: MasteryLevel.MASTERED },
        { learnerId: learner.id, conceptId: conceptChainRule.id, mastery: MasteryLevel.FADING, dueAt: new Date(Date.now() - 86400000) },
        { learnerId: learner.id, conceptId: conceptDerivatives.id, mastery: MasteryLevel.LEARNING, dueAt: new Date(Date.now() - 3600000) },
      ],
      skipDuplicates: true
    });
  } catch(e) {}

  // Create Misconceptions (idempotent setup is tricky with createMany and string IDs, we'll just not recreate if they exist)
  const existingMisconceptions = await prisma.misconception.findMany({ where: { learnerId: learner.id } });
  if (existingMisconceptions.length === 0) {
    await prisma.misconception.create({
      data: {
        learnerId: learner.id,
        conceptId: conceptCalculus.id,
        description: 'Consistently forgets the constant of integration (+C) on indefinite integrals.',
        status: MisconceptionStatus.ACTIVE
      }
    });
    await prisma.misconception.create({
      data: {
        learnerId: learner.id,
        conceptId: conceptRhetoric.id,
        description: 'Confuses correlation with causation in historical analysis texts.',
        status: MisconceptionStatus.ACTIVE
      }
    });
  }

  // Create Session with some turns
  const session = await prisma.session.upsert({
    where: { id: fixedSessionId },
    update: {},
    create: {
      id: fixedSessionId,
      learnerId: learner.id,
    }
  });

  await prisma.turn.create({
    data: {
      sessionId: session.id,
      role: Role.LEARNER,
      content: 'I am struggling with the chain rule.'
    }
  });
  await prisma.turn.create({
    data: {
      sessionId: session.id,
      role: Role.TUTOR,
      content: 'Let\'s break it down. What does the chain rule state?'
    }
  });

  console.log('Seed finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
