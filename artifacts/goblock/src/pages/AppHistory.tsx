import React, { Activity, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Send, Download, ArrowLeftRight, CreditCard, ExternalLink } from 'lucide-react';
import { mockTransactions } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AppHistory() {
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState<any | null>(null);

  const tabs = ['All', 'Completed', 'Pending', 'Failed'];

  const getIcon = (type: string) => {
    switch(type) {
      case 'receive': return <Download className="w-4 h-4 text-success" />;
      case 'send': return <Send className="w-4 h-4 text-foreground" />;
      case 'swap': return <ArrowLeftRight className="w-4 h-4 text-primary" />;
      case 'buy': return <CreditCard className="w-4 h-4 text-accent" />;
      case 'bridge': return <ArrowLeftRight className="w-4 h-4 text-secondary" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'completed') return 'text-success bg-success/10 border-success/20';
    if (status === 'pending') return 'text-warning bg-warning/10 border-warning/20';
    return 'text-danger bg-danger/10 border-danger/20';
  };

  const filteredTx = mockTransactions.filter(tx => {
    const matchesTab = activeTab === 'All' || tx.status.toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = tx.token.toLowerCase().includes(search.toLowerCase()) || tx.type.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      <div className="glass-card p-6 border-border flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex overflow-x-auto no-scrollbar gap-2">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-primary text-white box-glow' 
                  : 'bg-white/5 text-muted-foreground hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search transactions..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-background border border-border rounded-full pl-9 pr-4 py-2 text-sm w-full focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      <div className="glass-card overflow-hidden border-border">
        <div className="p-4 md:p-6 space-y-4">
          {filteredTx.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No transactions found
            </div>
          ) : (
            filteredTx.map((tx) => (
              <div 
                key={tx.id} 
                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-white/5"
                onClick={() => setSelectedTx(tx)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center border border-border bg-background shadow-inner">
                    {getIcon(tx.type)}
                  </div>
                  <div>
                    <div className="font-semibold capitalize text-base">{tx.type} {tx.token}</div>
                    <div className="text-xs text-muted-foreground flex gap-2 items-center mt-1">
                      <span>{tx.date}</span>
                      <span className="w-1 h-1 rounded-full bg-border"></span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold border ${getStatusColor(tx.status)}`}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-bold text-base ${tx.type === 'receive' || tx.type === 'buy' ? 'text-success' : ''}`}>
                    {tx.type === 'receive' || tx.type === 'buy' ? '+' : tx.type === 'send' ? '-' : ''}
                    {tx.amount} {tx.token.split(' ')[0]}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">{formatCurrency(tx.value)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border text-foreground">
          {selectedTx && (
            <>
              <DialogHeader>
                <DialogTitle className="text-center text-xl">Transaction Details</DialogTitle>
              </DialogHeader>
              
              <div className="py-6 flex flex-col items-center border-b border-border">
                <div className="w-16 h-16 rounded-full flex items-center justify-center border border-border bg-background mb-4">
                  {getIcon(selectedTx.type)}
                </div>
                <h2 className="text-3xl font-bold mb-1">
                  {selectedTx.type === 'receive' || selectedTx.type === 'buy' ? '+' : selectedTx.type === 'send' ? '-' : ''}
                  {selectedTx.amount} {selectedTx.token.split(' ')[0]}
                </h2>
                <div className={`px-2 py-1 rounded text-xs uppercase font-bold border mt-2 ${getStatusColor(selectedTx.status)}`}>
                  {selectedTx.status}
                </div>
              </div>

              <div className="py-4 space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium capitalize">{selectedTx.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">{selectedTx.date}</span>
                </div>
                {selectedTx.from && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">From</span>
                    <span className="font-mono text-primary font-medium">{selectedTx.from}</span>
                  </div>
                )}
                {selectedTx.to && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">To</span>
                    <span className="font-mono text-primary font-medium">{selectedTx.to}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Network Fee</span>
                  <span className="font-medium">$1.45</span>
                </div>
                
                <div className="pt-4 border-t border-border mt-4">
                  <a href="#" className="flex items-center justify-center gap-2 text-primary font-medium hover:text-primary/80 transition-colors">
                    View on Explorer
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
