import { z } from 'zod';

const contentFields = {
  ideaId: z.string(),
  platform: z.enum(['YOUTUBE', 'INSTAGRAM', 'FACEBOOK']),
  status: z
    .enum(['DRAFT', 'SCHEDULED', 'PROCESSING', 'PUBLISHED', 'FAILED'])
    .optional(),

  title: z.string().trim().optional(),
  description: z.string().optional(),
  tags: z.string().optional(),

  caption: z.string().optional(),
  hashtags: z.string().optional(),

  scheduledAt: z.string().datetime().nullable().optional(),
};

export const createContentSchema = z.object(contentFields);

export const updateContentSchema = z
  .object(contentFields)
  .omit({ platform: true, ideaId: true })
  .partial();
