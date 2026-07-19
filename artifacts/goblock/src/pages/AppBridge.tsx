import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Info } from 'lucide-react';
import { mockNetworks, mockTokens } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';

export default function AppBridge() {
  const { toast } = useToast();
  const [fromNet, setFromNet] = useState(mockNetworks[0]); // ETH
  const [toNet, setToNet] = useState(mockNetworks[3]); // ARB
  const [token, setToken] = useState(mockTokens[0]); // ETH
  const [amount, setAmount] = useState("");
  const [isBridging, setIsBridging] = useState(false);

  const estimatedOutput = parseFloat(amount) * 0.999; // 0.1% fee
  
  const executeBridge = () => {
    setIsBridging(true);
    setTimeout(() => {
      setIsBridging(false);
      toast({
        title: "Bridge Initiated",
        description: `Bridging ${amount} ${token.symbol} from ${fromNet.name} to ${toNet.name}. This may take ~15 minutes.`,
      });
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
        <h2 className="text-xl font-bold mb-6">Bridge Assets</h2>

        <div className="space-y-2 mb-6">
          {/* From Network */}
          <div className="bg-background rounded-2xl p-4 border border-border">
            <span className="text-sm text-muted-foreground block mb-3">From Network</span>
            <select 
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-foreground font-medium outline-none appearance-none"
              value={fromNet.id}
              onChange={(e) => setFromNet(mockNetworks.find(n => n.id === e.target.value) || mockNetworks[0])}
            >
              {mockNetworks.map(net => (
                <option key={net.id} value={net.id} className="bg-card">{net.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-center -my-4 relative z-10">
            <div className="bg-card border-4 border-background p-2 rounded-full text-muted-foreground">
              <ArrowDown className="w-5 h-5" />
            </div>
          </div>

          {/* To Network */}
          <div className="bg-background rounded-2xl p-4 border border-border">
            <span className="text-sm text-muted-foreground block mb-3">To Network</span>
            <select 
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-foreground font-medium outline-none appearance-none"
              value={toNet.id}
              onChange={(e) => setToNet(mockNetworks.find(n => n.id === e.target.value) || mockNetworks[0])}
            >
              {mockNetworks.filter(n => n.id !== fromNet.id).map(net => (
                <option key={net.id} value={net.id} className="bg-card">{net.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Amount */}
        <div className="bg-background rounded-2xl p-4 border border-border focus-within:border-primary/50 transition-colors mb-6">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-muted-foreground">Amount</span>
            <span className="text-sm text-muted-foreground">Balance: {token.balance} {token.symbol}</span>
          </div>
          <div className="flex items-center gap-4">
            <input 
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.0"
              className="bg-transparent text-3xl font-bold outline-none flex-1 w-full text-foreground placeholder:text-muted"
            />
            <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-border rounded-full px-3 py-1.5 transition-colors">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: token.color }}>
                {token.logo}
              </div>
              <span className="font-semibold">{token.symbol}</span>
            </button>
          </div>
        </div>

        {amount && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-4 rounded-xl bg-secondary/10 border border-secondary/20 text-sm space-y-3 mb-6"
          >
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1">Estimated Output</span>
              <span className="font-bold text-foreground">{estimatedOutput.toFixed(6)} {token.symbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bridge Fee</span>
              <span>0.1%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Time</span>
              <span className="font-medium text-secondary">~15 Minutes</span>
            </div>
          </motion.div>
        )}

        <button 
          className="w-full bg-secondary hover:bg-secondary/90 text-white font-bold py-4 rounded-xl transition-all box-glow-hover disabled:opacity-50 flex justify-center items-center gap-2"
          onClick={executeBridge}
          disabled={isBridging || !amount || parseFloat(amount) <= 0}
        >
          {isBridging ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Initiating...
            </>
          ) : (
            "Bridge Assets"
          )}
        </button>
      </div>
    </motion.div>
  );
}
