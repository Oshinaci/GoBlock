// ─── Auth Types ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  username?: string;
  avatar_url?: string;
  created_at: string;
  email_confirmed_at?: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// ─── Wallet Types ─────────────────────────────────────────────────────────────

export type WalletType = 'evm' | 'solana' | 'sui' | 'aptos';
export type NetworkType = 'ethereum' | 'base' | 'arbitrum' | 'optimism' | 'polygon' | 'bnb' | 'avalanche' | 'solana' | 'sui' | 'aptos';

export interface Wallet {
  id: string;
  name: string;
  address: string;
  type: WalletType;
  isBackedUp: boolean;
  isActive: boolean;
  networkId: string;
  createdAt: string;
  userId?: string;
  recoveryStatus: 'not_backed_up' | 'backed_up' | 'verified';
}

export interface WalletState {
  wallets: Wallet[];
  activeWalletId: string | null;
  isLoading: boolean;
}

// ─── Network Types ─────────────────────────────────────────────────────────────

export interface Network {
  id: string;
  name: string;
  chainId?: number;
  rpcUrl: string;
  symbol: string;
  explorer: string;
  color: string;
  icon: string;
  type: WalletType;
  isTestnet?: boolean;
}

// ─── Token Types ─────────────────────────────────────────────────────────────

export interface Token {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  change7d?: number;
  change30d?: number;
  marketCap?: number;
  volume24h?: number;
  balance: number;
  value: number;
  logo: string;
  color: string;
  address?: string;
  networkId?: string;
  decimals?: number;
  sparkline?: number[];
  allTimeHigh?: number;
  allTimeLow?: number;
}

export interface MarketToken extends Token {
  rank: number;
  priceHistory: { time: number; price: number }[];
}

// ─── Transaction Types ─────────────────────────────────────────────────────────

export type TransactionType = 'send' | 'receive' | 'swap' | 'buy' | 'bridge' | 'approve';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

export interface Transaction {
  id: string;
  hash?: string;
  type: TransactionType;
  status: TransactionStatus;
  from?: string;
  to?: string;
  token: string;
  tokenSymbol: string;
  amount: number;
  value: number;
  fee?: number;
  feeUsd?: number;
  timestamp: string;
  networkId: string;
  walletId?: string;
  metadata?: Record<string, unknown>;
}

// ─── Swap Types ─────────────────────────────────────────────────────────────

export interface SwapQuote {
  fromToken: Token;
  toToken: Token;
  fromAmount: number;
  toAmount: number;
  exchangeRate: number;
  priceImpact: number;
  minimumReceived: number;
  slippage: number;
  gasFee: number;
  gasFeeUsd: number;
  route: string[];
  estimatedTime: number; // seconds
  provider: string;
}

export interface SwapState {
  fromToken: Token | null;
  toToken: Token | null;
  fromAmount: string;
  quote: SwapQuote | null;
  isLoadingQuote: boolean;
  slippage: number;
  status: 'idle' | 'preview' | 'pending' | 'success' | 'failed';
}

// ─── Bridge Types ─────────────────────────────────────────────────────────────

export interface BridgeQuote {
  fromNetwork: Network;
  toNetwork: Network;
  token: Token;
  amount: number;
  receivedAmount: number;
  bridgeFee: number;
  gasFee: number;
  totalFeeUsd: number;
  estimatedTime: number; // minutes
  route: string;
  provider: string;
}

// ─── Notification Types ─────────────────────────────────────────────────────────

export type NotificationType = 'price_alert' | 'swap_completed' | 'bridge_completed' | 'received' | 'sent' | 'security' | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  timestamp: string;
  metadata?: Record<string, unknown>;
  actionUrl?: string;
}

// ─── Settings Types ─────────────────────────────────────────────────────────────

export type ThemeType = 'dark' | 'light' | 'system';
export type CurrencyType = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CNY' | 'IDR' | 'SGD' | 'AUD';
export type LanguageType = 'en' | 'id' | 'zh' | 'ja' | 'ko' | 'es' | 'fr' | 'de';

export interface NotificationSettings {
  priceAlerts: boolean;
  transactionUpdates: boolean;
  securityAlerts: boolean;
  marketNews: boolean;
  pushEnabled: boolean;
  emailEnabled: boolean;
}

export interface UserSettings {
  theme: ThemeType;
  language: LanguageType;
  currency: CurrencyType;
  notifications: NotificationSettings;
  biometricEnabled: boolean;
  autoLockTimeout: number; // minutes, 0 = disabled
  sessionTimeout: number; // hours
  hideBalances: boolean;
  defaultNetwork: string;
  slippageTolerance: number;
  gasPreference: 'slow' | 'standard' | 'fast';
}

// ─── Profile Types ─────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  bio?: string;
  website?: string;
  preferences: Partial<UserSettings>;
  walletCount: number;
  joinedAt: string;
}

// ─── Web3 Types ─────────────────────────────────────────────────────────────

export interface Web3Connection {
  address: string;
  chainId: number;
  networkId: string;
  isConnected: boolean;
  connector?: string;
}

export interface GasEstimate {
  slow: { price: bigint; time: number; usd: number };
  standard: { price: bigint; time: number; usd: number };
  fast: { price: bigint; time: number; usd: number };
}

export interface SendTransaction {
  to: string;
  token: Token;
  amount: string;
  note?: string;
  gasPreference: 'slow' | 'standard' | 'fast';
}

// ─── Portfolio Types ─────────────────────────────────────────────────────────────

export type PortfolioTimeframe = '24h' | '7d' | '30d' | '90d' | '1y' | 'all';

export interface PortfolioSnapshot {
  timestamp: number;
  value: number;
}

export interface PortfolioStats {
  totalValue: number;
  change24h: number;
  change24hPercent: number;
  change7d?: number;
  change7dPercent?: number;
  change30d?: number;
  change30dPercent?: number;
  bestPerformer?: Token;
  worstPerformer?: Token;
  pnl: number;
  pnlPercent: number;
}

// ─── Watchlist Types ─────────────────────────────────────────────────────────────

export interface WatchlistItem {
  id: string;
  tokenId: string;
  userId: string;
  addedAt: string;
  priceAlertAbove?: number;
  priceAlertBelow?: number;
}

// ─── Address Book ─────────────────────────────────────────────────────────────

export interface AddressBookEntry {
  id: string;
  name: string;
  address: string;
  network: string;
  avatar?: string;
  lastUsed?: string;
  note?: string;
}

// ─── Error Types ─────────────────────────────────────────────────────────────

export type AppErrorCode =
  | 'INSUFFICIENT_BALANCE'
  | 'REJECTED_BY_USER'
  | 'UNSUPPORTED_NETWORK'
  | 'RPC_ERROR'
  | 'CONNECTION_LOST'
  | 'INVALID_ADDRESS'
  | 'SLIPPAGE_EXCEEDED'
  | 'BRIDGE_FAILED'
  | 'AUTH_REQUIRED'
  | 'UNKNOWN';

export interface AppError {
  code: AppErrorCode;
  message: string;
  details?: unknown;
}
