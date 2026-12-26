import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ConceptEmbeddings } from '../src/knowledge/concept-embeddings';
import { KnowledgeService } from '../src/knowledge/knowledge.service';

// Uses the real model and the sample concepts, so it is not part of the e2e
// tests. The scores depend on both: run it after changing either one.
const QUESTIONS: [message: string, concept: string][] = [
  ['how steep is a curve at one spot', 'Derivatives'],
  ['how fast is something moving at an instant', 'Derivatives'],
  ['finding the area under a curve', 'Indefinite Integrals'],
  ['how do I undo a derivative', 'Indefinite Integrals'],
  ['why do I need to add a number at the end', 'Indefinite Integrals'],
  ['the integral of 2x is x squared', 'Indefinite Integrals'],
  ['there is a hole in the line, what happens there', 'Limits & Continuity'],
  ['what does it get closer and closer to', 'Limits & Continuity'],
  ['bring the exponent down and subtract one', 'Power Rule'],
  ['differentiate x^5', 'Power Rule'],
  ['one expression nested in another one', 'Chain Rule'],
  ['how do I differentiate (2x+1)^3', 'Chain Rule'],
];
const SMALL_TALK = [
  'hello',
  'yes, I think so',
  "I don't know",
  'thanks, that helps',
  'what is the capital of France',
  'can we take a break',
];
const MIN_FIRST = 9;

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['warn', 'error'],
  });
  await app.get(ConceptEmbeddings).fillMissing();
  const knowledge = app.get(KnowledgeService);
  const search = async (message: string) =>
    (await knowledge.searchConcepts(message)).map((c) => c.name);

  let first = 0;
  let found = 0;
  for (const [message, concept] of QUESTIONS) {
    const names = await search(message);
    if (names[0] === concept) first++;
    if (names.includes(concept)) found++;
    console.log(`${message} -> ${names.join(', ') || 'nothing'}`);
  }
  for (const message of SMALL_TALK) {
    const names = await search(message);
    console.log(`${message} -> ${names.join(', ') || 'nothing'}`);
  }
  await app.close();

  const total = QUESTIONS.length;
  console.log(
    `Right concept first: ${first}/${total}, found: ${found}/${total}`,
  );
  if (first < MIN_FIRST || found < total) process.exitCode = 1;
}

void main();
