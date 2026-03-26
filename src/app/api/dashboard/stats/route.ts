import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json({
        listings: 0,
        activeAuctions: 0,
        jobs: 0,
        messages: 0,
        transactions: 0,
      });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({
        listings: 0,
        activeAuctions: 0,
        jobs: 0,
        messages: 0,
        transactions: 0,
      });
    }

    const userId = payload.id;

    // Get counts
    const [listings, auctions, jobs, messages, transactions] = await Promise.all([
      db.listing.count({ where: { userId, status: 'ACTIVE' } }),
      db.auction.count({ where: { creatorId: userId, status: 'ACTIVE' } }),
      db.job.count({ where: { userId, status: 'OPEN' } }),
      db.message.count({ where: { receiverId: userId, isRead: false } }),
      db.transaction.count({
        where: {
          OR: [{ buyerId: userId }, { sellerId: userId }],
        },
      }),
    ]);

    return NextResponse.json({
      listings,
      activeAuctions: auctions,
      jobs,
      messages,
      transactions,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
