import { z } from 'zod';

export const uploadMediaSchema = z.object({
  type: z.enum(['VIDEO', 'THUMBNAIL']),
});
