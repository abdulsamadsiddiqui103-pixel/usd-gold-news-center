import type { MarketDataAdapter, Quote } from "./types";
const BASE_URL = "https://api.twelvedata.com";
const DISPLAY_NAMES: Record<string, string> = { "XAU/USD": "Gold / U.S. Dollar", "DXY": "US Dollar Index", "EUR/USD": "Euro / U.S. Dollar", "GBP/USD": "British Pound / U.S. Dollar", "USD/JPY": "U.S. Dollar / Japanese Yen", "XAG/USD": "Silver / U.S. Dollar" };
type RawQuote = { symbol?: string; close?: string | number; previous_close?: string | number; change?: string | number; percent_change?: string | number; datetime?: string; status?: string; message?: string; };
function num(value: string | number | undefined, fallback = 0): number { if (typeof value === "number") return value; if (typeof value === "string" && value.trim() !== "") { const parsed = Number(value); if (!Number.isNaN(parsed)) return parsed; } return fallback; }
function toQuote(symbol: string, raw: RawQuote): Quote {
 const price=num(raw.close); const previousClose=num(raw.previous_close,price); const change=raw.change!==undefined?num(raw.change):price-previousClose; const changePercent=raw.percent_change!==undefined?num(raw.percent_change):previousClose?(change/previousClose)*100:0;
 return { symbol, displaySymbol: DISPLAY_NAMES[symbol] ?? symbol, price, change, changePercent, previousClose, timestamp: raw.datetime ? new Date(raw.datetime).toISOString() : new Date().toISOString(), provider: "Twelve Data", isSimulated: false };
}
export function createTwelveDataAdapter(apiKey: string): MarketDataAdapter {
 async function getQuotes(symbols: string[]): Promise<Quote[]> {
  if (symbols.length===0) return []; const url=`${BASE_URL}/quote?symbol=${encodeURIComponent(symbols.join(","))}&apikey=${apiKey}`; const res=await fetch(url,{cache:"no-store"}); if(!res.ok) throw new Error(`Twelve Data request failed: ${res.status} ${res.statusText}`); const body=(await res.json()) as RawQuote|Record<string,RawQuote>;
  if(symbols.length===1){const raw=body as RawQuote;if(raw.status==="error")throw new Error(raw.message??"Twelve Data returned an error");return [toQuote(symbols[0],raw)];}
  const map=body as Record<string,RawQuote>;return symbols.map(symbol=>{const raw=map[symbol];if(!raw||raw.status==="error")throw new Error(raw?.message??`Twelve Data returned no data for ${symbol}`);return toQuote(symbol,raw);});
 }
 return {providerName:"Twelve Data",async getQuote(symbol:string){const [quote]=await getQuotes([symbol]);return quote;},getQuotes};
}
