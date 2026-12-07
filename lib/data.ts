"use client";
import { useEffect, useState } from "react";
import type { Bank, Question, Level } from "./types";
import { getSupabase } from "./supabase";

let cache: Promise<Bank> | null = null;

async function loadLocal(): Promise<Bank> {
  const r = await fetch("/data/questions.json", { cache: "force-cache" });
  const j = await r.json();
  return { ...j, origin: "local" } as Bank;
}

async function loadBank(): Promise<Bank> {
  const local = loadLocal();
  const sb = getSupabase();
  if (!sb) return local;
  try {
    const [cats, qs] = await Promise.all([
      sb.from("categories").select("id,name,icon,sort").order("sort"),
      sb.from("questions").select("id,level,category:category_id,type,question,choices,answer_index,explanation,model_answer,checklist,difficulty,source,tags,needs_check,flag").range(0, 4999),
    ]);
    if (cats.error || qs.error || !qs.data?.length) throw cats.error || qs.error || new Error("empty");
    const l = await local;
    return { categories: cats.data as Bank["categories"], questions: qs.data as unknown as Question[], check_further: l.check_further, origin: "supabase" };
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
