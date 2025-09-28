'use client';

import { useState, useEffect } from 'react';
import { Category, TransactionType } from '../hooks/useFinance';
import { useToast } from '../contexts/ToastContext';
import { useAICategory, CategorySuggestion } from '../hooks/useAICategory';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { useProfile } from '../contexts/ProfileContext';

interface TransactionFormProps {
  categories: Category[];
  onAdd: (payload: { type: TransactionType; amount: number; title: string; description?: string; categoryId?: string; }) => void;
  onAddCategory: (name: string, type: TransactionType, color?: string, emoji?: string) => Category;
}

export default function TransactionForm({ categories, onAdd, onAddCategory }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
  const { show } = useToast();
  const { suggestCategoryForTransaction, isLoading, error } = useAICategory();
  const { isRecording, isTranscribing, error: sttError, startRecording, stopRecording } = useSpeechToText();
  const { profile } = useProfile();

  // Speech-to-Text functionality
  const handleVoiceInput = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    try {
      const result = await startRecording();
      if (result) {
        await parseAndFillSpokenTransaction(result.text);
      }
    } catch (err) {
      console.error('Voice input error:', err);
      show('Voice input failed', 'error');
    }
  };

  const parseAndFillSpokenTransaction = async (spokenText: string) => {
    try {
      const categoryNames = categories.map(cat => cat.name);
      
      const response = await fetch('/api/parse-spoken-transaction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          spokenText,
          existingCategories: categoryNames,
          apiKey: profile.groqApiKey,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to parse spoken transaction');
      }

      const data = await response.json();
      const suggestion = data.suggestion;

      if (suggestion && suggestion.confidence > 0.5) {
        // Auto-fill everything from spoken text
        setType(suggestion.suggestedType);
        setTitle(suggestion.title || ''); // Use the suggested title
        setAmount(suggestion.amount ? suggestion.amount.toString() : ''); // Set the extracted amount
        setDescription(suggestion.suggestedDescription || '');
        
        // Try to find existing category
        const existingCategory = categories.find(
          cat => cat.type === suggestion.suggestedType && cat.name.toLowerCase() === suggestion.suggestedCategory.toLowerCase()
        );
        
        if (existingCategory) {
          setCategoryId(existingCategory.id);
        } else {
          // Create new category with AI-suggested color and emoji
          const newCategory = onAddCategory(
            suggestion.suggestedCategory, 
            suggestion.suggestedType,
            suggestion.suggestedColor,
            suggestion.suggestedEmoji
          );
          setCategoryId(newCategory.id);
        }
        
        show(`Voice: ${suggestion.suggestedType} - ${suggestion.suggestedCategory}`, 'success');
      } else {
        show('Could not understand the spoken transaction', 'error');
      }
    } catch (err) {
      console.error('Parse spoken transaction error:', err);
      show('Failed to parse spoken transaction', 'error');
    }
  };

  // AI Suggest button functionality - auto-fill everything
  const handleAISuggest = async () => {
    if (!title.trim() || !amount) {
      show('Please enter title and amount first', 'error');
      return;
    }

    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) {
      show('Please enter a valid amount', 'error');
      return;
    }

    const suggestion = await suggestCategoryForTransaction(
      title.trim(),
      parsed,
      categories
    );

    if (suggestion && suggestion.confidence > 0.5) {
      // Auto-fill everything directly
      setType(suggestion.suggestedType);
      
      if (suggestion.suggestedDescription) {
        setDescription(suggestion.suggestedDescription);
      }
      
      // Try to find existing category
      const existingCategory = categories.find(
        cat => cat.type === suggestion.suggestedType && cat.name.toLowerCase() === suggestion.suggestedCategory.toLowerCase()
      );
      
      if (existingCategory) {
        setCategoryId(existingCategory.id);
      } else {
        // Create new category with AI-suggested color and emoji
        const newCategory = onAddCategory(
          suggestion.suggestedCategory, 
          suggestion.suggestedType,
          suggestion.suggestedColor,
          suggestion.suggestedEmoji
        );
        setCategoryId(newCategory.id);
      }
      
      show(`AI filled: ${suggestion.suggestedType} - ${suggestion.suggestedCategory}`, 'success');
    } else {
      show('AI could not suggest suitable details', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!title.trim() || isNaN(parsed) || parsed <= 0) return;

    onAdd({ type, amount: parsed, title: title.trim(), description: description.trim() || undefined, categoryId });
    show('Transaction added', 'success');

    // Reset form
    setAmount('');
    setTitle('');
    setDescription('');
    setCategoryId(undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Transaction Type Row with Mic and AI buttons */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <label className={`px-4 py-2 text-sm font-medium cursor-pointer rounded transition-all ${
            type==='income'
              ? 'bg-green-100 border-2 border-green-500 text-green-700 dark:bg-green-900 dark:border-green-400 dark:text-green-200' 
              : 'border-2 border-gray-200 dark:border-gray-700 text-[var(--text-primary)] dark:text-[var(--text-primary)] hover:border-green-300 dark:hover:border-green-600'
          }`}> 
            <input type="radio" name="type" value="income" className="hidden" checked={type==='income'} onChange={() => { setType('income'); setCategoryId(undefined); }} />Income
          </label>
          <label className={`px-4 py-2 text-sm font-medium cursor-pointer rounded transition-all ${
            type==='expense'
              ? 'bg-red-100 border-2 border-red-500 text-red-700 dark:bg-red-900 dark:border-red-400 dark:text-red-200' 
              : 'border-2 border-gray-200 dark:border-gray-700 text-[var(--text-primary)] dark:text-[var(--text-primary)] hover:border-red-300 dark:hover:border-red-600'
          }`}> 
            <input type="radio" name="type" value="expense" className="hidden" checked={type==='expense'} onChange={() => { setType('expense'); setCategoryId(undefined); }} />Expense
          </label>
        </div>
        
        <div className="flex-1" />
        
        <button
          type="button"
          onClick={handleVoiceInput}
          disabled={isTranscribing}
          className={`w-10 h-10 flex items-center justify-center text-sm font-medium border-2 transition-all ${
            isRecording 
              ? 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900 dark:border-red-400 dark:text-red-200' 
              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-400 dark:hover:border-gray-500'
          } disabled:opacity-50 disabled:cursor-not-allowed rounded`}
        >
          {isTranscribing ? '...' : isRecording ? '⏹️' : '🎤'}
        </button>
        
        <button
          type="button"
          onClick={handleAISuggest}
          disabled={isLoading || !title.trim() || !amount}
          className="w-10 h-10 flex items-center justify-center text-sm font-bold border-2 border-gray-200 dark:border-gray-700 text-black dark:text-white hover:border-gray-400 dark:hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded bg-white dark:bg-gray-800"
        >
          {isLoading ? '...' : 'AI'}
        </button>
      </div>

      {/* Amount and Title Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input 
          type="number" 
          step="0.01" 
          min="0" 
          value={amount} 
          onChange={e=>setAmount(e.target.value)} 
          placeholder="Amount" 
          className="px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm focus:outline-none rounded" 
        />
        <input 
          value={title} 
          onChange={e=>setTitle(e.target.value)} 
          placeholder="Title" 
          className="px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm focus:outline-none rounded" 
        />
      </div>

      {/* Description */}
      <textarea 
        value={description} 
        onChange={e=>setDescription(e.target.value)} 
        placeholder="Description (optional)" 
        rows={3}
        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm focus:outline-none rounded resize-none" 
      />

      {/* Category */}
      <select 
        value={categoryId || ''} 
        onChange={e=>setCategoryId(e.target.value || undefined)} 
        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm focus:outline-none rounded"
      >
        <option value="">No category</option>
        {categories.filter(c => c.type === type).map(c => (
          <option key={c.id} value={c.id}>
            {c.emoji ? `${c.emoji} ${c.name}` : c.name}
          </option>
        ))}
      </select>

      {/* Error Messages */}
      {(error || sttError) && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded">
          {error ? `AI error: ${error}` : `Voice error: ${sttError}`}
        </div>
      )}

      {/* Submit Button */}
      <div className="pt-2">
        <button 
          type="submit"
          className="w-full px-6 py-3 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all"
        >
          Add Transaction
        </button>
      </div>
    </form>
  );
}


