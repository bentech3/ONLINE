import { getServerSession } from 'next-auth';
import { redirect, notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { NoticeForm } from '@/components/notices/NoticeForm';
import { NoticeViewer } from '@/components/notices/NoticeViewer';

export const dynamic = 'force-dynamic';

async function getNotice(id: string, userId: string, userRole: string) {
  const notice = await prisma.notice.findUnique({
    where: { id },
    include: {
      author: {
        select: { id: true, name: true, email: true },
      },
      attachments: true,
      approvals: {
        include: {
          approver: {
            select: { id: true, name: true, email: true },
          },
        },
      },
    },
  });

  if (!notice) return null;

  // Check permissions
  if (notice.authorId !== userId && userRole !== 'ADMIN') {
    return null;
  }

  return notice;
}

export default async function NoticeDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect('/login');
  }

  const notice = await getNotice(params.id, session.user.id, session.user.role);

  if (!notice) {
    notFound();
  }

  const canEdit = ['DRAFT', 'REJECTED'].includes(notice.status);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {canEdit ? 'Edit Notice' : 'View Notice'}
          </h1>
          <p className="text-gray-600 mt-1">
            {canEdit ? 'Update your notice details' : 'Notice details'}
          </p>
        </div>
      </div>

      {canEdit ? (
        <NoticeForm initialData={notice} noticeId={notice.id} />
      ) : (
        <NoticeViewer notice={notice} showComments={false} />
      )}
    </div>
  );
}