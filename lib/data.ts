"use client";
import { useEffect, useState } from "react";
import type { Bank, Question, Level, QType } from "./types";
import { getSupabase } from "./supabase";

let cache: Promise<Bank> | null = null;
const PAGE = 1000; // PostgREST returns at most 1000 rows per request

async function loadLocal(): Promise<Bank> {
  const r = await fetch("/data/questions.json", { cache: "force-cache" });
  const j = await r.json();
  return { ...j, origin: "local" } as Bank;
}

const COLS = "id,level,category:category_id,type,question,choices,answer_index,explanation,model_answer,checklist,difficulty,source,tags,needs_check,flag";

async function loadAllQuestions(sb: NonNullable<ReturnType<typeof getSupabase>>) {
  const out: Question[] = [];
  for (let from = 0; from < 20000; from += PAGE) {
    const { data, error } = await sb.from("questions").select(COLS).order("id").range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...((data ?? []) as unknown as Question[]));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

async function loadReviewed(sb: NonNullable<ReturnType<typeof getSupabase>>) {
  try {
    const ids = new Set<string>();
    for (let from = 0; from < 20000; from += PAGE) {
      const { data, error } = await sb.from("question_reviews").select("question_id").range(from, from + PAGE - 1);
      if (error) break;
      (data ?? []).forEach((r) => ids.add(r.question_id as string));
      if (!data || data.length < PAGE) break;
    }
    return ids;
  } catch { return new Set<string>(); }
}

async function loadBank(): Promise<Bank> {
  const local = loadLocal();
  const sb = getSupabase();
  if (!sb) return local;
  try {
    const [cats, qs, reviewed] = await Promise.all([
      sb.from("categories").select("id,name,icon,sort").order("sort"),
      loadAllQuestions(sb),
      loadReviewed(sb),
    ]);
    if (cats.error || !qs.length) throw cats.error || new Error("empty");
    const l = await local;
    // keep the bank grouped by topic like the local file (pages come back in id order)
    const rank = new Map((cats.data as Bank["categories"]).map((c, i) => [c.id, c.sort ?? i]));
    const sorted = qs.map((q, i) => ({ q, i })).sort((a, b) => (rank.get(a.q.category) ?? 99) - (rank.get(b.q.category) ?? 99) || a.i - b.i).map(({ q }) => ({ ...q, reviewed: reviewed.has(q.id) }));
    return { categories: cats.data as Bank["categories"], questions: sorted, check_further: l.check_further, origin: "supabase" };
  } catch {
    return local;
  }
}

export function getBank() { if (!cache) cache = loadBank(); return cache; }
export function refreshBank() { cache = null; return getBank(); }

export function useBank() {
  const [bank, setBank] = useState<Bank | null>(null);
  useEffect(() => { let on = true; getBank().then((b) => on && setBank(b)); return () => { on = false; }; }, []);
  return bank;
}

export function matchLevel(q: Question, level: Level | "all") {
  if (level === "all") return true;
  return q.level === level || q.level === "both";
}

/** One question shown once, with every format it exists in (interview / flashcard / mcq). */
export interface QGroup { key: string; main: Question; items: Question[]; types: QType[] }

const TYPE_ORDER: QType[] = ["interview", "flashcard", "mcq"];
const norm = (s: string) => s.replace(/\s+/g, " ").trim();
export const groupKey = (q: Question) => `${q.level}|${q.category}|${norm(q.question)}`;

const groupCache = new WeakMap<Question[], QGroup[]>();
export function groupQuestions(qs: Question[]): QGroup[] {
  const hit = groupCache.get(qs); if (hit) return hit;
  const m = new Map<string, Question[]>();
  for (const q of qs) { const k = groupKey(q); const a = m.get(k); if (a) a.push(q); else m.set(k, [q]); }
  const out = Array.from(m, ([key, items]) => {
    const sorted = [...items].sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type));
    return { key, main: sorted[0], items: sorted, types: TYPE_ORDER.filter((t) => items.some((x) => x.type === t)) };
  });
  groupCache.set(qs, out);
  return out;
}
