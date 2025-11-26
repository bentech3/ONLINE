import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';

// GET /api/notices/stats - Get notice statistics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('range') || '30'; // days
    const departmentFilter = searchParams.get('department');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(timeRange));

    // Base where clause
    const baseWhere: any = {
      createdAt: {
        gte: startDate,
      },
      isArchived: false,
    };

    if (departmentFilter) {
      baseWhere.department = departmentFilter;
    }

    // For publishers, only show their own stats
    if (session.user.role === 'PUBLISHER') {
      baseWhere.authorId = session.user.id;
    }

    // Total notices by status
    const [
      totalNotices,
      draftCount,
      pendingCount,
      approvedCount,
      publishedCount,
      rejectedCount,
    ] = await Promise.all([
      prisma.notice.count({ where: baseWhere }),
      prisma.notice.count({ where: { ...baseWhere, status: 'DRAFT' } }),
      prisma.notice.count({ where: { ...baseWhere, status: 'PENDING_APPROVAL' } }),
      prisma.notice.count({ where: { ...baseWhere, status: 'APPROVED' } }),
      prisma.notice.count({ where: { ...baseWhere, status: 'PUBLISHED' } }),
      prisma.notice.count({ where: { ...baseWhere, status: 'REJECTED' } }),
    ]);

    // Total views and engagement
    const engagementStats = await prisma.notice.aggregate({
      where: baseWhere,
      _sum: {
        views: true,
        likes: true,
      },
    });

    // Most viewed notices
    const topNotices = await prisma.notice.findMany({
      where: {
        ...baseWhere,
        status: 'PUBLISHED',
      },
      select: {
        id: true,
        title: true,
        views: true,
        likes: true,
        department: true,
        category: true,
        createdAt: true,
      },
      orderBy: {
        views: 'desc',
      },
      take: 10,
    });

    // Notices by department
    const noticesByDepartment = await prisma.notice.groupBy({
      by: ['department'],
      where: baseWhere,
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    // Notices by category
    const noticesByCategory = await prisma.notice.groupBy({
      by: ['category'],
      where: baseWhere,
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    });

    // Notices by priority
    const noticesByPriority = await prisma.notice.groupBy({
      by: ['priority'],
      where: baseWhere,
      _count: {
        id: true,
      },
    });

    // Daily notice creation trend (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      return date;
    }).reverse();

    const dailyTrend = await Promise.all(
      last7Days.map(async (date) => {
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);

        const count = await prisma.notice.count({
          where: {
            ...baseWhere,
            createdAt: {
              gte: date,
              lt: nextDay,
            },
          },
        });

        return {
          date: date.toISOString().split('T')[0],
          count,
        };
      })
    );

    // Total comments
    const totalComments = await prisma.comment.count({
      where: {
        notice: baseWhere,
      },
    });

    // Response/approval times (for admins/approvers)
    let approvalStats = null;
    if (['ADMIN', 'APPROVER'].includes(session.user.role)) {
      const approvals = await prisma.noticeApproval.findMany({
        where: {
          createdAt: {
            gte: startDate,
          },
        },
        include: {
          notice: {
            select: {
              createdAt: true,
            },
          },
        },
      });

      const approvalTimes = approvals.map((approval) => {
        const noticeCreated = new Date(approval.notice.createdAt).getTime();
        const approvalTime = new Date(approval.createdAt).getTime();
        return (approvalTime - noticeCreated) / (1000 * 60 * 60); // hours
      });

      approvalStats = {
        totalApprovals: approvals.length,
        averageTimeHours: approvalTimes.length > 0
          ? approvalTimes.reduce((a, b) => a + b, 0) / approvalTimes.length
          : 0,
      };
    }

    return NextResponse.json({
      overview: {
        total: totalNotices,
        draft: draftCount,
        pending: pendingCount,
        approved: approvedCount,
        published: publishedCount,
        rejected: rejectedCount,
      },
      engagement: {
        totalViews: engagementStats._sum.views || 0,
        totalLikes: engagementStats._sum.likes || 0,
        totalComments,
      },
      topNotices,
      breakdown: {
        byDepartment: noticesByDepartment.map((item) => ({
          department: item.department,
          count: item._count.id,
        })),
        byCategory: noticesByCategory.map((item) => ({
          category: item.category,
          count: item._count.id,
        })),
        byPriority: noticesByPriority.map((item) => ({
          priority: item.priority,
          count: item._count.id,
        })),
      },
      trend: dailyTrend,
      approvalStats,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}