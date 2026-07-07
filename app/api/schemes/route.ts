import { NextRequest, NextResponse } from 'next/server';
import { getGeminiSchemeRecommendations } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const profile = await req.json();

    // Basic validation
    if (!profile || typeof profile.age !== 'number') {
      return NextResponse.json(
        { error: 'Invalid profile data. Age is required.' },
        { status: 400 }
      );
    }

    const schemesJsonString = await getGeminiSchemeRecommendations(profile);
    
    try {
      const schemesList = JSON.parse(schemesJsonString);
      return NextResponse.json({ schemes: schemesList });
    } catch (_parseError) {
      console.error('Failed to parse scheme recommendation JSON:', schemesJsonString);
      // Fallback in case of json parsing errors on Gemini response
      return NextResponse.json({
        schemes: [
          {
            name: "National Portal of India",
            benefits: "Provides single-window access to information and services by the Indian Government.",
            eligibility: "All Indian citizens",
            documents: "Aadhaar Card, Identity proofs",
            advice: "Visit the official portal at india.gov.in and search by department/category."
          }
        ]
      });
    }
  } catch (error) {
    console.error('API Error in /api/schemes:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing scheme recommendations' },
      { status: 500 }
    );
  }
}
