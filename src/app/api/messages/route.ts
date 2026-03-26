import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { randomUUID } from 'crypto';

// GET /api/messages - Get messages between users
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    // Get current user from header or session
    const currentUserId = request.headers.get('x-user-id');
    
    if (!userId || !currentUserId) {
      return NextResponse.json([]);
    }

    const messages = await db.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId, receiverId: userId },
          { senderId: userId, receiverId: currentUserId },
        ],
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });

    return NextResponse.json(messages.map(m => ({
      id: m.id,
      senderId: m.senderId,
      receiverId: m.receiverId,
      content: m.content,
      timestamp: m.createdAt.toISOString(),
      delivered: true,
      isRead: m.isRead,
    })));
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json([]);
  }
}

// POST /api/messages - Save message to database
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { senderId, receiverId, content } = body;

    const message = await db.message.create({
      data: {
        id: randomUUID(),
        senderId,
        receiverId,
        content,
      },
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error('Error saving message:', error);
    return NextResponse.json(
      { error: 'Failed to save message' },
      { status: 500 }
    );
  }
}
