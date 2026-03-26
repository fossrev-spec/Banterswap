import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, referenceId, expiresInHours = 24 } = body;

    if (!type || !referenceId) {
      return NextResponse.json(
        { error: 'Type and referenceId are required' },
        { status: 400 }
      );
    }

    // Validate type
    const validTypes = ['LISTING', 'TRANSACTION', 'DELIVERY'];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: 'Invalid QR code type' },
        { status: 400 }
      );
    }

    // Generate unique code
    const code = uuidv4();
    const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

    // Create QR code record
    const qrRecord = await db.qRCode.create({
      data: {
        id: uuidv4(),
        code,
        type,
        referenceId,
        expiresAt,
      },
    });

    // Generate QR code image as data URL
    const qrDataUrl = await QRCode.toDataURL(code, {
      width: 300,
      margin: 2,
      color: {
        dark: '#581c87', // Primary color
        light: '#ffffff',
      },
    });

    return NextResponse.json({
      message: 'QR code generated successfully',
      qrCode: {
        id: qrRecord.id,
        code: qrRecord.code,
        type: qrRecord.type,
        referenceId: qrRecord.referenceId,
        expiresAt: qrRecord.expiresAt,
        dataUrl: qrDataUrl,
      },
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
