'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSessionStorage } from '../hooks/useSessionStorage';

export interface UserProfile {
  name: string;
  groqApiKey: string;
  isConfigured: boolean;
}

interface ProfileContextType {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  clearProfile: () => void;
  isProfileValid: boolean;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  groqApiKey: '',
  isConfigured: false,
};

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useSessionStorage<UserProfile>('finance:profile', DEFAULT_PROFILE);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => {
      const newProfile = { ...prev, ...updates };
      const hasName = !!(newProfile.name?.trim());
      const hasApiKey = !!(newProfile.groqApiKey?.trim());
      return {
        ...newProfile,
        isConfigured: hasName && hasApiKey
      };
    });
  };

  const clearProfile = () => {
    setProfile(DEFAULT_PROFILE);
  };

  const isProfileValid = !!(profile.name?.trim() && profile.groqApiKey?.trim());

  return (
    <ProfileContext.Provider value={{
      profile,
      updateProfile,
      clearProfile,
      isProfileValid
    }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
