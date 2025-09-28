'use client';

import { Category, Transaction } from '../hooks/useFinance';
import ConfirmDialog from './ConfirmDialog';
import { useToast } from '../contexts/ToastContext';
import { formatINR } from '../utils/format';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onDelete: (id: string) => void;
}

export default function TransactionList({ transactions, categories, onDelete }: TransactionListProps) {
  const categoryMap = new Map(categories.map(c => [c.id, c] as const));
  const { show } = useToast();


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

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-2">No transactions yet</h3>
        <p className="text-gray-500 dark:text-gray-400">
          Add your first transaction to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map(tx => {
        const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;
        return (
          <div key={tx.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] hover:bg-white dark:hover:bg-[var(--background)] transition-colors">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat?.color || '#999' }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2 flex-wrap">
                    <span 
                      className="text-sm font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] leading-tight"
                      title={tx.title}
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        wordBreak: 'break-word'
                      }}
                    >
                      {tx.title}
                    </span>
                    <span className={`text-xs uppercase px-2 py-1 rounded flex-shrink-0 ${
                      tx.type === 'income' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {tx.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {cat && <span>{cat.emoji ? `${cat.emoji} ${cat.name}` : cat.name}</span>}
                    {cat && <span>•</span>}
                    <span>{formatDate(tx.createdAt)}</span>
                  </div>
                  {tx.description && (
                    <p 
                      className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-tight"
                      title={tx.description}
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        wordBreak: 'break-word'
                      }}
                    >
                      {tx.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4 ml-4">
              <div className="text-right">
                <div className={`font-mono text-sm font-semibold ${
                  tx.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toFixed(2)}
                </div>
              </div>
              <ConfirmDialog onConfirm={() => { onDelete(tx.id); show('Transaction deleted', 'success'); }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}


