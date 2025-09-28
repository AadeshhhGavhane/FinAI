'use client';

import { useState } from 'react';
import { Category, TransactionType } from './useFinance';
import { useProfile } from '../contexts/ProfileContext';

export interface CategorySuggestion {
  suggestedType: 'income' | 'expense';
  suggestedCategory: string;
  suggestedDescription?: string;
  suggestedColor?: string;
  suggestedEmoji?: string;
  confidence: number;
  reasoning?: string;
}

export function useAICategory() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useProfile();

  const suggestCategoryForTransaction = async (
    title: string,
    amount: number,
    existingCategories: Category[]
  ): Promise<CategorySuggestion | null> => {
    if (!title.trim()) return null;

    if (!profile.groqApiKey) {
      setError('Please configure your Groq API key in the Profile section');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const categoryNames = existingCategories.map(cat => cat.name);

      const response = await fetch('/api/suggest-category', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          amount,
          existingCategories: categoryNames,
          apiKey: profile.groqApiKey,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI suggestion');
      }

      const data = await response.json();
      return data.suggestion;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get AI category suggestion';
      setError(errorMessage);
      console.error('AI category suggestion error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const findOrCreateCategory = (
    suggestedCategory: string,
    type: TransactionType,
    existingCategories: Category[],
    addCategory: (name: string, type: TransactionType, color?: string) => void
  ): string | null => {
    // First, try to find an exact match
    const exactMatch = existingCategories.find(
      cat => cat.type === type && cat.name.toLowerCase() === suggestedCategory.toLowerCase()
    );
    
    if (exactMatch) {
      return exactMatch.id;
    }

    // Try to find a similar match (case-insensitive partial match)
    const similarMatch = existingCategories.find(
      cat => cat.type === type && cat.name.toLowerCase().includes(suggestedCategory.toLowerCase())
    );
    
    if (similarMatch) {
      return similarMatch.id;
    }

    // If no match found, create a new category
    const colors = [
      '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899',
      '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#14b8a6', '#a855f7'
    ];
    
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    addCategory(suggestedCategory, type, randomColor);
    
    // Return the new category ID (we'll need to get it from the updated categories)
    return null; // The parent component will need to handle this
  };

  return {
    suggestCategoryForTransaction,
    findOrCreateCategory,
    isLoading,
    error,
  };
}
