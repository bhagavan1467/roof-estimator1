import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { calculateEstimate } from '@/lib/calculator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { answers } = body;

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Answers object is required' }, { status: 400 });
    }

    const config = db.getConfig();
    const result = calculateEstimate(answers, config);

    return NextResponse.json(result);
  } catch (error) {
    console.error('API Error /api/calculate:', error);
    return NextResponse.json({ error: 'Failed to calculate estimate' }, { status: 500 });
  }
}
