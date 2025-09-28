import { NextRequest, NextResponse } from 'next/server';
import { suggestCategoryColorAndEmoji } from '../../lib/aiCategoryService';

export async function POST(request: NextRequest) {
  try {
    const { categoryName, categoryType, existingCategories } = await request.json();

    if (!categoryName || !categoryType) {
      return NextResponse.json(
        { error: 'Category name and type are required' },
        { status: 400 }
      );
    }

    const suggestion = await suggestCategoryColorAndEmoji(
      categoryName,
      categoryType,
      existingCategories || []
    );

    if (!suggestion) {
      return NextResponse.json(
        { error: 'Failed to generate suggestion' },
        { status: 500 }
      );
    }

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
