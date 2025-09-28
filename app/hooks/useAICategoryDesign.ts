'use client';

import { useState } from 'react';

export interface CategoryColorEmojiSuggestion {
  suggestedColor: string;
  suggestedEmoji: string;
  confidence: number;
  reasoning?: string;
}

export function useAICategoryDesign() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestCategoryDesign = async (
    categoryName: string,
    categoryType: 'income' | 'expense',
    existingCategories: Array<{ name: string; color: string; emoji?: string }>
  ): Promise<CategoryColorEmojiSuggestion | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/suggest-category-design', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          categoryName,
          categoryType,
          existingCategories,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI suggestion');
      }

      const data = await response.json();
      return data.suggestion;
    } catch (err) {
      console.error('AI Category Design Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to get AI suggestion');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    suggestCategoryDesign,
    isLoading,
    error,
  };
}
