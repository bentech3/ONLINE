import Link from 'next/link';
import { formatRelativeTime } from '@/lib/utils';

interface NotificationItemProps {
  notification: {
    id: string;
    title: string;
    message: string;
    link?: string;
    isRead: boolean;
    createdAt: Date;
  };
  onRead: () => void;
}

export function NotificationItem({ notification, onRead }: NotificationItemProps) {
  const handleClick = async () => {
    if (!notification.isRead) {
      try {
        await fetch('/api/notifications', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationId: notification.id }),
        });
        onRead();
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }
  };

  const content = (
    <div
      className={`p-4 hover:bg-gray-50 cursor-pointer ${
        !notification.isRead ? 'bg-blue-50' : ''
      }`}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        {!notification.isRead && (
          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-gray-900">
            {notification.title}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            {notification.message}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            {formatRelativeTime(notification.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );

  if (notification.link) {
    return <Link href={notification.link}>{content}</Link>;
  }

  return content;
}