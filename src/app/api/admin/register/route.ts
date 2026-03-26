import { NextRequest, NextResponse } from 'next/server';
import { createAdmin, getAdminByEmail, getAdminCount, generateToken } from '@/lib/auth';
import { cookies } from 'next/headers';

// Compulsory security questions and answers
const SECURITY_QUESTION_1 = "What is your mother's maiden name?";
const SECURITY_ANSWER_1 = "eunice";
const SECURITY_QUESTION_2 = "Who is your first crush?";
const SECURITY_ANSWER_2 = "inyene";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      email, 
      password, 
      name, 
      securityAnswer1, 
      securityAnswer2 
    } = body;

    // Validate input
    if (!email || !password || !securityAnswer1 || !securityAnswer2) {
      return NextResponse.json(
        { error: 'All fields are required including security answers' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Verify security answers
    if (securityAnswer1.toLowerCase() !== SECURITY_ANSWER_1) {
      return NextResponse.json(
        { error: 'Incorrect answer to security question 1' },
        { status: 400 }
      );
    }

    if (securityAnswer2.toLowerCase() !== SECURITY_ANSWER_2) {
      return NextResponse.json(
        { error: 'Incorrect answer to security question 2' },
        { status: 400 }
      );
    }

    // Check if admin already exists
    const existingAdmin = await getAdminByEmail(email);
    if (existingAdmin) {
      return NextResponse.json(
        { error: 'Admin with this email already exists' },
        { status: 400 }
      );
    }

    // Check admin count - only 2 admins can self-register
    const adminCount = await getAdminCount();
    if (adminCount >= 2) {
      return NextResponse.json(
        { error: 'Maximum self-registration limit reached. Please contact a super admin to create your account.' },
        { status: 400 }
      );
    }

    // Determine role - first admin is SUPER_ADMIN
    const role = adminCount === 0 ? 'SUPER_ADMIN' : 'ADMIN';

    // Create admin
    const admin = await createAdmin({
      email,
      password,
      name,
      securityQuestion1: SECURITY_QUESTION_1,
      securityAnswer1: SECURITY_ANSWER_1,
      securityQuestion2: SECURITY_QUESTION_2,
      securityAnswer2: SECURITY_ANSWER_2,
      role: role as 'SUPER_ADMIN' | 'ADMIN' | 'SUPPORT',
    });

    // Generate token
    const token = generateToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: 'admin',
    });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('admin-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return NextResponse.json({
      message: 'Admin registration successful',
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
      token,
    });
  } catch (error) {
    console.error('Admin registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
