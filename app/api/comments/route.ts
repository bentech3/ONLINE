import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';

// GET /api/comments?noticeId=xxx - Get comments for a notice
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const noticeId = searchParams.get('noticeId');

    if (!noticeId) {
      return NextResponse.json(
        { error: 'noticeId is required' },
        { status: 400 }
      );
    }

    const comments = await prisma.comment.findMany({
      where: {
        noticeId,
        isApproved: true,
        parentId: null, // Only root comments
      },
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
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

// POST /api/comments - Create a new comment
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { noticeId, content, parentId } = body;

    // Validation
    if (!noticeId || !content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { error: 'Comment too long (max 1000 characters)' },
        { status: 400 }
      );
    }

    // Check if notice exists
    const notice = await prisma.notice.findUnique({
      where: { id: noticeId },
      select: { id: true, authorId: true, title: true },
    });

    if (!notice) {
      return NextResponse.json(
        { error: 'Notice not found' },
        { status: 404 }
      );
    }

    // If replying to a comment, check if parent exists
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
      });

      if (!parentComment) {
        return NextResponse.json(
          { error: 'Parent comment not found' },
          { status: 404 }
        );
      }
    }

    // Create comment (auto-approve for now, you can add moderation later)
    const comment = await prisma.comment.create({
      data: {
        content,
        noticeId,
        authorId: session.user.id,
        parentId: parentId || null,
        isApproved: true, // Auto-approve; change to false for moderation
      },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Create notification for notice author (if not commenting on own notice)
    if (notice.authorId !== session.user.id) {
      await prisma.notification.create({
        data: {
          userId: notice.authorId,
          title: 'New comment on your notice',
          message: `${session.user.name} commented on "${notice.title}"`,
          type: 'COMMENT_REPLY',
          link: `/notices/${noticeId}`,
        },
      });
    }

    // If replying, notify parent comment author
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { authorId: true },
      });

      if (parentComment && parentComment.authorId !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: parentComment.authorId,
            title: 'Reply to your comment',
            message: `${session.user.name} replied to your comment`,
            type: 'COMMENT_REPLY',
            link: `/notices/${noticeId}`,
          },
        });
      }
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE_COMMENT',
        entity: 'Comment',
        entityId: comment.id,
        details: { noticeId, content: content.substring(0, 100) },
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

// DELETE /api/comments?id=xxx - Delete a comment
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession();
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get('id');

    if (!commentId) {
      return NextResponse.json(
        { error: 'Comment ID is required' },
        { status: 400 }
      );
    }

    // Check if comment exists and user is author or admin
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    if (comment.authorId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Delete comment
    await prisma.comment.delete({
      where: { id: commentId },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE_COMMENT',
        entity: 'Comment',
        entityId: commentId,
        details: { content: comment.content.substring(0, 100) },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    );
  }
}