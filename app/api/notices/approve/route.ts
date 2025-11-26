import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';

// POST /api/notices/approve - Approve, reject, or request changes
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has approver or admin role
    if (!['APPROVER', 'ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden - Approver role required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { noticeId, action, comments } = body;

    // Validate action
    if (!['APPROVED', 'REJECTED', 'CHANGES_REQUESTED'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }

    // Check if notice exists and is pending
    const notice = await prisma.notice.findUnique({
      where: { id: noticeId },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!notice) {
      return NextResponse.json(
        { error: 'Notice not found' },
        { status: 404 }
      );
    }

    if (notice.status !== 'PENDING_APPROVAL') {
      return NextResponse.json(
        { error: 'Notice is not pending approval' },
        { status: 400 }
      );
    }

    // Create approval record
    const approval = await prisma.noticeApproval.create({
      data: {
        noticeId,
        approverId: session.user.id,
        status: action,
        comments,
      },
    });

    // Update notice status based on action
    let newStatus = notice.status;
    if (action === 'APPROVED') {
      newStatus = 'APPROVED';
    } else if (action === 'REJECTED') {
      newStatus = 'REJECTED';
    } else if (action === 'CHANGES_REQUESTED') {
      newStatus = 'DRAFT'; // Send back to draft
    }

    const updatedNotice = await prisma.notice.update({
      where: { id: noticeId },
      data: { status: newStatus },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Create notification for author
    await prisma.notification.create({
      data: {
        userId: notice.authorId,
        title: `Notice ${action.toLowerCase()}`,
        message: `Your notice "${notice.title}" has been ${action.toLowerCase()}${comments ? ': ' + comments : ''}`,
        type: 'APPROVAL_STATUS',
        link: `/dashboard/notices/${noticeId}`,
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: `${action}_NOTICE`,
        entity: 'Notice',
        entityId: noticeId,
        details: { action, comments, noticeTitle: notice.title },
      },
    });

    return NextResponse.json({
      approval,
      notice: updatedNotice,
    });
  } catch (error) {
    console.error('Error processing approval:', error);
    return NextResponse.json(
      { error: 'Failed to process approval' },
      { status: 500 }
    );
  }
}

// GET /api/notices/approve - Get notices pending approval
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has approver or admin role
    if (!['APPROVER', 'ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Forbidden - Approver role required' },
        { status: 403 }
      );
    }

    const pendingNotices = await prisma.notice.findMany({
      where: {
        status: 'PENDING_APPROVAL',
        isArchived: false,
      },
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
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    return NextResponse.json({ notices: pendingNotices });
  } catch (error) {
    console.error('Error fetching pending notices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pending notices' },
      { status: 500 }
    );
  }
}