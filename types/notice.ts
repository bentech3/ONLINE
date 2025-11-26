export type NoticePriority = 'URGENT' | 'NORMAL' | 'LOW';
export type NoticeStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'PUBLISHED' | 'REJECTED' | 'EXPIRED';
export type UserRole = 'ADMIN' | 'PUBLISHER' | 'APPROVER' | 'STUDENT' | 'GUEST';

export interface Notice {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  category: string;
  department: string;
  priority: NoticePriority;
  status: NoticeStatus;
  targetAudience: string[];
  publishDate?: Date;
  expiryDate?: Date;
  authorId: string;
  author?: {
    id: string;
    name: string;
    email: string;
  };
  attachments?: Attachment[];
  views: number;
  likes: number;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
}

export interface CreateNoticeInput {
  title: string;
  content: string;
  category: string;
  department: string;
  priority?: NoticePriority;
  targetAudience: string[];
  publishDate?: Date;
  expiryDate?: Date;
  attachments?: File[];
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  author: {
    name: string;
    email: string;
  };
  noticeId: string;
  parentId?: string;
  replies?: Comment[];
  isApproved: boolean;
  createdAt: Date;
}