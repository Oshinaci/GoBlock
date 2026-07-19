import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { QrCode, User, ScanLine, ArrowRight } from 'lucide-react';
import { mockTokens } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';

export default function AppSend() {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [token, setToken] = useState(mockTokens[0]);
  const [isSending, setIsSending] = useState(false);

  const mockContacts = [
    { name: "Alex K.", address: "0x1a2b...3c4d", avatar: "bg-blue-500" },
    { name: "Maria S.", address: "0x9f8e...7d6c", avatar: "bg-purple-500" },
    { name: "David L.", address: "0x5b4a...1e2f", avatar: "bg-emerald-500" }
  ];

  const handleSend = () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      toast({
        title: "Transaction Sent",
        description: `Successfully sent ${amount} ${token.symbol} to ${address}`,
      });
      setStep(1);
      setAddress("");
      setAmount("");
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-md mx-auto"
    >
      <div className="glass-card p-6 border-border">
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border -z-10 -translate-y-1/2"></div>
          {[1, 2, 3].map((num) => (
            <div 
              key={num} 
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors
                ${step >= num ? 'bg-primary text-white box-glow' : 'bg-card border border-border text-muted-foreground'}`}
            >
              {num}
            </div>
          ))}
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="text-xl font-bold mb-6">Send to</h2>
            
            <div className="relative mb-6">
              <input 
                type="text" 
                placeholder="Search name or enter address (0x...)" 
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full bg-background border border-border rounded-xl pl-4 pr-12 py-4 focus:outline-none focus:border-primary transition-colors"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/5 rounded-lg text-muted-foreground hover:text-primary transition-colors">
                <ScanLine className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4 text-sm font-medium text-muted-foreground">Recent</div>
            <div className="space-y-3 mb-8">
              {mockContacts.map((contact, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-white/10"
                  onClick={() => { setAddress(contact.address); setStep(2); }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${contact.avatar}`}>
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">{contact.name}</div>
                      <div className="text-xs text-muted-foreground font-mono">{contact.address}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!address}
              onClick={() => setStep(2)}
            >
              Continue
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-3 mb-6">
              <button onClick={() => setStep(1)} className="p-2 hover:bg-white/10 rounded-full -ml-2">
                <ArrowRight className="w-5 h-5 rotate-180" />
              </button>
              <h2 className="text-xl font-bold">Amount</h2>
            </div>

            <div className="bg-background rounded-2xl p-6 border border-border mb-6 flex flex-col items-center">
              <div className="flex items-center gap-2 mb-4 bg-white/5 py-1 px-3 rounded-full cursor-pointer hover:bg-white/10">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px]" style={{ backgroundColor: token.color }}>{token.logo}</div>
                <span className="font-medium">{token.symbol}</span>
              </div>
              
              <input 
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0"
                className="bg-transparent text-5xl font-bold outline-none text-center w-full text-foreground placeholder:text-muted-foreground/30 mb-2"
                autoFocus
              />
              
              <div className="text-muted-foreground text-sm">
                ≈ ${(parseFloat(amount) * token.price || 0).toFixed(2)} USD
              </div>
              
              <div className="mt-6 flex justify-between w-full text-sm">
                <span className="text-muted-foreground">Balance: {token.balance}</span>
                <button 
                  className="text-primary font-medium hover:text-primary/80"
                  onClick={() => setAmount(token.balance.toString())}
                >
                  USE MAX
                </button>
              </div>
            </div>

            <button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!amount || parseFloat(amount) <= 0}
              onClick={() => setStep(3)}
            >
              Review
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-3 mb-6">
              <button onClick={() => setStep(2)} className="p-2 hover:bg-white/10 rounded-full -ml-2">
                <ArrowRight className="w-5 h-5 rotate-180" />
              </button>
              <h2 className="text-xl font-bold">Review</h2>
            </div>

            <div className="space-y-4 mb-8">
              <div className="bg-background rounded-2xl p-4 border border-border flex justify-between items-center">
                <span className="text-muted-foreground text-sm">Sending</span>
                <div className="text-right">
                  <div className="font-bold text-lg">{amount} {token.symbol}</div>
                  <div className="text-sm text-muted-foreground">≈ ${(parseFloat(amount) * token.price).toFixed(2)}</div>
                </div>
              </div>
              
              <div className="bg-background rounded-2xl p-4 border border-border space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">To</span>
                  <span className="font-mono text-sm font-medium bg-white/5 px-2 py-1 rounded">{address}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">Network</span>
                  <span className="text-sm font-medium">Ethereum Mainnet</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-sm">Est. Network Fee</span>
                  <span className="text-sm font-medium">$1.45 (0.00038 ETH)</span>
                </div>
              </div>
            </div>

            <button 
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-xl transition-all box-glow-hover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              onClick={handleSend}
              disabled={isSending}
            >
              {isSending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Sending...
                </>
              ) : (
                "Confirm & Send"
              )}
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
