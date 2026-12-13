"use client";
import { useMemo, useState, useEffect } from "react";
import { Search as SearchIcon } from "lucide-react";
import { PageHeader, LevelPicker, CategoryChips, Loading, DifficultyPicker, Empty } from "@/components/common";
import { QuestionItem } from "@/components/question-list";
import { Button } from "@/components/ui/button";
import { useBank, matchLevel, groupQuestions } from "@/lib/data";
import type { Level, QType } from "@/lib/types";
import { TYPE_LABEL } from "@/lib/types";

export default function Search() {
  const bank = useBank();
  const [term, setTerm] = useState("");
  const [level, setLevel] = useState<Level | "all">("all");
  const [cat, setCat] = useState("all");
  const [type, setType] = useState<QType | "all">("all");
  const [diff, setDiff] = useState(0);
  const [limit, setLimit] = useState(30);
  useEffect(() => setLimit(30), [term, level, cat, type, diff]);
  const groups = useMemo(() => (bank ? groupQuestions(bank.questions) : []), [bank]);
  const res = useMemo(() => {
    const t = term.trim().toLowerCase();
    return groups.filter((g) => { const q = g.main; return matchLevel(q, level) && (cat === "all" || q.category === cat) && (type === "all" || g.types.includes(type)) && (!diff || q.difficulty === diff) &&
      (!t || g.items.flatMap((x) => [x.question, x.model_answer, x.explanation, x.source, ...(x.choices || []), ...(x.tags || [])]).join(" ").toLowerCase().includes(t)); });
  }, [groups, term, level, cat, type, diff]);
  if (!bank) return <Loading />;
  return (
    <div>
      <PageHeader eyebrow="ค้นหา" title="ค้นหาคำถาม" desc={`ค้นจากคำถาม แนวคำตอบ และแหล่งที่มา ทั้งหมด ${groups.length} ข้อ`}>
        <LevelPicker value={level} onChange={setLevel} includeAll />
      </PageHeader>
      <div className="space-y-4">
        <label className="relative block">
          <span className="sr-only">คำค้นหา</span>
          <SearchIcon className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-navy/50 dark:text-white/50" aria-hidden />
          <input value={term} onChange={(e) => setTerm(e.target.value)} type="search" placeholder="เช่น ต่อลงดิน, รีเลย์, จรรยาบรรณ, หม้อแปลง"
            className="h-14 w-full rounded-2xl border-2 border-navy/10 bg-white/85 pl-12 pr-4 text-base text-ink shadow-soft placeholder:text-ink/40 focus:border-cyan focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40" />
        </label>
        <CategoryChips cats={bank.categories} value={cat} onChange={setCat} />
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "interview", "mcq", "flashcard"] as const).map((t) => <Button key={t} size="sm" variant={type === t ? "default" : "outline"} onClick={() => setType(t)} aria-pressed={type === t}>{t === "all" ? "ทุกแบบ" : TYPE_LABEL[t]}</Button>)}
          <div className="ml-auto"><DifficultyPicker value={diff} onChange={setDiff} /></div>
        </div>
        <p className="text-sm text-ink/65 dark:text-white/65" aria-live="polite">พบ {res.length} ข้อ</p>
        {!res.length ? <Empty text="ไม่พบคำถามที่ตรงกับคำค้นหา" /> : (
          <ul className="space-y-3">{res.slice(0, limit).map((g) => <QuestionItem key={g.key} q={g.main} types={g.types} cats={bank.categories} />)}</ul>
        )}
        {res.length > limit && <div className="text-center"><Button variant="outline" onClick={() => setLimit((l) => l + 30)}>แสดงเพิ่ม ({res.length - limit} ข้อ)</Button></div>}
      </div>
    </div>
  );
}
