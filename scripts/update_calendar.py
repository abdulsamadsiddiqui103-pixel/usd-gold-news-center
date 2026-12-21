#!/usr/bin/env python3
"""Refresh the public calendar snapshot and send best-effort ntfy reminders."""
from __future__ import annotations

import hashlib
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import requests

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
SITE_DATA_DIR = ROOT / "site" / "data"
CALENDAR_FILE = DATA_DIR / "calendar.json"
STATE_FILE = DATA_DIR / "alert_state.json"
SITE_CALENDAR_FILE = SITE_DATA_DIR / "calendar.json"
FEED_URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json"
PKT = ZoneInfo("Asia/Karachi")
RELEVANT_CURRENCIES = {"USD", "EUR", "GBP", "JPY", "CNY", "CAD", "CHF", "AUD", "NZD"}
FETCH_INTERVAL = timedelta(minutes=30)
ALERT_WINDOW_MIN = 30
ALERT_WINDOW_MAX = 36  # tolerance for scheduled runner delays


def read_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return default


def write_json(path: Path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def parse_event_time(value: str):
    try:
        dt = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        # Do not guess timezone for malformed/naive timestamps.
        if dt.tzinfo is None:
            return None
        return dt.astimezone(timezone.utc)
    except (TypeError, ValueError):
        return None


def stable_id(event: dict) -> str:
    raw = "|".join(str(event.get(k, "")) for k in ("country", "title", "date"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:20]


def normalize_event(event: dict) -> dict | None:
    country = str(event.get("country", "")).upper()
    impact = str(event.get("impact", "")).title()
    if country not in RELEVANT_CURRENCIES or impact not in {"High", "Medium"}:
        return None
    when = parse_event_time(event.get("date", ""))
    if not when:
        return None
    return {
        "id": stable_id(event),
        "title": str(event.get("title", "Untitled event")),
        "country": country,
        "date": str(event.get("date")),
        "impact": impact,
        "forecast": str(event.get("forecast") or ""),
        "previous": str(event.get("previous") or ""),
        "actual": str(event.get("actual") or ""),
        "url": str(event.get("url") or ""),
    }


def send_ntfy(topic: str, title: str, message: str, priority: str = "default") -> bool:
    if not topic:
        print("NTFY_TOPIC is not set; push alerts are disabled.")
        return False
    try:
        response = requests.post(
            f"https://ntfy.sh/{topic}",
            data=message.encode("utf-8"),
            headers={"Title": title, "Priority": priority, "Tags": "chart_with_upwards_trend"},
            timeout=20,
        )
        response.raise_for_status()
        print(f"Notification accepted by ntfy: {title}")
        return True
    except requests.RequestException as exc:
        print(f"ntfy notification failed: {exc}")
        return False


def affected_pairs(ccy: str, title: str) -> str:
    if any(x in title.lower() for x in ("crude", "oil", "opec")):
        return "WTI crude, USD/CAD, DXY, XAU/USD"
    return {
        "USD": "DXY, EUR/USD, GBP/USD, USD/JPY, USD/CHF, XAU/USD",
        "EUR": "EUR/USD, EUR/JPY, DXY, XAU/USD",
        "GBP": "GBP/USD, EUR/GBP, DXY",
        "JPY": "USD/JPY, EUR/JPY, XAU/USD",
        "CNY": "AUD/USD, USD/CNH, XAU/USD, DXY",
        "CAD": "USD/CAD, WTI crude",
        "CHF": "USD/CHF, EUR/CHF, XAU/USD",
        "AUD": "AUD/USD, AUD/JPY, XAU/USD",
        "NZD": "NZD/USD, AUD/NZD, XAU/USD",
    }.get(ccy, "DXY, XAU/USD, major FX pairs")


def main():
    now = datetime.now(timezone.utc)
    now_pkt = now.astimezone(PKT)
    old_calendar = read_json(CALENDAR_FILE, {"events": [], "fetched_at": None})
    state = read_json(STATE_FILE, {"sent_event_ids": [], "last_daily_report_pkt": None})
    events = old_calendar.get("events", []) if isinstance(old_calendar.get("events"), list) else []
    changed = False
    fetch_error = None

    fetched_at = None
    if old_calendar.get("fetched_at"):
        try:
            fetched_at = datetime.fromisoformat(old_calendar["fetched_at"].replace("Z", "+00:00"))
            if fetched_at.tzinfo is None:
                fetched_at = fetched_at.replace(tzinfo=timezone.utc)
        except ValueError:
            fetched_at = None

    if not fetched_at or now - fetched_at.astimezone(timezone.utc) >= FETCH_INTERVAL:
        try:
            response = requests.get(
                FEED_URL,
                headers={"User-Agent": "USD-Gold-News-Center/1.0"},
                timeout=25,
            )
            response.raise_for_status()
            payload = response.json()
            if not isinstance(payload, list):
                raise ValueError("Calendar feed response was not a JSON list")
            events = [
                normalized
                for raw in payload
                if isinstance(raw, dict)
                if (normalized := normalize_event(raw))
            ]
            events.sort(key=lambda event: event["date"])
            old_calendar = {
                "fetched_at": now.isoformat(timespec="seconds"),
                "source": "Forex Factory weekly JSON via FairEconomy (unofficial public feed)",
                "events": events,
                "error": None,
            }
            changed = True
            print(f"Fetched {len(events)} relevant High/Medium events.")
        except (requests.RequestException, ValueError, json.JSONDecodeError) as exc:
            fetch_error = str(exc)
            print(f"Calendar refresh failed; keeping cached data: {fetch_error}")
            old_calendar["error"] = fetch_error
            old_calendar["source"] = "Forex Factory weekly JSON via FairEconomy (unofficial public feed)"
            changed = True

    topic = os.getenv("NTFY_TOPIC", "").strip().strip("/")
    sent = set(state.get("sent_event_ids", []))

    # Best-effort 30-minute reminder. GitHub scheduled runs can be delayed.
    for event in events:
        event_utc = parse_event_time(event.get("date", ""))
        if not event_utc:
            continue
        minutes_left = (event_utc - now).total_seconds() / 60
        event_id = event.get("id") or stable_id(event)
        if ALERT_WINDOW_MIN <= minutes_left <= ALERT_WINDOW_MAX and event_id not in sent:
            event_pkt = event_utc.astimezone(PKT)
            msg = (
                f"{event.get('country')} · {event.get('title')}\n"
                f"Release: {event_pkt.strftime('%d %b %Y, %I:%M %p PKT')}\n"
                f"Impact: {event.get('impact')}\n"
                f"Forecast: {event.get('forecast') or 'Not available'} | Previous: {event.get('previous') or 'Not available'}\n"
                f"Watch: {affected_pairs(event.get('country', ''), event.get('title', ''))}\n"
                "Calendar impact is not a prediction of market direction."
            )
            if send_ntfy(
                topic,
                "Forex event in approximately 30 minutes",
                msg,
                "high" if event.get("impact") == "High" else "default",
            ):
                sent.add(event_id)

    # One daily digest during the 08:00–08:44 PKT window.
    today_pkt = now_pkt.date().isoformat()
    if now_pkt.hour == 8 and now_pkt.minute < 45 and state.get("last_daily_report_pkt") != today_pkt:
        today_events = []
        for event in events:
            dt = parse_event_time(event.get("date", ""))
            if dt and dt.astimezone(PKT).date() == now_pkt.date():
                today_events.append((dt, event))
        today_events.sort(key=lambda item: item[0])
        lines = [f"Today's High/Medium impact schedule ({today_pkt}, PKT):"]
        if today_events:
            for dt, event in today_events[:18]:
                lines.append(
                    f"{dt.astimezone(PKT).strftime('%I:%M %p')} · {event['country']} · "
                    f"{event['impact']} · {event['title']} | Forecast: {event['forecast'] or 'N/A'} "
                    f"| Previous: {event['previous'] or 'N/A'}"
                )
            if len(today_events) > 18:
                lines.append(f"…and {len(today_events) - 18} more. Open dashboard for full list.")
        else:
            lines.append("No High/Medium events are currently listed in the loaded calendar.")
        lines.append("Calendar impact is not a directional trading signal. Verify critical times.")
        if send_ntfy(topic, "Today's USD & Gold calendar", "\n".join(lines)):
            state["last_daily_report_pkt"] = today_pkt

    state["sent_event_ids"] = sorted(sent)[-500:]
    write_json(CALENDAR_FILE, old_calendar)
    write_json(SITE_CALENDAR_FILE, old_calendar)
    write_json(STATE_FILE, state)

    print(
        f"Complete. events={len(events)} "
        f"notifications_topic_configured={bool(topic)} "
        f"fetch_error={bool(fetch_error)}"
    )


if __name__ == "__main__":
    main()
