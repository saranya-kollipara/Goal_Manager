import { supabase, isSupabaseConfigured } from '../config/supabaseClient';
import api, { unwrapResponse } from './api';

function ensureSupabase() {
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    );
  }
}

export const authService = {
  async register({ email, password, fullName }) {
    ensureSupabase();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) throw error;
    return data;
  },

  async login({ email, password }) {
    ensureSupabase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  async logout() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async requestPasswordReset(email) {
    ensureSupabase();
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
    return data;
  },

  async updatePassword(newPassword) {
    ensureSupabase();
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    return data;
  },

  async getSession() {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data?.session || null;
  },

  async fetchProfile(signal) {
    const response = await api.get('/users/me', { signal });
    return unwrapResponse(response);
  },

  async submitOnboarding(payload) {
    const response = await api.post('/users/onboarding', payload);
    return unwrapResponse(response);
  },

  async updateProfile(payload) {
    const response = await api.put('/users/profile', payload);
    return unwrapResponse(response);
  },

  async updatePreferences(payload) {
    const response = await api.put('/users/preferences', payload);
    return unwrapResponse(response);
  },
};
