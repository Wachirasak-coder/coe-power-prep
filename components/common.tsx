"use client";
import { motion } from "framer-motion";
import { AlertTriangle, Bookmark, BookmarkCheck, FileSearch, Gauge, Loader2 } from "lucide-react";
import type { Category, Level, Question } from "@/lib/types";
import { LEVEL_LABEL, DIFF_LABEL } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { CatIcon } from "./icons";
import { toggleBookmark, useStore, setLevel } from "@/lib/store";
import { ReportBtn, ReviewedBadge } from "./report";

export function PageHeader({ eyebrow, title, desc, children }: { eyebrow?: string; title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-cyan">{eyebrow}</p>}
        <h1 className="text-3xl font-bold leading-tight text-navy md:text-4xl dark:text-white">{title}</h1>
        {desc && <p className="mt-2 max-w-2xl text-base text-ink/70 dark:text-white/70">{desc}</p>}
      </div>
      {children}
    </motion.div>
  );
}

export function Loading({ text = "กำลังโหลดคลังคำถาม..." }: { text?: string }) {
  return <div className="flex items-center justify-center gap-3 py-24 text-navy dark:text-white" role="status"><Loader2 className="size-6 animate-spin text-cyan" />{text}</div>;
}

export function LevelPicker({ value, onChange, includeAll }: { value: Level | "all"; onChange?: (l: Level | "all") => void; includeAll?: boolean }) {
  const opts: (Level | "all")[] = includeAll ? ["all", "saman", "wutti"] : ["saman", "wutti"];
  return (
    <div role="radiogroup" aria-label="เลือกระดับ" className="inline-flex rounded-2xl border border-navy/10 bg-white/70 p-1 dark:border-white/10 dark:bg-white/5">
      {opts.map((o) => (
        <button key={o} role="radio" aria-checked={value === o} onClick={() => { if (o !== "all") setLevel(o); onChange?.(o); }}
          className={cn("rounded-xl px-4 py-2 text-sm font-semibold transition focus-ring", value === o ? "bg-navy text-white shadow-soft dark:bg-cyan dark:text-navy" : "text-ink/70 hover:text-navy dark:text-white/70 dark:hover:text-white")}>
          {o === "all" ? "ทุกระดับ" : LEVEL_LABEL[o]}
        </button>
      ))}
    </div>
  );
}

export function CategoryChips({ cats, value, onChange, counts }: { cats: Category[]; value: string; onChange: (v: string) => void; counts?: Record<string, number> }) {
  const all = [{ id: "all", name: "ทุกหมวด", icon: "Layers" }, ...cats.filter((c) => !counts || counts[c.id])];
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="เลือกหมวด">
      {all.map((c) => (
        <button key={c.id} role="radio" aria-checked={value === c.id} onClick={() => onChange(c.id)}
          className={cn("flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-sm font-medium transition focus-ring",
            value === c.id ? "border-navy bg-navy text-white dark:border-cyan dark:bg-cyan dark:text-navy" : "border-navy/10 bg-white/70 text-ink/80 hover:border-cyan dark:border-white/10 dark:bg-white/5 dark:text-white/80")}>
          <CatIcon name={c.icon} className="size-4" />{c.name}
          {counts && c.id !== "all" && <span className={cn("rounded-full px-1.5 text-xs", value === c.id ? "bg-white/20" : "bg-navy/5 dark:bg-white/10")}>{counts[c.id]}</span>}
        </button>
      ))}
    </div>
  );
}

export function DifficultyPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-ink/80 dark:text-white/80">
      <Gauge className="size-4 text-cyan" aria-hidden />ความยาก
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-10 rounded-xl border border-navy/15 bg-white/80 px-3 text-sm text-navy focus-ring dark:border-white/15 dark:bg-navy-deep dark:text-white">
        <option value={0}>ทั้งหมด</option>
        {[1, 2, 3, 4].map((d) => <option key={d} value={d}>{DIFF_LABEL[d]}</option>)}
      </select>
    </label>
  );
}

export function FlagNote({ q }: { q: Question }) {
  if (!q.needs_check) return null;
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-alert/25 bg-alert/5 px-3 py-2 text-sm text-alert dark:text-[#ff8a8f]">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> {q.flag || "ควรตรวจสอบประกาศสภาวิศวกรล่าสุด"}
    </p>
  );
}

export function SourceNote({ q }: { q: Question }) {
  return (
    <div className="space-y-1">
      <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/60 dark:text-white/55">
        <FileSearch className="mt-0.5 size-3.5 shrink-0" aria-hidden /> <span><span className="font-semibold">แหล่งที่มา:</span> {q.source}</span>
      </p>
      <ReportBtn q={q} />
    </div>
  );
}

export function QMeta({ q, cats }: { q: Question; cats: Category[] }) {
  const c = cats.find((x) => x.id === q.category);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="navy">{LEVEL_LABEL[q.level]}</Badge>
      {c && <Badge variant="cyan"><CatIcon name={c.icon} />{c.name}</Badge>}
      <Badge variant="outline">{DIFF_LABEL[q.difficulty] || "ปานกลาง"}</Badge>
      <ReviewedBadge q={q} />
    </div>
  );
}

export function BookmarkBtn({ qid, className }: { qid: string; className?: string }) {
  const { bookmarks } = useStore();
  const on = bookmarks.includes(qid);
  return (
    <button onClick={(e) => { e.stopPropagation(); toggleBookmark(qid); }} aria-pressed={on} aria-label={on ? "ลบบุ๊กมาร์ก" : "บุ๊กมาร์กคำถามนี้"}
      className={cn("grid size-11 shrink-0 place-items-center rounded-xl transition focus-ring", on ? "bg-cyan text-navy" : "bg-navy/5 text-navy hover:bg-navy/10 dark:bg-white/10 dark:text-white", className)}>
      {on ? <BookmarkCheck className="size-5" /> : <Bookmark className="size-5" />}
    </button>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="glass p-10 text-center text-ink/70 dark:text-white/70">{text}</div>;
}
