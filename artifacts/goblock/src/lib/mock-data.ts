export const mockTokens = [
  { id: "eth", name: "Ethereum", symbol: "ETH", price: 3847.23, change24h: 2.34, balance: 1.2847, value: 4940.18, logo: "Ξ", color: "#627EEA" },
  { id: "btc", name: "Bitcoin", symbol: "BTC", price: 67234.50, change24h: -0.87, balance: 0.0421, value: 2830.57, logo: "₿", color: "#F7931A" },
  { id: "bnb", name: "BNB", symbol: "BNB", price: 582.31, change24h: 1.12, balance: 3.5, value: 2038.09, logo: "B", color: "#F3BA2F" },
  { id: "sol", name: "Solana", symbol: "SOL", price: 182.45, change24h: 4.67, balance: 12.3, value: 2244.14, logo: "◎", color: "#9945FF" },
  { id: "matic", name: "Polygon", symbol: "MATIC", price: 0.87, change24h: -1.23, balance: 1200, value: 1044.00, logo: "M", color: "#8247E5" },
  { id: "arb", name: "Arbitrum", symbol: "ARB", price: 1.24, change24h: 3.45, balance: 500, value: 620.00, logo: "A", color: "#28A0F0" },
  { id: "op", name: "Optimism", symbol: "OP", price: 2.31, change24h: 5.12, balance: 200, value: 462.00, logo: "O", color: "#FF0420" },
  { id: "avax", name: "Avalanche", symbol: "AVAX", price: 38.92, change24h: -2.1, balance: 15, value: 583.80, logo: "A", color: "#E84142" },
]

export const totalPortfolioValue = 14762.78;
export const pnl24h = +342.18;
export const pnlPercent = +2.37;

export const mockTransactions = [
  { id: "1", type: "receive", token: "ETH", amount: 0.5, value: 1923.62, from: "0x1a2b...3c4d", date: "2025-07-18 14:32", status: "completed", hash: "0xabc...123" },
  { id: "2", type: "send", token: "USDT", amount: 500, value: 500, to: "0x5e6f...7g8h", date: "2025-07-18 11:15", status: "completed", hash: "0xdef...456" },
  { id: "3", type: "swap", token: "BNB → ETH", amount: 1.5, value: 873.47, date: "2025-07-17 09:20", status: "completed", hash: "0xghi...789" },
  { id: "4", type: "buy", token: "SOL", amount: 5, value: 912.25, date: "2025-07-16 16:45", status: "completed", hash: "0xjkl...012" },
  { id: "5", type: "bridge", token: "ETH → ARB", amount: 0.2, value: 769.45, date: "2025-07-16 10:00", status: "pending", hash: "0xmno...345" },
  { id: "6", type: "receive", token: "MATIC", amount: 300, value: 261.00, from: "0x9i0j...1k2l", date: "2025-07-15 13:22", status: "completed", hash: "0xpqr...678" },
];

export const mockNetworks = [
  { id: "eth", name: "Ethereum", rpc: "mainnet", color: "#627EEA", icon: "Ξ" },
  { id: "bsc", name: "BNB Chain", rpc: "bsc-mainnet", color: "#F3BA2F", icon: "B" },
  { id: "polygon", name: "Polygon", rpc: "polygon-mainnet", color: "#8247E5", icon: "M" },
  { id: "arbitrum", name: "Arbitrum", rpc: "arb-mainnet", color: "#28A0F0", icon: "A" },
  { id: "optimism", name: "Optimism", rpc: "op-mainnet", color: "#FF0420", icon: "O" },
  { id: "base", name: "Base", rpc: "base-mainnet", color: "#0052FF", icon: "B" },
  { id: "avalanche", name: "Avalanche", rpc: "avax-mainnet", color: "#E84142", icon: "A" },
  { id: "solana", name: "Solana", rpc: "solana-mainnet", color: "#9945FF", icon: "◎" },
]

export const trendingTokens = [
  { symbol: "ETH", change: "+2.34%", positive: true },
  { symbol: "SOL", change: "+4.67%", positive: true },
  { symbol: "OP", change: "+5.12%", positive: true },
  { symbol: "BTC", change: "-0.87%", positive: false },
]

export const walletAddress = "0x7F3a...4B2c";
export const walletAddressFull = "0x7F3aC8b4D12e9fA03E21b67Cd4B2c";