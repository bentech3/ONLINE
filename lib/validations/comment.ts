import { z } from 'zod';

export const createCommentSchema = z.object({
  noticeId: z.string().cuid(),
  content: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment too long'),
  parentId: z.string().cuid().optional(),
});