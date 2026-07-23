import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Pencil, Check, X, Shield, LogOut, ChevronRight, Copy, Key } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useAuthStore } from '@/store/authStore';
import { useWalletStore } from '@/store/walletStore';
import { authService } from '@/services/authService';
import { walletService } from '@/services/walletService';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { totalPortfolioValue } from '@/lib/mock-data';
import { SUPPORTED_NETWORKS } from '@/lib/web3';

function getAvatarColor(email: string) {
  const colors = ['#0095FF', '#9945FF', '#16C784', '#F7931A', '#E84142', '#FF0420'];
  const hash = email.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

function getInitials(user: { username?: string; email: string }) {
  if (user.username) return user.username.slice(0, 2).toUpperCase();
  return user.email.slice(0, 2).toUpperCase();
}

export default function AppProfile() {
  const [, navigate] = useLocation();
  const { user, setUser, logout } = useAuthStore();
  const { wallets } = useWalletStore();
  const [editingUsername, setEditingUsername] = useState(false);
  const [newUsername, setNewUsername] = useState(user?.username ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [renamingWallet, setRenamingWallet] = useState<string | null>(null);
  const [newWalletName, setNewWalletName] = useState('');
  const { updateWallet } = useWalletStore();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Not signed in</p>
        <Link href="/login" className="text-primary hover:underline">Sign In</Link>
      </div>
    );
  }

  const avatarColor = getAvatarColor(user.email);
  const initials = getInitials(user);
  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const handleSaveUsername = async () => {
    if (!newUsername.trim()) return;
    setIsSaving(true);
    const { error } = await authService.updateProfile({ username: newUsername.trim() });
    setIsSaving(false);
    if (error) { toast.error(error); return; }
    if (user) setUser({ ...user, username: newUsername.trim() });
    setEditingUsername(false);
    toast.success('Username updated');
  };

  const handleRenameWallet = async (walletId: string) => {
    if (!newWalletName.trim()) return;
    const { error } = await walletService.renameWallet(walletId, newWalletName.trim());
    if (error) { toast.error(error); return; }
    updateWallet(walletId, { name: newWalletName.trim() });
    setRenamingWallet(null);
    toast.success('Wallet renamed');
  };

  const handleCopyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied');
  };

  const handleSignOut = async () => {
    await authService.signOut();
    logout();
    navigate('/');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6 pb-8">
      {/* Avatar + Identity */}
      <div className="glass-card p-6 flex flex-col items-center text-center gap-4">
        <div className="relative group">
          <div className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white"
            style={{ backgroundColor: avatarColor }}>
            {user.avatar_url ? (
              <img src={user.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
            ) : initials}
          </div>
          <button className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-5 h-5 text-white" />
          </button>
        </div>

        {editingUsername ? (
          <div className="flex items-center gap-2 w-full max-w-[200px]">
            <Input value={newUsername} onChange={e => setNewUsername(e.target.value)}
              className="h-8 text-center bg-white/5 border-white/10 rounded-lg text-sm"
              onKeyDown={e => e.key === 'Enter' && handleSaveUsername()} autoFocus />
            <button onClick={handleSaveUsername} disabled={isSaving} className="text-primary hover:opacity-80 transition-opacity">
              {isSaving ? <div className="w-4 h-4 border border-primary/30 border-t-primary rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
            </button>
            <button onClick={() => { setEditingUsername(false); setNewUsername(user.username ?? ''); }}
              className="text-muted-foreground hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button onClick={() => setEditingUsername(true)} className="flex items-center gap-2 hover:opacity-80 transition-opacity group">
            <span className="text-xl font-bold">{user.username || user.email.split('@')[0]}</span>
            <Pencil className="w-4 h-4 text-muted-foreground group-hover:text-white transition-colors" />
          </button>
        )}

        <p className="text-sm text-muted-foreground">{user.email}</p>
        <p className="text-xs text-muted-foreground">Member since {joinDate}</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 w-full mt-2">
          {[
            { label: 'Wallets', value: wallets.length || 1 },
            { label: 'Networks', value: SUPPORTED_NETWORKS.filter(n => n.type === 'evm').length },
            { label: 'Portfolio', value: `$${totalPortfolioValue.toLocaleString()}` },
          ].map(({ label, value }) => (
            <div key={label} className="glass border border-white/10 rounded-xl p-3 text-center">
              <p className="font-bold text-lg">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Connected Wallets */}
      <div>
        <h2 className="text-base font-semibold mb-3 px-1">Connected Wallets</h2>
        <div className="space-y-2">
          {(wallets.length > 0 ? wallets : [{ id: 'demo', name: 'Main Wallet', address: '0x7F3aC8b4D12e9fA03E21b67Cd4B2c', isBackedUp: false, recoveryStatus: 'not_backed_up' as const, type: 'evm' as const, networkId: 'ethereum', isActive: true, createdAt: new Date().toISOString() }]).map(w => (
            <div key={w.id} className="glass-card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold text-sm">W</span>
              </div>
              <div className="flex-1 min-w-0">
                {renamingWallet === w.id ? (
                  <div className="flex items-center gap-2">
                    <Input value={newWalletName} onChange={e => setNewWalletName(e.target.value)}
                      className="h-7 text-sm bg-white/5 border-white/10 rounded-lg" autoFocus />
                    <button onClick={() => handleRenameWallet(w.id)} className="text-primary"><Check className="w-4 h-4" /></button>
                    <button onClick={() => setRenamingWallet(null)} className="text-muted-foreground"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <p className="font-medium text-sm">{w.name}</p>
                )}
                <p className="text-xs text-muted-foreground font-mono truncate">{w.address}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium',
                  w.isBackedUp ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400')}>
                  {w.isBackedUp ? 'Backed up' : 'Not backed up'}
                </span>
                <button onClick={() => handleCopyAddress(w.address)} className="text-muted-foreground hover:text-white transition-colors">
                  <Copy className="w-4 h-4" />
                </button>
                <button onClick={() => { setRenamingWallet(w.id); setNewWalletName(w.name); }}
                  className="text-muted-foreground hover:text-white transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security */}
      <div>
        <h2 className="text-base font-semibold mb-3 px-1">Security</h2>
        <div className="glass-card divide-y divide-border/50">
          <button onClick={() => navigate('/forgot-password')}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <Key className="w-5 h-5 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm font-medium">Change Password</p>
                <p className="text-xs text-muted-foreground">Update your account password</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
          <Link href="/app/wallet">
            <div className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Backup Recovery Phrase</p>
                  <p className="text-xs text-muted-foreground">Secure your wallet</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </Link>
        </div>
      </div>

      {/* Sign Out */}
      <div className="glass-card p-4 border border-destructive/20">
        <button onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-3 text-destructive hover:opacity-80 transition-opacity py-1 font-medium">
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </motion.div>
  );
}
