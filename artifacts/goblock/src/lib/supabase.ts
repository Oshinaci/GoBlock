import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if Supabase is configured
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Create Supabase client (safe even without credentials - operations will fail gracefully)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
      },
    })
  : createClient('https://placeholder.supabase.co', 'placeholder', {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

// ─── Database Table Types ──────────────────────────────────────────────────────

export interface DbUser {
  id: string;
  email: string;
  username: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbWallet {
  id: string;
  user_id: string;
  name: string;
  address: string;
  type: 'evm' | 'solana' | 'sui' | 'aptos';
  network_id: string;
  is_backed_up: boolean;
  recovery_status: 'not_backed_up' | 'backed_up' | 'verified';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbTransaction {
  id: string;
  wallet_id: string;
  user_id: string;
  hash: string | null;
  type: 'send' | 'receive' | 'swap' | 'buy' | 'bridge' | 'approve';
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  from_address: string | null;
  to_address: string | null;
  token_symbol: string;
  token_address: string | null;
  amount: number;
  value_usd: number;
  fee: number | null;
  fee_usd: number | null;
  network_id: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface DbNotificationSettings {
  id: string;
  user_id: string;
  price_alerts: boolean;
  transaction_updates: boolean;
  security_alerts: boolean;
  market_news: boolean;
  push_enabled: boolean;
  email_enabled: boolean;
  updated_at: string;
}

export interface DbPreferences {
  id: string;
  user_id: string;
  theme: 'dark' | 'light' | 'system';
  language: string;
  currency: string;
  biometric_enabled: boolean;
  auto_lock_timeout: number;
  session_timeout: number;
  hide_balances: boolean;
  default_network: string;
  slippage_tolerance: number;
  gas_preference: 'slow' | 'standard' | 'fast';
  updated_at: string;
}

export interface DbSupportedNetwork {
  id: string;
  name: string;
  chain_id: number | null;
  rpc_url: string;
  symbol: string;
  explorer_url: string;
  color: string;
  icon: string;
  type: string;
  is_testnet: boolean;
  is_active: boolean;
  sort_order: number;
}

export interface DbWatchlist {
  id: string;
  user_id: string;
  token_id: string;
  price_alert_above: number | null;
  price_alert_below: number | null;
  added_at: string;
}

// ─── SQL Schema (for documentation / migration reference) ─────────────────────

export const SCHEMA_SQL = `
-- users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  username TEXT UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- wallets table
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL DEFAULT 'Main Wallet',
  address TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'evm' CHECK (type IN ('evm', 'solana', 'sui', 'aptos')),
  network_id TEXT NOT NULL DEFAULT 'ethereum',
  is_backed_up BOOLEAN DEFAULT FALSE NOT NULL,
  recovery_status TEXT DEFAULT 'not_backed_up' CHECK (recovery_status IN ('not_backed_up', 'backed_up', 'verified')),
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- transactions table
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_id UUID REFERENCES public.wallets(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  hash TEXT,
  type TEXT NOT NULL CHECK (type IN ('send', 'receive', 'swap', 'buy', 'bridge', 'approve')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  from_address TEXT,
  to_address TEXT,
  token_symbol TEXT NOT NULL,
  token_address TEXT,
  amount DECIMAL NOT NULL,
  value_usd DECIMAL NOT NULL DEFAULT 0,
  fee DECIMAL,
  fee_usd DECIMAL,
  network_id TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- notification_settings table
CREATE TABLE IF NOT EXISTS public.notification_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  price_alerts BOOLEAN DEFAULT TRUE NOT NULL,
  transaction_updates BOOLEAN DEFAULT TRUE NOT NULL,
  security_alerts BOOLEAN DEFAULT TRUE NOT NULL,
  market_news BOOLEAN DEFAULT FALSE NOT NULL,
  push_enabled BOOLEAN DEFAULT TRUE NOT NULL,
  email_enabled BOOLEAN DEFAULT FALSE NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- preferences table
CREATE TABLE IF NOT EXISTS public.preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  theme TEXT DEFAULT 'dark' CHECK (theme IN ('dark', 'light', 'system')),
  language TEXT DEFAULT 'en',
  currency TEXT DEFAULT 'USD',
  biometric_enabled BOOLEAN DEFAULT FALSE NOT NULL,
  auto_lock_timeout INTEGER DEFAULT 5 NOT NULL,
  session_timeout INTEGER DEFAULT 24 NOT NULL,
  hide_balances BOOLEAN DEFAULT FALSE NOT NULL,
  default_network TEXT DEFAULT 'ethereum',
  slippage_tolerance DECIMAL DEFAULT 0.5,
  gas_preference TEXT DEFAULT 'standard' CHECK (gas_preference IN ('slow', 'standard', 'fast')),
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- supported_networks table
CREATE TABLE IF NOT EXISTS public.supported_networks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  chain_id INTEGER,
  rpc_url TEXT NOT NULL,
  symbol TEXT NOT NULL,
  explorer_url TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#627EEA',
  icon TEXT NOT NULL DEFAULT 'Ξ',
  type TEXT NOT NULL DEFAULT 'evm',
  is_testnet BOOLEAN DEFAULT FALSE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  sort_order INTEGER DEFAULT 0 NOT NULL
);

-- watchlist table
CREATE TABLE IF NOT EXISTS public.watchlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  token_id TEXT NOT NULL,
  price_alert_above DECIMAL,
  price_alert_below DECIMAL,
  added_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, token_id)
);

-- Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view own wallets" ON public.wallets FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can view own transactions" ON public.transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own notification settings" ON public.notification_settings FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own preferences" ON public.preferences FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own watchlist" ON public.watchlist FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Supported networks are public" ON public.supported_networks FOR SELECT USING (true);

-- Trigger to auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (new.id, new.email);
  INSERT INTO public.preferences (user_id) VALUES (new.id);
  INSERT INTO public.notification_settings (user_id) VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
`;
