"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Timer, Play, CheckCircle2, XCircle, ArrowRight, RotateCcw, Trophy, ListChecks } from "lucide-react";
import { PageHeader, LevelPicker, CategoryChips, Loading, QMeta, BookmarkBtn, FlagNote, SourceNote, DifficultyPicker, Empty } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useBank, matchLevel } from "@/lib/data";
import { useStore, recordAttempts } from "@/lib/store";
import { useParams } from "@/lib/params";
import { cn, shuffle, fmtTime, THAI_CHOICES } from "@/lib/utils";
import type { Level, Question } from "@/lib/types";

type Phase = "setup" | "run" | "done";

export default function Quiz() {
  const bank = useBank();
  const store = useStore();
  const [p, ready] = useParams({ level: "", cat: "all" });
  const [level, setLevel] = useState<Level>("saman");
  const [cat, setCat] = useState("all");
  const [diff, setDiff] = useState(0);
  const [count, setCount] = useState(10);
  const [per, setPer] = useState(60);
  const [phase, setPhase] = useState<Phase>("setup");
  const [qs, setQs] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [left, setLeft] = useState(0);
  const saved = useRef(false);

  useEffect(() => { if (ready) { setLevel((p.level as Level) || store.level); setCat(p.cat); } }, [ready]); // eslint-disable-line
  const pool = useMemo(() => bank?.questions.filter((q) => q.type === "mcq" && matchLevel(q, level) && (cat === "all" || q.category === cat) && (!diff || q.difficulty === diff)) ?? [], [bank, level, cat, diff]);
  const counts = useMemo(() => { const c: Record<string, number> = {}; bank?.questions.filter((q) => q.type === "mcq" && matchLevel(q, level)).forEach((q) => (c[q.category] = (c[q.category] || 0) + 1)); return c; }, [bank, level]);

  useEffect(() => {
    if (phase !== "run") return;
    if (left <= 0) { finish(); return; }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left]); // eslint-disable-line

  const start = () => {
    const pick = shuffle(pool).slice(0, Math.min(count, pool.length));
    setQs(pick); setAnswers(pick.map(() => null)); setI(0); setLeft(pick.length * per); setPhase("run"); saved.current = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const finish = () => {
    setPhase("done");
    if (saved.current) return; saved.current = true;
    const score = qs.filter((q, k) => answers[k] === q.answer_index).length;
    recordAttempts(qs.map((q, k) => ({ qid: q.id, cat: q.category, mode: "quiz" as const, correct: answers[k] === q.answer_index, ts: Date.now() })));
    if (score === qs.length && qs.length) {
      const end = Date.now() + 1200;
      const fire = () => { confetti({ particleCount: 60, spread: 75, origin: { y: 0.6 }, colors: ["#00AEEF", "#17166B", "#FFFFFF"] }); if (Date.now() < end) setTimeout(fire, 250); };
      fire();
    }
  };

  if (!bank) return <Loading />;

  if (phase === "setup") return (
    <div>
      <PageHeader eyebrow="Quiz" title="Quiz ปรนัยจับเวลา" desc="ตอบแล้วเห็นเฉลยพร้อมคำอธิบายทันที ทำครบชุดเพื่อดูคะแนนและบันทึกความคืบหน้า">
        <LevelPicker value={level} onChange={(l) => setLevel(l as Level)} />
      </PageHeader>
      <div className="space-y-5">
        <CategoryChips cats={bank.categories} value={cat} onChange={setCat} counts={counts} />
        <Card className="grid gap-5 md:grid-cols-3">
          <div>
            <p className="mb-2 text-sm font-semibold text-ink/80 dark:text-white/80">จำนวนข้อ</p>
            <div className="flex gap-2">{[5, 10, 20].map((n) => <Button key={n} size="sm" variant={count === n ? "default" : "outline"} onClick={() => setCount(n)} aria-pressed={count === n}>{n} ข้อ</Button>)}</div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink/80 dark:text-white/80">เวลาต่อข้อ</p>
            <div className="flex gap-2">{[45, 60, 90].map((n) => <Button key={n} size="sm" variant={per === n ? "default" : "outline"} onClick={() => setPer(n)} aria-pressed={per === n}>{n} วิ</Button>)}</div>
          </div>
          <div className="flex items-end"><DifficultyPicker value={diff} onChange={setDiff} /></div>
        </Card>
        {pool.length ? (
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg" onClick={start}><Play />เริ่มทำ Quiz ({Math.min(count, pool.length)} ข้อ · {fmtTime(Math.min(count, pool.length) * per)} นาที)</Button>
            <span className="text-sm text-ink/60 dark:text-white/60">คลังปรนัยตามตัวกรองนี้ {pool.length} ข้อ</span>
          </div>
        ) : <Empty text="หมวดนี้ยังไม่มีข้อปรนัย ลองเลือก 'ทุกหมวด' หรือหมวดอื่น" />}
      </div>
    </div>
  );

  if (phase === "done") {
    const score = qs.filter((q, k) => answers[k] === q.answer_index).length;
    const pct = qs.length ? (score / qs.length) * 100 : 0;
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="text-center">
          <Trophy className="mx-auto size-10 text-cyan" />
          <h1 className="mt-2 text-3xl font-bold text-navy dark:text-white">{pct === 100 ? "เยี่ยมมาก! ถูกทุกข้อ 🎉" : pct >= 50 ? "ผ่านเกณฑ์ครึ่งหนึ่งแล้ว 👍" : "ฝึกอีกนิด เดี๋ยวก็แม่น 💪"}</h1>
          <div className="my-6 flex justify-center"><ProgressRing value={pct} size={170} label={`${score}/${qs.length}`} sub={`${Math.round(pct)}%`} /></div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={start}><RotateCcw />ทำชุดใหม่</Button>
            <Button size="lg" variant="outline" onClick={() => setPhase("setup")}><ListChecks />เปลี่ยนตัวกรอง</Button>
            <Button size="lg" variant="outline" asChild><Link href="/dashboard/">ดูความคืบหน้า</Link></Button>
          </div>
        </Card>
        <h2 className="mb-3 mt-8 text-xl font-bold text-navy dark:text-white">ทบทวนคำตอบ</h2>
        <div className="space-y-3">
          {qs.map((q, k) => {
            const ok = answers[k] === q.answer_index;
            return (
              <Card key={q.id} className="space-y-2">
                <div className="flex items-start gap-3">
                  {ok ? <CheckCircle2 className="mt-1 size-6 shrink-0 text-cyan" aria-label="ถูก" /> : <XCircle className="mt-1 size-6 shrink-0 text-alert" aria-label="ผิด" />}
                  <div className="flex-1"><p className="font-semibold text-navy dark:text-white">{k + 1}. {q.question}</p>
                    <p className="mt-1 text-sm text-ink/75 dark:text-white/75">คำตอบที่ถูก: <b>{THAI_CHOICES[q.answer_index!]}. {q.choices![q.answer_index!]}</b>{!ok && <> · คุณตอบ: {answers[k] == null ? "ไม่ได้ตอบ" : `${THAI_CHOICES[answers[k]!]}. ${q.choices![answers[k]!]}`}</>}</p>
                  </div>
                  <BookmarkBtn qid={q.id} />
                </div>
                <SourceNote q={q} />
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const q = qs[i];
  const a = answers[i];
  const answered = a !== null;
  const warn = left <= 30;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-16 z-30 -mx-4 mb-4 bg-grey/80 px-4 py-3 backdrop-blur-xl dark:bg-navy-deep/80">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-navy dark:text-white">ข้อ {i + 1} / {qs.length}</span>
          <span className={cn("flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold tabular-nums", warn ? "bg-alert/10 text-alert" : "bg-navy text-white dark:bg-cyan dark:text-navy")} role="timer" aria-live="off"><Timer className="size-4" />{fmtTime(left)}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/10 dark:bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-cyan to-navy" animate={{ width: `${((i + (answered ? 1 : 0)) / qs.length) * 100}%` }} /></div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.25 }}>
          <Card className="space-y-5">
            <div className="flex items-start justify-between gap-3"><QMeta q={q} cats={bank.categories} /><BookmarkBtn qid={q.id} /></div>
            <h1 className="text-xl font-semibold leading-relaxed text-navy md:text-2xl dark:text-white">{q.question}</h1>
            <div className="space-y-2.5" role="radiogroup" aria-label="ตัวเลือก">
              {q.choices!.map((c, k) => {
                const isAns = k === q.answer_index, picked = a === k;
                return (
                  <button key={k} role="radio" aria-checked={picked} disabled={answered} onClick={() => setAnswers((x) => x.map((v, j) => (j === i ? k : v)))}
                    className={cn("flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left text-base leading-relaxed transition focus-ring",
                      !answered && "border-navy/10 bg-white/80 hover:border-cyan hover:bg-cyan-soft/50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-cyan/10",
                      answered && isAns && "border-cyan bg-cyan-soft text-navy dark:bg-cyan/20 dark:text-white",
                      answered && picked && !isAns && "border-alert bg-alert/5 text-ink dark:text-white",
                      answered && !isAns && !picked && "border-navy/5 opacity-60 dark:border-white/5")}>
                    <span className={cn("grid size-8 shrink-0 place-items-center rounded-xl font-bold", answered && isAns ? "bg-cyan text-navy" : answered && picked ? "bg-alert text-white" : "bg-navy/5 text-navy dark:bg-white/10 dark:text-white")}>{THAI_CHOICES[k]}</span>
                    <span className="flex-1 pt-0.5">{c}</span>
                    {answered && isAns && <CheckCircle2 className="size-6 shrink-0 text-cyan" aria-label="คำตอบที่ถูก" />}
                    {answered && picked && !isAns && <XCircle className="size-6 shrink-0 text-alert" aria-label="คำตอบที่ผิด" />}
                  </button>
                );
              })}
            </div>
            <AnimatePresence>
              {answered && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3 overflow-hidden" aria-live="polite">
                  <div className={cn("rounded-2xl p-4", a === q.answer_index ? "bg-cyan-soft text-navy dark:bg-cyan/15 dark:text-white" : "bg-alert/5 text-ink dark:text-white")}>
                    <p className="font-bold">{a === q.answer_index ? "✓ ถูกต้อง" : "✗ ยังไม่ถูก"}</p>
                    {q.explanation && <p className="mt-1 leading-relaxed">{q.explanation}</p>}
                  </div>
                  <FlagNote q={q} /><SourceNote q={q} />
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex justify-between gap-3">
        <Button variant="ghost" onClick={finish}>ส่งคำตอบเลย</Button>
        <Button size="lg" disabled={!answered} onClick={() => (i < qs.length - 1 ? setI(i + 1) : finish())}>{i < qs.length - 1 ? <>ข้อถัดไป <ArrowRight /></> : <>ดูผลคะแนน <Trophy /></>}</Button>
      </div>
    </div>
  );
}
