import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';

export async function GET(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const leads = db.getLeads();
    
    // Convert leads to CSV format
    const headers = ['Lead ID', 'Captured At', 'Config Version', 'Name', 'Phone', 'Email', 'Estimate Low ($)', 'Estimate High ($)', 'Survey Answers'];
    
    const rows = leads.map((lead) => {
      const answersStr = JSON.stringify(lead.answers).replace(/"/g, '""');
      return [
        `"${lead.id}"`,
        `"${lead.captured_at}"`,
        lead.config_version,
        `"${lead.name.replace(/"/g, '""')}"`,
        `"${lead.phone.replace(/"/g, '""')}"`,
        `"${lead.email.replace(/"/g, '""')}"`,
        lead.estimate_low,
        lead.estimate_high,
        `"${answersStr}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="leads_export_${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    console.error('API Error /api/owner/export-csv:', error);
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 });
  }
}
