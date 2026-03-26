import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/support-team - Get all support team members
export async function GET(request: NextRequest) {
  try {
    const team = await db.admin.findMany({
      where: {
        role: { in: ['ADMIN', 'SUPPORT'] },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(team);
  } catch (error) {
    console.error('Error fetching support team:', error);
    return NextResponse.json(
      { error: 'Failed to fetch support team' },
      { status: 500 }
    );
  }
}
