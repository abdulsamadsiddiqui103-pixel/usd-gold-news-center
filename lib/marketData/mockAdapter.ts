import type { MarketDataAdapter, Quote } from "./types";
const BASELINES: Record<string, { label: string; price: number; dailyVolPct: number }> = {
  "XAU/USD": { label: "Gold / U.S. Dollar", price: 3612.4, dailyVolPct: 0.9 },
  "DXY": { label: "US Dollar Index", price: 106.3, dailyVolPct: 0.4 },
  "EUR/USD": { label: "Euro / U.S. Dollar", price: 1.0685, dailyVolPct: 0.5 },
  "GBP/USD": { label: "British Pound / U.S. Dollar", price: 1.268, dailyVolPct: 0.5 },
  "USD/JPY": { label: "U.S. Dollar / Japanese Yen", price: 154.2, dailyVolPct: 0.5 },
  "XAG/USD": { label: "Silver / U.S. Dollar", price: 41.8, dailyVolPct: 1.2 },
};
const state = new Map<string, { last: number; open: number }>();
function stepPrice(symbol: string): { price: number; open: number } {
  const base = BASELINES[symbol]; if (!base) throw new Error(`Unknown mock symbol: ${symbol}`);
  if (!state.has(symbol)) state.set(symbol, { last: base.price, open: base.price });
  const s = state.get(symbol)!; const stepPct = (base.dailyVolPct / 100) * (Math.random() - 0.5) * 0.6;
  s.last = Math.max(0.0001, s.last * (1 + stepPct)); return { price: s.last, open: s.open };
}
function toQuote(symbol: string): Quote {
  const base = BASELINES[symbol]; const { price, open } = stepPrice(symbol); const change = price - open;
  return { symbol, displaySymbol: base.label, price, change, changePercent: open ? (change / open) * 100 : 0, previousClose: open, timestamp: new Date().toISOString(), provider: "Simulated — add an API key to go live", isSimulated: true };
}
export const mockAdapter: MarketDataAdapter = {
  providerName: "Simulated",
  async getQuote(symbol: string) { return toQuote(symbol); },
  async getQuotes(symbols: string[]) { return symbols.map(toQuote); },
};
