import { NoticePriority } from '@/types/notice';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Info, MinusCircle } from 'lucide-react';

interface PriorityBadgeProps {
  priority: NoticePriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = {
    URGENT: {
      label: 'Urgent',
      className: 'bg-red-500 text-white hover:bg-red-600',
      icon: AlertCircle,
    },
    NORMAL: {
      label: 'Normal',
      className: 'bg-blue-500 text-white hover:bg-blue-600',
      icon: Info,
    },
    LOW: {
      label: 'Low',
      className: 'bg-gray-500 text-white hover:bg-gray-600',
      icon: MinusCircle,
    },
  };

  const { label, className, icon: Icon } = config[priority];

  return (
    <Badge className={className}>
      <Icon className="w-3 h-3 mr-1" />
      {label}
    </Badge>
  );
}