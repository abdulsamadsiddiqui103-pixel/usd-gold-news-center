"use client";
import { useEffect, useRef, useState } from "react";
import type { Quote } from "@/lib/marketData/types";
function formatPrice(value: number): string { return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function formatAgo(date: Date | null): string { if (!date) return "—"; const seconds = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000)); if (seconds < 60) return `${seconds}s ago`; return `${Math.round(seconds / 60)}m ago`; }
export function PriceTicker({quote,provider,lastUpdated,isLoading,error}:{quote:Quote|undefined;provider:string|null;lastUpdated:Date|null;isLoading:boolean;error:string|null;}) {
  const previousPrice = useRef<number|null>(null); const [flash,setFlash]=useState<"up"|"down"|null>(null);
  useEffect(()=>{if(!quote)return;if(previousPrice.current!==null&&previousPrice.current!==quote.price){setFlash(quote.price>previousPrice.current?"up":"down");const timeout=setTimeout(()=>setFlash(null),900);previousPrice.current=quote.price;return()=>clearTimeout(timeout);}previousPrice.current=quote.price;},[quote]);
  const [,forceTick]=useState(0);useEffect(()=>{const id=setInterval(()=>forceTick(n=>n+1),5000);return()=>clearInterval(id);},[]);
  if(isLoading&&!quote)return <div className="animate-pulse rounded-2xl border border-hairline bg-panel p-6"><div className="h-4 w-32 rounded bg-panel-raised"/><div className="mt-4 h-10 w-48 rounded bg-panel-raised"/></div>;
  if(error&&!quote)return <div className="rounded-2xl border border-hairline bg-panel p-6"><p className="text-sm text-red">{error}</p></div>;
  if(!quote)return null;const isUp=quote.change>=0;
  return <div className={["rounded-2xl border bg-panel p-6 transition-colors",isUp?"border-green/30":"border-red/30",flash==="up"?"flash-up":"",flash==="down"?"flash-down":""].join(" ")}><div className="flex items-baseline justify-between gap-3"><div><p className="text-sm text-text-dim">{quote.displaySymbol}</p><p className="text-xs text-text-faint">{quote.symbol}</p></div><span className={["rounded-full px-2.5 py-1 text-xs font-medium tabular",isUp?"bg-green/15 text-green":"bg-red/15 text-red"].join(" ")}>{isUp?"+":""}{quote.changePercent.toFixed(2)}%</span></div><p className="mt-3 font-mono text-5xl font-semibold tabular text-text">{formatPrice(quote.price)}</p><p className={["mt-1 font-mono text-sm tabular",isUp?"text-green":"text-red"].join(" ")}>{isUp?"+":""}{formatPrice(quote.change)}</p><div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs text-text-faint"><span>{provider??quote.provider}</span><span>Updated {formatAgo(lastUpdated)}</span></div></div>;
}
