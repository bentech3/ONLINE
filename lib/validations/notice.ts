import { z } from 'zod';

export const createNoticeSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  content: z.string().min(20, 'Content must be at least 20 characters'),
  category: z.string().min(2, 'Category is required'),
  department: z.string().min(2, 'Department is required'),
  priority: z.enum(['LOW', 'NORMAL', 'URGENT']).default('NORMAL'),
  targetAudience: z.array(z.string()).min(1, 'Select at least one audience'),
  publishDate: z.string().optional(),
  expiryDate: z.string().optional(),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PUBLISHED', 'REJECTED']).optional(),
});

export const updateNoticeSchema = createNoticeSchema.partial();