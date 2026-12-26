import { z } from 'zod';
import { parseBody } from '../parse-body';

const chatRequestSchema = z.object({
  sessionId: z.string().min(1),
  learnerId: z.string().min(1),
  message: z.string().trim().min(1).max(4000),
});
const newSessionSchema = chatRequestSchema.pick({ learnerId: true });

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export const parseChatRequest = (body: unknown) =>
  parseBody(chatRequestSchema, body);
export const parseNewSession = (body: unknown) =>
  parseBody(newSessionSchema, body);
