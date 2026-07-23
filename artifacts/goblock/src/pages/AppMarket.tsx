import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { useLocation } from 'wouter';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import { marketService, MARKET_TOKENS } from '@/services/marketService';
import { useWatchlistStore } from '@/store/watchlistStore';
import { TokenIcon } from '@/components/common/TokenIcon';
import { PriceChange } from '@/components/common/PriceChange';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/lib/utils';
import type { MarketToken } from '@/types';

type Tab = 'all' | 'trending' | 'gainers' | 'losers' | 'watchlist';

const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'trending', label: 'Trending' },
  { id: 'gainers', label: 'Gainers' },
  { id: 'losers', label: 'Losers' },
  { id: 'watchlist', label: 'Watchlist' },
];

function SparklineChart({ data, positive }: { data: number[]; positive: boolean }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width={64} height={32}>
      <LineChart data={chartData}>
        <Line type="monotone" dataKey="v" stroke={positive ? '#16C784' : '#EA3943'} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

function TokenRow({ token, rank }: { token: MarketToken; rank: number }) {
  const [, navigate] = useLocation();
  const { toggle, isWatched } = useWatchlistStore();
  const watched = isWatched(token.id);
  const positive = token.change24h >= 0;

  const formatPrice = (p: number) => p > 1
    ? `$${p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${p.toFixed(6)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.04 }}
      onClick={() => navigate(`/app/market/${token.id}`)}
      className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer border-b border-border/30 last:border-0"
    >
      <span className="text-xs text-muted-foreground w-5 text-right flex-shrink-0">
        {token.rank ?? rank + 1}
      </span>
      <TokenIcon symbol={token.symbol} logo={token.logo} color={token.color} size="md" />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{token.name}</p>
        <p className="text-xs text-muted-foreground">{token.symbol}</p>
      </div>
      {token.sparkline && (
        <div className="hidden sm:block">
          <SparklineChart data={token.sparkline} positive={positive} />
        </div>
      )}
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-medium">{formatPrice(token.price)}</p>
        <PriceChange value={token.change24h} showIcon={false} className="text-xs" />
      </div>
      <button
        onClick={e => { e.stopPropagation(); toggle(token.id); }}
        className={cn('ml-1 p-1.5 rounded-full hover:bg-white/10 transition-all flex-shrink-0', watched ? 'text-amber-400' : 'text-muted-foreground')}
      >
        <Star className="w-4 h-4" fill={watched ? 'currentColor' : 'none'} />
      </button>
    </motion.div>
  );
}

export default function AppMarket() {
  const [tab, setTab] = useState<Tab>('all');
  const [query, setQuery] = useState('');
  const { tokenIds: watchlistIds } = useWatchlistStore();

  const tokens = useMemo<MarketToken[]>(() => {
    let list: MarketToken[] = [];
    switch (tab) {
      case 'trending': list = marketService.getTrending(); break;
      case 'gainers': list = marketService.getTopGainers(); break;
      case 'losers': list = marketService.getTopLosers(); break;
      case 'watchlist': list = MARKET_TOKENS.filter(t => watchlistIds.includes(t.id)); break;
      default: list = marketService.getAll(); break;
    }
    if (query) list = list.filter(t =>
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.symbol.toLowerCase().includes(query.toLowerCase())
    );
    return list;
  }, [tab, query, watchlistIds]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto pb-8">
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search tokens..."
          className="w-full h-11 pl-10 pr-4 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-primary/50 transition-colors"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto no-scrollbar">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
              tab === t.id ? 'bg-primary text-white shadow-[0_0_12px_rgba(0,149,255,0.3)]' : 'glass border border-white/10 text-muted-foreground hover:text-white'
            )}
          >
            {t.id === 'gainers' && <TrendingUp className="inline w-3 h-3 mr-1 text-green-400" />}
            {t.id === 'losers' && <TrendingDown className="inline w-3 h-3 mr-1 text-red-400" />}
            {t.id === 'watchlist' && <Star className="inline w-3 h-3 mr-1 text-amber-400" />}
            {t.label}
          </button>
        ))}
      </div>

      {/* Column Headers */}
      <div className="flex items-center gap-3 px-4 py-2 text-xs text-muted-foreground border-b border-border/30">
        <span className="w-5">#</span>
        <span className="w-9" />
        <span className="flex-1">Asset</span>
        <span className="hidden sm:block w-16">Chart</span>
        <span className="text-right">Price</span>
        <span className="w-9" />
      </div>

      {/* Token List */}
      <div className="glass-card overflow-hidden">
        <AnimatePresence mode="wait">
          {tokens.length === 0 ? (
            <EmptyState
              icon={tab === 'watchlist' ? <Star className="w-8 h-8" /> : <Search className="w-8 h-8" />}
              title={tab === 'watchlist' ? 'No tokens in watchlist' : 'No results'}
              description={tab === 'watchlist' ? 'Star tokens to add them here' : 'Try a different search term'}
            />
          ) : (
            <div>
              {tokens.map((token, i) => (
                <TokenRow key={token.id} token={token} rank={i} />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
