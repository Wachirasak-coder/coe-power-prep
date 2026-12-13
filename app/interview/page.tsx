"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Mic, Square, Shuffle, Eye, Timer, Play, Pause, CheckSquare, Square as Box, Sparkles, UserRound, ListOrdered, RotateCcw, Briefcase, Trophy } from "lucide-react";
import { PageHeader, LevelPicker, CategoryChips, Loading, QMeta, BookmarkBtn, FlagNote, SourceNote, Empty } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useBank, matchLevel } from "@/lib/data";
import { useStore, recordAttempts, reviewIds, PASS_SCORE } from "@/lib/store";
import { buildRound, myWorkQuestions, type RoundItem } from "@/lib/round";
import { useParams } from "@/lib/params";
import { cn, fmtTime } from "@/lib/utils";
import type { Level, Question } from "@/lib/types";

export default function Interview() {
  const bank = useBank();
  const store = useStore();
  const [p, ready] = useParams({ level: "", cat: "all" });
  const [level, setLevel] = useState<Level>("saman");
  const [cat, setCat] = useState("all");
  const [dur, setDur] = useState(180);
  const [q, setQ] = useState<Question | null>(null);
  const [left, setLeft] = useState(180);
  const [running, setRunning] = useState(false);
  const [text, setText] = useState("");
  const [reveal, setReveal] = useState(false);
  const [checked, setChecked] = useState<boolean[]>([]);
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [audio, setAudio] = useState<string | null>(null);
  const [micErr, setMicErr] = useState("");
  const [asked, setAsked] = useState(0);
  const [mode, setMode] = useState<"round" | "pick" | "review">("round");
  const [round, setRound] = useState<RoundItem[]>([]);
  const [ri, setRi] = useState(0);
  const [results, setResults] = useState<{ q: Question; slot: string; score: number }[]>([]);
  const [finished, setFinished] = useState(false);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => { if (ready) { setLevel((p.level as Level) || store.level); setCat(p.cat); } }, [ready]); // eslint-disable-line
  const pickPool = useMemo(() => bank?.questions.filter((x) => x.type === "interview" && matchLevel(x, level) && (cat === "all" || x.category === cat)) ?? [], [bank, level, cat]);
  const reviewPool = useMemo(() => {
    if (!bank) return [];
    const byId = new Map([...bank.questions, ...store.myWork.flatMap((w) => myWorkQuestions(w, level))].map((x) => [x.id, x]));
    return reviewIds(store.attempts).map((id) => byId.get(id)).filter((x): x is Question => !!x && matchLevel(x, level));
  }, [bank, store.attempts, store.myWork, level]);
  const pool = mode === "review" ? reviewPool : pickPool;
  const counts = useMemo(() => { const c: Record<string, number> = {}; bank?.questions.filter((x) => x.type === "interview" && matchLevel(x, level)).forEach((x) => (c[x.category] = (c[x.category] || 0) + 1)); return c; }, [bank, level]);

  useEffect(() => { if (!running) return; if (left <= 0) { setRunning(false); stopRec(); setReveal(true); return; } const t = setTimeout(() => setLeft((x) => x - 1), 1000); return () => clearTimeout(t); }, [running, left]); // eslint-disable-line

  const ask = (n: Question) => {
    stopRec(); setQ(n); setText(""); setReveal(false); setAudio(null); setChecked((n.checklist?.length ? n.checklist : [n.model_answer || ""]).map(() => false)); setLeft(dur); setRunning(true); setAsked((a) => a + 1);
  };
  const startRound = () => {
    if (!bank) return;
    const r = buildRound(bank, level, store.myWork);
    setRound(r); setRi(0); setResults([]); setFinished(false); setAsked(0);
    if (r.length) { stopRec(); const n = r[0].q; setQ(n); setText(""); setReveal(false); setAudio(null); setChecked((n.checklist?.length ? n.checklist : [n.model_answer || ""]).map(() => false)); setLeft(dur); setRunning(true); setAsked(1); }
  };
  const next = () => {
    if (mode === "round") {
      const i = ri + 1;
      if (i >= round.length) { stopRec(); setRunning(false); setFinished(true); setQ(null); return; }
      setRi(i); ask(round[i].q); return;
    }
    if (!pool.length) return;
    let n = pool[Math.floor(Math.random() * pool.length)];
    if (q && pool.length > 1) while (n.id === q.id) n = pool[Math.floor(Math.random() * pool.length)];
    ask(n);
  };
  const switchMode = (m: typeof mode) => { stopRec(); setMode(m); setQ(null); setRunning(false); setFinished(false); setRound([]); setResults([]); setAsked(0); };
  const startRec = async () => {
    setMicErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(s); chunks.current = [];
      r.ondataavailable = (e) => chunks.current.push(e.data);
      r.onstop = () => { setAudio(URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType }))); s.getTracks().forEach((t) => t.stop()); };
      r.start(); setRec(r);
    } catch { setMicErr("เปิดไมโครโฟนไม่ได้ กรุณาอนุญาตการใช้ไมค์ในเบราว์เซอร์ หรือพิมพ์คำตอบแทน"); }
  };
  function stopRec() { if (rec && rec.state !== "inactive") rec.stop(); setRec(null); }
  const showAnswer = () => { setRunning(false); stopRec(); setReveal(true); };
  const items = q ? (q.checklist?.length ? q.checklist : [q.model_answer || ""]) : [];
  const score = items.length ? (checked.filter(Boolean).length / items.length) * 100 : 0;
  const saveSelf = () => {
    if (!q) return;
    recordAttempts([{ qid: q.id, cat: q.category, mode: "interview", correct: score >= PASS_SCORE, score: Math.round(score), ts: Date.now() }]);
    if (mode === "round") setResults((r) => [...r, { q, slot: round[ri]?.slot ?? "", score: Math.round(score) }]);
    next();
  };
  const avg = results.length ? Math.round(results.reduce((t, r) => t + r.score, 0) / results.length) : 0;

  if (!bank) return <Loading />;
  return (
    <div>
      <PageHeader eyebrow="Mock Interview" title="สัมภาษณ์จำลอง" desc="ตอบภายในเวลาที่กำหนด แล้วติ๊ก Checklist ประเด็นที่คุณพูดครบ ข้อที่ได้ต่ำกว่า 60% จะกลับมาอยู่ในชุดทบทวน">
        <LevelPicker value={level} onChange={(l) => { setLevel(l as Level); switchMode(mode); }} />
      </PageHeader>
      <div className="space-y-4">
        <div role="radiogroup" aria-label="เลือกรูปแบบการสัมภาษณ์" className="flex flex-wrap gap-2">
          {([["round", ListOrdered, "รอบสัมภาษณ์ 10 ข้อ"], ["pick", Shuffle, "เลือกหมวดเอง"], ["review", RotateCcw, `ชุดทบทวน (${reviewPool.length})`]] as const).map(([m, Icon, label]) => (
            <Button key={m} size="sm" role="radio" aria-checked={mode === m} variant={mode === m ? "default" : "outline"} onClick={() => switchMode(m)}><Icon />{label}</Button>
          ))}
        </div>
        {mode === "pick" && <CategoryChips cats={bank.categories} value={cat} onChange={setCat} counts={counts} />}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-ink/80 dark:text-white/80">เวลาตอบ</span>
          {[120, 180, 300].map((d) => <Button key={d} size="sm" variant={dur === d ? "default" : "outline"} onClick={() => setDur(d)} aria-pressed={dur === d}>{d / 60} นาที</Button>)}
        </div>
      </div>
      {finished ? (
        <Card className="mx-auto mt-8 max-w-2xl space-y-5">
          <div className="flex flex-col items-center text-center">
            <Trophy className="size-10 text-cyan" />
            <h2 className="mt-3 text-2xl font-bold text-navy dark:text-white">จบรอบสัมภาษณ์</h2>
            <div className="mt-4"><ProgressRing value={avg} size={140} stroke={11} /></div>
            <p className="mt-2 text-ink/70 dark:text-white/70">คะแนนเฉลี่ย {avg}% จาก {results.length} ข้อ</p>
          </div>
          <ul className="divide-y divide-navy/10 dark:divide-white/10">
            {results.map((r, k) => (
              <li key={k} className="flex items-start gap-3 py-3">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl text-sm font-bold", r.score >= PASS_SCORE ? "bg-cyan-soft text-navy dark:bg-cyan/15 dark:text-cyan" : "bg-alert/10 text-alert")}>{r.score}%</span>
                <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-ink/55 dark:text-white/55">{r.slot}</p><p className="leading-snug text-ink dark:text-white">{r.q.question}</p></div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={startRound}><Sparkles />เริ่มรอบใหม่</Button>
            {reviewPool.length > 0 && <Button size="lg" variant="outline" onClick={() => switchMode("review")}><RotateCcw />ทบทวนข้อที่ยังไม่ผ่าน ({reviewPool.length})</Button>}
          </div>
        </Card>
      ) : mode !== "round" && !pool.length ? <div className="mt-6"><Empty text={mode === "review" ? "ยังไม่มีข้อที่ต้องทบทวน ข้อที่ได้ต่ำกว่า 60% จะมาอยู่ที่นี่" : "หมวดนี้ยังไม่มีคำถามสัมภาษณ์ ลองเลือกหมวดอื่น"} /></div> : !q ? (
        <Card className="mx-auto mt-8 max-w-2xl text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-navy to-cyan text-white shadow-glow"><UserRound className="size-10" /></span>
          <h2 className="mt-4 text-2xl font-bold text-navy dark:text-white">พร้อมเข้าห้องสัมภาษณ์หรือยัง?</h2>
          {mode === "round" ? (<>
            <p className="mt-2 text-ink/70 dark:text-white/70">รอบละ 10 ข้อ เรียงแบบที่กรรมการมักถาม: {level === "wutti" ? "ผลงานและบทบาท 3 · เทคนิค 3 · การบริหารและการตัดสินใจ 2 · จรรยาบรรณ กฎหมาย และความปลอดภัย 2" : "ผลงานและบทบาท 3 · เทคนิค 4 · จรรยาบรรณและกฎหมาย 2 · ความปลอดภัย 1"}</p>
            {!store.myWork.length && (
              <p className="mx-auto mt-4 flex max-w-lg items-start gap-2 rounded-2xl bg-cyan-soft px-4 py-3 text-left text-sm text-navy dark:bg-cyan/15 dark:text-white">
                <Briefcase className="mt-0.5 size-4 shrink-0" /><span>ยังไม่ได้กรอกผลงาน ระบบจะใช้คำถามกลางแทน <Link href="/my-work/" className="font-semibold underline underline-offset-4">กรอกผลงานของฉัน</Link> เพื่อให้กรรมการถามจากโครงการของคุณเอง</span>
              </p>
            )}
            <Button size="lg" className="mt-6" onClick={startRound}><Sparkles />เริ่มรอบสัมภาษณ์</Button>
          </>) : (<>
            <p className="mt-2 text-ink/70 dark:text-white/70">มี {pool.length} คำถาม{mode === "review" ? "ที่ยังได้ต่ำกว่า 60%" : "ในตัวกรองนี้"} ตอบด้วยข้อมูลจริงจากผลงานของคุณ ถ้าไม่รู้ให้ตอบตามจริง อย่าเดา</p>
            <Button size="lg" className="mt-6" onClick={next}><Sparkles />เริ่มสัมภาษณ์</Button>
          </>)}
        </Card>
      ) : (
        <div className="mx-auto mt-6 grid max-w-5xl gap-5 lg:grid-cols-[1fr_20rem]">
          <AnimatePresence mode="wait">
            <motion.div key={q.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
              <Card className="space-y-4">
                <div className="flex items-start justify-between gap-3"><QMeta q={q} cats={bank.categories} /><BookmarkBtn qid={q.id} /></div>
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy text-white dark:bg-cyan dark:text-navy"><UserRound className="size-6" /></span>
                  <div className="rounded-3xl rounded-tl-md bg-cyan-soft px-5 py-4 dark:bg-cyan/15">
                    <p className="text-xs font-semibold text-navy/70 dark:text-cyan">กรรมการถาม · ข้อที่ {asked}{mode === "round" && round.length ? ` / ${round.length} · ${round[ri]?.slot ?? ""}` : ""}</p>
                    <h2 className="mt-1 text-xl font-semibold leading-relaxed text-navy dark:text-white">{q.question}</h2>
                  </div>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink/80 dark:text-white/80">คำตอบของคุณ (พิมพ์หรืออัดเสียง)</span>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="เล่าแบบ บริบท → ปัญหา → สิ่งที่ฉันทำ/ตัดสินใจ → มาตรฐานที่อ้างอิง → ผลลัพธ์และหลักฐาน"
                    className="w-full rounded-2xl border-2 border-navy/10 bg-white/80 p-4 text-base leading-relaxed text-ink placeholder:text-ink/40 focus:border-cyan focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40" />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {rec ? <Button variant="danger" onClick={stopRec}><Square />หยุดอัด</Button> : <Button variant="outline" onClick={startRec}><Mic />อัดเสียงตอบ</Button>}
                  {rec && <span className="flex items-center gap-2 text-sm font-semibold text-alert"><span className="size-2.5 animate-pulse rounded-full bg-alert" />กำลังอัดเสียง...</span>}
                  {audio && <audio controls src={audio} className="h-10 max-w-full" aria-label="ฟังเสียงคำตอบของคุณ" />}
                </div>
                {micErr && <p className="text-sm text-alert">{micErr}</p>}
                {!reveal && <Button size="lg" className="w-full" onClick={showAnswer}><Eye />ดูแนวคำตอบและ Checklist</Button>}
              </Card>
              <AnimatePresence>
                {reveal && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                    <Card className="space-y-4">
                      <div className="rounded-2xl bg-gradient-to-br from-navy to-navy-2 p-5 text-white">
                        <p className="text-sm font-semibold uppercase tracking-wider text-cyan">แนวคำตอบที่ดี</p>
                        <p className="mt-2 whitespace-pre-line leading-relaxed">{q.model_answer}</p>
                      </div>
                      <div>
                        <p className="mb-2 font-semibold text-navy dark:text-white">Checklist ประเด็นที่ควรพูด — ติ๊กข้อที่คุณตอบครอบคลุมแล้ว</p>
                        <ul className="space-y-2">
                          {items.map((c, k) => (
                            <li key={k}>
                              <button onClick={() => setChecked((x) => x.map((v, j) => (j === k ? !v : v)))} aria-pressed={checked[k]}
                                className={cn("flex w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition focus-ring", checked[k] ? "border-cyan bg-cyan-soft dark:bg-cyan/15" : "border-navy/10 bg-white/70 dark:border-white/10 dark:bg-white/5")}>
                                {checked[k] ? <CheckSquare className="mt-0.5 size-5 shrink-0 text-navy dark:text-cyan" /> : <Box className="mt-0.5 size-5 shrink-0 text-ink/40 dark:text-white/40" />}
                                <span className="leading-relaxed text-ink dark:text-white">{c}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <FlagNote q={q} /><SourceNote q={q} />
                      <div className="flex flex-wrap gap-3">
                        <Button size="lg" onClick={saveSelf}>{mode === "round" && ri >= round.length - 1 ? "บันทึกผลและดูสรุปรอบ" : "บันทึกผลและถามข้อถัดไป"}</Button>
                        <Button size="lg" variant="outline" onClick={next}><Shuffle />ข้ามข้อนี้</Button>
                      </div>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
          <aside className="space-y-4">
            <Card className="flex flex-col items-center text-center">
              <p className="mb-3 flex items-center gap-2 font-semibold text-navy dark:text-white"><Timer className="size-5 text-cyan" />เวลาที่เหลือ</p>
              <ProgressRing value={(left / dur) * 100} size={150} label={fmtTime(left)} sub={running ? "กำลังจับเวลา" : reveal ? "หมดเวลาตอบ" : "หยุดชั่วคราว"} />
              {left <= 30 && running && <p className="mt-2 text-sm font-semibold text-alert">ใกล้หมดเวลา สรุปประเด็นสำคัญ</p>}
              <div className="mt-4 flex gap-2">
                {!reveal && <Button size="sm" variant="outline" onClick={() => setRunning((r) => !r)}>{running ? <><Pause />พัก</> : <><Play />ต่อ</>}</Button>}
                {mode !== "round" && <Button size="sm" variant="outline" onClick={next}><Shuffle />สุ่มข้อใหม่</Button>}
              </div>
            </Card>
            {reveal && (
              <Card className="flex flex-col items-center text-center">
                <p className="mb-3 font-semibold text-navy dark:text-white">ประเมินตัวเอง</p>
                <ProgressRing value={score} size={120} stroke={10} />
                <p className="mt-2 text-sm text-ink/70 dark:text-white/70">ครอบคลุม {checked.filter(Boolean).length} จาก {items.length} ประเด็น</p>
              </Card>
            )}
            <Card className="text-sm leading-relaxed text-ink/75 dark:text-white/75">
              <p className="font-semibold text-navy dark:text-white">เคล็ดลับ</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>พูดว่า “ข้าพเจ้าทำอะไร” ให้ชัด แยกจากงานของทีม</li>
                <li>อ้างมาตรฐานและตัวเลขจากเอกสารผลงานของตัวเอง</li>
                <li>ไม่รู้ให้ตอบตามจริง อย่าเดา</li>
              </ul>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
