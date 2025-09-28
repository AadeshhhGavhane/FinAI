import { NextRequest, NextResponse } from 'next/server';
import { parseSpokenTransaction } from '../../lib/aiCategoryService';

export async function POST(request: NextRequest) {
  try {
    const { spokenText, existingCategories, apiKey } = await request.json();

    if (!spokenText) {
      return NextResponse.json(
        { error: 'Spoken text is required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required. Please configure your profile.' },
        { status: 400 }
      );
    }

    const suggestion = await parseSpokenTransaction(
      spokenText,
      existingCategories || [],
      apiKey
    );

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

