import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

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
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { error: 'QR code is required' },
        { status: 400 }
      );
    }

    // Find QR code
    const qrRecord = await db.qRCode.findUnique({
      where: { code },
    });

    if (!qrRecord) {
      return NextResponse.json(
        { error: 'Invalid QR code', valid: false },
        { status: 400 }
      );
    }

    // Check if expired
    if (qrRecord.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'QR code has expired', valid: false },
        { status: 400 }
      );
    }

    // Check if already used
    if (qrRecord.usedAt) {
      return NextResponse.json(
        { error: 'QR code has already been used', valid: false },
        { status: 400 }
      );
    }

    // Mark as used
    await db.qRCode.update({
      where: { code },
      data: { usedAt: new Date() },
    });

    // Get reference data based on type
    let referenceData = null;
    switch (qrRecord.type) {
      case 'LISTING':
        referenceData = await db.listing.findUnique({
          where: { id: qrRecord.referenceId },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        });
        break;
      case 'TRANSACTION':
        referenceData = await db.transaction.findUnique({
          where: { id: qrRecord.referenceId },
          include: {
            buyer: { select: { id: true, name: true, email: true } },
            seller: { select: { id: true, name: true, email: true } },
            listing: { select: { id: true, title: true } },
          },
        });
        break;
      case 'DELIVERY':
        referenceData = await db.delivery.findUnique({
          where: { id: qrRecord.referenceId },
          include: {
            transaction: {
              include: {
                listing: { select: { id: true, title: true } },
              },
            },
            driver: { select: { id: true, name: true, phone: true } },
          },
        });
        break;
    }

    return NextResponse.json({
      valid: true,
      message: 'QR code verified successfully',
      qrCode: {
        id: qrRecord.id,
        type: qrRecord.type,
        referenceId: qrRecord.referenceId,
      },
      referenceData,
    });
  } catch (error) {
    console.error('Error verifying QR code:', error);
    return NextResponse.json(
      { error: 'Internal server error', valid: false },
      { status: 500 }
    );
  }
}
