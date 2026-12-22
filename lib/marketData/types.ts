export type Quote = {
  symbol: string;
  displaySymbol: string;
  price: number;
  change: number;
  changePercent: number;
  previousClose: number;
  /** ISO timestamp for when this price was observed. */
  timestamp: string;
  /** Human-readable source, shown in the UI next to "last updated". */
  provider: string;
  isSimulated: boolean;
};
export type MarketDataAdapter = { readonly providerName: string; getQuote(symbol: string): Promise<Quote>; getQuotes(symbols: string[]): Promise<Quote[]>; };
