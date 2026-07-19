import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { Send, Download, ArrowLeftRight, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { 
  totalPortfolioValue, 
  pnl24h, 
  pnlPercent, 
  mockTokens, 
  mockTransactions,
  trendingTokens 
} from '@/lib/mock-data';
import { formatCurrency, formatChange } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';

const dummyChartData = [
  { val: 14000 }, { val: 14200 }, { val: 14100 }, { val: 14400 }, 
  { val: 14300 }, { val: 14600 }, { val: 14762.78 }
];

export default function AppDashboard() {
  // Use framer motion to count up the balance roughly
  const [displayValue, setDisplayValue] = React.useState(0);
  
  useEffect(() => {
    const duration = 1000;
    const steps = 30;
    const stepTime = Math.abs(Math.floor(duration / steps));
    let current = 0;
    
    const timer = setInterval(() => {
      current += totalPortfolioValue / steps;
      if (current >= totalPortfolioValue) {
        setDisplayValue(totalPortfolioValue);
        clearInterval(timer);
      } else {
        setDisplayValue(current);
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="mb-2">
        <h2 className="text-2xl font-bold">Good morning, Alex 👋</h2>
        <p className="text-muted-foreground text-sm">July 18, 2025</p>
      </div>

      {/* Balance Card */}
      <div className="glass-card overflow-hidden relative border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background p-6 md:p-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -mr-20 -mt-20"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-muted-foreground font-medium">Total Portfolio Value</span>
              <div className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary border border-primary/30">MAINNET</div>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-glow mb-4">
              {formatCurrency(displayValue)}
            </h1>
            <div className="flex items-center gap-2">
              <span className="bg-success/10 text-success px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 border border-success/20">
                <ArrowUpRight className="w-4 h-4" />
                {formatCurrency(pnl24h)} ({formatChange(pnlPercent)})
              </span>
              <span className="text-muted-foreground text-sm">Today</span>
            </div>
          </div>
          
          <div className="w-full md:w-[300px] h-[100px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dummyChartData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0095FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0095FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#0095FF" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { icon: Send, label: "Send", href: "/app/send" },
          { icon: Download, label: "Receive", href: "/app/receive" },
          { icon: ArrowLeftRight, label: "Swap", href: "/app/swap" },
          { icon: CreditCard, label: "Buy", href: "/app/buy" },
        ].map((action, i) => (
          <Link key={i} href={action.href} className="flex flex-col items-center gap-3 cursor-pointer group" data-testid={`quick-action-${action.label.toLowerCase()}`}>
            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full glass flex items-center justify-center bg-card hover:bg-primary transition-colors border border-border group-hover:border-primary group-hover:box-glow">
              <action.icon className="w-6 h-6 text-foreground group-hover:text-white transition-colors" />
            </div>
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{action.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Mini */}
        <div className="lg:col-span-2 glass-card p-6 border-border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Your Assets</h3>
            <Link href="/app/portfolio" className="text-sm font-medium text-primary hover:text-primary/80 cursor-pointer">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {mockTokens.slice(0, 4).map((token) => (
              <div key={token.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-md" style={{ backgroundColor: token.color }}>
                    {token.logo}
                  </div>
                  <div>
                    <div className="font-semibold">{token.name}</div>
                    <div className="text-sm text-muted-foreground">{token.balance} {token.symbol}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{formatCurrency(token.value)}</div>
                  <div className={`text-sm ${token.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                    {formatChange(token.change24h)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6 border-border flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-lg">Recent Activity</h3>
            <Link href="/app/history" className="text-sm font-medium text-primary hover:text-primary/80 cursor-pointer">
              View All
            </Link>
          </div>
          <div className="space-y-4 flex-1">
            {mockTransactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border border-border bg-card`}>
                    {tx.type === 'receive' && <Download className="w-4 h-4 text-success" />}
                    {tx.type === 'send' && <Send className="w-4 h-4 text-foreground" />}
                    {tx.type === 'swap' && <ArrowLeftRight className="w-4 h-4 text-primary" />}
                    {tx.type === 'buy' && <CreditCard className="w-4 h-4 text-accent" />}
                    {tx.type === 'bridge' && <ArrowLeftRight className="w-4 h-4 text-secondary" />}
                  </div>
                  <div>
                    <div className="font-medium capitalize text-sm">{tx.type} {tx.token}</div>
                    <div className="text-xs text-muted-foreground">{tx.date.split(' ')[0]}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-semibold text-sm ${tx.type === 'receive' || tx.type === 'buy' ? 'text-success' : ''}`}>
                    {tx.type === 'receive' || tx.type === 'buy' ? '+' : ''}
                    {tx.amount} {tx.token.split(' ')[0]}
                  </div>
                  <div className="text-xs text-muted-foreground">{formatCurrency(tx.value)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trending Ticker */}
      <div className="glass-card p-4 border-border overflow-hidden flex items-center gap-4">
        <span className="text-xs font-bold text-muted-foreground whitespace-nowrap uppercase tracking-wider shrink-0">Trending</span>
        <div className="flex gap-8 animate-[slideLeft_20s_linear_infinite] whitespace-nowrap min-w-max">
          {trendingTokens.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="font-medium">{t.symbol}</span>
              <span className={`text-xs ${t.positive ? 'text-success' : 'text-danger'}`}>{t.change}</span>
            </div>
          ))}
          {/* Duplicate for seamless marquee */}
          {trendingTokens.map((t, i) => (
            <div key={`dup-${i}`} className="flex items-center gap-2">
              <span className="font-medium">{t.symbol}</span>
              <span className={`text-xs ${t.positive ? 'text-success' : 'text-danger'}`}>{t.change}</span>
            </div>
          ))}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}} />
    </motion.div>
  );
}
