import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { User } from '@/types';

// ─── Mock user for demo mode ──────────────────────────────────────────────────

let mockUser: User | null = null;

// ─── Auth Service ─────────────────────────────────────────────────────────────

export const authService = {
  async signUp(email: string, password: string, username?: string) {
    if (!isSupabaseConfigured) {
      // Demo mode
      mockUser = {
        id: 'demo-user',
        email,
        username: username || email.split('@')[0],
        created_at: new Date().toISOString(),
      };
      return { user: mockUser, error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username: username || email.split('@')[0] },
      },
    });

    if (error) return { user: null, error: error.message };

    const user: User | null = data.user
      ? {
          id: data.user.id,
          email: data.user.email!,
          username: data.user.user_metadata?.username,
          avatar_url: data.user.user_metadata?.avatar_url,
          created_at: data.user.created_at,
          email_confirmed_at: data.user.email_confirmed_at ?? undefined,
        }
      : null;

    return { user, error: null };
  },

  async signIn(email: string, password: string) {
    if (!isSupabaseConfigured) {
      mockUser = {
        id: 'demo-user',
        email,
        username: email.split('@')[0],
        created_at: new Date().toISOString(),
      };
      return { user: mockUser, error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return { user: null, error: error.message };

    const user: User | null = data.user
      ? {
          id: data.user.id,
          email: data.user.email!,
          username: data.user.user_metadata?.username,
          avatar_url: data.user.user_metadata?.avatar_url,
          created_at: data.user.created_at,
          email_confirmed_at: data.user.email_confirmed_at ?? undefined,
        }
      : null;

    return { user, error: null };
  },

  async signInWithMagicLink(email: string) {
    if (!isSupabaseConfigured) {
      return { error: null, message: 'Magic link sent! (Demo mode - check console)' };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/app`,
      },
    });

    return { error: error?.message ?? null, message: error ? null : 'Magic link sent to your email!' };
  },

  async signInWithGoogle() {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase not configured. Please add your credentials.' };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/app`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });

    return { error: error?.message ?? null };
  },

  async signInWithApple() {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase not configured. Please add your credentials.' };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: { redirectTo: `${window.location.origin}/app` },
    });

    return { error: error?.message ?? null };
  },

  async resetPassword(email: string) {
    if (!isSupabaseConfigured) {
      return { error: null, message: 'Reset link sent! (Demo mode)' };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    return { error: error?.message ?? null, message: error ? null : 'Password reset link sent!' };
  },

  async signOut() {
    mockUser = null;
    if (!isSupabaseConfigured) return { error: null };

    const { error } = await supabase.auth.signOut();
    return { error: error?.message ?? null };
  },

  async getSession() {
    if (!isSupabaseConfigured) {
      return { user: mockUser };
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return { user: null };

    const user: User = {
      id: session.user.id,
      email: session.user.email!,
      username: session.user.user_metadata?.username,
      avatar_url: session.user.user_metadata?.avatar_url,
      created_at: session.user.created_at,
      email_confirmed_at: session.user.email_confirmed_at ?? undefined,
    };

    return { user };
  },

  async updateProfile(updates: { username?: string; avatar_url?: string }) {
    if (!isSupabaseConfigured) {
      if (mockUser) mockUser = { ...mockUser, ...updates };
      return { error: null };
    }

    const { error } = await supabase.auth.updateUser({ data: updates });
    return { error: error?.message ?? null };
  },

  onAuthStateChange(callback: (user: User | null) => void) {
    if (!isSupabaseConfigured) {
      callback(mockUser);
      return { unsubscribe: () => {} };
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        callback({
          id: session.user.id,
          email: session.user.email!,
          username: session.user.user_metadata?.username,
          avatar_url: session.user.user_metadata?.avatar_url,
          created_at: session.user.created_at,
          email_confirmed_at: session.user.email_confirmed_at ?? undefined,
        });
      } else {
        callback(null);
      }
    });

    return { unsubscribe: () => subscription.unsubscribe() };
  },
};
