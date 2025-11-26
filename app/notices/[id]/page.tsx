import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { NoticeViewer } from '@/components/notices/NoticeViewer';

export const dynamic = 'force-dynamic';

async function getNotice(id: string) {
  try {
    const notice = await prisma.notice.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
        attachments: true,
        comments: {
          where: { isApproved: true, parentId: null },
          include: {
            author: {
              select: { id: true, name: true, email: true },
            },
            replies: {
              include: {
                author: {
                  select: { id: true, name: true, email: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!notice) return null;

    // Increment view count
    await prisma.notice.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    return notice;
  } catch (error) {
    console.error('Error fetching notice:', error);
    return null;
  }
}

export default async function NoticeDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const notice = await getNotice(params.id);

  if (!notice) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          
            href="/notices"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Back to Notices
          </a>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <NoticeViewer notice={notice} showComments={true} />
      </main>
    </div>
  );
}