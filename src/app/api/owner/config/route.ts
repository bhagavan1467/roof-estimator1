import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const config = db.getConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error('API Error /api/owner/config:', error);
    return NextResponse.json({ error: 'Failed to fetch config' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { config, description, updated_by } = body;

    if (!config || typeof config !== 'object') {
      return NextResponse.json({ error: 'Valid config object is required' }, { status: 400 });
    }

    const updated = db.updateConfig(
      config,
      updated_by || 'Dale Whitmore',
      description || 'Updated pricing rates and options'
    );

    return NextResponse.json({ success: true, config: updated });
  } catch (error) {
    console.error('API Error PUT /api/owner/config:', error);
    return NextResponse.json({ error: 'Failed to update configuration' }, { status: 500 });
  }
}
