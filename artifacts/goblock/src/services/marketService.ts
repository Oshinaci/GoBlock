import type { MarketToken, PortfolioSnapshot, PortfolioTimeframe } from '@/types';

// ─── Extended mock market data ─────────────────────────────────────────────────

export const MARKET_TOKENS: MarketToken[] = [
  {
    id: 'eth', rank: 1, symbol: 'ETH', name: 'Ethereum',
    price: 3847.23, change24h: 2.34, change7d: 5.12, change30d: 12.4,
    marketCap: 462_000_000_000, volume24h: 18_400_000_000,
    balance: 1.2847, value: 4940.18, logo: 'Ξ', color: '#627EEA',
    allTimeHigh: 4878, allTimeLow: 0.43,
    priceHistory: generatePriceHistory(3847.23, 30),
    sparkline: generateSparkline(3847.23),
  },
  {
    id: 'btc', rank: 2, symbol: 'BTC', name: 'Bitcoin',
    price: 67234.50, change24h: -0.87, change7d: 2.1, change30d: 8.7,
    marketCap: 1_320_000_000_000, volume24h: 32_800_000_000,
    balance: 0.0421, value: 2830.57, logo: '₿', color: '#F7931A',
    allTimeHigh: 73750, allTimeLow: 0.0008,
    priceHistory: generatePriceHistory(67234, 30),
    sparkline: generateSparkline(67234),
  },
  {
    id: 'bnb', rank: 4, symbol: 'BNB', name: 'BNB',
    price: 582.31, change24h: 1.12, change7d: -2.3, change30d: 6.1,
    marketCap: 85_000_000_000, volume24h: 2_100_000_000,
    balance: 3.5, value: 2038.09, logo: 'B', color: '#F3BA2F',
    allTimeHigh: 686, allTimeLow: 0.04,
    priceHistory: generatePriceHistory(582.31, 30),
    sparkline: generateSparkline(582.31),
  },
  {
    id: 'sol', rank: 5, symbol: 'SOL', name: 'Solana',
    price: 182.45, change24h: 4.67, change7d: 8.9, change30d: 23.5,
    marketCap: 79_000_000_000, volume24h: 3_400_000_000,
    balance: 12.3, value: 2244.14, logo: '◎', color: '#9945FF',
    allTimeHigh: 259.96, allTimeLow: 0.50,
    priceHistory: generatePriceHistory(182.45, 30),
    sparkline: generateSparkline(182.45),
  },
  {
    id: 'matic', rank: 12, symbol: 'MATIC', name: 'Polygon',
    price: 0.87, change24h: -1.23, change7d: -3.4, change30d: 1.2,
    marketCap: 8_100_000_000, volume24h: 480_000_000,
    balance: 1200, value: 1044.00, logo: 'M', color: '#8247E5',
    allTimeHigh: 2.92, allTimeLow: 0.003,
    priceHistory: generatePriceHistory(0.87, 30),
    sparkline: generateSparkline(0.87),
  },
  {
    id: 'arb', rank: 18, symbol: 'ARB', name: 'Arbitrum',
    price: 1.24, change24h: 3.45, change7d: 6.7, change30d: -2.1,
    marketCap: 4_600_000_000, volume24h: 320_000_000,
    balance: 500, value: 620.00, logo: 'A', color: '#28A0F0',
    allTimeHigh: 2.39, allTimeLow: 0.75,
    priceHistory: generatePriceHistory(1.24, 30),
    sparkline: generateSparkline(1.24),
  },
  {
    id: 'op', rank: 22, symbol: 'OP', name: 'Optimism',
    price: 2.31, change24h: 5.12, change7d: 9.8, change30d: 18.2,
    marketCap: 3_100_000_000, volume24h: 280_000_000,
    balance: 200, value: 462.00, logo: 'O', color: '#FF0420',
    allTimeHigh: 4.84, allTimeLow: 0.40,
    priceHistory: generatePriceHistory(2.31, 30),
    sparkline: generateSparkline(2.31),
  },
  {
    id: 'avax', rank: 9, symbol: 'AVAX', name: 'Avalanche',
    price: 38.92, change24h: -2.1, change7d: 1.3, change30d: 5.6,
    marketCap: 16_100_000_000, volume24h: 620_000_000,
    balance: 15, value: 583.80, logo: 'A', color: '#E84142',
    allTimeHigh: 144.96, allTimeLow: 2.80,
    priceHistory: generatePriceHistory(38.92, 30),
    sparkline: generateSparkline(38.92),
  },
  {
    id: 'link', rank: 14, symbol: 'LINK', name: 'Chainlink',
    price: 14.82, change24h: 1.9, change7d: 4.2, change30d: 9.1,
    marketCap: 9_200_000_000, volume24h: 410_000_000,
    balance: 0, value: 0, logo: 'L', color: '#2A5ADA',
    allTimeHigh: 52.70, allTimeLow: 0.15,
    priceHistory: generatePriceHistory(14.82, 30),
    sparkline: generateSparkline(14.82),
  },
  {
    id: 'uni', rank: 20, symbol: 'UNI', name: 'Uniswap',
    price: 8.43, change24h: -0.5, change7d: 2.1, change30d: -4.3,
    marketCap: 5_000_000_000, volume24h: 190_000_000,
    balance: 0, value: 0, logo: 'U', color: '#FF007A',
    allTimeHigh: 44.97, allTimeLow: 1.03,
    priceHistory: generatePriceHistory(8.43, 30),
    sparkline: generateSparkline(8.43),
  },
  {
    id: 'aave', rank: 25, symbol: 'AAVE', name: 'Aave',
    price: 98.45, change24h: 6.7, change7d: 14.2, change30d: 28.4,
    marketCap: 1_500_000_000, volume24h: 95_000_000,
    balance: 0, value: 0, logo: 'A', color: '#B6509E',
    allTimeHigh: 666.86, allTimeLow: 26.02,
    priceHistory: generatePriceHistory(98.45, 30),
    sparkline: generateSparkline(98.45),
  },
  {
    id: 'atom', rank: 30, symbol: 'ATOM', name: 'Cosmos',
    price: 6.84, change24h: -3.2, change7d: -7.8, change30d: -12.1,
    marketCap: 2_600_000_000, volume24h: 120_000_000,
    balance: 0, value: 0, logo: '⚛', color: '#6F4E7C',
    allTimeHigh: 44.45, allTimeLow: 1.13,
    priceHistory: generatePriceHistory(6.84, 30),
    sparkline: generateSparkline(6.84),
  },
];

// ─── Helper functions ─────────────────────────────────────────────────────────

function generatePriceHistory(
  currentPrice: number,
  days: number
): { time: number; price: number }[] {
  const points = [];
  const now = Date.now();
  let price = currentPrice * 0.8;

  for (let i = days; i >= 0; i--) {
    price = price * (1 + (Math.random() - 0.47) * 0.05);
    points.push({
      time: now - i * 24 * 60 * 60 * 1000,
      price: Math.max(price, currentPrice * 0.5),
    });
  }

  // Ensure last point matches current price
  if (points.length > 0) {
    points[points.length - 1].price = currentPrice;
  }

  return points;
}

function generateSparkline(currentPrice: number): number[] {
  const points: number[] = [];
  let price = currentPrice * 0.9;
  for (let i = 0; i < 12; i++) {
    price = price * (1 + (Math.random() - 0.46) * 0.04);
    points.push(price);
  }
  points[points.length - 1] = currentPrice;
  return points;
}

// ─── Market Service ────────────────────────────────────────────────────────────

export const marketService = {
  getAll(): MarketToken[] {
    return MARKET_TOKENS;
  },

  getById(id: string): MarketToken | undefined {
    return MARKET_TOKENS.find((t) => t.id === id);
  },

  getTrending(): MarketToken[] {
    return [...MARKET_TOKENS].sort(() => Math.random() - 0.5).slice(0, 5);
  },

  getTopGainers(): MarketToken[] {
    return [...MARKET_TOKENS].sort((a, b) => b.change24h - a.change24h).slice(0, 5);
  },

  getTopLosers(): MarketToken[] {
    return [...MARKET_TOKENS].sort((a, b) => a.change24h - b.change24h).slice(0, 5);
  },

  search(query: string): MarketToken[] {
    const q = query.toLowerCase();
    return MARKET_TOKENS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.symbol.toLowerCase().includes(q) ||
        t.id.includes(q)
    );
  },

  getPortfolioHistory(timeframe: PortfolioTimeframe): PortfolioSnapshot[] {
    const now = Date.now();
    const days: Record<PortfolioTimeframe, number> = {
      '24h': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365,
      'all': 730,
    };
    const totalDays = days[timeframe];
    const intervals = Math.min(totalDays * 4, 200);
    const intervalMs = (totalDays * 24 * 60 * 60 * 1000) / intervals;

    const snapshots: PortfolioSnapshot[] = [];
    let value = 14762.78 * 0.75;

    for (let i = intervals; i >= 0; i--) {
      value = value * (1 + (Math.random() - 0.47) * 0.02);
      snapshots.push({
        timestamp: now - i * intervalMs,
        value: Math.max(value, 5000),
      });
    }

    snapshots[snapshots.length - 1].value = 14762.78;
    return snapshots;
  },
};
