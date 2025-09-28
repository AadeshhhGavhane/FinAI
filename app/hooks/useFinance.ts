'use client';

import { useMemo } from 'react';
import { useSessionStorage } from './useSessionStorage';

export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType; // 'income' or 'expense'
  color?: string; // optional accent for Swiss minimal color dots
  emoji?: string; // optional emoji for visual identification
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  title: string;
  description?: string;
  categoryId?: string;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-salary', name: 'Salary', type: 'income', color: '#16a34a', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'cat-freelance', name: 'Freelance', type: 'income', color: '#22c55e', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'cat-investment', name: 'Investment', type: 'income', color: '#10b981', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'cat-rent', name: 'Rent', type: 'expense', color: '#ef4444', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'cat-groceries', name: 'Groceries', type: 'expense', color: '#f59e0b', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'cat-entertainment', name: 'Entertainment', type: 'expense', color: '#3b82f6', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'cat-transport', name: 'Transport', type: 'expense', color: '#8b5cf6', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export function useCategories() {
  const [categories, setCategories] = useSessionStorage<Category[]>('finance:categories', DEFAULT_CATEGORIES);

  const addCategory = (name: string, type: TransactionType, color?: string, emoji?: string): Category => {
    const now = new Date().toISOString();
    const category: Category = { id: crypto.randomUUID(), name: name.trim(), type, color, emoji, createdAt: now, updatedAt: now };
    setCategories(prev => [category, ...prev]);
    return category;
  };

  const addMultipleCategories = (categoriesToAdd: Array<{ name: string; type: TransactionType; color?: string; emoji?: string }>): void => {
    const now = new Date().toISOString();
    const newCategories: Category[] = categoriesToAdd.map(cat => ({
      id: crypto.randomUUID(),
      name: cat.name.trim(),
      type: cat.type,
      color: cat.color,
      emoji: cat.emoji,
      createdAt: now,
      updatedAt: now
    }));
    setCategories(prev => [...newCategories, ...prev]);
  };

  const updateCategory = (id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>) => {
    const now = new Date().toISOString();
    setCategories(prev => prev.map(c => (c.id === id ? { ...c, ...updates, updatedAt: now } : c)));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const getIncomeCategories = () => categories.filter(c => c.type === 'income');
  const getExpenseCategories = () => categories.filter(c => c.type === 'expense');

  return { 
    categories, 
    getIncomeCategories, 
    getExpenseCategories, 
    addCategory, 
    addMultipleCategories,
    updateCategory, 
    deleteCategory 
  };
}

export function useTransactions() {
  const [transactions, setTransactions] = useSessionStorage<Transaction[]>('finance:transactions', []);

  const addTransaction = (data: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const tx: Transaction = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
    setTransactions(prev => [tx, ...prev]);
  };

  const updateTransaction = (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => {
    const now = new Date().toISOString();
    setTransactions(prev => prev.map(t => (t.id === id ? { ...t, ...updates, updatedAt: now } : t)));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const stats = useMemo(() => {
    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return {
      income,
      expense,
      balance: income - expense,
      count: transactions.length,
    };
  }, [transactions]);

  return { transactions, addTransaction, updateTransaction, deleteTransaction, stats };
}


