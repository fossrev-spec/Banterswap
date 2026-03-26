import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/mobile/jobs - Get jobs for mobile
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = { status: 'OPEN' };

    if (type) {
      where.type = type;
    }

    if (category) {
      where.category = category;
    }

    const jobs = await db.job.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, location: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.job.count({ where });

    return NextResponse.json({
      jobs,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + jobs.length < total,
      },
    });
  } catch (error) {
    console.error('Mobile jobs error:', error);
    return NextResponse.json({ jobs: [], pagination: {} });
  }
}
