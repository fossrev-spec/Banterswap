import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/analytics - Get analytics data
export async function GET(request: NextRequest) {
  try {
    // Get page visits from analytics table
    const analytics = await db.analytics.findMany({
      select: { page: true },
    });

    // Count page visits
    const pageVisitsMap = new Map<string, number>();
    analytics.forEach((a) => {
      const count = pageVisitsMap.get(a.page) || 0;
      pageVisitsMap.set(a.page, count + 1);
    });

    const pageVisits = Array.from(pageVisitsMap.entries())
      .map(([page, count]) => ({ page, count }))
      .sort((a, b) => b.count - a.count);

    // Get user growth (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const users = await db.user.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    });

    const userGrowthMap = new Map<string, number>();
    users.forEach((u) => {
      const date = u.createdAt.toISOString().split('T')[0];
      const count = userGrowthMap.get(date) || 0;
      userGrowthMap.set(date, count + 1);
    });

    const userGrowth = Array.from(userGrowthMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Get category distribution
    const listings = await db.listing.findMany({
      select: { category: true },
    });

    const categoryMap = new Map<string, number>();
    listings.forEach((l) => {
      const count = categoryMap.get(l.category) || 0;
      categoryMap.set(l.category, count + 1);
    });

    const categoryDistribution = Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // Get transaction volume (last 7 days)
    const transactions = await db.transaction.findMany({
      where: { 
        createdAt: { gte: sevenDaysAgo },
        status: 'COMPLETED',
      },
      select: { createdAt: true },
    });

    const transactionMap = new Map<string, number>();
    transactions.forEach((t) => {
      const date = t.createdAt.toISOString().split('T')[0];
      const count = transactionMap.get(date) || 0;
      transactionMap.set(date, count + 1);
    });

    const transactionVolume = Array.from(transactionMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Get totals
    const [totalUsers, totalListings, totalAuctions, totalJobs] = await Promise.all([
      db.user.count(),
      db.listing.count(),
      db.auction.count(),
      db.job.count(),
    ]);

    // Get QR stats
    const qrCodes = await db.qRCode.findMany();
    const qrScans = qrCodes.filter(q => q.usedAt).length;
    const deliveries = await db.delivery.findMany({ where: { manualAuthUsed: true } });
    const qrFailures = deliveries.length;

    return NextResponse.json({
      pageVisits,
      userGrowth,
      categoryDistribution,
      transactionVolume,
      totalUsers,
      totalListings,
      totalAuctions,
      totalJobs,
      qrScans,
      qrFailures,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
