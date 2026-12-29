# Aurum Desk — Gold & Forex Intelligence

A dark Next.js dashboard for XAU/USD and USD-focused market monitoring. It includes a market quote adapter, forex session clocks, public RSS news headlines, transparent rule-based headline context, a provider-backed economic calendar, and optional Telegram/ntfy notifications.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without `TWELVEDATA_API_KEY`, price quotes are simulated and labelled as simulated. Never treat them as live market prices.

## Optional integrations

- **Twelve Data**: add `TWELVEDATA_API_KEY` for market quotes. Free-tier symbol coverage and quotas can change; check your provider dashboard.
- **Economic calendar**: add `FMP_API_KEY`. Calendar results depend on the provider's current endpoint and plan entitlement. If unavailable, the UI says so rather than fabricating events.
- **Telegram**: set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
- **ntfy**: set `NTFY_TOPIC` to a long random topic name. Public ntfy topics are not private; do not put secrets or personal data in them.

## Alerts on GitHub Actions

Deploy the app and add repository Actions secrets `AURUM_APP_URL` and `CRON_SECRET`. The latter must match the app's `CRON_SECRET` environment variable. The workflow checks public RSS headlines every 15 minutes. GitHub scheduled jobs are best-effort and may be delayed; this is not a guaranteed pre-release alarm.

## Important limitations

Headline impact classification and gold context are deterministic keyword rules, not AI, investment advice, or a reliable price forecast. The economic calendar requires a provider key; no fake events are generated. Browser push notifications and persistent database-backed read/watchlist state are not included in this build.

See `SETUP-URDU.md` for the Urdu setup guide.
