import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { secureStorage } from '@/lib/storage';
import type { Wallet } from '@/types';

// ─── Wallet Generation (mock) ─────────────────────────────────────────────────

function generateMockAddress(): string {
  const hex = Array.from({ length: 40 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  return `0x${hex}`;
}

function generateMockMnemonic(): string[] {
  const words = [
    'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
    'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
    'acoustic', 'acquire', 'across', 'action', 'actor', 'adapt', 'add', 'addict',
  ];
  return Array.from({ length: 12 }, () => words[Math.floor(Math.random() * words.length)]);
}

// ─── Wallet Service ───────────────────────────────────────────────────────────

export const walletService = {
  async createWallet(name: string, userId: string): Promise<{ wallet: Wallet; mnemonic: string[] }> {
    const address = generateMockAddress();
    const mnemonic = generateMockMnemonic();

    const wallet: Wallet = {
      id: crypto.randomUUID(),
      name,
      address,
      type: 'evm',
      networkId: 'ethereum',
      isBackedUp: false,
      isActive: true,
      createdAt: new Date().toISOString(),
      userId,
      recoveryStatus: 'not_backed_up',
    };

    // Store mnemonic securely (never in Supabase)
    await secureStorage.set(`mnemonic:${wallet.id}`, mnemonic);

    if (isSupabaseConfigured) {
      await supabase.from('wallets').insert({
        id: wallet.id,
        user_id: userId,
        name: wallet.name,
        address: wallet.address,
        type: wallet.type,
        network_id: wallet.networkId,
        is_backed_up: wallet.isBackedUp,
        recovery_status: wallet.recoveryStatus,
        is_active: wallet.isActive,
      });
    }

    return { wallet, mnemonic };
  },

  async importWallet(
    nameOrPhrase: string,
    mnemonicOrKey: string,
    userId: string,
    isPrivateKey = false
  ): Promise<{ wallet: Wallet | null; error: string | null }> {
    try {
      // Mock import - in production, derive address from mnemonic/key using ethers/viem
      const address = generateMockAddress();

      const wallet: Wallet = {
        id: crypto.randomUUID(),
        name: nameOrPhrase,
        address,
        type: 'evm',
        networkId: 'ethereum',
        isBackedUp: true, // Already has seed phrase
        isActive: true,
        createdAt: new Date().toISOString(),
        userId,
        recoveryStatus: 'verified',
      };

      // Store recovery material securely
      if (!isPrivateKey) {
        await secureStorage.set(`mnemonic:${wallet.id}`, mnemonicOrKey.split(' '));
      } else {
        await secureStorage.set(`privateKey:${wallet.id}`, mnemonicOrKey);
      }

      if (isSupabaseConfigured) {
        await supabase.from('wallets').insert({
          id: wallet.id,
          user_id: userId,
          name: wallet.name,
          address: wallet.address,
          type: wallet.type,
          network_id: wallet.networkId,
          is_backed_up: true,
          recovery_status: 'verified',
          is_active: wallet.isActive,
        });
      }

      return { wallet, error: null };
    } catch (err) {
      return { wallet: null, error: 'Failed to import wallet. Please check your recovery phrase.' };
    }
  },

  async fetchWallets(userId: string): Promise<Wallet[]> {
    if (!isSupabaseConfigured) return [];

    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error || !data) return [];

    return data.map((w) => ({
      id: w.id,
      name: w.name,
      address: w.address,
      type: w.type,
      networkId: w.network_id,
      isBackedUp: w.is_backed_up,
      isActive: w.is_active,
      createdAt: w.created_at,
      userId: w.user_id,
      recoveryStatus: w.recovery_status,
    }));
  },

  async renameWallet(walletId: string, name: string): Promise<{ error: string | null }> {
    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('wallets')
        .update({ name, updated_at: new Date().toISOString() })
        .eq('id', walletId);
      if (error) return { error: error.message };
    }
    return { error: null };
  },

  async markBackedUp(walletId: string): Promise<void> {
    if (isSupabaseConfigured) {
      await supabase
        .from('wallets')
        .update({ is_backed_up: true, recovery_status: 'backed_up', updated_at: new Date().toISOString() })
        .eq('id', walletId);
    }
  },

  async getMnemonic(walletId: string): Promise<string[] | null> {
    return secureStorage.get<string[]>(`mnemonic:${walletId}`);
  },

  async deleteWalletSecrets(walletId: string): Promise<void> {
    await secureStorage.delete(`mnemonic:${walletId}`);
    await secureStorage.delete(`privateKey:${walletId}`);
  },

  async deleteWallet(walletId: string, userId: string): Promise<{ error: string | null }> {
    await this.deleteWalletSecrets(walletId);

    if (isSupabaseConfigured) {
      const { error } = await supabase
        .from('wallets')
        .delete()
        .eq('id', walletId)
        .eq('user_id', userId);
      if (error) return { error: error.message };
    }

    return { error: null };
  },
};
