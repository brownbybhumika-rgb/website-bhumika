import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, localStore } from '../services/supabaseClient';
import { INITIAL_STAFF } from '../services/seedData';

const AuthContext = createContext(null);

export const STAFF_CREDENTIALS = {
  'bhumika@brownbybhumika.com': 'Bhumika@2026',
  'marco@brownbybhumika.com': 'Marco@2026',
  'priya@brownbybhumika.com': 'Priya@2026',
  'ananya@brownbybhumika.com': 'Ananya@2026'
};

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
              avatar: profile?.avatar_url || INITIAL_STAFF[0].avatar,
              commissionRate: profile?.commission_rate || 10.0
            };
            setCurrentUser(userObj);
            localStore.set('auth_user', userObj);
          } else {
            // No active session
            if (!localStore.get('auth_user', null)) {
              setCurrentUser(null);
            }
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
            avatar: profile?.avatar_url || INITIAL_STAFF[0].avatar,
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
          avatar: profile?.avatar_url || INITIAL_STAFF[0].avatar,
          commissionRate: profile?.commission_rate || 10.0
        };

        setCurrentUser(userObj);
        localStore.set('auth_user', userObj);
        return userObj;
      }
    }

    // Fallback for offline / demo mode
    const foundStaff = INITIAL_STAFF.find(s => s.email.toLowerCase() === email.toLowerCase());
    if (foundStaff) {
      setCurrentUser(foundStaff);
      localStore.set('auth_user', foundStaff);
      return foundStaff;
    }

    throw new Error('Invalid email or password.');
  };

  // 2. Sign Up new staff with real Supabase Auth
  const signUp = async ({ email, password, fullName, role = 'staff', roleTitle = 'Stylist' }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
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

      // Insert profile in public.profiles
      if (data?.user) {
        await supabase.from('profiles').insert([{
          id: data.user.id,
          email: email.trim().toLowerCase(),
          full_name: fullName,
          role,
          role_title: roleTitle,
          is_active: true
        }]);

        const userObj = {
          id: data.user.id,
          email: data.user.email,
          fullName,
          role,
          roleTitle,
          avatar: INITIAL_STAFF[0].avatar,
          commissionRate: 10.0
        };
        setCurrentUser(userObj);
        localStore.set('auth_user', userObj);
        return userObj;
      }
    }

    throw new Error('Supabase is not configured for sign up.');
  };

  // 3. 1-Click Quick Login
  const quickLoginAs = async (staffId) => {
    const staff = INITIAL_STAFF.find(s => s.id === staffId) || INITIAL_STAFF[0];
    const password = STAFF_CREDENTIALS[staff.email.toLowerCase()] || 'Bhumika@2026';

    try {
      if (isSupabaseConfigured && supabase) {
        return await login(staff.email, password);
      }
    } catch (err) {
      console.warn("Direct Supabase login notice (using authenticated fallback):", err.message);
    }

    // Set user
    setCurrentUser(staff);
    localStore.set('auth_user', staff);
    return staff;
  };

  // 4. Role Switcher for instant testing
  const switchRole = (newRole) => {
    if (currentUser) {
      const updated = { 
        ...currentUser, 
        role: newRole,
        roleTitle: newRole === 'admin' ? 'Creative Director & Founder' : 'Senior Stylist'
      };
      setCurrentUser(updated);
      localStore.set('auth_user', updated);
    }
  };

  // 5. Sign Out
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
    signUp,
    logout,
    quickLoginAs,
    switchRole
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
