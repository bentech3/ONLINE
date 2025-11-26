import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getDashboardStats(userId: string, userRole: string) {
  const baseWhere = userRole === 'PUBLISHER' ? { authorId: userId } : {};

  const [
    totalNotices,
    draftCount,
    pendingCount,
    publishedCount,
    rejectedCount,
  ] = await Promise.all([
    prisma.notice.count({ where: { ...baseWhere, isArchived: false } }),
    prisma.notice.count({ where: { ...baseWhere, status: 'DRAFT' } }),
    prisma.notice.count({ where: { ...baseWhere, status: 'PENDING_APPROVAL' } }),
    prisma.notice.count({ where: { ...baseWhere, status: 'PUBLISHED' } }),
    prisma.notice.count({ where: { ...baseWhere, status: 'REJECTED' } }),
  ]);

  const recentNotices = await prisma.notice.findMany({
    where: baseWhere,
    include: {
      author: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return {
    totalNotices,
    draftCount,
    pendingCount,
    publishedCount,
    rejectedCount,
    recentNotices,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect('/login');
  }

  const stats = await getDashboardStats(session.user.id, session.user.role);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back, {session.user.name}!
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Notices
            </CardTitle>
            <FileText className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalNotices}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Drafts
            </CardTitle>
            <Clock className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.draftCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Pending Approval
            </CardTitle>
            <Clock className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.pendingCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Published
            </CardTitle>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.publishedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Notices */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Notices</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentNotices.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No notices yet</p>
          ) : (
            <div className="space-y-4">
              {stats.recentNotices.map((notice) => (
                
                  key={notice.id}
                  href={`/dashboard/notices/${notice.id}`}
                  className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {notice.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {notice.category} • {notice.department}
                      </p>
                    </div>
                    <span
                      className={`
                        px-3 py-1 rounded-full text-xs font-medium
                        ${
                          notice.status === 'PUBLISHED'
                            ? 'bg-green-100 text-green-800'
                            : notice.status === 'PENDING_APPROVAL'
                            ? 'bg-yellow-100 text-yellow-800'
                            : notice.status === 'DRAFT'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-red-100 text-red-800'
                        }
                      `}
                    >
                      {notice.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {notice.views} views
                    </span>
                    <span>
                      {new Date(notice.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}