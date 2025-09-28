'use client';

import ThemeToggle from './ThemeToggle';
import { useProfile } from '../contexts/ProfileContext';

interface NavbarProps {
  onProfileClick: () => void;
  isProfileActive?: boolean;
}

export default function Navbar({ onProfileClick, isProfileActive = false }: NavbarProps) {
  const { profile } = useProfile();

  return (
    <nav className="w-full border-b border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)]">
      <div className="flex items-center justify-between px-4 py-3">
        <h1 className="text-xl font-light text-[var(--text-primary)] dark:text-[var(--text-primary)] tracking-tight">
          Finance Dashboard
        </h1>
        <div className="flex items-center gap-3">
          <button
            onClick={onProfileClick}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded transition-colors ${
              isProfileActive
                ? 'text-[var(--primary)] dark:text-[var(--primary)] bg-gray-100 dark:bg-gray-800'
                : 'text-[var(--text-primary)] dark:text-[var(--text-primary)] hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            title="Profile Settings"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="hidden sm:inline">
              {profile.name || 'Profile'}
            </span>
            {profile.isConfigured && (
              <div className="w-2 h-2 bg-green-500 rounded-full" title="Profile configured" />
            )}
          </button>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
