'use client';

import React, { useState } from 'react';
import { useProfile } from '../contexts/ProfileContext';
import { useToast } from '../contexts/ToastContext';

export default function ProfilePanel() {
  const { profile, updateProfile, clearProfile, isProfileValid } = useProfile();
  const { show } = useToast();
  const [isEditing, setIsEditing] = useState(!profile.isConfigured);
  const [formData, setFormData] = useState({
    name: profile.name,
    groqApiKey: profile.groqApiKey,
  });

  const handleInputChange = (field: keyof typeof formData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      show('Please enter your name', 'error');
      return;
    }

    if (!formData.groqApiKey.trim()) {
      show('Please enter your Groq API key', 'error');
      return;
    }

    if (!formData.groqApiKey.startsWith('gsk_')) {
      show('Invalid API key format. Groq API keys should start with "gsk_"', 'error');
      return;
    }

    updateProfile({
      name: formData.name.trim(),
      groqApiKey: formData.groqApiKey.trim(),
    });

    setIsEditing(false);
    show('Profile updated successfully', 'success');
  };

  const handleEdit = () => {
    setFormData({
      name: profile.name,
      groqApiKey: profile.groqApiKey,
    });
    setIsEditing(true);
  };

  const handleClear = () => {
    clearProfile();
    setFormData({ name: '', groqApiKey: '' });
    setIsEditing(true);
    show('Profile cleared', 'success');
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name,
      groqApiKey: profile.groqApiKey,
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)]">
          Profile Settings
        </h2>
        {!isEditing && (
          <button
            onClick={handleEdit}
            className="px-4 py-2 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="border border-gray-200 dark:border-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface)] p-6 rounded">
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={handleInputChange('name')}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm focus:outline-none rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] dark:text-[var(--text-primary)] mb-2">
                Groq API Key
              </label>
              <input
                type="password"
                value={formData.groqApiKey}
                onChange={handleInputChange('groqApiKey')}
                placeholder="Enter your Groq API key (starts with gsk_)"
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-[var(--border)] bg-white dark:bg-[var(--background)] text-[var(--text-primary)] dark:text-[var(--text-primary)] text-sm focus:outline-none rounded"
              />
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Get your API key from{' '}
                <a
                  href="https://console.groq.com/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  console.groq.com/keys
                </a>
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                disabled={!formData.name.trim() || !formData.groqApiKey.trim()}
                className="px-6 py-3 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-black dark:border-white hover:opacity-80 focus:opacity-80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Profile
              </button>
              <button
                onClick={handleCancel}
                className="px-6 py-3 text-sm font-medium text-black dark:text-white bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 focus:bg-gray-50 dark:focus:bg-gray-900 rounded border-2 border-gray-300 dark:border-gray-600 hover:opacity-80 focus:opacity-80 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                Name
              </label>
              <p className="text-lg text-[var(--text-primary)] dark:text-[var(--text-primary)]">
                {profile.name || 'Not set'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                API Key Status
              </label>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isProfileValid ? 'bg-green-500' : 'bg-red-500'}`} />
                <p className="text-sm text-[var(--text-primary)] dark:text-[var(--text-primary)]">
                  {isProfileValid ? 'Configured' : 'Not configured'}
                </p>
              </div>
              {profile.groqApiKey && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {profile.groqApiKey.substring(0, 8)}...{profile.groqApiKey.substring(profile.groqApiKey.length - 4)}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-[var(--border)]">
              <button
                onClick={handleClear}
                className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-all"
              >
                Clear Profile
              </button>
            </div>
          </div>
        )}
      </div>

      {!isProfileValid && (
        <div className="border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded">
          <div className="flex items-start gap-3">
            <div className="text-yellow-600 dark:text-yellow-400">⚠️</div>
            <div>
              <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                Profile Incomplete
              </h3>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                Please configure your name and Groq API key to use AI features like category suggestions and voice input.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
