// ==============================================================================
// JEEVA Portal - Authentication & Role Context
// Manages Supabase Auth, user session, role claims, and safe profile caching
// ==============================================================================

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isLiveSupabaseConfigured } from '@/lib/supabase';
import type { UserProfile, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  role: UserRole;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isDonor: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  // Preview / Demo helper for college presentation & testing without email server
  setDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>('visitor');
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch user profile from Supabase profiles table
  const fetchUserProfile = async (userId: string) => {
    if (!isLiveSupabaseConfigured) {
      return;
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        setProfile(data as UserProfile);
        setRole(data.role || 'visitor');
      } else {
        // Default profile if not found
        setRole('donor');
      }
    } catch (err) {
      console.warn('Could not load profile:', err);
    }
  };

  useEffect(() => {
    if (!isLiveSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserProfile(session.user.id);
      }
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserProfile(session.user.id);
      } else {
        setProfile(null);
        setRole('visitor');
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    if (isLiveSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    setRole('visitor');
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchUserProfile(user.id);
    }
  };

  // Allows switching roles in presentation/evaluation mode safely
  const setDemoRole = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole !== 'visitor') {
      const mockUser: User = {
        id: `demo-${newRole}-id`,
        app_metadata: {},
        user_metadata: { full_name: `Evaluator (${newRole.replace('_', ' ')})` },
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as User;
      setUser(mockUser);
      setProfile({
        id: mockUser.id,
        email: `${newRole}@jeeva-demo.test`,
        full_name: `Evaluator (${newRole.toUpperCase()})`,
        phone: '+919876543210',
        role: newRole,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    } else {
      setUser(null);
      setProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        role,
        loading,
        isAdmin: role === 'admin',
        isStaff: role === 'hospital_staff' || role === 'admin',
        isDonor: role === 'donor' || role === 'admin',
        signOut,
        refreshProfile,
        setDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
