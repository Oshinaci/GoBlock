import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDownUp, Settings, AlertTriangle, Check, X, ExternalLink,
  ChevronDown, Search, Clock, History
} from 'lucide-react';
import { useLocation } from 'wouter';
import { mockTokens } from '@/lib/mock-data';
import { swapService } from '@/services/swapService';
import { TokenIcon } from '@/components/common/TokenIcon';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { Token, SwapQuote } from '@/types';

type SwapStatus = 'idle' | 'preview' | 'pending' | 'success' | 'failed';

const SLIPPAGE_OPTIONS = [0.1, 0.5, 1.0, 2.0];

function TokenSelector({ token, balance, onSelect }: {
  token: Token | null; balance?: number; onSelect: (t: Token) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const filtered = mockTokens.filter(t =>
    t.name.toLowerCase().includes(query.toLowerCase()) ||
    t.symbol.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-2 glass border border-white/10 rounded-xl hover:border-primary/30 transition-all">
        {token ? (
          <>
            <TokenIcon symbol={token.symbol} logo={token.logo} color={token.color} size="sm" />
            <span className="font-semibold text-sm">{token.symbol}</span>
          </>
        ) : <span className="text-sm text-muted-foreground">Select token</span>}
        <ChevronDown className="w-3 h-3 text-muted-foreground" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}>
            <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm glass-card p-4 space-y-3 max-h-[70vh] flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Select Token</h3>
                <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search token"
                  className="pl-9 h-10 bg-white/5 border-white/10 rounded-xl" autoFocus />
              </div>
              <div className="overflow-y-auto space-y-1 flex-1">
                {filtered.map(t => (
                  <button key={t.id} onClick={() => { onSelect(t); setOpen(false); setQuery(''); }}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left">
                    <TokenIcon symbol={t.symbol} logo={t.logo} color={t.color} size="sm" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.symbol}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{t.balance}</p>
                      <p className="text-xs text-muted-foreground">${t.value.toFixed(2)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function QuoteDetails({ quote }: { quote: SwapQuote }) {
  const [open, setOpen] = useState(false);
  const display = swapService.formatQuoteDisplay(quote);
  const impactColor = quote.priceImpact < 1 ? 'text-green-400' : quote.priceImpact < 3 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className="glass border border-white/10 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-3 hover:bg-white/5 transition-colors">
        <span className="text-xs text-muted-foreground">{display.rate}</span>
        <ChevronDown className={cn('w-4 h-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="overflow-hidden border-t border-white/10">
            <div className="p-3 space-y-2 text-sm">
              {[
                { label: 'Price Impact', value: display.priceImpact, cls: impactColor },
                { label: 'Minimum Received', value: display.minimumReceived },
                { label: 'Network Fee', value: display.gasFee },
                { label: 'Route', value: display.route },
              ].map(({ label, value, cls }) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">{label}</span>
                  <span className={cn('font-medium text-right', cls)}>{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AppSwap() {
  const [, navigate] = useLocation();
  const [fromToken, setFromToken] = useState<Token>(mockTokens[0]);
  const [toToken, setToToken] = useState<Token>(mockTokens[3]);
  const [amount, setAmount] = useState('');
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [status, setStatus] = useState<SwapStatus>('idle');
  const [txHash, setTxHash] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [showSlippage, setShowSlippage] = useState(false);
  const [gasPreference, setGasPreference] = useState<'slow' | 'standard' | 'fast'>('standard');
  const [error, setError] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);

  const fetchQuote = useCallback(async (fromAmt: string) => {
    const num = parseFloat(fromAmt);
    if (!num || num <= 0 || !fromToken || !toToken) { setQuote(null); return; }
    setIsLoadingQuote(true);
    const q = await swapService.getQuote({ fromToken, toToken, fromAmount: num, slippage, networkId: 'ethereum' });
    setIsLoadingQuote(false);
    setQuote(q);
  }, [fromToken, toToken, slippage]);

  useEffect(() => {
    const timer = setTimeout(() => fetchQuote(amount), 800);
    return () => clearTimeout(timer);
  }, [amount, fetchQuote]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
    setFromToken(toToken);
    setToToken(fromToken);
    setAmount('');
    setQuote(null);
  };

  const handleSwap = async () => {
    if (!quote) return;
    setStatus('preview');
  };

  const handleConfirmSwap = async () => {
    setStatus('pending');
    const { hash, error: err } = await swapService.executeSwap(quote!, '0x7F3a...4B2c');
    if (err) { setError(err); setStatus('failed'); return; }
    setTxHash(hash);
    setStatus('success');
  };

  const handleReset = () => {
    setStatus('idle');
    setAmount('');
    setQuote(null);
    setError('');
  };

  const numAmount = parseFloat(amount) || 0;
  const insufficientBalance = numAmount > fromToken.balance;

  // ─── Status: Preview ─────────────────────────────────────────────
  if (status === 'preview' && quote) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto">
        <div className="glass-card p-6 space-y-5">
          <h2 className="text-xl font-bold text-center">Review Swap</h2>

          <div className="glass border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <TokenIcon symbol={fromToken.symbol} logo={fromToken.logo} color={fromToken.color} size="lg" />
              <div>
                <p className="text-2xl font-bold">{numAmount} {fromToken.symbol}</p>
                <p className="text-sm text-muted-foreground">${(numAmount * fromToken.price).toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-border" />
              <ArrowDownUp className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="flex items-center gap-3">
              <TokenIcon symbol={toToken.symbol} logo={toToken.logo} color={toToken.color} size="lg" />
              <div>
                <p className="text-2xl font-bold">{quote.toAmount.toFixed(6)} {toToken.symbol}</p>
                <p className="text-sm text-muted-foreground">${(quote.toAmount * toToken.price).toFixed(2)}</p>
              </div>
            </div>
          </div>

          {quote.priceImpact > 2 && (
            <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-300">High price impact ({quote.priceImpact.toFixed(2)}%). You may receive significantly less than expected.</p>
            </div>
          )}

          <div className="space-y-2 text-sm">
            {[
              { label: 'Rate', value: swapService.formatQuoteDisplay(quote).rate },
              { label: 'Price Impact', value: swapService.formatQuoteDisplay(quote).priceImpact },
              { label: 'Min. Received', value: swapService.formatQuoteDisplay(quote).minimumReceived },
              { label: 'Network Fee', value: swapService.formatQuoteDisplay(quote).gasFee },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-medium">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStatus('idle')}
              className="flex-1 h-12 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all">
              Cancel
            </button>
            <button onClick={handleConfirmSwap}
              className="flex-1 h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(0,149,255,0.3)] hover:bg-primary/90 transition-all">
              Confirm Swap
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ─── Status: Pending ─────────────────────────────────────────────
  if (status === 'pending') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto">
        <div className="glass-card p-10 flex flex-col items-center gap-6 text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
            className="w-20 h-20 rounded-full border-4 border-primary/20 border-t-primary" />
          <div>
            <h2 className="text-xl font-bold mb-2">Transaction Pending</h2>
            <p className="text-muted-foreground text-sm">Swapping {numAmount} {fromToken.symbol} → {toToken.symbol}</p>
          </div>
          <p className="text-xs text-muted-foreground">Please wait, this may take a moment...</p>
        </div>
      </motion.div>
    );
  }

  // ─── Status: Success ─────────────────────────────────────────────
  if (status === 'success') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto">
        <div className="glass-card p-10 flex flex-col items-center gap-6 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(22,199,132,0.3)]">
            <Check className="w-10 h-10 text-green-400" strokeWidth={3} />
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold mb-2">Swap Successful!</h2>
            <p className="text-muted-foreground">{numAmount} {fromToken.symbol} → {quote?.toAmount.toFixed(6)} {toToken.symbol}</p>
          </div>
          {txHash && (
            <button className="flex items-center gap-1.5 text-sm text-primary hover:underline">
              <ExternalLink className="w-4 h-4" /> View on Explorer
            </button>
          )}
          <div className="flex gap-3 w-full">
            <button onClick={handleReset}
              className="flex-1 h-12 glass border border-white/10 rounded-xl font-medium hover:bg-white/5 transition-all">
              Swap Again
            </button>
            <button onClick={() => navigate('/app/history')}
              className="flex-1 h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(0,149,255,0.3)]">
              <History className="inline w-4 h-4 mr-1" /> History
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // ─── Status: Failed ──────────────────────────────────────────────
  if (status === 'failed') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto">
        <div className="glass-card p-10 flex flex-col items-center gap-6 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center">
            <X className="w-10 h-10 text-red-400" strokeWidth={3} />
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold mb-2">Swap Failed</h2>
            <p className="text-muted-foreground text-sm">{error || 'Transaction could not be completed.'}</p>
          </div>
          <button onClick={handleReset}
            className="w-full h-12 bg-primary text-white rounded-xl font-semibold shadow-[0_0_20px_rgba(0,149,255,0.3)]">
            Try Again
          </button>
        </div>
      </motion.div>
    );
  }

  // ─── Status: Idle (Main UI) ───────────────────────────────────────
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto">
      <div className="glass-card p-6 space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between relative z-10">
          <h2 className="text-xl font-bold">Swap</h2>
          <div className="relative">
            <button onClick={() => setShowSlippage(!showSlippage)}
              className="p-2 rounded-xl glass border border-white/10 hover:bg-white/5 transition-all text-muted-foreground hover:text-white">
              <Settings className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {showSlippage && (
                <motion.div initial={{ opacity: 0, scale: 0.95, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute right-0 top-10 glass-card p-4 w-64 z-20 space-y-3">
                  <p className="text-sm font-semibold">Slippage Tolerance</p>
                  <div className="flex gap-2">
                    {SLIPPAGE_OPTIONS.map(s => (
                      <button key={s} onClick={() => setSlippage(s)}
                        className={cn('flex-1 py-1.5 rounded-lg text-xs font-medium transition-all',
                          slippage === s ? 'bg-primary text-white' : 'glass border border-white/10 text-muted-foreground')}>
                        {s}%
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">Higher slippage = more likely to execute, less optimal price.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* From */}
        <div className="glass border border-white/10 rounded-2xl p-4 space-y-2 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">You pay</span>
            <span className="text-xs text-muted-foreground">
              Balance: {fromToken.balance} {fromToken.symbol}
              <button onClick={() => setAmount(fromToken.balance.toString())} className="text-primary ml-1 hover:underline">Max</button>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="0.0"
              className="flex-1 bg-transparent text-3xl font-bold outline-none placeholder:text-white/20 min-w-0" />
            <TokenSelector token={fromToken} onSelect={setFromToken} />
          </div>
          <p className="text-sm text-muted-foreground">${(numAmount * fromToken.price).toFixed(2)}</p>
        </div>

        {/* Swap direction button */}
        <div className="flex items-center justify-center relative z-10">
          <motion.button onClick={handleFlip} whileTap={{ scale: 0.9 }}
            animate={{ rotate: isFlipped ? 180 : 0 }} transition={{ duration: 0.3 }}
            className="w-10 h-10 rounded-2xl glass border border-white/20 flex items-center justify-center hover:border-primary/50 hover:text-primary transition-all shadow-lg">
            <ArrowDownUp className="w-4 h-4" />
          </motion.button>
        </div>

        {/* To */}
        <div className="glass border border-white/10 rounded-2xl p-4 space-y-2 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">You receive</span>
            <span className="text-xs text-muted-foreground">Balance: {toToken.balance} {toToken.symbol}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 text-3xl font-bold text-muted-foreground">
              {isLoadingQuote ? (
                <div className="w-8 h-8 border-2 border-white/10 border-t-primary rounded-full animate-spin" />
              ) : quote ? quote.toAmount.toFixed(6) : '0.0'}
            </div>
            <TokenSelector token={toToken} onSelect={setToToken} />
          </div>
          <p className="text-sm text-muted-foreground">
            ${quote ? (quote.toAmount * toToken.price).toFixed(2) : '0.00'}
          </p>
        </div>

        {/* Quote details */}
        {quote && <QuoteDetails quote={quote} />}

        {/* Gas preference */}
        <div className="flex gap-2 relative z-10">
          {(['slow', 'standard', 'fast'] as const).map(g => (
            <button key={g} onClick={() => setGasPreference(g)}
              className={cn('flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all',
                gasPreference === g ? 'bg-primary/20 text-primary border border-primary/30' : 'glass border border-white/10 text-muted-foreground')}>
              {g === 'slow' && <Clock className="inline w-3 h-3 mr-1" />}
              {g}
            </button>
          ))}
        </div>

        {/* Swap button */}
        <button onClick={handleSwap}
          disabled={!quote || !amount || parseFloat(amount) <= 0 || insufficientBalance || isLoadingQuote}
          className="w-full h-12 bg-primary text-white rounded-xl font-semibold transition-all shadow-[0_0_20px_rgba(0,149,255,0.3)] hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed relative z-10">
          {isLoadingQuote ? 'Getting quote...' : !amount || parseFloat(amount) <= 0 ? 'Enter an amount' : insufficientBalance ? `Insufficient ${fromToken.symbol}` : 'Swap'}
        </button>
      </div>
    </motion.div>
  );
}
