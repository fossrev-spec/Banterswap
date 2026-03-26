import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

// GET /api/deliveries - Get all deliveries
export async function GET(request: NextRequest) {
  try {
    const deliveries = await db.delivery.findMany({
      include: {
        driver: true,
        transaction: {
          include: {
            listing: { select: { title: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(deliveries);
  } catch (error) {
    console.error('Error fetching deliveries:', error);
    return NextResponse.json([]);
  }
}

// POST /api/deliveries - Create a new delivery
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionId, pickupLocation, dropLocation, driverId } = body;

    if (!pickupLocation || !dropLocation || !driverId) {
      return NextResponse.json(
        { error: 'Pickup location, drop location, and driver are required' },
        { status: 400 }
      );
    }

    // Generate QR code for delivery
    const qrCode = `DEL-${uuidv4().split('-')[0].toUpperCase()}`;

    // If no transactionId, create a placeholder transaction
    let txId = transactionId;
    if (!txId) {
      // Create a placeholder transaction
      const tx = await db.transaction.create({
        data: {
          id: uuidv4(),
          buyerId: 'system',
          sellerId: 'system',
          status: 'PENDING',
          updatedAt: new Date(),
        },
      });
      txId = tx.id;
    }

    const delivery = await db.delivery.create({
      data: {
        id: uuidv4(),
        transactionId: txId,
        pickupLocation,
        dropLocation,
        driverId,
        qrCode,
        status: 'PENDING',
        updatedAt: new Date(),
      },
      include: {
        driver: true,
      },
    });

    return NextResponse.json(delivery);
  } catch (error) {
    console.error('Error creating delivery:', error);
    return NextResponse.json(
      { error: 'Failed to create delivery' },
      { status: 500 }
    );
  }
}
