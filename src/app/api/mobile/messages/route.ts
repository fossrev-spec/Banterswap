import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET /api/mobile/messages - Get messages for mobile
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const partnerId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '50');

    let messages;
    if (partnerId) {
      messages = await db.message.findMany({
        where: {
          OR: [
            { senderId: payload.id, receiverId: partnerId },
            { senderId: partnerId, receiverId: payload.id },
          ],
        },
        orderBy: { createdAt: 'asc' },
        take: limit,
      });
    } else {
      // Get all conversations
      messages = await db.message.findMany({
        where: {
          OR: [
            { senderId: payload.id },
            { receiverId: payload.id },
          ],
        },
        include: {
          sender: { select: { id: true, name: true, avatar: true } },
          receiver: { select: { id: true, name: true, avatar: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });
    }

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Mobile messages error:', error);
    return NextResponse.json({ messages: [] });
  }
}

// POST /api/mobile/messages - Send message from mobile
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { receiverId, content } = body;

    if (!receiverId || !content) {
      return NextResponse.json(
        { error: 'Receiver and content are required' },
        { status: 400 }
      );
    }

    const message = await db.message.create({
      data: {
        senderId: payload.id,
        receiverId,
        content,
      },
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Mobile send message error:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
