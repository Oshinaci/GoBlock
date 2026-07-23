import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { TrendingUp, TrendingDown, Filter } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { mockTokens, totalPortfolioValue, pnl24h, pnlPercent } from '@/lib/mock-data';
import { marketService } from '@/services/marketService';
import { TokenIcon } from '@/components/common/TokenIcon';
import { PriceChange } from '@/components/common/PriceChange';
import { useSettingsStore } from '@/store/settingsStore';
import { cn } from '@/lib/utils';
import type { PortfolioTimeframe } from '@/types';

const TIMEFRAMES: { id: PortfolioTimeframe; label: string }[] = [
  { id: '24h', label: '24H' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
  { id: '1y', label: '1Y' },
];

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { value: number }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-xl">
      <p className="text-sm font-medium">${payload[0].value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
    </div>
  );
}

export default function AppPortfolio() {
  const [, navigate] = useLocation();
  const [timeframe, setTimeframe] = useState<PortfolioTimeframe>('30d');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { hideBalances } = useSettingsStore();

  const portfolioHistory = useMemo(() => marketService.getPortfolioHistory(timeframe), [timeframe]);

  const timeframeChanges: Record<PortfolioTimeframe, { value: number; percent: number }> = {
    '24h': { value: pnl24h, percent: pnlPercent },
    '7d': { value: 841.32, percent: 6.04 },
    '30d': { value: 2104.18, percent: 16.61 },
    '90d': { value: 3891.45, percent: 35.79 },
    '1y': { value: 6218.30, percent: 72.84 },
    'all': { value: 9102.60, percent: 160.2 },
  };

  const currentChange = timeframeChanges[timeframe];
  const isPositive = currentChange.percent >= 0;
  const chartColor = isPositive ? '#16C784' : '#EA3943';

  const pieData = mockTokens.map(t => ({ name: t.symbol, value: t.value, color: t.color }));

  const mask = (val: string) => hideBalances ? '••••••' : val;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto pb-8 space-y-6">

      {/* Portfolio Value + Chart */}
      <div className="glass-card p-6">
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Portfolio Value</p>
            <p className="text-4xl font-black tracking-tight">
              {mask(`$${totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`)}
            </p>
          </div>
          <div className="text-right">
            <div className={cn('flex items-center gap-1 justify-end text-sm font-medium',
              isPositive ? 'text-green-400' : 'text-red-400')}>
              {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {isPositive ? '+' : ''}${Math.abs(currentChange.value).toLocaleString()}
            </div>
            <p className={cn('text-xs', isPositive ? 'text-green-400' : 'text-red-400')}>
              {isPositive ? '+' : ''}{currentChange.percent.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Timeframe tabs */}
        <div className="flex gap-1 mb-4 mt-4">
          {TIMEFRAMES.map(tf => (
            <button key={tf.id} onClick={() => setTimeframe(tf.id)}
              className={cn(
                'flex-1 py-1.5 rounded-lg text-xs font-medium transition-all',
                timeframe === tf.id ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'
              )}>
              {tf.label}
            </button>
          ))}
        </div>

        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={portfolioHistory} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="timestamp" hide />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="value" stroke={chartColor} strokeWidth={2}
              fill="url(#portfolioGrad)" dot={false} activeDot={{ r: 4, fill: chartColor }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Holdings + Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Donut chart */}
        <div className="glass-card p-6 flex flex-col items-center justify-center lg:col-span-2">
          <h2 className="text-sm font-semibold text-muted-foreground mb-4 self-start">Allocation</h2>
          <div className="relative">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3}
                  dataKey="value" onMouseEnter={(_, i) => setActiveIndex(i)} onMouseLeave={() => setActiveIndex(null)}>
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={entry.color}
                      opacity={activeIndex === null || activeIndex === index ? 1 : 0.4} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-bold">{mask(`$${Math.floor(totalPortfolioValue / 1000)}K`)}</p>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 space-y-1.5 w-full">
            {mockTokens.map((t) => (
              <div key={t.id} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: t.color }} />
                <span className="text-xs text-muted-foreground flex-1">{t.symbol}</span>
                <span className="text-xs font-medium">{((t.value / totalPortfolioValue) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Token list */}
        <div className="glass-card lg:col-span-3 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border/50">
            <h2 className="font-semibold">Holdings</h2>
            <button className="p-1.5 glass border border-white/10 rounded-lg text-muted-foreground hover:text-white transition-colors">
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {/* Header row */}
          <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs text-muted-foreground border-b border-border/30">
            <span className="col-span-4">Asset</span>
            <span className="col-span-3 text-right">Price</span>
            <span className="col-span-2 text-right">Balance</span>
            <span className="col-span-3 text-right">Value</span>
          </div>

          {/* Token rows */}
          <div className="divide-y divide-border/30">
            {mockTokens.map((token, i) => (
              <motion.button
                key={token.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/app/market/${token.id}`)}
                className="w-full grid grid-cols-12 gap-2 items-center px-4 py-3 hover:bg-white/5 transition-colors text-left"
              >
                <div className="col-span-4 flex items-center gap-2">
                  <TokenIcon symbol={token.symbol} logo={token.logo} color={token.color} size="sm" />
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{token.symbol}</p>
                    <PriceChange value={token.change24h} showIcon={false} className="text-xs" />
                  </div>
                </div>
                <div className="col-span-3 text-right">
                  <p className="text-sm">${token.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                <div className="col-span-2 text-right">
                  <p className="text-sm text-muted-foreground">{token.balance}</p>
                </div>
                <div className="col-span-3 text-right">
                  <p className="text-sm font-medium">{mask(`$${token.value.toFixed(2)}`)}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
