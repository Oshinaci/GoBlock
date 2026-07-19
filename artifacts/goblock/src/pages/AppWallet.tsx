import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, Plus, Download, Key, Shield, ExternalLink, Trash2 } from 'lucide-react';
import { walletAddressFull, totalPortfolioValue } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';

export default function AppWallet() {
  const dapps = [
    { name: 'Uniswap', url: 'app.uniswap.org', icon: 'bg-pink-500' },
    { name: 'Aave', url: 'app.aave.com', icon: 'bg-indigo-500' },
    { name: 'OpenSea', url: 'opensea.io', icon: 'bg-blue-500' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <h2 className="text-2xl font-bold mb-6">Wallet Management</h2>

      {/* Connected Wallet */}
      <div className="glass-card p-6 md:p-8 border-border relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -mr-20 -mt-20 group-hover:bg-primary/20 transition-colors"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent p-1">
              <div className="w-full h-full bg-background rounded-full flex items-center justify-center">
                <Wallet className="w-8 h-8 text-foreground" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold">Main Wallet</h3>
                <span className="bg-success/20 text-success text-[10px] font-bold px-2 py-0.5 rounded uppercase border border-success/30">Active</span>
              </div>
              <div className="font-mono text-sm text-muted-foreground mb-1">{walletAddressFull}</div>
            </div>
          </div>
          
          <div className="text-left md:text-right bg-background/50 p-4 rounded-xl border border-white/5 backdrop-blur-md">
            <div className="text-sm text-muted-foreground mb-1">Total Balance</div>
            <div className="text-2xl font-bold">{formatCurrency(totalPortfolioValue)}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button className="glass-card p-4 border border-border hover:border-primary/50 hover:bg-primary/5 transition-all flex items-center justify-center gap-2 font-medium">
          <Plus className="w-5 h-5" />
          Create New Wallet
        </button>
        <button className="glass-card p-4 border border-border hover:border-white/20 hover:bg-white/5 transition-all flex items-center justify-center gap-2 font-medium">
          <Download className="w-5 h-5" />
          Import Wallet
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Connected Apps */}
        <div className="glass-card p-6 border-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-primary" />
            Connected DApps
          </h3>
          <div className="space-y-4">
            {dapps.map((app, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-background rounded-xl border border-border">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${app.icon}`}>
                    {app.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{app.name}</div>
                    <div className="text-xs text-muted-foreground">{app.url}</div>
                  </div>
                </div>
                <button className="p-2 hover:bg-danger/10 text-muted-foreground hover:text-danger rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Security & Backup */}
        <div className="glass-card p-6 border-border">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-success" />
            Security & Backup
          </h3>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-4 bg-background hover:bg-white/5 rounded-xl border border-border transition-colors">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-muted-foreground" />
                <div className="text-left">
                  <div className="font-semibold text-sm">Backup Recovery Phrase</div>
                  <div className="text-xs text-muted-foreground">Reveal your 12-word seed phrase</div>
                </div>
              </div>
            </button>
            
            <button className="w-full flex items-center justify-between p-4 bg-background hover:bg-white/5 rounded-xl border border-border transition-colors">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-danger" />
                <div className="text-left">
                  <div className="font-semibold text-sm text-danger">Export Private Key</div>
                  <div className="text-xs text-muted-foreground">Warning: Never share this with anyone</div>
                </div>
              </div>
            </button>

            <button className="w-full flex items-center justify-between p-4 bg-background hover:bg-white/5 rounded-xl border border-border border-dashed transition-colors mt-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm">Connect Hardware Wallet</div>
                  <div className="text-xs text-muted-foreground">Ledger, Trezor supported</div>
                </div>
              </div>
              <Plus className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
