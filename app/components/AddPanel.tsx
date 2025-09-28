'use client';

import TransactionForm from './TransactionForm';
import TransactionList from './TransactionList';
import { useCategories, useTransactions } from '../hooks/useFinance';

export default function AddPanel() {
  const { categories, addCategory } = useCategories();
  const { addTransaction } = useTransactions();

  return (
    <div className="space-y-6">
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-6">
        <h3 className="text-lg font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-4">Add Transaction</h3>
        <TransactionForm categories={categories} onAdd={(p)=>addTransaction(p)} onAddCategory={addCategory} />
      </div>
    </div>
  );
}


