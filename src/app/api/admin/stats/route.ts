import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/stats - Get admin dashboard statistics
export async function GET(request: NextRequest) {
  try {
    const [
      totalUsers,
      totalListings,
      totalAuctions,
      totalJobs,
      openTickets,
      unresolvedErrors,
      totalTransactions,
      activeDeliveries,
    ] = await Promise.all([
      db.user.count(),
      db.listing.count({ where: { status: 'ACTIVE' } }),
      db.auction.count({ where: { status: 'ACTIVE' } }),
      db.job.count({ where: { status: 'OPEN' } }),
      db.supportTicket.count({ where: { status: 'OPEN' } }),
      db.error.count({ where: { resolved: false } }),
      db.transaction.count(),
      db.delivery.count({ where: { status: { in: ['PENDING', 'PICKED_UP', 'IN_TRANSIT'] } } }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalListings,
      totalAuctions,
      totalJobs,
      openTickets,
      unresolvedErrors,
      totalTransactions,
      activeDeliveries,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
