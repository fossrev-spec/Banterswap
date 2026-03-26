import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { randomUUID } from 'crypto';

// GET /api/logistics - Get all logistics companies/drivers
export async function GET(request: NextRequest) {
  try {
    const logistics = await db.logistics.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(logistics);
  } catch (error) {
    console.error('Error fetching logistics:', error);
    return NextResponse.json([]);
  }
}

// POST /api/logistics - Create a new logistics company/driver
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, company, vehicleType } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Name and phone are required' },
        { status: 400 }
      );
    }

    const logistics = await db.logistics.create({
      data: {
        id: randomUUID(),
        name,
        phone,
        company: company || null,
        vehicleType: vehicleType || null,
      },
    });

    return NextResponse.json(logistics);
  } catch (error) {
    console.error('Error creating logistics:', error);
    return NextResponse.json(
      { error: 'Failed to create logistics entry' },
      { status: 500 }
    );
  }
}
