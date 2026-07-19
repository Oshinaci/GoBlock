import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Building, Smartphone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { mockTokens } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';

export default function AppBuy() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [token, setToken] = useState(mockTokens[0]);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("card");
  const [isProcessing, setIsProcessing] = useState(false);

  const buyTokens = mockTokens.slice(0, 5); // Just first 5 for buying
  const fee = parseFloat(amount) * 0.015 || 0;
  const total = parseFloat(amount) + fee || 0;
  const cryptoAmount = parseFloat(amount) / token.price || 0;

  const handleBuy = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep(3); // Success screen
    }, 2500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-md mx-auto"
    >
      <div className="glass-card p-6 border-border">
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-xl font-bold mb-6">Buy Crypto</h2>
            
            <div className="mb-6">
              <label className="text-sm font-medium text-muted-foreground mb-3 block">Select Asset</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                {buyTokens.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setToken(t)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                      token.id === t.id 
                        ? 'bg-primary/20 border-primary text-primary ring-2 ring-primary/50' 
                        : 'bg-background border-border hover:bg-white/5 text-muted-foreground'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: t.color }}>
                      {t.logo}
                    </div>
                    <span className="text-xs font-semibold">{t.symbol}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-background rounded-2xl p-6 border border-border mb-6">
              <div className="flex justify-between items-center mb-4 text-sm">
                <span className="text-muted-foreground">You Pay (USD)</span>
                <span className="font-medium text-primary">Change Currency</span>
              </div>
              <div className="flex items-center gap-2 border-b border-white/10 pb-2 mb-4">
                <span className="text-3xl font-bold text-muted-foreground">$</span>
                <input 
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="100"
                  className="bg-transparent text-5xl font-bold outline-none w-full text-foreground placeholder:text-muted-foreground/30"
                  autoFocus
                />
              </div>
              <div className="text-sm text-muted-foreground flex justify-between">
                <span>You receive ≈</span>
                <span className="font-semibold text-foreground">{cryptoAmount.toFixed(6)} {token.symbol}</span>
              </div>
            </div>

            <button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!amount || parseFloat(amount) < 10}
              onClick={() => setStep(2)}
            >
              Continue to Payment
            </button>
            {!amount || parseFloat(amount) < 10 ? (
              <p className="text-center text-xs text-muted-foreground mt-3">Minimum purchase: $10.00</p>
            ) : null}
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-3 mb-6">
              <button onClick={() => setStep(1)} className="p-2 hover:bg-white/10 rounded-full -ml-2">
                <ArrowRight className="w-5 h-5 rotate-180" />
              </button>
              <h2 className="text-xl font-bold">Payment Method</h2>
            </div>

            <div className="space-y-3 mb-8">
              <button 
                onClick={() => setMethod("card")}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  method === "card" ? 'border-primary bg-primary/10' : 'border-border bg-background hover:bg-white/5'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold">Credit / Debit Card</div>
                  <div className="text-xs text-muted-foreground">Visa, Mastercard • Fees: 1.5%</div>
                </div>
                {method === "card" && <CheckCircle2 className="w-5 h-5 text-primary" />}
              </button>

              <button 
                onClick={() => setMethod("bank")}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  method === "bank" ? 'border-primary bg-primary/10' : 'border-border bg-background hover:bg-white/5'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Building className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold">Bank Transfer</div>
                  <div className="text-xs text-muted-foreground">ACH, Wire • Fees: 0%</div>
                </div>
                {method === "bank" && <CheckCircle2 className="w-5 h-5 text-primary" />}
              </button>

              <button 
                className="w-full flex items-center gap-4 p-4 rounded-xl border border-border bg-background opacity-50 cursor-not-allowed"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <div className="font-semibold">Apple Pay</div>
                  <div className="text-xs text-muted-foreground">Available on iOS App</div>
                </div>
              </button>
            </div>

            <div className="bg-background rounded-xl p-4 border border-border mb-8 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Purchase Amount</span>
                <span>${parseFloat(amount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Processing Fee</span>
                <span>${fee.toFixed(2)}</span>
              </div>
              <div className="pt-3 border-t border-border flex justify-between font-bold text-base">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all box-glow-hover disabled:opacity-50 flex justify-center items-center gap-2"
              onClick={handleBuy}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : (
                `Pay $${total.toFixed(2)}`
              )}
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-8 text-center">
            <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Purchase Successful!</h2>
            <p className="text-muted-foreground mb-8">
              You have successfully bought {cryptoAmount.toFixed(4)} {token.symbol}. It will appear in your wallet shortly.
            </p>
            <div className="bg-background border border-border rounded-xl p-4 mb-8 text-left space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-medium">${parseFloat(amount).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Asset</span><span className="font-medium">{token.name}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Method</span><span className="font-medium capitalize">{method}</span></div>
            </div>
            <button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all"
              onClick={() => { setStep(1); setAmount(""); }}
            >
              Done
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
