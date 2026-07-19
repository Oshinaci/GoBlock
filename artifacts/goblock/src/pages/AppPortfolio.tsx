import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Search, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { mockTokens, totalPortfolioValue, pnl24h, pnlPercent } from '@/lib/mock-data';
import { formatCurrency, formatChange } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AppPortfolio() {
  const [search, setSearch] = useState("");
  const [selectedToken, setSelectedToken] = useState<any | null>(null);

  const filteredTokens = mockTokens.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Total & Chart */}
        <div className="w-full md:w-1/3 glass-card p-6 border-border flex flex-col">
          <div className="mb-6">
            <span className="text-muted-foreground text-sm font-medium">Total Balance</span>
            <h2 className="text-4xl font-bold tracking-tight text-glow mt-1">{formatCurrency(totalPortfolioValue)}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="bg-success/10 text-success px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-1 border border-success/20">
                <ArrowUpRight className="w-3 h-3" />
                {formatCurrency(pnl24h)} ({formatChange(pnlPercent)})
              </span>
              <span className="text-muted-foreground text-xs">24h</span>
            </div>
          </div>
          
          <div className="flex-1 min-h-[200px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={mockTokens}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {mockTokens.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#18181B', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-muted-foreground">Assets</span>
              <span className="font-bold text-lg">{mockTokens.length}</span>
            </div>
          </div>
        </div>

        {/* Token List */}
        <div className="w-full md:w-2/3 glass-card p-6 border-border flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h3 className="font-semibold text-lg">Holdings</h3>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search assets..." 
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="bg-background border border-border rounded-full pl-9 pr-4 py-2 text-sm w-full sm:w-[200px] focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <button className="p-2 glass rounded-full border border-border hover:bg-white/5 transition-colors">
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-border/50">
                  <th className="pb-3 font-medium px-2">Asset</th>
                  <th className="pb-3 font-medium text-right px-2">Price</th>
                  <th className="pb-3 font-medium text-right px-2">Balance</th>
                  <th className="pb-3 font-medium text-right px-2">Value</th>
                </tr>
              </thead>
              <tbody>
                {filteredTokens.map((token) => (
                  <tr 
                    key={token.id} 
                    className="border-b border-border/30 hover:bg-white/5 transition-colors cursor-pointer group"
                    onClick={() => setSelectedToken(token)}
                  >
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: token.color }}>
                          {token.logo}
                        </div>
                        <div>
                          <div className="font-medium text-sm group-hover:text-primary transition-colors">{token.name}</div>
                          <div className="text-xs text-muted-foreground">{token.symbol}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <div className="font-medium text-sm">{formatCurrency(token.price)}</div>
                      <div className={`text-xs ${token.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                        {formatChange(token.change24h)}
                      </div>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <div className="font-medium text-sm">{token.balance}</div>
                    </td>
                    <td className="py-4 px-2 text-right">
                      <div className="font-medium text-sm">{formatCurrency(token.value)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredTokens.length === 0 && (
              <div className="text-center py-10 text-muted-foreground">
                No assets found matching "{search}"
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={!!selectedToken} onOpenChange={() => setSelectedToken(null)}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border text-foreground">
          {selectedToken && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: selectedToken.color }}>
                    {selectedToken.logo}
                  </div>
                  {selectedToken.name} ({selectedToken.symbol})
                </DialogTitle>
              </DialogHeader>
              <div className="py-6 flex flex-col items-center">
                <span className="text-sm text-muted-foreground">Your Balance</span>
                <h2 className="text-4xl font-bold tracking-tight my-2">{selectedToken.balance}</h2>
                <span className="text-xl text-primary font-medium">{formatCurrency(selectedToken.value)}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <button className="bg-primary hover:bg-primary/90 text-white py-3 rounded-xl font-medium transition-colors">Send</button>
                <button className="bg-white/10 hover:bg-white/20 border border-white/10 py-3 rounded-xl font-medium transition-colors">Receive</button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
