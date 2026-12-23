import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';

const chatRequestSchema = z.object({
  sessionId: z.string().min(1),
  learnerId: z.string().min(1),
  message: z.string().trim().min(1).max(4000),
});
const newSessionSchema = chatRequestSchema.pick({ learnerId: true });

export type ChatRequest = z.infer<typeof chatRequestSchema>;

function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new BadRequestException(z.prettifyError(result.error));
  }
  return result.data;
}

export const parseChatRequest = (body: unknown) =>
  parse(chatRequestSchema, body);
export const parseNewSession = (body: unknown) => parse(newSessionSchema, body);
