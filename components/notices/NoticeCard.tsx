'use client';

import Link from 'next/link';
import { Notice } from '@/types/notice';
import { formatRelativeTime, truncateText } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Eye, MessageSquare, Calendar, User } from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';

interface NoticeCardProps {
  notice: Notice;
}

export function NoticeCard({ notice }: NoticeCardProps) {
  const statusColors = {
    DRAFT: 'bg-gray-500',
    PENDING_APPROVAL: 'bg-yellow-500',
    APPROVED: 'bg-green-500',
    PUBLISHED: 'bg-blue-500',
    REJECTED: 'bg-red-500',
    EXPIRED: 'bg-gray-400',
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <Link 
            href={`/notices/${notice.id}`}
            className="flex-1 hover:underline"
          >
            <h3 className="text-lg font-semibold line-clamp-2">
              {notice.title}
            </h3>
          </Link>
          <PriorityBadge priority={notice.priority} />
        </div>
        
        <div className="flex flex-wrap gap-2 mt-2">
          <Badge variant="secondary" className="text-xs">
            {notice.category}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {notice.department}
          </Badge>
          <Badge className={`${statusColors[notice.status]} text-white text-xs`}>
            {notice.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-sm text-gray-600 line-clamp-3">
          {notice.excerpt || truncateText(notice.content, 150)}
        </p>

        {notice.attachments && notice.attachments.length > 0 && (
          <div className="mt-3 text-xs text-gray-500">
            📎 {notice.attachments.length} attachment{notice.attachments.length > 1 ? 's' : ''}
          </div>
        )}
      </CardContent>

      <CardFooter className="text-xs text-gray-500 flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {notice.author?.name || 'Unknown'}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatRelativeTime(notice.createdAt)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {notice.views}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            {notice._count?.comments || 0}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}