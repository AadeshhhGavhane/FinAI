import { NextRequest, NextResponse } from 'next/server';
import { suggestCategory } from '../../lib/aiCategoryService';

export async function POST(request: NextRequest) {
  try {
    const { title, amount, existingCategories, apiKey } = await request.json();

    if (!title || amount === undefined) {
      return NextResponse.json(
        { error: 'Title and amount are required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required. Please configure your profile.' },
        { status: 400 }
      );
    }

    const suggestion = await suggestCategory(
      title,
      amount,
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
