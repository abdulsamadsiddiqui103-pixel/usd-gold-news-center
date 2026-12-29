import { NextResponse } from 'next/server';
import { getNews } from '@/lib/intelligence/news';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  if (!secret) return NextResponse.json({ error: 'CRON_SECRET is not configured; alert endpoint is disabled.' }, { status: 503 });
  if (auth !== `Bearer ${secret}`) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const cutoff = Date.now() - 20 * 60 * 1000;
  const items = (await getNews()).filter(n => n.impact === 'High' && Date.parse(n.publishedAt) >= cutoff).slice(0, 5);
  if (items.length === 0) {
    return NextResponse.json({ ok: true, results: { items: 0, sent: false }, checkedAt: new Date().toISOString(), note: 'No recent high-impact headlines; no notification was sent.' });
  }

  const message = `AURUM DESK — HIGH IMPACT USD NEWS\n\n${items.map(n => `• ${n.title}\n${n.source} | ${new Date(n.publishedAt).toLocaleString('en-US', { timeZone: 'Asia/Karachi' })} PKT\n${n.link}`).join('\n\n')}`;
  const results: Record<string, string | number | boolean> = { items: items.length };
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: message, disable_web_page_preview: true }) });
    results.telegram = r.ok ? 'sent' : `failed (${r.status})`;
  }
  if (process.env.NTFY_TOPIC) {
    const r = await fetch(`https://ntfy.sh/${encodeURIComponent(process.env.NTFY_TOPIC)}`, { method: 'POST', headers: { Title: 'Aurum Desk — USD News', Priority: 'high', Tags: 'chart_with_upwards_trend' }, body: message });
    results.ntfy = r.ok ? 'sent' : `failed (${r.status})`;
  }
  return NextResponse.json({ ok: true, results, checkedAt: new Date().toISOString(), note: 'Checks recent RSS headlines; it does not predict price or guarantee pre-release alerts.' });
}
