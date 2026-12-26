import { z } from 'zod';
import { parseBody } from '../parse-body';

// ACTIVE is left out: only the tutor, with a quote as proof, opens a mistake.
const correctionSchema = z.object({
  status: z.enum(['RESOLVED', 'DISMISSED']),
});

export type Correction = z.infer<typeof correctionSchema>['status'];

export const parseCorrection = (body: unknown): Correction =>
  parseBody(correctionSchema, body).status;

export const CORRECTION_REASONS: Record<Correction, string> = {
  RESOLVED: 'Learner said this mistake is fixed',
  DISMISSED: 'Learner said this was never a mistake',
};
