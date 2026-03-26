import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { db } from '@/lib/db';
import { randomUUID } from 'crypto';

// POST /api/admin/create - Create new admin
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check if admin already exists
    const existingAdmin = await db.admin.findUnique({
      where: { email },
    });

    if (existingAdmin) {
      return NextResponse.json(
        { error: 'Admin with this email already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const admin = await db.admin.create({
      data: {
        id: randomUUID(),
        email,
        password: hashedPassword,
        name: name || null,
        role: role || 'SUPPORT',
        securityQuestion1: 'What is your mother\'s maiden name?',
        securityAnswer1: 'eunice',
        securityQuestion2: 'Who is your first crush?',
        securityAnswer2: 'inyene',
      },
    });

    return NextResponse.json({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    return NextResponse.json(
      { error: 'Failed to create admin' },
      { status: 500 }
    );
  }
}
