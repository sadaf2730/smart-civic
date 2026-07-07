import { NextRequest, NextResponse } from 'next/server';
import { getGeminiChatResponse } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const { prompt, history } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt is required and must be a string' },
        { status: 400 }
      );
    }

    const responseText = await getGeminiChatResponse(prompt, history || []);

    return NextResponse.json({ responseText });
  } catch (error) {
    console.error('API Error in /api/chat:', error);
    return NextResponse.json(
      { error: 'Internal server error while fetching AI response' },
      { status: 500 }
    );
  }
}
