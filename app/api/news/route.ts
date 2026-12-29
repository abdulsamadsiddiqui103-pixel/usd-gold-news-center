import { NextResponse } from 'next/server';
import { getNews } from '@/lib/intelligence/news';
export async function GET(){ const items=await getNews(); return NextResponse.json({items,updatedAt:new Date().toISOString(),source:'Public RSS feeds',count:items.length}); }
