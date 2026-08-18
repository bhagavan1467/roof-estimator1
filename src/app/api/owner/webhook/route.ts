import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { webhook_url } = await req.json();

    if (!webhook_url || !webhook_url.trim().startsWith('http')) {
      return NextResponse.json({ error: 'Valid HTTP/HTTPS Webhook URL required' }, { status: 400 });
    }

    const testPayload = {
      event: 'webhook.test',
      timestamp: new Date().toISOString(),
      message: 'Test notification from Northline Roofing Estimator Panel',
      sample_lead: {
        id: 'ld_test999',
        name: 'Test Customer',
        phone: '+1-614-555-0000',
        email: 'test@example.com',
        estimate_low: 15000,
        estimate_high: 18500,
      },
    };

    const response = await fetch(webhook_url.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload),
    });

    return NextResponse.json({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
    });
  } catch (error: any) {
    console.error('API Error /api/owner/webhook:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to ping webhook URL' },
      { status: 500 }
    );
  }
}
