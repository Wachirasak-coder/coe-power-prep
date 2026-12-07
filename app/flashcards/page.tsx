"use client";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCw, Shuffle, Check, X } from "lucide-react";
import { PageHeader, LevelPicker, CategoryChips, Loading, QMeta, BookmarkBtn, FlagNote, SourceNote, DifficultyPicker, Empty } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useBank, matchLevel } from "@/lib/data";
import { useStore, recordAttempts } from "@/lib/store";
import { useParams } from "@/lib/params";
import { shuffle } from "@/lib/utils";
import type { Level, Question } from "@/lib/types";

export default function Flashcards() {
  const bank = useBank();
  const store = useStore();
  const [p, ready] = useParams({ level: "", cat: "all" });
  const [level, setLevel] = useState<Level>("saman");
  const [cat, setCat] = useState("all");
  const [diff, setDiff] = useState(0);
  const [order, setOrder] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState<Record<string, boolean>>({});

  useEffect(() => { if (ready) { setLevel((p.level as Level) || store.level); setCat(p.cat); } }, [ready]); // eslint-disable-line
  const pool = useMemo(() => bank?.questions.filter((q) => (q.type === "flashcard" || q.type === "interview") && q.model_answer && matchLevel(q, level) && (cat === "all" || q.category === cat) && (!diff || q.difficulty === diff)) ?? [], [bank, level, cat, diff]);
  useEffect(() => { setOrder(shuffle(pool)); setI(0); setFlip(false); }, [pool]);
  const counts = useMemo(() => { const c: Record<string, number> = {}; bank?.questions.filter((q) => (q.type !== "mcq") && matchLevel(q, level)).forEach((q) => (c[q.category] = (c[q.category] || 0) + 1)); return c; }, [bank, level]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); else if (e.key === " ") { e.preventDefault(); setFlip((f) => !f); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  });

  if (!bank) return <Loading />;
  const q = order[i];
  const go = (d: number) => { setFlip(false); setI((x) => Math.min(Math.max(0, x + d), Math.max(0, order.length - 1))); };
  const mark = (ok: boolean) => { if (!q) return; setKnown((k) => ({ ...k, [q.id]: ok })); recordAttempts([{ qid: q.id, cat: q.category, mode: "flashcard", correct: ok, ts: Date.now() }]); go(1); };
  const done = Object.keys(known).length;

  return (
    <div>
      <PageHeader eyebrow="Flashcard" title="พลิกการ์ดทวนแนวคำตอบ" desc="อ่านคำถาม ลองตอบในใจ แล้วแตะการ์ดเพื่อดูแนวคำตอบ (กด Space เพื่อพลิก ← → เพื่อเปลี่ยนข้อ)">
        <LevelPicker value={level} onChange={(l) => setLevel(l as Level)} />
      </PageHeader>
      <div className="space-y-3">
        <CategoryChips cats={bank.categories} value={cat} onChange={setCat} counts={counts} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DifficultyPicker value={diff} onChange={setDiff} />
          <div className="flex items-center gap-3 text-sm text-ink/70 dark:text-white/70">
            <span>ทบทวนแล้ว {done} · จำได้ {Object.values(known).filter(Boolean).length}</span>
            <Button variant="outline" size="sm" onClick={() => { setOrder(shuffle(pool)); setI(0); setFlip(false); }}><Shuffle />สุ่มใหม่</Button>
          </div>
        </div>
      </div>
      {!q ? <div className="mt-6"><Empty text="ไม่มีการ์ดในตัวกรองนี้ ลองเปลี่ยนหมวดหรือระดับ" /></div> : (
        <div className="mx-auto mt-6 max-w-3xl">
          <div className="mb-3 flex items-center justify-between text-sm font-medium text-ink/70 dark:text-white/70">
            <span>การ์ด {i + 1} / {order.length}</span>
            <div className="h-2 w-40 overflow-hidden rounded-full bg-navy/10 dark:bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-cyan to-navy" animate={{ width: `${((i + 1) / order.length) * 100}%` }} /></div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={q.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} className="perspective">
              <motion.div role="button" tabIndex={0} aria-label={flip ? "ด้านแนวคำตอบ แตะเพื่อกลับไปดูคำถาม" : "ด้านคำถาม แตะเพื่อดูแนวคำตอบ"} onClick={() => setFlip((f) => !f)} onKeyDown={(e) => { if (e.key === "Enter") setFlip((f) => !f); }}
                className="preserve-3d relative grid cursor-pointer rounded-3xl focus-ring" animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.6, type: "spring", stiffness: 90, damping: 15 }}>
                <div className="backface-hidden glass flex min-h-[22rem] flex-col p-6 [grid-area:1/1] md:min-h-[24rem] md:p-8">
                  <div className="flex items-start justify-between gap-3"><QMeta q={q} cats={bank.categories} /><BookmarkBtn qid={q.id} /></div>
                  <p className="my-auto py-6 text-center text-xl font-semibold leading-relaxed text-navy md:text-2xl dark:text-white">{q.question}</p>
                  <p className="flex items-center justify-center gap-2 text-sm text-ink/60 dark:text-white/60"><RotateCw className="size-4" />แตะเพื่อดูแนวคำตอบ</p>
                </div>
                <div className="backface-hidden flex min-h-[22rem] flex-col rounded-3xl bg-gradient-to-br [grid-area:1/1] md:min-h-[24rem] from-navy to-navy-2 p-6 text-white shadow-soft md:p-8" aria-hidden={!flip} style={{ transform: "rotateY(180deg)" }}>
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan">แนวคำตอบ</p>
                  <p className="mt-3 whitespace-pre-line text-lg leading-relaxed">{q.model_answer}</p>
                  {q.checklist?.length > 1 && (
                    <ul className="mt-4 space-y-1.5 text-[0.95rem] text-white/90">{q.checklist.map((c, k) => <li key={k} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-cyan" />{c}</li>)}</ul>
                  )}
                  <div className="mt-auto space-y-2 pt-5 [&_*]:!text-white/75">
                    {q.needs_check && <p className="text-sm !text-[#ffb3b6]">⚠ {q.flag || "ควรตรวจสอบประกาศสภาวิศวกรล่าสุด"}</p>}
                    <p className="text-xs">แหล่งที่มา: {q.source}</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 flex items-center gap-2 md:gap-3">
            <Button variant="outline" size="icon" className="h-13 w-12 shrink-0 md:h-14 md:w-14" onClick={() => go(-1)} disabled={i === 0} aria-label="การ์ดก่อนหน้า"><ChevronLeft /></Button>
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:gap-3">
              <Button variant="outline" size="lg" onClick={() => mark(false)} className="min-w-0 px-2 text-base text-alert md:px-7 md:text-lg dark:text-[#ff8a8f]"><X className="hidden sm:block" />ยังไม่แม่น</Button>
              <Button variant="cyan" size="lg" onClick={() => mark(true)} className="min-w-0 px-2 text-base md:px-7 md:text-lg"><Check className="hidden sm:block" />จำได้แล้ว</Button>
            </div>
            <Button variant="outline" size="icon" className="h-13 w-12 shrink-0 md:h-14 md:w-14" onClick={() => go(1)} disabled={i >= order.length - 1} aria-label="การ์ดถัดไป"><ChevronRight /></Button>
          </div>
          <div className="mt-4 space-y-2"><FlagNote q={q} /><SourceNote q={q} /></div>
        </div>
      )}
    </div>
  );
}
