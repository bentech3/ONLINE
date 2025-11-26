import { prisma } from '@/lib/prisma';
import { NoticeList } from '@/components/notices/NoticeList';

export const dynamic = 'force-dynamic';

async function getPublishedNotices() {
  try {
    const notices = await prisma.notice.findMany({
      where: {
        status: 'PUBLISHED',
        isArchived: false,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
        attachments: true,
        _count: {
          select: { comments: true },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { publishDate: 'desc' },
      ],
      take: 50,
    });

    return notices;
  } catch (error) {
    console.error('Error fetching notices:', error);
    return [];
  }
}

export default async function NoticesPage() {
  const notices = await getPublishedNotices();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Notice Board
          </h1>
          <p className="text-gray-600 mt-1">
            Bishop Barham University College
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <NoticeList initialNotices={notices} showFilters={true} />
      </main>
    </div>
  );
}