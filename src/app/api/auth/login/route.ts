import { NextRequest, NextResponse } from 'next/server';
import { verifyCredentials, setAuthCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    if (verifyCredentials(username, password)) {
      const res = NextResponse.json({ success: true, message: 'Authentication successful' });
      return setAuthCookie(res);
    }

    return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
  } catch (error) {
    console.error('API Error /api/auth/login:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
