import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';
import { Question } from '@/lib/types';

export async function POST(req: NextRequest) {
  if (!isAuthenticated(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { question }: { question: Question } = body;

    if (!question || !question.key || !question.label || !question.type) {
      return NextResponse.json(
        { error: 'Invalid question object. Key, label, and type are required.' },
        { status: 400 }
      );
    }

    const currentConfig = db.getConfig();
    // Check if key already exists
    if (currentConfig.questions.some((q) => q.key === question.key.trim())) {
      return NextResponse.json(
        { error: `Question key "${question.key}" already exists` },
        { status: 400 }
      );
    }

    const updatedQuestions = [...currentConfig.questions, { ...question, active: true }];
    const newConfig = {
      ...currentConfig,
      questions: updatedQuestions,
    };

    const result = db.updateConfig(
      newConfig,
      'Dale Whitmore',
      `Added new question: "${question.label}" (${question.key})`
    );

    return NextResponse.json({ success: true, config: result });
  } catch (error) {
    console.error('API Error /api/owner/questions:', error);
    return NextResponse.json({ error: 'Failed to add question' }, { status: 500 });
  }
}
