"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Layers, ListChecks, Mic, ArrowRight } from "lucide-react";
import { PageHeader, LevelPicker, CategoryChips, Loading } from "@/components/common";
import { Card, CardDesc, CardTitle } from "@/components/ui/card";
import { useBank, matchLevel } from "@/lib/data";
import { useStore } from "@/lib/store";
import { useParams } from "@/lib/params";
import type { Level } from "@/lib/types";

export default function Practice() {
  const bank = useBank();
  const store = useStore();
  const [p, ready] = useParams({ cat: "all" });
  const [level, setLevel] = useState<Level>("saman");
  const [cat, setCat] = useState("all");
  useEffect(() => { setLevel(store.level); }, [store.level]);
  useEffect(() => { if (ready) setCat(p.cat); }, [ready, p.cat]);
  const pool = useMemo(() => bank?.questions.filter((q) => matchLevel(q, level)) ?? [], [bank, level]);
  const counts = useMemo(() => { const c: Record<string, number> = {}; pool.forEach((q) => (c[q.category] = (c[q.category] || 0) + 1)); return c; }, [pool]);
  if (!bank) return <Loading />;
  const sel = pool.filter((q) => cat === "all" || q.category === cat);
  const n = (t: string) => sel.filter((q) => q.type === t).length;
  const qs = `?level=${level}&cat=${cat}`;
  const modes = [
    { href: `/flashcards/${qs}`, icon: Layers, t: "Flashcard", d: "พลิกการ์ดดูแนวคำตอบ", k: n("flashcard") + n("interview") },
    { href: `/quiz/${qs}`, icon: ListChecks, t: "Quiz จับเวลา", d: "ปรนัย เฉลยพร้อมคำอธิบาย", k: n("mcq") },
    { href: `/interview/${qs}`, icon: Mic, t: "Mock Interview", d: "สุ่มถามทีละข้อ มีนาฬิกานับถอยหลัง", k: n("interview") },
  ];
  return (
    <div>
      <PageHeader eyebrow="ฝึกฝน" title="ตั้งค่าการฝึก" desc="เลือกระดับและหมวดที่อยากฝึก แล้วเลือกโหมดด้านล่าง ระบบจะจำระดับที่เลือกไว้ให้">
        <LevelPicker value={level} onChange={(l) => setLevel(l as Level)} />
      </PageHeader>
      <h2 className="mb-3 text-lg font-bold text-navy dark:text-white">หมวดคำถาม</h2>
      <CategoryChips cats={bank.categories} value={cat} onChange={setCat} counts={counts} />
      <h2 className="mb-3 mt-8 text-lg font-bold text-navy dark:text-white">เลือกโหมด <span className="text-base font-normal text-ink/60 dark:text-white/60">({sel.length} ข้อในหมวดนี้)</span></h2>
      <div className="grid gap-4 md:grid-cols-3">
        {modes.map((m, i) => (
          <motion.div key={m.t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            {m.k ? (
              <Link href={m.href} className="group block rounded-3xl focus-ring">
                <Card className="flex items-center gap-4 transition group-hover:-translate-y-0.5 group-hover:shadow-glow">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-navy to-navy-2 text-white dark:from-cyan dark:to-cyan dark:text-navy"><m.icon className="size-7" /></span>
                  <div className="min-w-0 flex-1">
                    <CardTitle>{m.t}</CardTitle>
                    <CardDesc>{m.d}</CardDesc>
                    <p className="mt-1 text-sm font-semibold text-navy dark:text-cyan">{m.k} ข้อ</p>
                  </div>
                  <ArrowRight className="size-5 text-navy transition group-hover:translate-x-1 dark:text-white" />
                </Card>
              </Link>
            ) : (
              <Card className="flex items-center gap-4 opacity-60">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy/10 text-navy dark:bg-white/10 dark:text-white"><m.icon className="size-7" /></span>
                <div><CardTitle>{m.t}</CardTitle><CardDesc>หมวดนี้ยังไม่มีคำถามแบบนี้ ลองเลือกหมวดอื่น</CardDesc></div>
              </Card>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
