import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

// GET all bids for an auction
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const bids = await db.bid.findMany({
      where: { auctionId: id },
      include: {
        bidder: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ bids });
  } catch (error) {
    console.error('Error fetching bids:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST place a bid
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json();
    const { amount } = body;

    if (!amount) {
      return NextResponse.json(
        { error: 'Bid amount is required' },
        { status: 400 }
      );
    }

    const bidAmount = parseFloat(amount);

    // Get auction
    const auction = await db.auction.findUnique({
      where: { id },
    });

    if (!auction) {
      return NextResponse.json({ error: 'Auction not found' }, { status: 404 });
    }

    if (auction.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Auction is not active' },
        { status: 400 }
      );
    }

    if (new Date() > auction.endTime) {
      return NextResponse.json(
        { error: 'Auction has ended' },
        { status: 400 }
      );
    }

    if (auction.creatorId === payload.id) {
      return NextResponse.json(
        { error: 'You cannot bid on your own auction' },
        { status: 400 }
      );
    }

    if (bidAmount <= auction.currentBid) {
      return NextResponse.json(
        { error: `Bid must be higher than current bid (${auction.currentBid})` },
        { status: 400 }
      );
    }

    // Create bid and update auction
    const [bid] = await db.$transaction([
      db.bid.create({
        data: {
          auctionId: id,
          bidderId: payload.id,
          amount: bidAmount,
        },
        include: {
          bidder: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      db.auction.update({
        where: { id },
        data: { currentBid: bidAmount },
      }),
    ]);

    return NextResponse.json({
      message: 'Bid placed successfully',
      bid,
    });
  } catch (error) {
    console.error('Error placing bid:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
