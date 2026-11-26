import type { Unit } from "./types";

const TZ = "Europe/Dublin";

export function fmtQty(n: number | null | undefined, unit?: Unit): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "–";
  const v = unit === "metre" ? (Math.round(n * 100) / 100).toLocaleString("en-IE") : Math.round(n).toLocaleString("en-IE");
  return unit === "metre" ? v + " m" : v;
}
export const unitLabel = (u: Unit) => (u === "metre" ? "metres" : "each");
export const unitShort = (u: Unit) => (u === "metre" ? "m" : "ea");

export function fmtDate(t: number): string {
  return new Intl.DateTimeFormat("en-IE", { timeZone: TZ, day: "numeric", month: "short" }).format(t);
}
export function fmtTime(t: number): string {
  return new Intl.DateTimeFormat("en-IE", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(t);
}
export function fmtDateTime(t: number): string {
  return new Intl.DateTimeFormat("en-IE", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(t);
}
export function dayKey(t: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
}
export function relDay(t: number, now = Date.now()): string {
  const a = dayKey(t), b = dayKey(now);
  if (a === b) return "Today";
  if (dayKey(now - 86400000) === a) return "Yesterday";
  if (dayKey(now + 86400000) === a) return "Tomorrow";
  return fmtDate(t);
}
export function ago(t: number, now = Date.now()): string {
  const m = Math.round((now - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + " min ago";
  const h = Math.round(m / 60);
  if (h < 24) return h + " h ago";
  return relDay(t, now);
}
export function greeting(now = new Date()): string {
  const h = Number(new Intl.DateTimeFormat("en-IE", { hour: "numeric", hour12: false }).format(now));
  return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
