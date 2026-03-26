import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/mobile/auctions - Get auctions for mobile
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'ACTIVE';
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    const auctions = await db.auction.findMany({
      where: { status },
      include: {
        creator: {
          select: { id: true, name: true, avatar: true },
        },
        bids: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            bidder: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await db.auction.count({ where: { status } });

    return NextResponse.json({
      auctions,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + auctions.length < total,
      },
    });
  } catch (error) {
    console.error('Mobile auctions error:', error);
    return NextResponse.json({ auctions: [], pagination: {} });
  }
}
