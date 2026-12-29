"use client";

import { HERO_SYMBOL } from "@/lib/marketData";
import { useMarketData } from "@/lib/useMarketData";
import { PriceTicker } from "./PriceTicker";
import { SessionClock } from "./SessionClock";
import { TickerTape } from "./TickerTape";

export function Dashboard() {
  const { quotes, provider, lastUpdated, isLoading, error } = useMarketData();
  const hero = quotes.find((q) => q.symbol === HERO_SYMBOL);
  const rest = quotes.filter((q) => q.symbol !== HERO_SYMBOL);
  return <div className="space-y-4"><div className="grid gap-4 lg:grid-cols-[2fr_3fr]"><PriceTicker quote={hero} provider={provider} lastUpdated={lastUpdated} isLoading={isLoading} error={error}/><SessionClock /></div><TickerTape quotes={rest} /></div>;
}
