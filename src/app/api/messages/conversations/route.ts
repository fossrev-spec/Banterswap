import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/messages/conversations - Get user's conversations
export async function GET(request: NextRequest) {
  try {
    // Get all users with messages (mock current user for now)
    const currentUserId = request.headers.get('x-user-id') || 'demo-user';
    
    // Get unique conversations
    const messages = await db.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId },
          { receiverId: currentUserId },
        ],
      },
      include: {
        sender: { select: { id: true, name: true, email: true, avatar: true } },
        receiver: { select: { id: true, name: true, email: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group by conversation partner
    const conversationsMap = new Map();
    
    messages.forEach((msg) => {
      const partnerId = msg.senderId === currentUserId ? msg.receiverId : msg.senderId;
      const partner = msg.senderId === currentUserId ? msg.receiver : msg.sender;
      
      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          userId: partnerId,
          userName: partner.name,
          userEmail: partner.email,
          userAvatar: partner.avatar,
          lastMessage: msg.content,
          timestamp: msg.createdAt.toISOString(),
          unread: 0,
        });
      }
    });

    return NextResponse.json(Array.from(conversationsMap.values()));
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json([]);
  }
}
