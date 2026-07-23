import { useState, useMemo } from 'react';
import { useLocation, useParams } from 'wouter';
import { motion } from 'framer-motion';
import { Star, Send, Download, ArrowLeftRight, CreditCard, ExternalLink, ArrowLeft } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { marketService } from '@/services/marketService';
import { useWatchlistStore } from '@/store/watchlistStore';
import { TokenIcon } from '@/components/common/TokenIcon';
import { PriceChange } from '@/components/common/PriceChange';
import { cn } from '@/lib/utils';
import type { PortfolioTimeframe } from '@/types';

const TIMEFRAMES: PortfolioTimeframe[] = ['24h', '7d', '30d', '90d', '1y', 'all'];

const TIMEFRAME_LABELS: Record<PortfolioTimeframe, string> = {
  '24h': '24H', '7d': '7D', '30d': '30D', '90d': '90D', '1y': '1Y', 'all': 'All',
};

function formatLargeNumber(n: number) {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { value: number }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 text-sm shadow-xl">
      <p className="font-medium">${payload[0].value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
    </div>
  );
}

export default function AppTokenDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [timeframe, setTimeframe] = useState<PortfolioTimeframe>('30d');
  const { toggle, isWatched } = useWatchlistStore();

  const token = marketService.getById(params.id ?? '');
  const watched = isWatched(params.id ?? '');

  const chartData = useMemo(() => {
    if (!token) return [];
    const days: Record<PortfolioTimeframe, number> = { '24h': 1, '7d': 7, '30d': 30, '90d': 90, '1y': 365, 'all': 730 };
    const cutoff = Date.now() - days[timeframe] * 24 * 60 * 60 * 1000;
    return token.priceHistory
      .filter(p => p.time >= cutoff)
      .map(p => ({ time: p.time, price: p.price }));
  }, [token, timeframe]);

  const priceChange = useMemo(() => {
    if (chartData.length < 2) return 0;
    const start = chartData[0].price;
    const end = chartData[chartData.length - 1].price;
    return ((end - start) / start) * 100;
  }, [chartData]);

  const isPositive = priceChange >= 0;
  const chartColor = isPositive ? '#16C784' : '#EA3943';

  if (!token) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Token not found</p>
        <button onClick={() => navigate('/app/market')} className="text-primary hover:underline">Back to Market</button>
      </div>
    );
  }

  const formatPrice = (p: number) => p > 1
    ? `$${p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${p.toFixed(6)}`;

  const QUICK_ACTIONS = [
    { icon: Send, label: 'Send', href: '/app/send' },
    { icon: Download, label: 'Receive', href: '/app/receive' },
    { icon: ArrowLeftRight, label: 'Swap', href: '/app/swap' },
    { icon: CreditCard, label: 'Buy', href: '/app/buy' },
  ];

  const costBasis = token.price * 0.85; // mock cost basis
  const pnl = token.balance > 0 ? (token.price - costBasis) * token.balance : 0;
  const pnlPercent = costBasis > 0 ? ((token.price - costBasis) / costBasis) * 100 : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-8 space-y-4">
      {/* Back + Actions */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/app/market')}
          className="flex items-center gap-1.5 text-muted-foreground hover:text-white transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Market
        </button>
        <button onClick={() => toggle(token.id)}
          className={cn('p-2 rounded-full hover:bg-white/10 transition-all', watched ? 'text-amber-400' : 'text-muted-foreground')}>
          <Star className="w-5 h-5" fill={watched ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Header */}
      <div className="glass-card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <TokenIcon symbol={token.symbol} logo={token.logo} color={token.color} size="lg" />
            <div>
              <h1 className="font-bold text-xl">{token.name}</h1>
              <p className="text-sm text-muted-foreground">{token.symbol}</p>
            </div>
          </div>
          <span className="text-xs glass border border-white/10 px-2 py-1 rounded-full text-muted-foreground">
            #{token.rank}
          </span>
        </div>
        <div className="flex items-end gap-3">
          <span className="text-4xl font-black">{formatPrice(token.price)}</span>
          <PriceChange value={priceChange} className="mb-1 text-base" />
        </div>
      </div>

      {/* Chart */}
      <div className="glass-card p-4">
        {/* Timeframe tabs */}
        <div className="flex gap-1 mb-4">
          {TIMEFRAMES.map(tf => (
            <button key={tf} onClick={() => setTimeframe(tf)}
              className={cn(
                'flex-1 py-1.5 rounded-lg text-xs font-medium transition-all',
                timeframe === tf ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'
              )}>
              {TIMEFRAME_LABELS[tf]}
            </button>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="price" stroke={chartColor} strokeWidth={2}
              fill="url(#chartGrad)" dot={false} activeDot={{ r: 4, fill: chartColor }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Market Cap', value: token.marketCap ? formatLargeNumber(token.marketCap) : 'N/A' },
          { label: '24H Volume', value: token.volume24h ? formatLargeNumber(token.volume24h) : 'N/A' },
          { label: 'All Time High', value: token.allTimeHigh ? formatPrice(token.allTimeHigh) : 'N/A' },
          { label: 'All Time Low', value: token.allTimeLow ? formatPrice(token.allTimeLow) : 'N/A' },
        ].map(({ label, value }) => (
          <div key={label} className="glass-card p-4">
            <p className="text-xs text-muted-foreground mb-1">{label}</p>
            <p className="font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {/* My Holdings */}
      {token.balance > 0 && (
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">My Holdings</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">${token.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
              <p className="text-sm text-muted-foreground">{token.balance} {token.symbol}</p>
            </div>
            <div className="text-right">
              <p className={cn('font-semibold', pnl >= 0 ? 'text-green-400' : 'text-red-400')}>
                {pnl >= 0 ? '+' : ''}${Math.abs(pnl).toFixed(2)}
              </p>
              <p className={cn('text-xs', pnlPercent >= 0 ? 'text-green-400' : 'text-red-400')}>
                {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}% all time
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3">
        {QUICK_ACTIONS.map(({ icon: Icon, label, href }) => (
          <button key={label} onClick={() => navigate(href)}
            className="glass-card p-4 flex flex-col items-center gap-2 hover:bg-white/10 transition-all active:scale-95">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>

      {/* Explorer Link */}
      <button className="w-full glass-card p-4 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors">
        <ExternalLink className="w-4 h-4" />
        View on Explorer
      </button>
    </motion.div>
  );
}
