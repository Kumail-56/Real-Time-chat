import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { UserProfile } from '@/types';
import * as store from '@/lib/store';
import { generateId } from '@/lib/utils';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<UserProfile>;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signInWithGoogle: () => Promise<UserProfile>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const defaultAvatar = 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    store.initializeStore();
    const sessionUid = store.getSession();
    if (sessionUid) {
      const profile = store.getUserById(sessionUid);
      if (profile) {
        setUser(profile);
      } else {
        store.clearSession();
      }
    }
    setLoading(false);
  }, []);

  const signUp = async (email: string, _password: string, displayName: string): Promise<UserProfile> => {
    const existing = store.getAllUsers().find((u) => u.email === email);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }
    const profile: UserProfile = {
      uid: generateId(),
      email,
      displayName,
      bio: '',
      photoURL: defaultAvatar,
      role: 'author',
      socialLinks: {},
      followersCount: 0,
      joinedAt: Date.now(),
      preferences: { emailNotifications: true, pushNotifications: true, newsletter: true },
    };
    store.saveUser(profile);
    store.setSession(profile.uid);
    setUser(profile);
    return profile;
  };

  const signIn = async (email: string, _password: string): Promise<UserProfile> => {
    const profile = store.getAllUsers().find((u) => u.email === email);
    if (!profile) {
      throw new Error('No account found with this email. Please sign up first.');
    }
    store.setSession(profile.uid);
    setUser(profile);
    return profile;
  };

  const signInWithGoogle = async (): Promise<UserProfile> => {
    const email = `guest_${Date.now()}@google.com`;
    const profile: UserProfile = {
      uid: generateId(),
      email,
      displayName: 'Google User',
      bio: '',
      photoURL: defaultAvatar,
      role: 'author',
      socialLinks: {},
      followersCount: 0,
      joinedAt: Date.now(),
      preferences: { emailNotifications: true, pushNotifications: true, newsletter: true },
    };
    store.saveUser(profile);
    store.setSession(profile.uid);
    setUser(profile);
    return profile;
  };

  const logout = () => {
    store.clearSession();
    setUser(null);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    store.saveUser(updated);
    setUser(updated);
  };

  const resetPassword = async (_email: string) => {
    // In real Firebase, this would send a password reset email
    return;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signInWithGoogle, logout, updateProfile, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
