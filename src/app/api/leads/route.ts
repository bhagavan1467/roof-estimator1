import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { calculateEstimate } from '@/lib/calculator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, answers } = body;

    if (!name || !phone || !email || !answers) {
      return NextResponse.json({ error: 'Name, phone, email, and answers are required' }, { status: 400 });
    }

    const config = db.getConfig();
    const estimate = calculateEstimate(answers, config);

    const lead = db.addLead({
      config_version: config.config_version,
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      answers,
      estimate_low: estimate.estimate_low,
      estimate_high: estimate.estimate_high,
    });

    // Outbound Webhook Trigger (Stretch Goal #3)
    if (config.webhook_url && config.webhook_url.trim().startsWith('http')) {
      try {
        fetch(config.webhook_url.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'lead.created', lead, estimate }),
        }).catch((err) => console.error('Webhook notification error (async non-blocking):', err));
      } catch (err) {
        console.error('Failed to dispatch outbound webhook:', err);
      }
    }

    return NextResponse.json({ success: true, lead, estimate });
  } catch (error) {
    console.error('API Error /api/leads:', error);
    return NextResponse.json({ error: 'Failed to record lead' }, { status: 500 });
  }
}
