"use client";
import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Category, Question, QType } from "@/lib/types";
import { TYPE_LABEL } from "@/lib/types";
import { QMeta, BookmarkBtn, FlagNote, SourceNote } from "./common";
import { Badge } from "./ui/badge";
import { cn, THAI_CHOICES } from "@/lib/utils";

export function QuestionItem({ q, cats, types }: { q: Question; cats: Category[]; types?: QType[] }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="glass overflow-hidden p-0">
      <div className="flex items-start gap-3 p-4 md:p-5">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex flex-1 items-start gap-3 rounded-2xl text-left focus-ring">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap gap-1.5">{(types ?? [q.type]).map((t) => <Badge key={t} variant="outline">{TYPE_LABEL[t]}</Badge>)}<QMeta q={q} cats={cats} /></div>
            <p className="font-semibold leading-relaxed text-navy dark:text-white">{q.question}</p>
          </div>
          <ChevronDown className={cn("mt-1 size-5 shrink-0 text-navy transition dark:text-white", open && "rotate-180")} aria-hidden />
        </button>
        <BookmarkBtn qid={q.id} />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-3 border-t border-navy/10 px-4 py-4 md:px-5 dark:border-white/10">
              {q.type === "mcq" && q.choices ? (
                <ul className="space-y-1.5">{q.choices.map((c, k) => <li key={k} className={cn("flex gap-2 rounded-xl px-3 py-2", k === q.answer_index ? "bg-cyan-soft font-semibold text-navy dark:bg-cyan/15 dark:text-white" : "text-ink/80 dark:text-white/75")}><span>{THAI_CHOICES[k]}.</span><span className="flex-1">{c}</span>{k === q.answer_index && <Check className="size-5 text-navy dark:text-cyan" />}</li>)}</ul>
              ) : <p className="whitespace-pre-line leading-relaxed text-ink dark:text-white/90">{q.model_answer}</p>}
              {q.explanation && q.type === "mcq" && <p className="text-sm text-ink/75 dark:text-white/75">{q.explanation}</p>}
              {q.type !== "mcq" && q.checklist?.length > 1 && <ul className="space-y-1 text-[0.95rem] text-ink/80 dark:text-white/80">{q.checklist.map((c, k) => <li key={k} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-cyan" />{c}</li>)}</ul>}
              <FlagNote q={q} /><SourceNote q={q} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
