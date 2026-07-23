import { useState } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Lock, Eye, Wifi, Check, ChevronLeft, ChevronRight, Copy,
  EyeOff, AlertTriangle, Wallet, Download, Zap
} from 'lucide-react';
import { walletService } from '@/services/walletService';
import { useAuthStore } from '@/store/authStore';
import { useWalletStore } from '@/store/walletStore';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { Wallet as WalletType } from '@/types';

type FlowType = 'choose' | 'create' | 'import';

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir < 0 ? 60 : -60, opacity: 0 }),
};

const SECURITY_TIPS = [
  { icon: Shield, title: 'Never share your recovery phrase', desc: 'Anyone with your phrase can access your funds.' },
  { icon: Lock, title: 'Enable biometric lock', desc: 'Use Face ID or fingerprint for quick, secure access.' },
  { icon: Eye, title: 'Use a strong password', desc: "Create a unique password you don't use elsewhere." },
  { icon: Wifi, title: 'Beware of phishing', desc: 'GOBlock will never ask for your recovery phrase.' },
];

export default function OnboardingPage() {
  const [, navigate] = useLocation();
  const { user, setOnboarded } = useAuthStore();
  const { addWallet } = useWalletStore();

  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [flow, setFlow] = useState<FlowType>('choose');
  const [walletName, setWalletName] = useState('Main Wallet');
  const [createdWallet, setCreatedWallet] = useState<WalletType | null>(null);
  const [mnemonic, setMnemonic] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [backedUp, setBackedUp] = useState(false);
  const [importTab, setImportTab] = useState<'phrase' | 'key'>('phrase');
  const [importWords, setImportWords] = useState<string[]>(Array(12).fill(''));
  const [importKey, setImportKey] = useState('');
  const [importName, setImportName] = useState('Imported Wallet');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const TOTAL_STEPS = 6;

  const goNext = () => {
    setDir(1);
    setStep(s => Math.min(s + 1, TOTAL_STEPS - 1));
  };

  const goBack = () => {
    setDir(-1);
    setStep(s => Math.max(s - 1, 0));
  };

  const handleCreateWallet = async () => {
    setIsLoading(true);
    setError('');
    const { wallet, mnemonic: m } = await walletService.createWallet(walletName, user?.id ?? 'demo');
    setIsLoading(false);
    setCreatedWallet(wallet);
    setMnemonic(m);
    addWallet(wallet);
    setDir(1);
    setStep(3); // Go to backup step
  };

  const handleImport = async () => {
    setIsLoading(true);
    setError('');
    const phraseOrKey = importTab === 'phrase' ? importWords.join(' ').trim() : importKey.trim();
    const { wallet, error: err } = await walletService.importWallet(importName, phraseOrKey, user?.id ?? 'demo', importTab === 'key');
    setIsLoading(false);
    if (err) { setError(err); return; }
    if (wallet) {
      setCreatedWallet(wallet);
      addWallet(wallet);
      setMnemonic([]);
      setDir(1);
      setStep(4); // Skip backup, go to security tips
    }
  };

  const handleCopyMnemonic = () => {
    navigator.clipboard.writeText(mnemonic.join(' '));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBackedUp = async () => {
    if (createdWallet) await walletService.markBackedUp(createdWallet.id);
    goNext();
  };

  const handleFinish = () => {
    setOnboarded(true);
    navigate('/app');
  };

  const stepContent = [
    // Step 0: Welcome
    <motion.div key="welcome" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex flex-col items-center text-center gap-6">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
        className="w-24 h-24 rounded-3xl bg-primary/20 flex items-center justify-center shadow-[0_0_40px_rgba(0,149,255,0.3)]">
        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
          <div className="w-6 h-6 bg-white rounded-full" />
        </div>
      </motion.div>
      <div>
        <h1 className="text-3xl font-black mb-2">Welcome to GOBlock</h1>
        <p className="text-muted-foreground">Your Web3 wallet for everything — DeFi, NFTs, multi-chain and more.</p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {['Multi-chain', 'DeFi Ready', 'Bank-grade Security', 'Self-custody'].map(chip => (
          <span key={chip} className="px-3 py-1 glass border border-white/10 rounded-full text-xs font-medium">{chip}</span>
        ))}
      </div>
      <div className="w-full space-y-3 mt-2">
        <button onClick={() => { setFlow('create'); goNext(); }}
          className="w-full h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(0,149,255,0.3)] hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
          <Wallet className="w-5 h-5" /> Create New Wallet
        </button>
        <button onClick={() => { setFlow('import'); setDir(1); setStep(2); }}
          className="w-full h-12 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all flex items-center justify-center gap-2">
          <Download className="w-5 h-5" /> Import Existing Wallet
        </button>
      </div>
    </motion.div>,

    // Step 1: Create Wallet
    <motion.div key="create" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex flex-col gap-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <Wallet className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold">Name your wallet</h2>
        <p className="text-muted-foreground text-sm mt-1">Give your wallet a memorable name</p>
      </div>
      <div className="space-y-3">
        <Input value={walletName} onChange={e => setWalletName(e.target.value)} placeholder="Wallet name"
          className="h-12 bg-white/5 border-white/10 rounded-xl text-center text-lg font-medium" />
        <div className="glass-card p-4 font-mono text-sm text-muted-foreground text-center rounded-xl">
          <p className="text-xs text-muted-foreground mb-1">Your address will be</p>
          <p className="text-primary">0x7F3a...4B2c</p>
        </div>
      </div>
      {error && <p className="text-destructive text-sm text-center">{error}</p>}
      <button onClick={handleCreateWallet} disabled={isLoading || !walletName.trim()}
        className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center shadow-[0_0_20px_rgba(0,149,255,0.3)]">
        {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Zap className="w-4 h-4 mr-2" />Create Wallet</>}
      </button>
    </motion.div>,

    // Step 2: Import Wallet
    <motion.div key="import" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex flex-col gap-5">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <Download className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold">Import Wallet</h2>
        <p className="text-muted-foreground text-sm mt-1">Enter your recovery phrase or private key</p>
      </div>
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
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">{i + 1}</span>
              <input value={w} onChange={e => { const newW = [...importWords]; newW[i] = e.target.value; setImportWords(newW); }}
                className="w-full h-9 bg-white/5 border border-white/10 rounded-lg pl-5 pr-2 text-xs font-mono focus:outline-none focus:border-primary" />
            </div>
          ))}
        </div>
      ) : (
        <textarea value={importKey} onChange={e => setImportKey(e.target.value)} placeholder="Enter your private key (0x...)"
          rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-mono focus:outline-none focus:border-primary resize-none" />
      )}
      {error && <p className="text-destructive text-sm">{error}</p>}
      <button onClick={handleImport} disabled={isLoading}
        className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center shadow-[0_0_20px_rgba(0,149,255,0.3)]">
        {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Import Wallet'}
      </button>
    </motion.div>,

    // Step 3: Backup Recovery Phrase
    <motion.div key="backup" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex flex-col gap-5">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-amber-400" />
        </div>
        <h2 className="text-2xl font-bold">Backup Recovery Phrase</h2>
        <p className="text-muted-foreground text-sm mt-1">Write these 12 words down. Never share them with anyone.</p>
      </div>
      <div className="glass border border-amber-500/20 rounded-xl p-3 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-300">Anyone with your recovery phrase can steal your funds. Store it offline.</p>
      </div>
      <div className="relative">
        <div className={cn('grid grid-cols-3 gap-2 transition-all duration-300', !revealed && 'blur-sm select-none pointer-events-none')}>
          {mnemonic.map((word, i) => (
            <div key={i} className="glass border border-white/10 rounded-xl p-2 flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
              <span className="text-sm font-mono font-medium">{word}</span>
            </div>
          ))}
        </div>
        {!revealed && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button onClick={() => setRevealed(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium shadow-[0_0_20px_rgba(0,149,255,0.4)]">
              <Eye className="w-4 h-4" /> Reveal Recovery Phrase
            </button>
          </div>
        )}
      </div>
      {revealed && (
        <button onClick={handleCopyMnemonic}
          className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors">
          {copied ? <><Check className="w-4 h-4 text-green-400" />Copied!</> : <><Copy className="w-4 h-4" />Copy to clipboard</>}
        </button>
      )}
      <label className="flex items-start gap-3 cursor-pointer">
        <div onClick={() => setBackedUp(!backedUp)}
          className={cn('w-5 h-5 rounded border flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors',
            backedUp ? 'bg-primary border-primary' : 'bg-white/5 border-white/20')}>
          {backedUp && <Check className="w-3 h-3 text-white" />}
        </div>
        <span className="text-sm text-muted-foreground">I've written down my recovery phrase in a safe place</span>
      </label>
      <button onClick={handleBackedUp} disabled={!backedUp || !revealed}
        className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(0,149,255,0.3)]">
        I've Backed Up
      </button>
      <button onClick={goNext} className="text-sm text-muted-foreground hover:text-white transition-colors text-center">
        Skip for now (not recommended)
      </button>
    </motion.div>,

    // Step 4: Security Tips
    <motion.div key="security" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex flex-col gap-5">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold">Security Tips</h2>
        <p className="text-muted-foreground text-sm mt-1">Stay safe in Web3</p>
      </div>
      <div className="space-y-3">
        {SECURITY_TIPS.map((tip, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-card p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <tip.icon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">{tip.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{tip.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
      <button onClick={goNext}
        className="w-full h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(0,149,255,0.3)] hover:bg-primary/90 transition-all">
        Got it!
      </button>
    </motion.div>,

    // Step 5: Wallet Ready
    <motion.div key="ready" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
      transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="flex flex-col items-center text-center gap-6">
      <div className="relative">
        {[...Array(8)].map((_, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1, 0], x: Math.cos(i * 45 * Math.PI / 180) * 60, y: Math.sin(i * 45 * Math.PI / 180) * 60 }}
            transition={{ duration: 2, delay: i * 0.1, repeat: Infinity, repeatDelay: 1 }}
            className="absolute w-2 h-2 rounded-full bg-primary top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        ))}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          className="w-24 h-24 rounded-full flex items-center justify-center"
          style={{ background: 'radial-gradient(circle, rgba(0,149,255,0.3), rgba(0,149,255,0.1))', boxShadow: '0 0 40px rgba(0,149,255,0.4)' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, delay: 0.4 }}>
            <Check className="w-12 h-12 text-primary" strokeWidth={3} />
          </motion.div>
        </motion.div>
      </div>
      <div>
        <h1 className="text-3xl font-black mb-2">You're all set! 🎉</h1>
        <p className="text-muted-foreground">Your GOBlock wallet is ready. Welcome to Web3.</p>
      </div>
      {createdWallet && (
        <div className="glass-card p-4 w-full text-left">
          <p className="text-xs text-muted-foreground mb-1">Your wallet</p>
          <p className="font-semibold">{createdWallet.name}</p>
          <p className="font-mono text-xs text-muted-foreground mt-1">{createdWallet.address}</p>
        </div>
      )}
      <button onClick={handleFinish}
        className="w-full h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_30px_rgba(0,149,255,0.5)] hover:bg-primary/90 transition-all">
        Start Using GOBlock
      </button>
    </motion.div>,
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-primary/8 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between p-4 pt-6">
        <button onClick={goBack} disabled={step === 0}
          className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-white disabled:opacity-0 transition-all">
          <ChevronLeft className="w-5 h-5" />
        </button>
        {/* Progress dots */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <motion.div key={i} animate={{ width: i === step ? 24 : 8, opacity: i <= step ? 1 : 0.3 }}
              className="h-2 rounded-full bg-primary transition-all duration-300" />
          ))}
        </div>
        <div className="w-9 h-9 flex items-center justify-center">
          {step > 0 && step < TOTAL_STEPS - 1 && step !== 1 && step !== 2 && (
            <button onClick={goNext} className="text-xs text-muted-foreground hover:text-white">Skip</button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center p-6 max-w-sm mx-auto w-full">
        <AnimatePresence custom={dir} mode="wait">
          {stepContent[step]}
        </AnimatePresence>
      </div>
    </div>
  );
}
