import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Search, QrCode, Clipboard, Check, AlertTriangle, Clock, Zap, ChevronRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { mockTokens } from '@/lib/mock-data';
import { isValidEvmAddress, shortenAddress } from '@/lib/web3';
import { TokenIcon } from '@/components/common/TokenIcon';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Token } from '@/types';

type Step = 1 | 2 | 3;

const RECENT_CONTACTS = [
  { name: 'Alice', address: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b' },
  { name: 'Bob', address: '0x9f8e7d6c5b4a3928172635445362718293a4b5c6' },
  { name: 'Carol', address: '0xabcdef1234567890abcdef1234567890abcdef12' },
];

const GAS_OPTIONS = [
  { id: 'slow', label: 'Slow', cost: '$0.80', time: '5-10 min', icon: Clock },
  { id: 'standard', label: 'Standard', cost: '$1.40', time: '1-3 min', icon: Zap },
  { id: 'fast', label: 'Fast', cost: '$2.80', time: '<1 min', icon: Zap },
] as const;

type GasOption = typeof GAS_OPTIONS[number]['id'];

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir < 0 ? 40 : -40, opacity: 0 }),
};

export default function AppSend() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<Step>(1);
  const [dir, setDir] = useState(1);

  // Step 1
  const [recipient, setRecipient] = useState('');
  const [addressValid, setAddressValid] = useState<boolean | null>(null);

  // Step 2
  const [selectedToken, setSelectedToken] = useState<Token>(mockTokens[0]);
  const [amount, setAmount] = useState('');
  const [gasOption, setGasOption] = useState<GasOption>('standard');
  const [tokenSearch, setTokenSearch] = useState('');
  const [showTokenList, setShowTokenList] = useState(false);

  // Step 3
  const [isSending, setIsSending] = useState(false);

  const numAmount = parseFloat(amount) || 0;
  const usdValue = numAmount * selectedToken.price;
  const gasUsd = GAS_OPTIONS.find(g => g.id === gasOption)?.cost ?? '$1.40';
  const isInsufficient = numAmount > selectedToken.balance;

  const handleAddressChange = (val: string) => {
    setRecipient(val);
    if (val.length > 5) setAddressValid(isValidEvmAddress(val));
    else setAddressValid(null);
  };

  const handlePaste = async () => {
    const text = await navigator.clipboard.readText();
    handleAddressChange(text);
  };

  const goStep = (newStep: Step) => {
    setDir(newStep > step ? 1 : -1);
    setStep(newStep);
  };

  const handleSend = async () => {
    setIsSending(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsSending(false);
    toast.success(`Sent ${numAmount} ${selectedToken.symbol} to ${shortenAddress(recipient)}`);
    navigate('/app/history');
  };

  const filteredTokens = mockTokens.filter(t =>
    t.name.toLowerCase().includes(tokenSearch.toLowerCase()) ||
    t.symbol.toLowerCase().includes(tokenSearch.toLowerCase())
  );

  return (
    <div className="max-w-md mx-auto">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all',
              step === s ? 'bg-primary text-white shadow-[0_0_12px_rgba(0,149,255,0.4)]' :
                step > s ? 'bg-primary/30 text-primary' : 'bg-white/10 text-muted-foreground'
            )}>
              {step > s ? <Check className="w-3 h-3" /> : s}
            </div>
            {s < 3 && <div className={cn('flex-1 h-px w-8', step > s ? 'bg-primary/50' : 'bg-white/10')} />}
          </div>
        ))}
        <div className="flex-1 flex items-center gap-2 ml-2">
          <p className="text-sm text-muted-foreground">
            {step === 1 ? 'Recipient' : step === 2 ? 'Amount' : 'Review'}
          </p>
        </div>
      </div>

      <AnimatePresence custom={dir} mode="wait">
        {/* ── Step 1: Recipient ─── */}
        {step === 1 && (
          <motion.div key="step1" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="space-y-5">

            {/* Recent */}
            <div>
              <p className="text-xs text-muted-foreground mb-2">Recent</p>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {RECENT_CONTACTS.map(c => (
                  <button key={c.name} onClick={() => handleAddressChange(c.address)}
                    className="flex flex-col items-center gap-1.5 flex-shrink-0 hover:opacity-80 transition-opacity">
                    <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center font-bold text-primary">
                      {c.name[0]}
                    </div>
                    <span className="text-xs text-muted-foreground">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Address input */}
            <div className="glass-card p-4 space-y-3">
              <p className="text-sm font-medium">Wallet Address</p>
              <div className="relative">
                <input
                  value={recipient}
                  onChange={e => handleAddressChange(e.target.value)}
                  placeholder="0x... or ENS name"
                  className={cn(
                    'w-full h-12 px-4 bg-white/5 border rounded-xl text-sm font-mono focus:outline-none transition-colors',
                    addressValid === true ? 'border-green-500/50 focus:border-green-500' :
                      addressValid === false ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-primary/50'
                  )}
                />
              </div>
              {addressValid === false && (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Invalid address format
                </p>
              )}
              {addressValid === true && (
                <p className="text-xs text-green-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Valid address: {shortenAddress(recipient)}
                </p>
              )}
              <div className="flex gap-2">
                <button onClick={handlePaste}
                  className="flex items-center gap-1.5 text-xs px-3 py-2 glass border border-white/10 rounded-xl hover:bg-white/5 transition-all text-muted-foreground">
                  <Clipboard className="w-3 h-3" /> Paste
                </button>
                <button onClick={() => toast.info('QR Scanner coming soon')}
                  className="flex items-center gap-1.5 text-xs px-3 py-2 glass border border-white/10 rounded-xl hover:bg-white/5 transition-all text-muted-foreground">
                  <QrCode className="w-3 h-3" /> Scan QR
                </button>
              </div>
            </div>

            <button onClick={() => goStep(2)} disabled={addressValid !== true}
              className="w-full h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-40 shadow-[0_0_20px_rgba(0,149,255,0.3)] transition-all">
              Next
            </button>
          </motion.div>
        )}

        {/* ── Step 2: Amount ─── */}
        {step === 2 && (
          <motion.div key="step2" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="space-y-4">

            {/* Token selector */}
            <div className="glass-card p-4 space-y-3">
              <p className="text-sm font-medium">Token</p>
              <button onClick={() => setShowTokenList(!showTokenList)}
                className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
                <TokenIcon symbol={selectedToken.symbol} logo={selectedToken.logo} color={selectedToken.color} size="sm" />
                <div className="flex-1 text-left">
                  <p className="font-medium text-sm">{selectedToken.name}</p>
                  <p className="text-xs text-muted-foreground">Balance: {selectedToken.balance} {selectedToken.symbol}</p>
                </div>
                <ChevronRight className={cn('w-4 h-4 text-muted-foreground transition-transform', showTokenList && 'rotate-90')} />
              </button>

              <AnimatePresence>
                {showTokenList && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden">
                    <div className="relative mb-2">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                      <input value={tokenSearch} onChange={e => setTokenSearch(e.target.value)} placeholder="Search"
                        className="w-full h-9 pl-8 pr-3 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-primary/50" />
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {filteredTokens.map(t => (
                        <button key={t.id} onClick={() => { setSelectedToken(t); setShowTokenList(false); setAmount(''); }}
                          className={cn('w-full flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 transition-all',
                            selectedToken.id === t.id && 'bg-primary/10')}>
                          <TokenIcon symbol={t.symbol} logo={t.logo} color={t.color} size="sm" />
                          <span className="text-sm flex-1 text-left">{t.symbol}</span>
                          <span className="text-xs text-muted-foreground">{t.balance}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Amount */}
            <div className="glass-card p-5 text-center">
              <div className="flex items-center justify-center gap-3 mb-2">
                <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="0"
                  className="bg-transparent text-5xl font-black outline-none text-center w-48 placeholder:text-white/20" />
                <span className="text-xl text-muted-foreground font-semibold">{selectedToken.symbol}</span>
              </div>
              <p className="text-muted-foreground mb-4">≈ ${usdValue.toFixed(2)} USD</p>
              <button onClick={() => setAmount(selectedToken.balance.toString())}
                className="text-xs text-primary hover:underline">
                Max: {selectedToken.balance} {selectedToken.symbol}
              </button>
              {isInsufficient && (
                <p className="text-xs text-red-400 mt-2 flex items-center gap-1 justify-center">
                  <AlertTriangle className="w-3 h-3" /> Insufficient balance
                </p>
              )}
            </div>

            {/* Gas */}
            <div className="glass-card p-4 space-y-3">
              <p className="text-sm font-medium">Network Fee</p>
              <div className="grid grid-cols-3 gap-2">
                {GAS_OPTIONS.map(g => (
                  <button key={g.id} onClick={() => setGasOption(g.id)}
                    className={cn(
                      'p-3 rounded-xl text-left transition-all border',
                      gasOption === g.id ? 'bg-primary/10 border-primary/40 text-primary' : 'glass border-white/10 text-muted-foreground hover:text-white'
                    )}>
                    <p className="text-xs font-semibold">{g.label}</p>
                    <p className="text-xs font-bold mt-1">{g.cost}</p>
                    <p className="text-[10px] mt-0.5 opacity-70">{g.time}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => goStep(1)}
                className="h-12 px-6 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => goStep(3)} disabled={!amount || parseFloat(amount) <= 0 || isInsufficient}
                className="flex-1 h-12 bg-primary text-white rounded-xl font-semibold disabled:opacity-40 shadow-[0_0_20px_rgba(0,149,255,0.3)]">
                Review
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Step 3: Review ─── */}
        {step === 3 && (
          <motion.div key="step3" custom={dir} variants={slideVariants} initial="enter" animate="center" exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="space-y-4">

            <div className="glass-card p-6 space-y-4">
              <h2 className="text-lg font-bold text-center">Review Transaction</h2>

              <div className="text-center py-4">
                <TokenIcon symbol={selectedToken.symbol} logo={selectedToken.logo} color={selectedToken.color} size="xl" className="mx-auto mb-3" />
                <p className="text-4xl font-black">{numAmount} {selectedToken.symbol}</p>
                <p className="text-muted-foreground mt-1">≈ ${usdValue.toFixed(2)}</p>
              </div>

              <div className="space-y-3 text-sm">
                {[
                  { label: 'From', value: '0x7F3a...4B2c (Main Wallet)' },
                  { label: 'To', value: shortenAddress(recipient) },
                  { label: 'Network', value: 'Ethereum' },
                  { label: 'Fee', value: `${gasUsd} (${GAS_OPTIONS.find(g => g.id === gasOption)?.label})` },
                  { label: 'Total', value: `${numAmount} ${selectedToken.symbol} + ${gasUsd}` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between gap-4">
                    <span className="text-muted-foreground flex-shrink-0">{label}</span>
                    <span className="font-medium text-right truncate">{value}</span>
                  </div>
                ))}
              </div>

              <div className="glass border border-amber-500/20 rounded-xl p-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-300">Double-check the recipient address. Crypto transactions cannot be reversed.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => goStep(2)}
                className="h-12 px-6 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={handleSend} disabled={isSending}
                className="flex-1 h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(0,149,255,0.3)] disabled:opacity-70 flex items-center justify-center gap-2">
                {isSending ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                ) : 'Confirm & Send'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
