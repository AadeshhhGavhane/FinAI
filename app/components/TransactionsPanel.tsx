'use client';

import { useState } from 'react';
import { Transaction, Category } from '../hooks/useFinance';
import { useToast } from '../contexts/ToastContext';

interface TransactionsPanelProps {
  transactions: Transaction[];
  categories: Category[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => void;
}

export default function TransactionsPanel({ transactions, categories, onDelete, onUpdate }: TransactionsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Transaction>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');
  const { show } = useToast();

  const handleEdit = (transaction: Transaction) => {
    setEditingId(transaction.id);
    setEditForm({
      type: transaction.type,
      amount: transaction.amount,
      title: transaction.title,
      description: transaction.description,
      categoryId: transaction.categoryId
    });
  };

  const handleSaveEdit = () => {
    if (editingId && editForm.title && editForm.amount) {
      onUpdate(editingId, editForm);
      setEditingId(null);
      setEditForm({});
      show('Transaction updated', 'success');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const getCategory = (categoryId?: string) => {
    return categories.find(c => c.id === categoryId);
  };

  const formatAmount = (amount: number, type: Transaction['type']) => {
    return `${type === 'expense' ? '-' : '+'}₹${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    return date.toLocaleDateString();
  };

  // Get filtered categories based on selected type
  const filteredCategories = selectedType 
    ? categories.filter(category => category.type === selectedType)
    : categories;

  // Clear category selection when type changes
  const handleTypeChange = (newType: string) => {
    setSelectedType(newType);
    // Clear category selection if it doesn't match the new type
    if (selectedCategoryId) {
      const currentCategory = categories.find(c => c.id === selectedCategoryId);
      if (currentCategory && currentCategory.type !== newType) {
        setSelectedCategoryId('');
      }
    }
  };

  // Filter transactions based on search query, category, and type
  const filteredTransactions = transactions.filter(transaction => {
    const category = getCategory(transaction.categoryId);
    
    // Apply search filter
    const searchMatch = !searchQuery.trim() || (() => {
      const query = searchQuery.toLowerCase();
      return (
        transaction.title.toLowerCase().includes(query) ||
        transaction.description?.toLowerCase().includes(query) ||
        category?.name.toLowerCase().includes(query) ||
        transaction.amount.toString().includes(query)
      );
    })();
    
    // Apply category filter
    const categoryMatch = !selectedCategoryId || transaction.categoryId === selectedCategoryId;
    
    // Apply type filter
    const typeMatch = !selectedType || transaction.type === selectedType;
    
    return searchMatch && categoryMatch && typeMatch;
  });

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No transactions yet</h3>
        <p className="text-sm text-[var(--text-muted)]">Add your first transaction to get started</p>
      </div>
    );
  }

  if (filteredTransactions.length === 0 && (searchQuery.trim() || selectedCategoryId || selectedType)) {
    return (
      <div className="space-y-4">
        {/* Sticky Header and Filters */}
        <div className="sticky top-0 z-10 bg-white dark:bg-[var(--background)] pb-4 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-[var(--text-primary)]">All Transactions</h3>
            <span className="text-sm text-[var(--text-muted)]">
              {searchQuery.trim() || selectedCategoryId || selectedType ? `${filteredTransactions.length} of ${transactions.length}` : transactions.length} transactions
            </span>
          </div>

          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search transactions..."
              className="w-full px-4 py-3 pl-10 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Filter Row */}
          <div className="flex gap-4">
            {/* Type Filter */}
            <div className="relative flex-1">
              <select
                value={selectedType}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="w-full px-4 py-3 pr-8 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded appearance-none cursor-pointer"
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Category Filter */}
            <div className="relative flex-1">
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full px-4 py-3 pr-8 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded appearance-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {filteredCategories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.emoji ? `${category.emoji} ${category.name}` : category.name}
                  </option>
                ))}
              </select>
              <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No results found</h3>
          <p className="text-sm text-[var(--text-muted)]">Try adjusting your search or filter criteria</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sticky Header and Filters */}
      <div className="sticky top-0 z-10 bg-white dark:bg-[var(--background)] pb-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-[var(--text-primary)]">All Transactions</h3>
          <span className="text-sm text-[var(--text-muted)]">
            {searchQuery.trim() || selectedCategoryId || selectedType ? `${filteredTransactions.length} of ${transactions.length}` : transactions.length} transactions
          </span>
        </div>

        {/* Search Box */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions..."
            className="w-full px-4 py-3 pl-10 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded"
          />
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Filter Row */}
        <div className="flex gap-4">
          {/* Type Filter */}
          <div className="relative flex-1">
            <select
              value={selectedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full px-4 py-3 pr-8 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded appearance-none cursor-pointer"
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Category Filter */}
          <div className="relative flex-1">
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full px-4 py-3 pr-8 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded appearance-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {filteredCategories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.emoji ? `${category.emoji} ${category.name}` : category.name}
                </option>
              ))}
            </select>
            <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredTransactions.map((transaction) => {
          const category = getCategory(transaction.categoryId);
          
          if (editingId === transaction.id) {
            return (
              <div key={transaction.id} className="p-6 border-2 border-[var(--primary)] bg-white dark:bg-[var(--surface)] rounded">
                <div className="space-y-4">
                  <h4 className="text-base font-medium text-[var(--text-primary)] mb-4">Edit Transaction</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <label className={`px-4 py-2 text-sm font-medium cursor-pointer rounded border-2 transition-all ${
                        editForm.type === 'income'
                          ? 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900 dark:border-green-400 dark:text-green-200'
                          : 'border-gray-200 dark:border-gray-700 text-[var(--text-primary)] hover:border-green-300 dark:hover:border-green-600'
                      }`}>
                        <input 
                          type="radio" 
                          name={`edit-type-${transaction.id}`} 
                          value="income" 
                          className="hidden" 
                          checked={editForm.type === 'income'} 
                          onChange={() => setEditForm(prev => ({ ...prev, type: 'income' }))} 
                        />Income
                      </label>
                      <label className={`px-4 py-2 text-sm font-medium cursor-pointer rounded border-2 transition-all ${
                        editForm.type === 'expense'
                          ? 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900 dark:border-red-400 dark:text-red-200'
                          : 'border-gray-200 dark:border-gray-700 text-[var(--text-primary)] hover:border-red-300 dark:hover:border-red-600'
                      }`}>
                        <input 
                          type="radio" 
                          name={`edit-type-${transaction.id}`} 
                          value="expense" 
                          className="hidden" 
                          checked={editForm.type === 'expense'} 
                          onChange={() => setEditForm(prev => ({ ...prev, type: 'expense' }))} 
                        />Expense
                      </label>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={editForm.amount || ''}
                      onChange={(e) => setEditForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                      className="px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded"
                      placeholder="Amount"
                    />
                  </div>
                  
                  <input
                    value={editForm.title || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded"
                    placeholder="Title"
                  />
                  
                  <textarea
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded resize-none"
                    placeholder="Description (optional)"
                    rows={3}
                  />
                  
                  <select
                    value={editForm.categoryId || ''}
                    onChange={(e) => setEditForm(prev => ({ ...prev, categoryId: e.target.value || undefined }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] text-sm focus:outline-none rounded"
                  >
                    <option value="">No category</option>
                    {categories.filter(c => c.type === editForm.type).map(c => (
                      <option key={c.id} value={c.id}>
                        {c.emoji ? `${c.emoji} ${c.name}` : c.name}
                      </option>
                    ))}
                  </select>
                  
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      onClick={handleCancelEdit}
                      className="px-6 py-3 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="px-6 py-3 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={transaction.id} className="p-4 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] rounded">
              {/* Header Row: Title, Type, Amount */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <h4 className="text-base font-medium text-[var(--text-primary)]">{transaction.title}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    transaction.type === 'income'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {transaction.type.toUpperCase()}
                  </span>
                </div>
                
                <span className={`text-lg font-semibold ${
                  transaction.type === 'income' 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`}>
                  {formatAmount(transaction.amount, transaction.type)}
                </span>
              </div>
              
              {/* Category and Date Row */}
              <div className="flex items-center gap-2 text-sm text-[var(--text-muted)] mb-3">
                {category && (
                  <>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color || '#999' }} />
                    <span>{category.emoji ? `${category.emoji} ${category.name}` : category.name}</span>
                    <span>•</span>
                  </>
                )}
                <span>{formatDate(transaction.createdAt)}</span>
              </div>
              
              {/* Description Row */}
              {transaction.description && (
                <p className="text-sm text-[var(--text-muted)] mb-3 leading-relaxed">{transaction.description}</p>
              )}
              
              {/* Actions Row */}
              <div className="flex justify-end gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => handleEdit(transaction)}
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(transaction.id)}
                  className="text-sm font-medium text-red-600 hover:text-red-800 dark:hover:text-red-400 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
