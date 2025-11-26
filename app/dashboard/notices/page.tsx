import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { NoticeList } from '@/components/notices/NoticeList';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getUserNotices(userId: string, role: string) {
  const where = role === 'PUBLISHER' ? { authorId: userId } : {};

  const notices = await prisma.notice.findMany({
    where: { ...where, isArchived: false },
    include: {
      author: {
        select: { id: true, name: true, email: true },
      },
      attachments: true,
      _count: {
        select: { comments: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return notices;
}

export default async function MyNoticesPage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect('/login');
  }

  const notices = await getUserNotices(session.user.id, session.user.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Notices</h1>
          <p className="text-gray-600 mt-1">
            Manage your notices and drafts
          </p>
        </div>
        <Link href="/dashboard/notices/create">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Create Notice
          </Button>
        </Link>
      </div>

      <NoticeList initialNotices={notices} showFilters={true} />
    </div>
  );
}