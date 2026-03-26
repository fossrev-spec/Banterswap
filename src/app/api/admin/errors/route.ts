import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/errors - Get error logs
export async function GET(request: NextRequest) {
  try {
    const errors = await db.error.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(errors);
  } catch (error) {
    console.error('Error fetching errors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch errors' },
      { status: 500 }
    );
  }
}
