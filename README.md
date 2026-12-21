# USD & Gold News Center

A dark economic-calendar dashboard with Pakistan Standard Time (PKT), hosted on GitHub Pages. A scheduled GitHub Actions workflow refreshes the calendar and can send optional ntfy push alerts.

## Features

- Today, tomorrow, next 7 days and all-loaded calendar views.
- High/Medium impact filters and currency search.
- PKT event times, forecast, previous and actual values when supplied by the source.
- Next-event countdown.
- Best-effort reminder approximately 30 minutes before each High/Medium event.
- Optional daily 8:00 AM PKT digest.
- Website is public; alerts are private to the ntfy topic you configure.

## Data source limitation

The first version uses the public weekly JSON calendar feed at `https://nfs.faireconomy.media/ff_calendar_thisweek.json`, an unofficial Forex Factory-compatible feed hosted by FairEconomy. It is not a contractual/official production API and can be delayed, incomplete, rate-limited or unavailable. This first version covers scheduled economic-calendar events for USD and selected major currencies; it does **not** comprehensively monitor unscheduled geopolitical headlines. Verify important releases with the original publisher.

An impact label is not a directional trading signal. Actual price response depends on the result versus expectations, positioning, yields, liquidity and other conditions.

## Publish the website

1. Open this repository's **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open **Actions → Refresh calendar, send alerts and publish dashboard**.
4. Select **Run workflow** once. After a successful deployment, find the public website URL in **Settings → Pages** or the workflow deployment summary.

The workflow deploys the contents of the `site/` folder. No laptop or local Python installation is required.

## Optional push notifications (one-time setup)

1. Install the **ntfy** app on your phone or open the ntfy web client.
2. Choose a long, random, hard-to-guess topic and subscribe to it in the app. Treat this topic like a password.
3. In this GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret**.
4. Create a secret named `NTFY_TOPIC` and paste the exact topic as its value.
5. Run the workflow manually once. The daily digest is sent during the 8:00–8:44 AM PKT window; event reminders are attempted when the scheduled event is approximately 30 minutes away.

Do not put the topic in a public file or commit it. Anyone who knows a public ntfy topic can publish to or subscribe to it.

## Timing and reliability

- The workflow checks every five minutes. GitHub scheduled workflows can be delayed, especially during periods of high load; reminders are best-effort, not guaranteed alarms.
- The feed is downloaded no more than once every 30 minutes to reduce unnecessary requests.
- If the feed is unavailable, the last cached calendar is retained and the site shows a warning.
- GitHub Pages and the calendar are public. Do not place API keys, personal data or the notification topic in `site/`.
- The site only reports data available in the feed; missing forecasts/actuals are shown as unavailable rather than guessed.

## Project layout

- `site/` — public website.
- `scripts/update_calendar.py` — feed refresh, PKT conversion and push reminder logic.
- `.github/workflows/calendar.yml` — scheduled refresh and Pages deployment.
- `data/` — generated calendar cache and alert de-duplication state.
