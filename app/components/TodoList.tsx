'use client';

import { useState } from 'react';
import { Todo } from '../hooks/useSessionStorage';
import TodoItem from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onUpdate: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

type Filter = 'all' | 'active' | 'completed';

export default function TodoList({ todos, onToggle, onUpdate, onDelete }: TodoListProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const filteredTodos = todos.filter(todo => {
    switch (filter) {
      case 'active':
        return !todo.completed;
      case 'completed':
        return todo.completed;
      default:
        return true;
    }
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(todo => todo.completed).length,
    remaining: todos.filter(todo => !todo.completed).length,
  };

  if (todos.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          No todos yet
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Add your first todo to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {[
          { key: 'all', label: 'All', count: stats.total },
          { key: 'active', label: 'Active', count: stats.remaining },
          { key: 'completed', label: 'Completed', count: stats.completed },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key as Filter)}
            className={`px-3 sm:px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200 focus:outline-none focus:border-red-500 focus:text-red-600 dark:focus:text-red-400 whitespace-nowrap ${
              filter === key
                ? 'border-red-500 text-red-600 dark:text-red-400'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {/* Todo Items */}
      <div className="space-y-2">
        {filteredTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Stats Footer */}
      {todos.length > 0 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700 gap-2 sm:gap-0">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {stats.remaining} of {stats.total} remaining
          </div>
          {stats.completed > 0 && (
            <button
              onClick={() => {
                const completedTodos = todos.filter(todo => todo.completed);
                completedTodos.forEach(todo => onDelete(todo.id));
              }}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors duration-200 focus:outline-none focus:text-red-600 dark:focus:text-red-400 rounded px-2 py-1"
            >
              Clear completed
            </button>
          )}
        </div>
      )}
    </div>
  );
}
