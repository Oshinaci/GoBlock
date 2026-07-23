import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Copy, Pencil, Check, X, Shield, AlertTriangle, Eye, EyeOff,
  Wallet, Download, Trash2, ExternalLink, ChevronDown, ChevronRight, Link2Off
} from 'lucide-react';
import { useWallet } from '@/hooks/useWallet';
import { useAuthStore } from '@/store/authStore';
import { walletService } from '@/services/walletService';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Wallet as WalletType } from '@/types';

const MOCK_DAPPS = [
  { id: 'uniswap', name: 'Uniswap', url: 'uniswap.org', color: '#FF007A', icon: 'U' },
  { id: 'opensea', name: 'OpenSea', url: 'opensea.io', color: '#2081E2', icon: 'O' },
  { id: 'aave', name: 'Aave', url: 'aave.com', color: '#B6509E', icon: 'A' },
];

function WalletCard({
  wallet,
  onRename,
  onSetActive,
  onDelete,
  onBackup,
  isActive,
}: {
  wallet: WalletType;
  onRename: (id: string, name: string) => void;
  onSetActive: (id: string) => void;
  onDelete: (id: string) => void;
  onBackup: (id: string) => void;
  isActive: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState(wallet.name);
  const [expanded, setExpanded] = useState(false);

  const handleSave = () => {
    if (newName.trim()) { onRename(wallet.id, newName.trim()); setEditing(false); }
  };

  const copyAddress = () => { navigator.clipboard.writeText(wallet.address); toast.success('Address copied'); };

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={cn('glass-card overflow-hidden transition-all', isActive && 'border-primary/30 shadow-[0_0_20px_rgba(0,149,255,0.15)]')}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0 transition-colors',
              isActive ? 'bg-primary shadow-[0_0_12px_rgba(0,149,255,0.4)]' : 'bg-white/10')}>
              W
            </div>
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex items-center gap-2">
                  <Input value={newName} onChange={e => setNewName(e.target.value)}
                    className="h-8 bg-white/5 border-white/10 rounded-lg text-sm" autoFocus
                    onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }} />
                  <button onClick={handleSave} className="text-primary flex-shrink-0"><Check className="w-4 h-4" /></button>
                  <button onClick={() => setEditing(false)} className="text-muted-foreground flex-shrink-0"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm truncate">{wallet.name}</p>
                  {isActive && <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">Active</span>}
                </div>
              )}
              <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">{wallet.address}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={copyAddress} className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition-all">
              <Copy className="w-4 h-4" />
            </button>
            <button onClick={() => setEditing(true)} className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition-all">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition-all">
              <ChevronDown className={cn('w-4 h-4 transition-transform', expanded && 'rotate-180')} />
            </button>
          </div>
        </div>

        {/* Recovery Status */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {wallet.isBackedUp ? (
              <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                <Shield className="w-3 h-3" /> Backed up
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                <AlertTriangle className="w-3 h-3" /> Not backed up
              </span>
            )}
          </div>
          {!isActive && (
            <button onClick={() => onSetActive(wallet.id)}
              className="text-xs text-primary hover:text-primary/80 font-medium transition-colors">
              Set active
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="border-t border-border/50 overflow-hidden">
            <div className="p-3 flex flex-wrap gap-2">
              {!wallet.isBackedUp && (
                <button onClick={() => onBackup(wallet.id)}
                  className="flex items-center gap-1.5 text-xs px-3 py-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl hover:bg-amber-500/20 transition-colors">
                  <Shield className="w-3 h-3" /> Backup
                </button>
              )}
              <button onClick={copyAddress}
                className="flex items-center gap-1.5 text-xs px-3 py-2 glass border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                <ExternalLink className="w-3 h-3" /> Explorer
              </button>
              {!isActive && (
                <button onClick={() => onDelete(wallet.id)}
                  className="flex items-center gap-1.5 text-xs px-3 py-2 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl hover:bg-destructive/20 transition-colors ml-auto">
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function BackupSheet({ walletId, mnemonic, onClose }: { walletId: string; mnemonic: string[]; onClose: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [copied, setCopied] = useState(false);
  const { updateWallet } = useWallet();

  const handleConfirm = async () => {
    await walletService.markBackedUp(walletId);
    updateWallet(walletId, { isBackedUp: true, recoveryStatus: 'backed_up' });
    toast.success('Recovery phrase backed up!');
    onClose();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(mnemonic.join(' '));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="w-full max-w-sm glass-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">Backup Recovery Phrase</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="glass border border-amber-500/20 rounded-xl p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-300">Never share these words. Store them offline safely.</p>
        </div>
        <div className="relative">
          <div className={cn('grid grid-cols-3 gap-2 transition-all', !revealed && 'blur-sm select-none pointer-events-none')}>
            {mnemonic.map((word, i) => (
              <div key={i} className="glass border border-white/10 rounded-xl p-2 flex items-center gap-1.5">
                <span className="text-[10px] text-muted-foreground w-3">{i + 1}</span>
                <span className="text-xs font-mono">{word}</span>
              </div>
            ))}
          </div>
          {!revealed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button onClick={() => setRevealed(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium shadow-[0_0_20px_rgba(0,149,255,0.4)]">
                <Eye className="w-4 h-4" /> Reveal
              </button>
            </div>
          )}
        </div>
        {revealed && (
          <button onClick={handleCopy} className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-white w-full transition-colors">
            {copied ? <><Check className="w-4 h-4 text-green-400" />Copied!</> : <><Copy className="w-4 h-4" />Copy all words</>}
          </button>
        )}
        <label className="flex items-start gap-3 cursor-pointer">
          <div onClick={() => setConfirmed(!confirmed)}
            className={cn('w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors',
              confirmed ? 'bg-primary border-primary' : 'bg-white/5 border-white/20')}>
            {confirmed && <Check className="w-3 h-3 text-white" />}
          </div>
          <span className="text-sm text-muted-foreground">I've written down my recovery phrase</span>
        </label>
        <button onClick={handleConfirm} disabled={!confirmed || !revealed}
          className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-50 shadow-[0_0_20px_rgba(0,149,255,0.3)]">
          I've Backed Up
        </button>
      </motion.div>
    </motion.div>
  );
}

function AddWalletSheet({ onClose }: { onClose: () => void }) {
  const { user } = useAuthStore();
  const { addWallet } = useWallet();
  const [mode, setMode] = useState<'choose' | 'create' | 'import'>('choose');
  const [walletName, setWalletName] = useState('');
  const [importTab, setImportTab] = useState<'phrase' | 'key'>('phrase');
  const [importWords, setImportWords] = useState<string[]>(Array(12).fill(''));
  const [importKey, setImportKey] = useState('');
  const [importName, setImportName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdMnemonic, setCreatedMnemonic] = useState<string[] | null>(null);
  const [createdWalletId, setCreatedWalletId] = useState<string | null>(null);

  const handleCreate = async () => {
    if (!walletName.trim()) return;
    setIsLoading(true);
    const { wallet, mnemonic } = await walletService.createWallet(walletName.trim(), user?.id ?? 'demo');
    setIsLoading(false);
    addWallet(wallet);
    setCreatedMnemonic(mnemonic);
    setCreatedWalletId(wallet.id);
    toast.success('Wallet created!');
  };

  const handleImport = async () => {
    setIsLoading(true);
    setError('');
    const phraseOrKey = importTab === 'phrase' ? importWords.join(' ').trim() : importKey.trim();
    const { wallet, error: err } = await walletService.importWallet(importName || 'Imported Wallet', phraseOrKey, user?.id ?? 'demo', importTab === 'key');
    setIsLoading(false);
    if (err) { setError(err); return; }
    if (wallet) { addWallet(wallet); toast.success('Wallet imported!'); onClose(); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      {createdMnemonic && createdWalletId ? (
        <BackupSheet walletId={createdWalletId} mnemonic={createdMnemonic} onClose={onClose} />
      ) : (
        <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
          className="w-full max-w-sm glass-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {mode !== 'choose' && (
                <button onClick={() => setMode('choose')} className="text-muted-foreground hover:text-white">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
              )}
              <h3 className="font-bold text-lg">
                {mode === 'choose' ? 'Add Wallet' : mode === 'create' ? 'Create Wallet' : 'Import Wallet'}
              </h3>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-white"><X className="w-5 h-5" /></button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'choose' && (
              <motion.div key="choose" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-3">
                <button onClick={() => setMode('create')}
                  className="glass-card p-6 flex flex-col items-center gap-3 hover:border-primary/40 hover:shadow-[0_0_15px_rgba(0,149,255,0.15)] transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-sm">Create New</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Fresh wallet</p>
                  </div>
                </button>
                <button onClick={() => setMode('import')}
                  className="glass-card p-6 flex flex-col items-center gap-3 hover:border-primary/40 hover:shadow-[0_0_15px_rgba(0,149,255,0.15)] transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                    <Download className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-sm">Import</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Recovery phrase</p>
                  </div>
                </button>
              </motion.div>
            )}

            {mode === 'create' && (
              <motion.div key="create" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <Input value={walletName} onChange={e => setWalletName(e.target.value)} placeholder="Wallet name (e.g. Main Wallet)"
                  className="h-12 bg-white/5 border-white/10 rounded-xl" />
                <button onClick={handleCreate} disabled={isLoading || !walletName.trim()}
                  className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center shadow-[0_0_20px_rgba(0,149,255,0.3)]">
                  {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Wallet'}
                </button>
              </motion.div>
            )}

            {mode === 'import' && (
              <motion.div key="import" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <Input value={importName} onChange={e => setImportName(e.target.value)} placeholder="Wallet name"
                  className="h-10 bg-white/5 border-white/10 rounded-xl" />
                <div className="glass-card p-1 flex gap-1">
                  {(['phrase', 'key'] as const).map(t => (
                    <button key={t} onClick={() => setImportTab(t)}
                      className={cn('flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                        importTab === t ? 'bg-primary text-white' : 'text-muted-foreground')}>
                      {t === 'phrase' ? 'Recovery Phrase' : 'Private Key'}
                    </button>
                  ))}
                </div>
                {importTab === 'phrase' ? (
                  <div className="grid grid-cols-3 gap-2">
                    {importWords.map((w, i) => (
                      <div key={i} className="relative">
                        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">{i + 1}</span>
                        <input value={w} onChange={e => { const n = [...importWords]; n[i] = e.target.value; setImportWords(n); }}
                          className="w-full h-8 bg-white/5 border border-white/10 rounded-lg pl-5 pr-1 text-xs font-mono focus:outline-none focus:border-primary" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <textarea value={importKey} onChange={e => setImportKey(e.target.value)}
                    placeholder="Enter private key (0x...)" rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-mono focus:outline-none focus:border-primary resize-none" />
                )}
                {error && <p className="text-destructive text-sm">{error}</p>}
                <button onClick={handleImport} disabled={isLoading}
                  className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center shadow-[0_0_20px_rgba(0,149,255,0.3)]">
                  {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Import Wallet'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function AppWallet() {
  const { wallets, activeWalletId, setActiveWallet, removeWallet, updateWallet } = useWallet();
  const { user } = useAuthStore();
  const [showAdd, setShowAdd] = useState(false);
  const [backupWallet, setBackupWallet] = useState<{ id: string; mnemonic: string[] } | null>(null);
  const [connectedDapps, setConnectedDapps] = useState(MOCK_DAPPS);

  const displayWallets = wallets.length > 0 ? wallets : [{
    id: 'demo', name: 'Main Wallet', address: '0x7F3aC8b4D12e9fA03E21b67Cd4B2c',
    type: 'evm' as const, networkId: 'ethereum', isBackedUp: false,
    isActive: true, createdAt: new Date().toISOString(), recoveryStatus: 'not_backed_up' as const,
  }];

  const handleRename = async (id: string, name: string) => {
    await walletService.renameWallet(id, name);
    updateWallet(id, { name });
    toast.success('Wallet renamed');
  };

  const handleDelete = async (id: string) => {
    await walletService.deleteWallet(id, user?.id ?? 'demo');
    removeWallet(id);
    toast.success('Wallet removed');
  };

  const handleBackup = async (id: string) => {
    const mnemonic = await walletService.getMnemonic(id);
    if (mnemonic) setBackupWallet({ id, mnemonic });
    else toast.error('Recovery phrase not found. Please create a new wallet.');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-8 space-y-6">

      {/* Wallets Section */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base font-semibold">My Wallets</h2>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-primary/20 text-primary rounded-xl hover:bg-primary/30 transition-colors font-medium">
            <Plus className="w-4 h-4" /> Add Wallet
          </button>
        </div>

        <div className="space-y-3">
          <AnimatePresence>
            {displayWallets.map(w => (
              <WalletCard key={w.id} wallet={w} isActive={w.id === activeWalletId || (wallets.length === 0 && w.id === 'demo')}
                onRename={handleRename} onSetActive={setActiveWallet} onDelete={handleDelete} onBackup={handleBackup} />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Not backed up warning */}
      {displayWallets.some(w => !w.isBackedUp) && (
        <div className="glass border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-300">Backup your recovery phrase</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Your wallet won't be recoverable without a backup if you lose your device.
            </p>
          </div>
        </div>
      )}

      {/* Connected DApps */}
      <div>
        <h2 className="text-base font-semibold mb-3 px-1">Connected DApps</h2>
        {connectedDapps.length === 0 ? (
          <div className="glass-card p-8 flex flex-col items-center gap-3 text-center">
            <Link2Off className="w-8 h-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No DApps connected</p>
          </div>
        ) : (
          <div className="glass-card divide-y divide-border/50">
            {connectedDapps.map(dapp => (
              <div key={dapp.id} className="flex items-center gap-3 p-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
                  style={{ backgroundColor: dapp.color + '30', color: dapp.color }}>
                  {dapp.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{dapp.name}</p>
                  <p className="text-xs text-muted-foreground">{dapp.url}</p>
                </div>
                <button onClick={() => setConnectedDapps(d => d.filter(x => x.id !== dapp.id))}
                  className="text-xs text-muted-foreground border border-white/10 px-3 py-1.5 rounded-xl hover:text-destructive hover:border-destructive/30 transition-all">
                  Disconnect
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showAdd && <AddWalletSheet onClose={() => setShowAdd(false)} />}
        {backupWallet && (
          <BackupSheet walletId={backupWallet.id} mnemonic={backupWallet.mnemonic}
            onClose={() => setBackupWallet(null)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
