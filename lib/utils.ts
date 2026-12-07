import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export const THAI_CHOICES = ["ก", "ข", "ค", "ง", "จ", "ฉ"];
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function fmtTime(sec: number) {
  const m = Math.floor(sec / 60), s = Math.max(0, sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
export function dayKey(d = new Date()) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
