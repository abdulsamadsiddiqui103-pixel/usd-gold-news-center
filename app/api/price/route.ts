import { NextResponse } from "next/server";
import { getMarketDataAdapter, WATCHLIST_SYMBOLS } from "@/lib/marketData";
// Cache Components keeps this route dynamic so prices are fetched at request time.
export async function GET() {
  const adapter = getMarketDataAdapter();
  try {
    const quotes = await adapter.getQuotes(WATCHLIST_SYMBOLS);
    return NextResponse.json({ quotes, provider: adapter.providerName });
  } catch (error) {
    console.error("Failed to fetch quotes", error);
    return NextResponse.json({ error: "Could not reach the market data provider." }, { status: 502 });
  }
}
