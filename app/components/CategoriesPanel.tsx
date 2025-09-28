'use client';

import { useCategories, TransactionType } from '../hooks/useFinance';
import { useState } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useAICategoryDesign } from '../hooks/useAICategoryDesign';

export default function CategoriesPanel() {
  const { categories, getIncomeCategories, getExpenseCategories, addCategory, addMultipleCategories, updateCategory, deleteCategory } = useCategories();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#ef4444');
  const [emoji, setEmoji] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('expense');
  const { show } = useToast();
  const { suggestCategoryDesign, isLoading, error } = useAICategoryDesign();

  const incomeCategories = getIncomeCategories();
  const expenseCategories = getExpenseCategories();
  const currentCategories = activeTab === 'income' ? incomeCategories : expenseCategories;

  // Default categories for restore functionality
  const defaultIncomeCategories = [
    { name: 'Salary', color: '#10b981', emoji: '💰' },
    { name: 'Freelance', color: '#059669', emoji: '💼' },
    { name: 'Investment', color: '#047857', emoji: '📈' },
    { name: 'Stipend', color: '#10b981', emoji: '🎓' },
    { name: 'Bonus', color: '#059669', emoji: '🎁' },
    { name: 'Rental', color: '#047857', emoji: '🏠' },
    { name: 'Business', color: '#10b981', emoji: '🏢' },
    { name: 'Gift', color: '#059669', emoji: '🎁' },
    { name: 'Refund', color: '#047857', emoji: '↩️' },
    { name: 'Interest', color: '#10b981', emoji: '💹' },
    { name: 'Dividend', color: '#059669', emoji: '📊' },
    { name: 'Pension', color: '#047857', emoji: '👴' },
    { name: 'Scholarship', color: '#10b981', emoji: '🎓' },
    { name: 'Commission', color: '#059669', emoji: '💼' },
    { name: 'Tips', color: '#047857', emoji: '💡' }
  ];

  const defaultExpenseCategories = [
    { name: 'Food', color: '#f59e0b', emoji: '🍕' },
    { name: 'Groceries', color: '#d97706', emoji: '🛒' },
    { name: 'Transport', color: '#6b7280', emoji: '🚗' },
    { name: 'Healthcare', color: '#3b82f6', emoji: '🏥' },
    { name: 'Entertainment', color: '#8b5cf6', emoji: '🎬' },
    { name: 'Shopping', color: '#ec4899', emoji: '🛍️' },
    { name: 'Bills', color: '#ef4444', emoji: '📄' },
    { name: 'Education', color: '#06b6d4', emoji: '📚' },
    { name: 'Travel', color: '#84cc16', emoji: '✈️' },
    { name: 'Personal Care', color: '#f472b6', emoji: '💄' },
    { name: 'Home', color: '#f97316', emoji: '🏠' },
    { name: 'Utilities', color: '#eab308', emoji: '⚡' },
    { name: 'Insurance', color: '#6366f1', emoji: '🛡️' },
    { name: 'Taxes', color: '#dc2626', emoji: '📊' },
    { name: 'Debt', color: '#b91c1c', emoji: '💳' },
    { name: 'Charity', color: '#059669', emoji: '❤️' },
    { name: 'Hobbies', color: '#7c3aed', emoji: '🎨' },
    { name: 'Fitness', color: '#10b981', emoji: '💪' },
    { name: 'Technology', color: '#3b82f6', emoji: '💻' },
    { name: 'Pet', color: '#f59e0b', emoji: '🐕' },
    { name: 'Miscellaneous', color: '#6b7280', emoji: '📦' }
  ];

  // AI suggestion handler
  const handleAISuggest = async () => {
    if (!name.trim()) {
      show('Please enter a category name first', 'error');
      return;
    }

    const existingCategories = currentCategories.map(cat => ({
      name: cat.name,
      color: cat.color || '#999999',
      emoji: cat.emoji
    }));

    const suggestion = await suggestCategoryDesign(name.trim(), type, existingCategories);
    
    if (suggestion && suggestion.confidence > 0.5) {
      setColor(suggestion.suggestedColor);
      setEmoji(suggestion.suggestedEmoji);
      show(`AI suggested: ${suggestion.suggestedEmoji} ${suggestion.suggestedColor}`, 'success');
    } else {
      show('AI could not suggest suitable design', 'error');
    }
  };

  // Restore default categories handler
  const handleRestoreCategories = () => {
    const existingNames = categories.map(cat => cat.name.toLowerCase());
    
    console.log('Existing categories:', categories);
    console.log('Existing names:', existingNames);
    
    const categoriesToAdd: Array<{ name: string; type: TransactionType; color: string; emoji: string }> = [];
    
    // Collect income categories to add
    defaultIncomeCategories.forEach(category => {
      if (!existingNames.includes(category.name.toLowerCase())) {
        categoriesToAdd.push({
          name: category.name,
          type: 'income' as TransactionType,
          color: category.color,
          emoji: category.emoji
        });
      }
    });
    
    // Collect expense categories to add
    defaultExpenseCategories.forEach(category => {
      if (!existingNames.includes(category.name.toLowerCase())) {
        categoriesToAdd.push({
          name: category.name,
          type: 'expense' as TransactionType,
          color: category.color,
          emoji: category.emoji
        });
      }
    });
    
    console.log('Categories to add:', categoriesToAdd.length);
    
    if (categoriesToAdd.length === 0) {
      show('All default categories already exist', 'info');
      return;
    }
    
    // Add all categories in a single batch operation
    addMultipleCategories(categoriesToAdd);
    
    show(`Added ${categoriesToAdd.length} default categories`, 'success');
  };


  return (
    <div className="space-y-6">
      {/* Add Category Form */}
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-6">
        <h3 className="text-lg font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-4">Add Category</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addCategory(name.trim(), type, color, emoji.trim() || undefined);
            setName('');
            setEmoji('');
            show('Category added successfully', 'success');
          }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2">
            <label className={`px-3 py-2 border text-sm cursor-pointer rounded transition-all ${
              type === 'income'
                ? 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900 dark:border-green-400 dark:text-green-200' 
                : 'border-gray-200 dark:border-gray-700 text-[var(--text-primary)] dark:text-[var(--text-primary)] hover:border-green-300 dark:hover:border-green-600'
            }`}> 
              <input type="radio" name="categoryType" value="income" className="hidden" checked={type === 'income'} onChange={() => setType('income')} />Income
            </label>
            <label className={`px-3 py-2 border text-sm cursor-pointer rounded transition-all ${
              type === 'expense'
                ? 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900 dark:border-red-400 dark:text-red-200' 
                : 'border-gray-200 dark:border-gray-700 text-[var(--text-primary)] dark:text-[var(--text-primary)] hover:border-red-300 dark:hover:border-red-600'
            }`}> 
              <input type="radio" name="categoryType" value="expense" className="hidden" checked={type === 'expense'} onChange={() => setType('expense')} />Expense
            </label>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Category name" className="flex-1 px-3 py-2 border border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-sm focus:outline-none" />
            <div className="flex gap-2">
              <input value={emoji} onChange={(e)=>setEmoji(e.target.value)} placeholder="🏥" className="w-16 px-3 py-2 border border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-sm focus:outline-none text-center" />
              <input type="color" value={color} onChange={(e)=>setColor(e.target.value)} className="w-10 h-10 p-1 border border-gray-200 dark:border-[var(--border)]" />
              <button
                type="button"
                onClick={handleAISuggest}
                disabled={isLoading || !name.trim()}
                className="px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? '...' : 'AI'}
              </button>
            </div>
            <button 
              type="submit"
              className="px-6 py-3 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all"
            >
              Add Category
            </button>
          </div>
          
          {error && (
            <div className="text-xs text-red-600 dark:text-red-400">
              AI error: {error}
            </div>
          )}
        </form>
      </div>

      {/* Restore Categories Button */}
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-[var(--text-primary)]">Category Management</h3>
          <button
            onClick={handleRestoreCategories}
            className="px-4 py-2 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all"
          >
            Restore Categories
          </button>
        </div>
      </div>

      {/* Categories Management with Tabs */}
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-6">
        <div className="border-b border-gray-200 dark:border-[var(--border)] mb-4">
          <div className="flex">
            <button
              onClick={() => setActiveTab('income')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'income'
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-[var(--text-muted)] dark:text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]'
              }`}
            >
              Income Categories ({incomeCategories.length})
            </button>
            <button
              onClick={() => setActiveTab('expense')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'expense'
                  ? 'border-red-500 text-red-600 dark:text-red-400'
                  : 'border-transparent text-[var(--text-muted)] dark:text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-[var(--text-primary)]'
              }`}
            >
              Expense Categories ({expenseCategories.length})
            </button>
          </div>
        </div>

        {/* Categories List */}
        {currentCategories.length > 0 ? (
          <ul className="space-y-2">
            {currentCategories.map((c)=> (
              <li key={c.id} className="flex items-center justify-between p-2 border border-gray-200 dark:border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color || '#999' }} />
                  <span className="text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)]">
                    {c.emoji ? `${c.emoji} ${c.name}` : c.name}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const n = prompt('Rename category', c.name);
                      if (n && n.trim()) {
                        updateCategory(c.id, { name: n.trim() });
                        show('Category updated', 'success');
                      }
                    }}
                    className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                  >Edit</button>
                  <button 
                    onClick={() => {
                      deleteCategory(c.id);
                      show('Category deleted', 'success');
                    }} 
                    className="text-xs text-red-600 hover:underline"
                  >Delete</button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[var(--text-muted)] dark:text-[var(--text-muted)]">
            No {activeTab} categories yet
          </p>
        )}
        
      </div>
    </div>
  );
}