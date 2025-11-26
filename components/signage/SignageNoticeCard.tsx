import { Notice } from '@/types/notice';
import { formatDate } from '@/lib/utils';
import { Calendar, User, AlertCircle } from 'lucide-react';

interface SignageNoticeCardProps {
  notice: Notice;
}

export function SignageNoticeCard({ notice }: SignageNoticeCardProps) {
  const isUrgent = notice.priority === 'URGENT';

  return (
    <div
      className={`
        bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden
        transform transition-all duration-300 hover:scale-[1.02]
        ${isUrgent ? 'ring-4 ring-red-500' : ''}
      `}
    >
      {/* Priority Banner for Urgent */}
      {isUrgent && (
        <div className="bg-red-600 text-white py-2 px-6 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span className="font-bold text-lg">URGENT NOTICE</span>
        </div>
      )}

      <div className="p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 className="text-3xl font-bold text-gray-900 leading-tight">
            {notice.title}
          </h2>
          <div className="flex gap-2 shrink-0">
            <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
              {notice.category}
            </span>
            <span className="px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
              {notice.department}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="prose prose-lg max-w-none mb-6">
          <p className="text-gray-700 text-xl leading-relaxed whitespace-pre-wrap">
            {notice.content}
          </p>
        </div>

        {/* Attachments */}
        {notice.attachments && notice.attachments.length > 0 && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-700 mb-2">📎 Attachments:</h4>
            <div className="flex flex-wrap gap-2">
              {notice.attachments.map((attachment) => (
                <span
                  key={attachment.id}
                  className="px-3 py-1 bg-white border border-gray-200 rounded-md text-sm"
                >
                  {attachment.fileName}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer Metadata */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center gap-6 text-gray-600">
            <span className="flex items-center gap-2">
              <User className="w-5 h-5" />
              <span className="font-medium">{notice.author?.name || 'Unknown'}</span>
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              <span>{formatDate(notice.createdAt)}</span>
            </span>
          </div>

          {notice.expiryDate && (
            <div className="text-orange-600 font-semibold">
              Valid until: {formatDate(notice.expiryDate)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}