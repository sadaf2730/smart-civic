import { NextRequest, NextResponse } from 'next/server';
import { classifyComplaintCategory } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const { title, description } = await req.json();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required for classification' },
        { status: 400 }
      );
    }

    const category = await classifyComplaintCategory(title, description);

    return NextResponse.json({ category });
  } catch (error) {
    console.error('API Error in /api/classify:', error);
    return NextResponse.json(
      { error: 'Internal server error while classifying complaint' },
      { status: 500 }
    );
  }
}
