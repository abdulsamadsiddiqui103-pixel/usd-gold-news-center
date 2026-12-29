"use client";
import { useCallback, useEffect, useState } from "react";
import type { Quote } from "./marketData/types";
const POLL_INTERVAL_MS = 120_000;
type MarketDataState = { quotes: Quote[]; provider: string | null; lastUpdated: Date | null; isLoading: boolean; error: string | null; };
export function useMarketData() {
 const [state,setState]=useState<MarketDataState>({quotes:[],provider:null,lastUpdated:null,isLoading:true,error:null});
 const fetchQuotes=useCallback(async()=>{try{const res=await fetch("/api/price",{cache:"no-store"});if(!res.ok)throw new Error(`Request failed with ${res.status}`);const body=(await res.json()) as {quotes:Quote[];provider:string};setState({quotes:body.quotes,provider:body.provider,lastUpdated:new Date(),isLoading:false,error:null});}catch{setState(prev=>({...prev,isLoading:false,error:"Couldn't reach the price feed. Retrying shortly."}));}},[]);
 useEffect(()=>{ // eslint-disable-next-line react-hooks/set-state-in-effect
 fetchQuotes();const id=setInterval(fetchQuotes,POLL_INTERVAL_MS);return()=>clearInterval(id);},[fetchQuotes]);
 return state;
}
