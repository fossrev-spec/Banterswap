import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/admin/tickets/[id]/respond - Respond to ticket
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { message } = body;

    // In a real app, this would send an email or notification
    // For now, we'll just update the ticket
    
    const ticket = await db.supportTicket.update({
      where: { id },
      data: {
        status: 'RESOLVED',
      },
    });

    return NextResponse.json(ticket);
  } catch (error) {
    console.error('Error responding to ticket:', error);
    return NextResponse.json(
      { error: 'Failed to respond to ticket' },
      { status: 500 }
    );
  }
}
