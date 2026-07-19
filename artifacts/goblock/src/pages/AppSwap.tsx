import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownUp, Settings, Info } from 'lucide-react';
import { mockTokens } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function AppSwap() {
  const { toast } = useToast();
  const [fromToken, setFromToken] = useState(mockTokens[0]);
  const [toToken, setToToken] = useState(mockTokens[3]); // SOL
  const [amount, setAmount] = useState("");
  const [isSwapping, setIsSwapping] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);

  const numAmount = parseFloat(amount) || 0;
  const estimatedOutput = (numAmount * fromToken.price) / toToken.price;

  const handleSwapClick = () => {
    setIsFlipped(!isFlipped);
    setFromToken(toToken);
    setToToken(fromToken);
    setAmount("");
  };

  const executeSwap = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setIsSwapping(true);
    setTimeout(() => {
      setIsSwapping(false);
      toast({
        title: "Swap Successful",
        description: `Successfully swapped ${amount} ${fromToken.symbol} to ${estimatedOutput.toFixed(4)} ${toToken.symbol}`,
      });
      setAmount("");
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-md mx-auto"
    >
      <div className="glass-card p-6 border-border relative overflow-hidden">
        {/* Subtle bg glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="flex items-center justify-between mb-6 relative z-10">
          <h2 className="text-xl font-bold">Swap</h2>
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-muted-foreground hover:text-foreground">
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2 relative z-10">
          {/* From Box */}
          <div className="bg-background rounded-2xl p-4 border border-border focus-within:border-primary/50 transition-colors">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-muted-foreground">You pay</span>
              <span className="text-sm text-muted-foreground">Balance: {fromToken.balance}</span>
            </div>
            <div className="flex items-center gap-4">
              <input 
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.0"
                className="bg-transparent text-3xl font-bold outline-none flex-1 w-full text-foreground placeholder:text-muted"
                data-testid="swap-amount-input"
              />
              <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-border rounded-full px-3 py-1.5 transition-colors">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-sm" style={{ backgroundColor: fromToken.color }}>
                  {fromToken.logo}
                </div>
                <span className="font-semibold">{fromToken.symbol}</span>
              </button>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {amount ? formatCurrency(numAmount * fromToken.price) : "$0.00"}
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center -my-4 relative z-20">
            <button 
              onClick={handleSwapClick}
              className="bg-card border-4 border-background p-2 rounded-xl hover:bg-primary/20 hover:text-primary transition-all active:scale-95"
            >
              <motion.div
                animate={{ rotate: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <ArrowDownUp className="w-5 h-5" />
              </motion.div>
            </button>
          </div>

          {/* To Box */}
          <div className="bg-background rounded-2xl p-4 border border-border focus-within:border-primary/50 transition-colors">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-muted-foreground">You receive</span>
              <span className="text-sm text-muted-foreground">Balance: {toToken.balance}</span>
            </div>
            <div className="flex items-center gap-4">
              <input 
                type="text"
                value={amount ? estimatedOutput.toFixed(6) : ""}
                readOnly
                placeholder="0.0"
                className="bg-transparent text-3xl font-bold outline-none flex-1 w-full text-foreground placeholder:text-muted"
              />
              <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-border rounded-full px-3 py-1.5 transition-colors">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-sm" style={{ backgroundColor: toToken.color }}>
                  {toToken.logo}
                </div>
                <span className="font-semibold">{toToken.symbol}</span>
              </button>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {amount ? formatCurrency(estimatedOutput * toToken.price) : "$0.00"}
            </div>
          </div>
        </div>

        {/* Swap Details */}
        {amount && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 p-4 rounded-xl bg-white/5 border border-white/5 text-sm space-y-3"
          >
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rate</span>
              <span>1 {fromToken.symbol} = {(fromToken.price / toToken.price).toFixed(4)} {toToken.symbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Price Impact</span>
              <span className="text-success">&lt; 0.1%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1">Network Fee <Info className="w-3 h-3"/></span>
              <span>$2.45</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Route</span>
              <span className="font-medium text-primary">GOBlock Router</span>
            </div>
          </motion.div>
        )}

        <button 
          className="w-full mt-6 bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all box-glow-hover disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!amount || parseFloat(amount) <= 0 || isSwapping}
          onClick={executeSwap}
          data-testid="swap-submit-button"
        >
          {isSwapping ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Swapping...
            </div>
          ) : !amount ? (
            "Enter an amount"
          ) : (
            "Swap"
          )}
        </button>
      </div>
    </motion.div>
  );
}
