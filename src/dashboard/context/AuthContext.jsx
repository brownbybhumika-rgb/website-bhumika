import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, adminCreateUserClient, isSupabaseConfigured, localStore } from '../services/supabaseClient';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Session strictly defaults to saved auth session or null (no auto-bypass)
  const [currentUser, setCurrentUser] = useState(() => {
    return localStore.get('auth_user', null);
  });
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and listen to real Supabase Auth state
  useEffect(() => {
    async function initAuth() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session: currentSession } } = await supabase.auth.getSession();
          if (currentSession?.user) {
            setSession(currentSession);
            // Fetch profile from live profiles table
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', currentSession.user.id)
              .maybeSingle();

            const userObj = {
              id: profile?.id || currentSession.user.id,
              email: profile?.email || currentSession.user.email,
              fullName: profile?.full_name || currentSession.user.user_metadata?.full_name || 'Staff Member',
              role: profile?.role || currentSession.user.user_metadata?.role || 'staff',
              roleTitle: profile?.role_title || 'Stylist',
              avatar: profile?.avatar_url || DEFAULT_AVATAR,
              commissionRate: profile?.commission_rate || 10.0
            };
            setCurrentUser(userObj);
            localStore.set('auth_user', userObj);
          } else {
            // No active Supabase session
            setSession(null);
            setCurrentUser(null);
            localStore.remove('auth_user');
          }
        } catch (err) {
          console.warn("Supabase auth session notice:", err.message);
        }
      }
      setLoading(false);
    }

    initAuth();

    // Setup Supabase Auth listener
    if (isSupabaseConfigured && supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
        if (event === 'SIGNED_IN' && newSession?.user) {
          setSession(newSession);
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', newSession.user.id)
            .maybeSingle();

          const userObj = {
            id: profile?.id || newSession.user.id,
            email: profile?.email || newSession.user.email,
            fullName: profile?.full_name || newSession.user.user_metadata?.full_name || 'Staff Member',
            role: profile?.role || 'staff',
            roleTitle: profile?.role_title || 'Stylist',
            avatar: profile?.avatar_url || DEFAULT_AVATAR,
            commissionRate: profile?.commission_rate || 10.0
          };
          setCurrentUser(userObj);
          localStore.set('auth_user', userObj);
        } else if (event === 'SIGNED_OUT') {
          setSession(null);
          setCurrentUser(null);
          localStore.remove('auth_user');
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // 1. Sign In with real Supabase Auth
  const login = async (email, password) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      });

      if (error) throw error;

      if (data?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        const userObj = {
          id: profile?.id || data.user.id,
          email: profile?.email || data.user.email,
          fullName: profile?.full_name || data.user.user_metadata?.full_name || email.split('@')[0],
          role: profile?.role || 'staff',
          roleTitle: profile?.role_title || 'Stylist',
          avatar: profile?.avatar_url || DEFAULT_AVATAR,
          commissionRate: profile?.commission_rate || 10.0
        };

        setCurrentUser(userObj);
        localStore.set('auth_user', userObj);
        return userObj;
      }
    }

    throw new Error('Authentication service is not configured.');
  };

  // 2. Admin-only: Register a new staff login & profile without disturbing Admin session
  const registerStaff = async ({
    email,
    password,
    fullName,
    phone = '',
    role = 'staff',
    roleTitle = 'Senior Stylist',
    commissionRate = 10,
    specialties = ['Hair Architecture'],
    shiftStart = '10:00',
    shiftEnd = '20:00',
    bio = '',
    avatarUrl = DEFAULT_AVATAR
  }) => {
    if (currentUser?.role !== 'admin') {
      throw new Error('Only administrators can register new staff accounts.');
    }
    if (!isSupabaseConfigured || !supabase || !adminCreateUserClient) {
      throw new Error('Authentication service is not configured.');
    }

    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await adminCreateUserClient.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          role_title: roleTitle
        }
      }
    });

    if (error) throw error;
    if (!data?.user) {
      throw new Error('Could not create user account.');
    }
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists.');
    }

    const profilePayload = {
      id: data.user.id,
      email: cleanEmail,
      full_name: fullName,
      phone: phone || null,
      role,
      role_title: roleTitle,
      avatar_url: avatarUrl || DEFAULT_AVATAR,
      commission_rate: Number(commissionRate || 10.0),
      specialties: specialties && specialties.length > 0 ? specialties : ['Hair Architecture'],
      shift_start: shiftStart || '10:00:00',
      shift_end: shiftEnd || '20:00:00',
      working_days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      bio: bio || '',
      is_active: true
    };

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert([profilePayload], { onConflict: 'id' });

    if (profileError) throw profileError;

    return {
      id: data.user.id,
      email: cleanEmail,
      fullName,
      phone,
      role,
      roleTitle,
      avatar: avatarUrl || DEFAULT_AVATAR,
      commissionRate: Number(commissionRate || 10.0),
      specialties: profilePayload.specialties,
      shiftStart: (shiftStart || '10:00').slice(0, 5),
      shiftEnd: (shiftEnd || '20:00').slice(0, 5),
      workingDays: profilePayload.working_days,
      bio,
      isActive: true
    };
  };

  // 3. Sign Out
  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error("Sign out error:", err);
      }
    }
    setCurrentUser(null);
    setSession(null);
    localStore.remove('auth_user');
  };

  const value = {
    currentUser,
    session,
    isAuthenticated: Boolean(currentUser),
    isAdmin: currentUser?.role === 'admin',
    isStaff: Boolean(currentUser),
    loading,
    login,
    registerStaff,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
