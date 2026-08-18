import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const config = db.getPublicConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error('API Error /api/config:', error);
    return NextResponse.json({ error: 'Failed to fetch active configuration' }, { status: 500 });
  }
}
