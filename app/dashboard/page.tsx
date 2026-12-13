"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Flame, Target, ListChecks, AlertTriangle, Bookmark, CalendarDays, ArrowRight } from "lucide-react";
import { PageHeader, Loading, Empty, BookmarkBtn } from "@/components/common";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Radar } from "@/components/radar";
import { useBank } from "@/lib/data";
import { useStore, streakDays, attemptScore, reviewIds } from "@/lib/store";
import { useSession } from "@/lib/auth";
import { supabaseEnabled } from "@/lib/supabase";
import { dayKey } from "@/lib/utils";

export default function Dashboard() {
  const bank = useBank();
  const { attempts, bookmarks } = useStore();
  const { session } = useSession();
  const stats = useMemo(() => {
    if (!bank) return null;
    const qmap = new Map(bank.questions.map((q) => [q.id, q]));
    const byCat: Record<string, { sum: number; n: number }> = {};
    const wrong: Record<string, number> = {};
    attempts.forEach((a) => {
      const cat = qmap.get(a.qid)?.category || a.cat; if (!cat) return;
      byCat[cat] ??= { sum: 0, n: 0 }; byCat[cat].n++; byCat[cat].sum += attemptScore(a); if (!a.correct) wrong[a.qid] = (wrong[a.qid] || 0) + 1;
    });
    const radar = bank.categories.filter((c) => byCat[c.id]).map((c) => ({ label: c.name, value: byCat[c.id].sum / byCat[c.id].n }));
    const ok = attempts.filter((a) => a.correct).length;
    const days = Array.from({ length: 14 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (13 - k)); const key = dayKey(d); return { key, n: attempts.filter((a) => dayKey(new Date(a.ts)) === key).length }; });
    const top = Object.entries(wrong).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, n]) => ({ q: qmap.get(id), n })).filter((x) => x.q);
    const uniq = new Set(attempts.map((a) => a.qid)).size;
    const review = reviewIds(attempts).length;
    return { review, radar, acc: attempts.length ? (ok / attempts.length) * 100 : 0, days, top, uniq, quiz: attempts.filter((a) => a.mode === "quiz").length, interview: attempts.filter((a) => a.mode === "interview").length };
  }, [bank, attempts]);
  if (!bank || !stats) return <Loading />;
  const streak = streakDays(attempts);
  const maxDay = Math.max(1, ...stats.days.map((d) => d.n));
  return (
    <div>
      <PageHeader eyebrow="Dashboard" title="ความคืบหน้าของฉัน" desc={session ? "ซิงก์ความคืบหน้ากับบัญชีของคุณแล้ว" : "ข้อมูลเก็บในเครื่องนี้" + (supabaseEnabled ? " · เข้าสู่ระบบเพื่อซิงก์ข้ามอุปกรณ์" : "")}>
        {supabaseEnabled && !session && <Button asChild variant="outline"><Link href="/login/">เข้าสู่ระบบเพื่อซิงก์</Link></Button>}
      </PageHeader>
      {!attempts.length ? (
        <Card className="text-center">
          <h2 className="text-xl font-bold text-navy dark:text-white">ยังไม่มีประวัติการฝึก</h2>
          <p className="mt-2 text-ink/70 dark:text-white/70">ลองทำ Quiz สักชุด หรือทบทวน Flashcard แล้วกลับมาดูกราฟที่นี่</p>
          <Button asChild size="lg" className="mt-5"><Link href="/practice/">เริ่มฝึกเลย <ArrowRight /></Link></Button>
        </Card>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { i: Flame, k: "ฝึกต่อเนื่อง", v: `${streak} วัน` },
              { i: Target, k: "ตอบแล้ว", v: `${attempts.length} ครั้ง` },
              { i: ListChecks, k: "คำถามที่เคยทำ", v: `${stats.uniq} ข้อ` },
              { i: Bookmark, k: "บุ๊กมาร์ก", v: `${bookmarks.length} ข้อ` },
            ].map((s) => (
              <Card key={s.k} className="p-4 md:p-5">
                <s.i className="size-6 text-cyan" aria-hidden />
                <p className="mt-2 text-sm text-ink/65 dark:text-white/65">{s.k}</p>
                <p className="text-2xl font-bold text-navy dark:text-white">{s.v}</p>
              </Card>
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-[18rem_1fr]">
            <Card className="flex flex-col items-center justify-center text-center">
              <CardTitle>ความแม่นยำรวม</CardTitle>
              <div className="my-4"><ProgressRing value={stats.acc} size={170} /></div>
              <p className="text-sm text-ink/65 dark:text-white/65">Quiz {stats.quiz} ข้อ · สัมภาษณ์ {stats.interview} ข้อ</p>
              {stats.review > 0 && <Button asChild size="sm" variant="outline" className="mt-3"><Link href="/interview/">ชุดทบทวน {stats.review} ข้อ</Link></Button>}
            </Card>
            <Card className="flex flex-col items-center">
              <CardTitle className="self-start">คะแนนรายหมวด</CardTitle>
              <p className="self-start text-sm text-ink/60 dark:text-white/60">สัมภาษณ์ใช้คะแนนจาก Checklist · Quiz และ Flashcard นับถูก/ผิด</p>
              <Radar data={stats.radar} />
            </Card>
          </div>
          <Card>
            <CardTitle className="flex items-center gap-2"><CalendarDays className="size-5 text-cyan" />14 วันล่าสุด</CardTitle>
            <div className="mt-4 flex h-32 items-end gap-1.5" role="img" aria-label="จำนวนข้อที่ฝึกในแต่ละวัน 14 วันล่าสุด">
              {stats.days.map((d) => (
                <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <div className="w-full rounded-t-lg bg-gradient-to-t from-navy to-cyan" style={{ height: Math.max(d.n ? 6 : 3, (d.n / maxDay) * 100), opacity: d.n ? 1 : 0.15 }} title={`${d.key}: ${d.n} ข้อ`} />
                  <span className="text-[10px] text-ink/50 dark:text-white/50">{d.key.slice(8)}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardTitle className="flex items-center gap-2"><AlertTriangle className="size-5 text-alert" />ข้อที่ตอบผิดบ่อย</CardTitle>
            {!stats.top.length ? <p className="mt-2 text-ink/65 dark:text-white/65">ยังไม่มีข้อที่ผิด เก่งมาก!</p> : (
              <ul className="mt-3 divide-y divide-navy/10 dark:divide-white/10">
                {stats.top.map(({ q, n }) => (
                  <li key={q!.id} className="flex items-center gap-3 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-alert/10 text-sm font-bold text-alert">×{n}</span>
                    <p className="flex-1 leading-snug text-ink dark:text-white">{q!.question}</p>
                    <BookmarkBtn qid={q!.id} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
      {!attempts.length && <div className="mt-5"><Empty text="เคล็ดลับ: ฝึกทุกวันเพื่อเพิ่มจำนวนวันต่อเนื่อง (Streak) 🔥" /></div>}
    </div>
  );
}
