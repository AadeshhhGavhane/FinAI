'use client';

import { formatINR } from '../utils/format';

interface DashboardStatsProps {
  income: number;
  expense: number;
  balance: number;
}

export default function DashboardStats({ income, expense, balance }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-5">
        <p className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-1">Income</p>
        <p className="text-3xl font-semibold text-green-600 font-mono">{formatINR(income)}</p>
      </div>
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-5">
        <p className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-1">Expense</p>
        <p className="text-3xl font-semibold text-red-600 font-mono">{formatINR(expense)}</p>
      </div>
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-5">
        <p className="text-xs uppercase text-gray-500 dark:text-gray-400 mb-1">Balance</p>
        <p className="text-4xl font-bold text-[var(--text-primary)] dark:text-[var(--text-primary)] font-mono">{formatINR(balance)}</p>
      </div>
    </div>
  );
}


