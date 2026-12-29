import { NextResponse } from 'next/server';
export async function GET(){return NextResponse.json({status:'ok',app:'Aurum Desk',marketData:process.env.TWELVEDATA_API_KEY?'configured':'simulated',calendar:process.env.FMP_API_KEY?'configured':'not configured',telegram:!!(process.env.TELEGRAM_BOT_TOKEN&&process.env.TELEGRAM_CHAT_ID),ntfy:!!process.env.NTFY_TOPIC,checkedAt:new Date().toISOString()});}
