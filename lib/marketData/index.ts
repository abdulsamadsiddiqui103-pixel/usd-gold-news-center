import type { MarketDataAdapter, Quote } from "./types";
import { mockAdapter } from "./mockAdapter";
import { createTwelveDataAdapter } from "./twelveDataAdapter";

export const WATCHLIST_SYMBOLS = ["XAU/USD", "DXY", "EUR/USD", "GBP/USD", "USD/JPY", "XAG/USD"];
export const HERO_SYMBOL = "XAU/USD";
const CACHE_TTL_MS = 120_000;
let baseAdapter: MarketDataAdapter | null = null;
let cache: { key: string; data: Quote[]; expiresAt: number } | null = null;
function getBaseAdapter(): MarketDataAdapter {
  if (!baseAdapter) { const apiKey = process.env.TWELVEDATA_API_KEY; baseAdapter = apiKey ? createTwelveDataAdapter(apiKey) : mockAdapter; }
  return baseAdapter;
}
export function getMarketDataAdapter(): MarketDataAdapter {
  return {
    get providerName() { return getBaseAdapter().providerName; },
    async getQuote(symbol: string) { const [quote] = await this.getQuotes([symbol]); return quote; },
    async getQuotes(symbols: string[]) {
      const key = [...symbols].sort().join(","); const now = Date.now();
      if (cache && cache.key === key && cache.expiresAt > now) return cache.data;
      const data = await getBaseAdapter().getQuotes(symbols); cache = { key, data, expiresAt: now + CACHE_TTL_MS }; return data;
    },
  };
}
