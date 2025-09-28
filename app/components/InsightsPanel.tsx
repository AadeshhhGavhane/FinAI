'use client';

import DashboardStats from './DashboardStats';
import { useTransactions, useCategories } from '../hooks/useFinance';
import { useEffect, useMemo, useState } from 'react';
import { formatINR } from '../utils/format';

export default function InsightsPanel() {
  const { stats, transactions } = useTransactions();
  const { categories } = useCategories();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Calculate expense breakdown by category with proper names
  const categoryMap = new Map(transactions.map(t => {
    if (t.categoryId) {
      // Find category name from the categories array
      const category = categories.find(c => c.id === t.categoryId);
      return [t.categoryId, category?.name || 'Uncategorized'];
    }
    return [t.categoryId, 'Uncategorized'];
  }));

  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const categoryName = categoryMap.get(t.categoryId) || 'Uncategorized';
      acc[categoryName] = (acc[categoryName] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const totalExpenses = Object.values(expenseByCategory).reduce((sum, amount) => sum + amount, 0);

  // Build pie chart gradient with conic-gradient (no lib) – client only to avoid SSR mismatch
  const { gradient, slices } = useMemo(() => {
    const fallbackColors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#06b6d4', '#f97316', '#64748b'];
    let offset = 0;
    const entries = Object.entries(expenseByCategory);
    const sliceData = entries.map(([name, value], idx) => {
      const percent = totalExpenses > 0 ? (value / totalExpenses) * 100 : 0;
      const cat = categories.find(c => c.name === name);
      const color = cat?.color || fallbackColors[idx % fallbackColors.length];
      const start = offset;
      const end = offset + percent;
      offset = end;
      return { name, value, percent, color, start, end };
    });
    const grad = sliceData
      .map(s => `${s.color} ${s.start.toFixed(2)}% ${s.end.toFixed(2)}%`)
      .join(', ');
    return { gradient: `conic-gradient(${grad})`, slices: sliceData };
  }, [expenseByCategory, totalExpenses, categories]);

  return (
    <div className="space-y-6">
      <DashboardStats income={mounted ? stats.income : 0} expense={mounted ? stats.expense : 0} balance={mounted ? stats.balance : 0} />

      {/* Expense Breakdown Pie Chart */}
      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-6">
        <h3 className="text-lg font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-4">Expenses by Category</h3>
        {mounted && totalExpenses > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Donut */}
            <div className="relative mx-auto w-40 h-40 md:w-48 md:h-48 rounded-full" style={{ background: gradient }}>
              <div className="absolute inset-4 md:inset-6 rounded-full bg-[var(--surface)] dark:bg-[var(--surface)] flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xs uppercase text-gray-500 dark:text-gray-400">Total</div>
                  <div className="text-lg font-semibold text-[var(--text-primary)] dark:text-[var(--text-primary)]">{formatINR(totalExpenses)}</div>
                </div>
              </div>
            </div>
            {/* Legend */}
            <div className="space-y-2">
              {slices.map(s => (
                <div key={s.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-block w-3 h-3 rounded" style={{ backgroundColor: s.color }} />
                    <span className="text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)] truncate">
                      {(() => {
                        const cat = categories.find(c => c.name === s.name);
                        return cat?.emoji ? `${cat.emoji} ${s.name}` : s.name;
                      })()}
                    </span>
                  </div>
                  <div className="text-right text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)]">
                    <span className="font-medium">{formatINR(s.value)}</span>
                    <span className="ml-2 text-xs text-[var(--text-muted)] dark:text-[var(--text-muted)]">{s.percent.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-400">No expenses to display</p>
        )}
      </div>
    </div>
  );
}


