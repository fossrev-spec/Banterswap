import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '@/lib/auth';

// GET /api/mobile/qr - Get QR codes for mobile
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

    const qrCodes = await db.qRCode.findMany({
      where: {
        OR: [
          { listing: { userId: payload.id } },
          { auction: { creatorId: payload.id } },
          { job: { userId: payload.id } },
        ],
      },
      take: 20,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ qrCodes });
  } catch (error) {
    console.error('Mobile QR error:', error);
    return NextResponse.json({ qrCodes: [] });
  }
}

// POST /api/mobile/qr/generate - Generate QR code from mobile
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
    const { type, referenceId } = body;

    if (!type || !referenceId) {
      return NextResponse.json(
        { error: 'Type and referenceId are required' },
        { status: 400 }
      );
    }

    // Generate QR code
    const code = `${type.charAt(0)}-${uuidv4().split('-')[0].toUpperCase()}`;
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Expires in 24 hours

    const qrCode = await db.qRCode.create({
      data: {
        code,
        type,
        referenceId,
        expiresAt,
      },
    });

    return NextResponse.json({ qrCode });
  } catch (error) {
    console.error('Mobile QR generate error:', error);
    return NextResponse.json(
      { error: 'Failed to generate QR code' },
      { status: 500 }
    );
  }
}
