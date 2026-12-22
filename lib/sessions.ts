import { DateTime } from "luxon";
export type SessionKey = "sydney" | "tokyo" | "london" | "newYork";
type SessionDefinition = { key: SessionKey; label: string; zone: string; openHour: number; closeHour: number; };
export const SESSIONS: SessionDefinition[] = [
  { key: "sydney", label: "Sydney", zone: "Australia/Sydney", openHour: 7, closeHour: 16 },
  { key: "tokyo", label: "Tokyo", zone: "Asia/Tokyo", openHour: 9, closeHour: 18 },
  { key: "london", label: "London", zone: "Europe/London", openHour: 8, closeHour: 17 },
  { key: "newYork", label: "New York", zone: "America/New_York", openHour: 8, closeHour: 17 },
];
export const DISPLAY_ZONE = "Asia/Karachi";
export type SessionStatus = { key: SessionKey; label: string; isOpen: boolean; opensInMs: number | null; closesInMs: number | null; localClock: string; };
function nextBoundary(now: DateTime, zone: string, hour: number): DateTime { let candidate = now.setZone(zone).set({ hour, minute: 0, second: 0, millisecond: 0 }); if (candidate <= now) candidate = candidate.plus({ days: 1 }); return candidate; }
export function getSessionStatuses(reference: Date = new Date()): SessionStatus[] {
 const now = DateTime.fromJSDate(reference);
 return SESSIONS.map(({ key, label, zone, openHour, closeHour }) => {
  const localNow=now.setZone(zone);const todayOpen=localNow.set({hour:openHour,minute:0,second:0,millisecond:0});const todayClose=localNow.set({hour:closeHour,minute:0,second:0,millisecond:0});const isOpen=localNow>=todayOpen&&localNow<todayClose;
  return {key,label,isOpen,opensInMs:isOpen?null:nextBoundary(now,zone,openHour).toMillis()-now.toMillis(),closesInMs:isOpen?nextBoundary(now,zone,closeHour).toMillis()-now.toMillis():null,localClock:localNow.toFormat("HH:mm")};
 });
}
export function getDisplayClock(reference: Date = new Date()): {time:string;date:string;zoneLabel:string} { const dt=DateTime.fromJSDate(reference).setZone(DISPLAY_ZONE);return {time:dt.toFormat("HH:mm:ss"),date:dt.toFormat("cccc, d LLLL"),zoneLabel:"PKT"}; }
