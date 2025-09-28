'use client';

import { useTodos } from '../hooks/useSessionStorage';
import AddTodoForm from './AddTodoForm';
import TodoList from './TodoList';
import ThemeToggle from './ThemeToggle';

export default function TodoApp() {
  const { todos, addTodo, updateTodo, deleteTodo, toggleTodo, stats } = useTodos();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-4 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="relative text-center mb-6 sm:mb-8">
          <div className="absolute top-0 right-0">
            <ThemeToggle />
          </div>
          <h1 className="text-3xl sm:text-4xl font-light text-gray-900 dark:text-gray-100 mb-2 tracking-tight">
            Todo
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-normal">
            Simple task management with Swiss design principles
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700">
          {/* Add Todo Form */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <AddTodoForm onAdd={addTodo} />
          </div>

          {/* Todo List */}
          <div className="p-4 sm:p-6">
            <TodoList
              todos={todos}
              onToggle={toggleTodo}
              onUpdate={(id, text) => updateTodo(id, { text })}
              onDelete={deleteTodo}
            />
          </div>
        </div>

        {/* Footer Stats */}
        {todos.length > 0 && (
          <div className="mt-4 sm:mt-6 text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <span>{stats.total} total</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                <span>{stats.remaining} remaining</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>{stats.completed} completed</span>
              </div>
            </div>
          </div>
        )}

        {/* Design Credits */}
        <div className="mt-12 text-center">
          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono">
            Designed with Swiss Design principles
          </p>
        </div>
      </div>
    </div>
  );
}
