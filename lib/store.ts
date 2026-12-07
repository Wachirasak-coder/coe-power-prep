"use client";
import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import type { Attempt, Level } from "./types";
import { getSupabase } from "./supabase";
import { dayKey } from "./utils";

const K = { attempts: "cpp:attempts", bookmarks: "cpp:bookmarks", level: "cpp:level", theme: "cpp:theme" };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

function read<T>(k: string, d: T): T {
  if (typeof window === "undefined") return d;
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}
function write(k: string, v: unknown) { localStorage.setItem(k, JSON.stringify(v)); snap = null; emit(); }

let snap: { attempts: Attempt[]; bookmarks: string[]; level: Level } | null = null;
const empty = { attempts: [] as Attempt[], bookmarks: [] as string[], level: "saman" as Level };
function getSnap() {
  if (!snap) snap = { attempts: read<Attempt[]>(K.attempts, []), bookmarks: read<string[]>(K.bookmarks, []), level: read<Level>(K.level, "saman") };
  return snap;
}

export function useStore() { return useSyncExternalStore(subscribe, getSnap, () => empty); }

async function currentUserId() {
  const sb = getSupabase(); if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.user.id ?? null;
}

export async function recordAttempts(list: Attempt[]) {
  const all = [...getSnap().attempts, ...list].slice(-3000);
  write(K.attempts, all);
  const uid = await currentUserId();
  if (uid) {
    await getSupabase()!.from("attempts").insert(list.map((a) => ({ user_id: uid, question_id: a.qid, mode: a.mode, correct: a.correct, score: a.score ?? null, created_at: new Date(a.ts).toISOString() })));
  }
}

export async function toggleBookmark(qid: string) {
  const cur = getSnap().bookmarks;
  const on = !cur.includes(qid);
  write(K.bookmarks, on ? [...cur, qid] : cur.filter((x) => x !== qid));
  const uid = await currentUserId();
  if (uid) {
    const sb = getSupabase()!;
    if (on) await sb.from("bookmarks").upsert({ user_id: uid, question_id: qid });
    else await sb.from("bookmarks").delete().eq("user_id", uid).eq("question_id", qid);
  }
}

export function setLevel(l: Level) { write(K.level, l); }

export async function syncFromCloud() {
  const sb = getSupabase(); const uid = await currentUserId();
  if (!sb || !uid) return;
  const [bm, at] = await Promise.all([
    sb.from("bookmarks").select("question_id").eq("user_id", uid),
    sb.from("attempts").select("question_id,mode,correct,score,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(3000),
  ]);
  const s = getSnap();
  if (bm.data) {
    const cloud = bm.data.map((r) => r.question_id as string);
    const merged = Array.from(new Set([...s.bookmarks, ...cloud]));
    const missing = s.bookmarks.filter((b) => !cloud.includes(b));
    if (missing.length) await sb.from("bookmarks").upsert(missing.map((q) => ({ user_id: uid, question_id: q })));
    write(K.bookmarks, merged);
  }
  if (at.data && at.data.length > s.attempts.length) {
    const cats = new Map(s.attempts.map((a) => [a.qid, a.cat]));
    write(K.attempts, at.data.reverse().map((r) => ({ qid: r.question_id, cat: cats.get(r.question_id) ?? "", mode: r.mode, correct: r.correct, score: r.score ?? undefined, ts: Date.parse(r.created_at) })));
  }
}

export function streakDays(attempts: Attempt[]) {
  const days = new Set(attempts.map((a) => dayKey(new Date(a.ts))));
  let n = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(K.theme, next ? "dark" : "light");
    setDark(next);
  }, []);
  return { dark, toggle };
}
