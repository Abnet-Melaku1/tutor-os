import { z } from 'zod';

// The model can return anything, so its answer is checked before we store it.
const tutorReplySchema = z.object({
  reply: z.string().trim().min(1),
  assessments: z
    .array(
      z.object({
        conceptId: z.string(),
        outcome: z.enum(['correct', 'incorrect']),
        quote: z.string(),
      }),
    )
    .default([]),
  newMisconceptions: z
    .array(
      z.object({
        conceptId: z.string(),
        description: z.string().trim().min(1),
        quote: z.string(),
      }),
    )
    .default([]),
  repeatedMisconceptionIds: z.array(z.string()).default([]),
  resolvedMisconceptionIds: z.array(z.string()).default([]),
});

export type TutorReply = z.infer<typeof tutorReplySchema>;

export function parseTutorReply(content: string): TutorReply {
  return tutorReplySchema.parse(JSON.parse(content));
}
