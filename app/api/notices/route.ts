import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';  // ✅ FIXED

// GET /api/notices - Fetch all notices
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Filters from query params
    const status = searchParams.get('status');
    const department = searchParams.get('department');
    const category = searchParams.get('category');
    const priority = searchParams.get('priority');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Build filter object
    const where: any = {
      isArchived: false,
    };

    if (status) where.status = status;
    if (department) where.department = department;
    if (category) where.category = category;
    if (priority) where.priority = priority;
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch notices with pagination
    const [notices, total] = await Promise.all([
      prisma.notice.findMany({
        where,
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
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
      }),
      prisma.notice.count({ where }),
    ]);

    return NextResponse.json({
      notices,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching notices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notices' },
      { status: 500 }
    );
  }
}

// POST /api/notices - Create new notice
export async function POST(request: NextRequest) {
  try {
    const session = await auth();  // ✅ FIXED
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      title,
      content,
      category,
      department,
      priority = 'NORMAL',
      targetAudience,
      publishDate,
      expiryDate,
      status = 'DRAFT',
    } = body;

    // Validation
    if (!title || !content || !category || !department) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create notice
    const notice = await prisma.notice.create({
      data: {
        title,
        content,
        excerpt: content.substring(0, 150),
        category,
        department,
        priority,
        status,
        targetAudience,
        publishDate: publishDate ? new Date(publishDate) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        authorId: session.user.id,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE_NOTICE',
        entity: 'Notice',
        entityId: notice.id,
        details: { title, status },
      },
    });

    return NextResponse.json(notice, { status: 201 });
  } catch (error) {
    console.error('Error creating notice:', error);
    return NextResponse.json(
      { error: 'Failed to create notice' },
      { status: 500 }
    );
  }
}