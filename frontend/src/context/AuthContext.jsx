import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../config/supabaseClient';
import { authService } from '../services/authService';
import { extractErrorMessage, setUnauthorizedHandler } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');

  const loadBackendProfile = useCallback(async (signal) => {
    setProfileLoading(true);
    setProfileError('');
    try {
      const data = await authService.fetchProfile(signal);
      setProfile(data || null);
      return data || null;
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load your profile from the server.');
      if (msg) setProfileError(msg);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const clearAuthState = useCallback(() => {
    setSession(null);
    setUser(null);
    setProfile(null);
    setProfileError('');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearAuthState();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearAuthState]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function initAuth() {
      if (!supabase || !isSupabaseConfigured) {
        if (active) setLoading(false);
        return;
      }

      try {
        const currentSession = await authService.getSession();
        if (!active) return;

        setSession(currentSession);
        setUser(currentSession?.user || null);

        if (currentSession?.access_token) {
          await loadBackendProfile(controller.signal);
        }
      } catch (err) {
        if (active) {
          setProfileError(extractErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initAuth();

    if (!supabase) return undefined;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user || null);

      if (event === 'SIGNED_OUT' || !nextSession) {
        setProfile(null);
        setProfileError('');
        setLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        await loadBackendProfile();
      }
    });

    return () => {
      active = false;
      controller.abort();
      subscription?.unsubscribe();
    };
  }, [loadBackendProfile]);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await authService.login({ email, password });
      setSession(data.session || null);
      setUser(data.user || null);
      if (data.session?.access_token) {
        await loadBackendProfile();
      }
      return data;
    },
    [loadBackendProfile]
  );

  const register = useCallback(async ({ email, password, fullName }) => {
    const data = await authService.register({ email, password, fullName });
    if (data.session) {
      setSession(data.session);
      setUser(data.user || null);
    }
    return data;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    clearAuthState();
  }, [clearAuthState]);

  const refreshProfile = useCallback(async () => {
    if (!session?.access_token) return null;
    return loadBackendProfile();
  }, [session, loadBackendProfile]);

  const onboardingCompleted = useMemo(() => {
    if (profile && typeof profile.onboarding_completed === 'boolean') {
      return profile.onboarding_completed;
    }
    if (user?.user_metadata && typeof user.user_metadata.onboarding_completed === 'boolean') {
      return user.user_metadata.onboarding_completed;
    }
    return false;
  }, [profile, user]);

  const role = useMemo(() => {
    return (profile?.role || user?.app_metadata?.role || user?.user_metadata?.role || 'student').toLowerCase();
  }, [profile, user]);

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      role,
      onboardingCompleted,
      isAuthenticated: Boolean(session?.access_token && user),
      isSupabaseConfigured,
      loading,
      profileLoading,
      profileError,
      login,
      register,
      logout,
      refreshProfile,
      setProfile,
    }),
    [
      session,
      user,
      profile,
      role,
      onboardingCompleted,
      loading,
      profileLoading,
      profileError,
      login,
      register,
      logout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
