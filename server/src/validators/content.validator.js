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

export const createContentSubmissionSchema = z.object({
  ideaId: z.string().min(1),

  media: z.object({
    publicId: z.string().min(1),
    type: z.literal('VIDEO'),
    fileName: z.string().optional(),
    mimeType: z.string().optional(),
  }),

  contents: z
    .array(
      z.object({
        platform: z.enum(['YOUTUBE', 'INSTAGRAM', 'FACEBOOK']),

        status: z.enum(['DRAFT', 'SCHEDULED']),

        title: z.string().trim().optional(),
        description: z.string().optional(),
        tags: z.string().optional(),

        caption: z.string().optional(),
        hashtags: z.string().optional(),

        scheduledAt: z.string().datetime().nullable().optional(),
      }),
    )
    .min(1)
    .refine(
      (contents) =>
        new Set(contents.map((item) => item.platform)).size === contents.length,
      { message: 'Duplicate platforms are not allowed' },
    ),
});
