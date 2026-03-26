import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/mobile/listings - Get all listings for mobile
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = { status: 'ACTIVE' };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (category) {
      where.category = category;
    }

    const listings = await db.listing.findMany({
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

    const total = await db.listing.count({ where });

    return NextResponse.json({
      listings,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + listings.length < total,
      },
    });
  } catch (error) {
    console.error('Mobile listings error:', error);
    return NextResponse.json({ listings: [], pagination: {} });
  }
}
