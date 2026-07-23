/**
 * Web3 client configuration
 * Uses Viem for EVM chains with mock fallbacks for development
 */

import { createPublicClient, http, type PublicClient, type Chain } from 'viem';
import { mainnet, base, arbitrum, optimism, polygon, bsc, avalanche } from 'viem/chains';
import type { Network } from '@/types';

// ─── Supported EVM Networks ───────────────────────────────────────────────────

export const SUPPORTED_NETWORKS: Network[] = [
  {
    id: 'ethereum',
    name: 'Ethereum',
    chainId: 1,
    rpcUrl: 'https://eth.llamarpc.com',
    symbol: 'ETH',
    explorer: 'https://etherscan.io',
    color: '#627EEA',
    icon: 'Ξ',
    type: 'evm',
  },
  {
    id: 'base',
    name: 'Base',
    chainId: 8453,
    rpcUrl: 'https://mainnet.base.org',
    symbol: 'ETH',
    explorer: 'https://basescan.org',
    color: '#0052FF',
    icon: 'B',
    type: 'evm',
  },
  {
    id: 'arbitrum',
    name: 'Arbitrum',
    chainId: 42161,
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    symbol: 'ETH',
    explorer: 'https://arbiscan.io',
    color: '#28A0F0',
    icon: 'A',
    type: 'evm',
  },
  {
    id: 'optimism',
    name: 'Optimism',
    chainId: 10,
    rpcUrl: 'https://mainnet.optimism.io',
    symbol: 'ETH',
    explorer: 'https://optimistic.etherscan.io',
    color: '#FF0420',
    icon: 'O',
    type: 'evm',
  },
  {
    id: 'polygon',
    name: 'Polygon',
    chainId: 137,
    rpcUrl: 'https://polygon-rpc.com',
    symbol: 'MATIC',
    explorer: 'https://polygonscan.com',
    color: '#8247E5',
    icon: 'M',
    type: 'evm',
  },
  {
    id: 'bnb',
    name: 'BNB Chain',
    chainId: 56,
    rpcUrl: 'https://bsc-dataseed.binance.org',
    symbol: 'BNB',
    explorer: 'https://bscscan.com',
    color: '#F3BA2F',
    icon: 'B',
    type: 'evm',
  },
  {
    id: 'avalanche',
    name: 'Avalanche',
    chainId: 43114,
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    symbol: 'AVAX',
    explorer: 'https://snowtrace.io',
    color: '#E84142',
    icon: 'A',
    type: 'evm',
  },
  // Future: non-EVM chains
  {
    id: 'solana',
    name: 'Solana',
    rpcUrl: 'https://api.mainnet-beta.solana.com',
    symbol: 'SOL',
    explorer: 'https://solscan.io',
    color: '#9945FF',
    icon: '◎',
    type: 'solana',
  },
  {
    id: 'sui',
    name: 'Sui',
    rpcUrl: 'https://fullnode.mainnet.sui.io',
    symbol: 'SUI',
    explorer: 'https://suiscan.xyz',
    color: '#4DA2FF',
    icon: 'S',
    type: 'sui',
  },
  {
    id: 'aptos',
    name: 'Aptos',
    rpcUrl: 'https://fullnode.mainnet.aptoslabs.com/v1',
    symbol: 'APT',
    explorer: 'https://explorer.aptoslabs.com',
    color: '#00C2CB',
    icon: 'A',
    type: 'aptos',
  },
];

export const NETWORK_MAP = Object.fromEntries(SUPPORTED_NETWORKS.map(n => [n.id, n]));

// Map viem chain objects
const VIEM_CHAINS: Record<string, Chain> = {
  ethereum: mainnet,
  base,
  arbitrum,
  optimism,
  polygon,
  bnb: bsc,
  avalanche,
};

// ─── Viem Public Clients ───────────────────────────────────────────────────────

const clientCache = new Map<string, PublicClient>();

export function getPublicClient(networkId: string): PublicClient | null {
  if (clientCache.has(networkId)) {
    return clientCache.get(networkId)!;
  }

  const chain = VIEM_CHAINS[networkId];
  const network = NETWORK_MAP[networkId];

  if (!chain || !network) return null;

  const client = createPublicClient({
    chain,
    transport: http(network.rpcUrl, { timeout: 10_000 }),
  }) as PublicClient;

  clientCache.set(networkId, client);
  return client;
}

// ─── Utilities ────────────────────────────────────────────────────────────────

export function getExplorerTxUrl(networkId: string, hash: string): string {
  const network = NETWORK_MAP[networkId];
  if (!network) return '#';
  return `${network.explorer}/tx/${hash}`;
}

export function getExplorerAddressUrl(networkId: string, address: string): string {
  const network = NETWORK_MAP[networkId];
  if (!network) return '#';
  return `${network.explorer}/address/${address}`;
}

export function isValidEvmAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatWei(wei: bigint, decimals = 18): string {
  const divisor = BigInt(10 ** decimals);
  const whole = wei / divisor;
  const frac = wei % divisor;
  const fracStr = frac.toString().padStart(decimals, '0').slice(0, 6).replace(/0+$/, '');
  return fracStr ? `${whole}.${fracStr}` : whole.toString();
}
