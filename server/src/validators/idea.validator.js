import { z } from 'zod';

export const createIdeaSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().optional(),
  script: z.string().optional(),
  status: z.enum(['IDEA', 'SCRIPT', 'SHOOTING', 'EDITING', 'READY']).optional(),
});
