import { z } from 'zod';

// The model can return anything, so its answer is checked before we store it.
const tutorReplySchema = z.object({
  reply: z.string().trim().min(1),
  masteredConcepts: z.array(z.string()).default([]),
  misconceptions: z.array(z.string()).default([]),
});

export type TutorReply = z.infer<typeof tutorReplySchema>;

export function parseTutorReply(content: string): TutorReply {
  return tutorReplySchema.parse(JSON.parse(content));
}
