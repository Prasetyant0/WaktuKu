import { useState, useEffect } from 'react';

const PROFILE_KEY = 'waktuku_user_profile';

const defaultProfile = {
  name: 'Pengguna',
  avatar: null,
  theme: 'dark',
  notifications: true,
  onboardingCompleted: false,
  createdAt: new Date().toISOString()
};

export function useProfile() {
  const [profile, setProfile] = useState(defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = () => {
    try {
      const saved = localStorage.getItem(PROFILE_KEY);
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = (updates) => {
    try {
      const updated = { ...profile, ...updates };
      setProfile(updated);
      localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
      return true;
    } catch (error) {
      console.error('Error updating profile:', error);
      return false;
    }
  };

  const resetProfile = () => {
    try {
      setProfile(defaultProfile);
      localStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile));
      return true;
    } catch (error) {
      console.error('Error resetting profile:', error);
      return false;
    }
  };

  return {
    profile,
    loading,
    updateProfile,
    resetProfile
  };
}
