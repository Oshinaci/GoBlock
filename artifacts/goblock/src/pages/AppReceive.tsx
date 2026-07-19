import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Share, CheckCircle2 } from 'lucide-react';
import { walletAddressFull, mockNetworks } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';

export default function AppReceive() {
  const { toast } = useToast();
  const [activeNetwork, setActiveNetwork] = useState(mockNetworks[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddressFull);
    setCopied(true);
    toast({
      title: "Address Copied",
      description: "Wallet address copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-md mx-auto space-y-6"
    >
      <div className="glass-card p-6 border-border flex flex-col items-center text-center">
        <h2 className="text-xl font-bold mb-2">Receive Crypto</h2>
        <p className="text-sm text-muted-foreground mb-8">Scan QR code or copy address to receive</p>

        {/* Network Selector Tabs (Horizontal Scroll) */}
        <div className="w-full flex overflow-x-auto gap-2 pb-4 mb-4 no-scrollbar">
          {mockNetworks.map(net => (
            <button
              key={net.id}
              onClick={() => setActiveNetwork(net)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-colors border ${
                activeNetwork.id === net.id 
                  ? 'bg-primary/20 border-primary text-primary font-medium' 
                  : 'bg-background border-border text-muted-foreground hover:bg-white/5'
              }`}
            >
              <div className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] text-white" style={{ backgroundColor: net.color }}>
                {net.icon}
              </div>
              <span className="text-sm">{net.name}</span>
            </button>
          ))}
        </div>

        {/* QR Code Placeholder (Visual Only) */}
        <div className="bg-white p-4 rounded-3xl mb-6 relative group">
          <div className="w-48 h-48 bg-white flex flex-col justify-between">
            {/* Very simple visual approximation of a QR code */}
            <div className="w-full flex justify-between">
              <div className="w-12 h-12 border-4 border-black p-1"><div className="w-full h-full bg-black"></div></div>
              <div className="w-12 h-12 border-4 border-black p-1"><div className="w-full h-full bg-black"></div></div>
            </div>
            <div className="grid grid-cols-8 grid-rows-4 gap-1 w-full h-16 my-1">
              {[...Array(32)].map((_, i) => (
                <div key={i} className={`bg-black ${Math.random() > 0.5 ? 'opacity-100' : 'opacity-0'}`}></div>
              ))}
            </div>
            <div className="w-full flex justify-between items-end">
              <div className="w-12 h-12 border-4 border-black p-1"><div className="w-full h-full bg-black"></div></div>
              <div className="w-20 h-10 grid grid-cols-4 grid-rows-2 gap-1">
                 {[...Array(8)].map((_, i) => (
                  <div key={i} className={`bg-black ${Math.random() > 0.4 ? 'opacity-100' : 'opacity-0'}`}></div>
                ))}
              </div>
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <div className="w-10 h-10 rounded-xl bg-white shadow-lg p-1 border border-gray-100 flex items-center justify-center">
                 <div className="w-full h-full rounded-lg flex items-center justify-center text-white text-sm" style={{ backgroundColor: activeNetwork.color }}>
                   {activeNetwork.icon}
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="w-full bg-background rounded-2xl p-4 border border-border mb-6">
          <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider font-semibold">Your {activeNetwork.name} Address</div>
          <div className="font-mono text-sm break-all mb-4 text-foreground/90">{walletAddressFull}</div>
          
          <div className="flex gap-2">
            <button 
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-border py-2.5 rounded-xl transition-colors text-sm font-medium"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-border py-2.5 rounded-xl transition-colors text-sm font-medium">
              <Share className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>

        {/* Warning */}
        <div className="bg-warning/10 border border-warning/20 p-4 rounded-xl text-left w-full">
          <p className="text-xs text-yellow-500/90 leading-relaxed">
            <span className="font-bold">Important:</span> Only send {activeNetwork.name} network assets to this address. Sending other assets may result in permanent loss.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
