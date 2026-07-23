/**
 * Swap Service
 * Architecture designed for easy replacement with a real DEX aggregator
 * (0x Protocol, 1inch, Li.Fi, etc.)
 */

import type { Token, SwapQuote } from '@/types';

// ─── DEX Aggregator Interface ─────────────────────────────────────────────────
// Replace mock implementation with real API calls here

interface DexAggregatorAdapter {
  getQuote(params: GetQuoteParams): Promise<SwapQuote | null>;
  executeSwap(quote: SwapQuote, signerAddress: string): Promise<{ hash: string; error: string | null }>;
  getSupportedTokens(networkId: string): Promise<Token[]>;
}

interface GetQuoteParams {
  fromToken: Token;
  toToken: Token;
  fromAmount: number;
  slippage: number;
  networkId: string;
  userAddress?: string;
}

// ─── Mock DEX Adapter ─────────────────────────────────────────────────────────

class MockDexAdapter implements DexAggregatorAdapter {
  async getQuote(params: GetQuoteParams): Promise<SwapQuote | null> {
    if (!params.fromToken || !params.toToken || params.fromAmount <= 0) return null;

    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));

    const exchangeRate = params.toToken.price / params.fromToken.price;
    const toAmount = params.fromAmount * exchangeRate * (1 - 0.003); // 0.3% DEX fee
    const priceImpact = Math.min(params.fromAmount * params.fromToken.price * 0.0001, 5);
    const slippageMultiplier = 1 - params.slippage / 100;
    const gasFeeGwei = BigInt(25_000_000_000); // 25 gwei mock
    const gasUnits = 150_000;
    const ethPrice = 3847;
    const gasFeeEth = Number(gasFeeGwei) * gasUnits / 1e18;
    const gasFeeUsd = gasFeeEth * ethPrice;

    return {
      fromToken: params.fromToken,
      toToken: params.toToken,
      fromAmount: params.fromAmount,
      toAmount,
      exchangeRate,
      priceImpact,
      minimumReceived: toAmount * slippageMultiplier,
      slippage: params.slippage,
      gasFee: gasFeeEth,
      gasFeeUsd,
      route: [params.fromToken.symbol, 'USDC', params.toToken.symbol],
      estimatedTime: 15,
      provider: 'GOBlock DEX (Mock)',
    };
  }

  async executeSwap(_quote: SwapQuote, _signerAddress: string) {
    await new Promise(r => setTimeout(r, 2000));
    return { hash: `0x${crypto.randomUUID().replace(/-/g, '')}`, error: null };
  }

  async getSupportedTokens(_networkId: string): Promise<Token[]> {
    const { mockTokens } = await import('@/lib/mock-data');
    return mockTokens;
  }
}

// ─── Real 0x / 1inch adapter stub ─────────────────────────────────────────────
// Uncomment and implement to replace mock with real DEX aggregator

// class ZeroXAdapter implements DexAggregatorAdapter {
//   private apiKey = import.meta.env.VITE_0X_API_KEY;
//   private baseUrl = 'https://api.0x.org';
//
//   async getQuote(params: GetQuoteParams): Promise<SwapQuote | null> {
//     const response = await fetch(
//       `${this.baseUrl}/swap/v1/quote?` + new URLSearchParams({
//         sellToken: params.fromToken.address!,
//         buyToken: params.toToken.address!,
//         sellAmount: String(Math.floor(params.fromAmount * 10 ** (params.fromToken.decimals ?? 18))),
//         slippagePercentage: String(params.slippage / 100),
//         takerAddress: params.userAddress ?? '',
//       }),
//       { headers: { '0x-api-key': this.apiKey } }
//     );
//     if (!response.ok) return null;
//     const data = await response.json();
//     // Map 0x response to SwapQuote...
//   }
//
//   async executeSwap(quote: SwapQuote, _signerAddress: string) { ... }
//   async getSupportedTokens(_networkId: string) { ... }
// }

// ─── Swap Service ─────────────────────────────────────────────────────────────

const adapter: DexAggregatorAdapter = new MockDexAdapter();

export const swapService = {
  async getQuote(params: GetQuoteParams): Promise<SwapQuote | null> {
    return adapter.getQuote(params);
  },

  async executeSwap(quote: SwapQuote, signerAddress: string) {
    return adapter.executeSwap(quote, signerAddress);
  },

  async getSupportedTokens(networkId: string): Promise<Token[]> {
    return adapter.getSupportedTokens(networkId);
  },

  formatQuoteDisplay(quote: SwapQuote) {
    return {
      rate: `1 ${quote.fromToken.symbol} = ${(quote.toAmount / quote.fromAmount).toFixed(6)} ${quote.toToken.symbol}`,
      priceImpact: `${quote.priceImpact.toFixed(2)}%`,
      priceImpactSeverity:
        quote.priceImpact < 1 ? 'low' : quote.priceImpact < 3 ? 'medium' : 'high',
      minimumReceived: `${quote.minimumReceived.toFixed(6)} ${quote.toToken.symbol}`,
      gasFee: `~$${quote.gasFeeUsd.toFixed(2)}`,
      route: quote.route.join(' → '),
    };
  },
};
