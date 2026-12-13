"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save, Mic, ShieldCheck, Check } from "lucide-react";
import { PageHeader, Loading } from "@/components/common";
import { Card, CardDesc, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CatIcon } from "@/components/icons";
import { useBank } from "@/lib/data";
import { useStore, saveMyWork } from "@/lib/store";
import { myWorkQuestions } from "@/lib/round";
import type { MyWork } from "@/lib/types";
import { TECH_CATS, WORK_TYPES } from "@/lib/types";
import { cn } from "@/lib/utils";

const field = "w-full rounded-xl border-2 border-navy/10 bg-white/90 px-3 py-2.5 text-base text-ink placeholder:text-ink/40 focus:border-cyan focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40";
const blank = (): MyWork => ({ id: Math.random().toString(36).slice(2, 8), name: "", role: "", voltage: "", transformer: "", equipment: "", workTypes: [], systems: [] });

export default function MyWorkPage() {
  const bank = useBank();
  const { myWork, level } = useStore();
  const [list, setList] = useState<MyWork[]>([]);
  const [saved, setSaved] = useState(false);
  useEffect(() => { setList(myWork.length ? myWork : [blank()]); }, [myWork]);
  if (!bank) return <Loading />;
  const upd = (i: number, patch: Partial<MyWork>) => { setSaved(false); setList((l) => l.map((w, j) => (j === i ? { ...w, ...patch } : w))); };
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const save = () => { saveMyWork(list.filter((w) => w.name.trim())); setSaved(true); };
  const preview = list.filter((w) => w.name.trim()).flatMap((w) => myWorkQuestions(w, level)).slice(0, 4);

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="ผลงานของฉัน" title="ผลงานดีเด่นที่จะนำเสนอ" desc="กรอกข้อมูลผลงานของคุณ แล้ว Mock Interview จะถามจากชื่อโครงการและอุปกรณ์ของคุณเอง เหมือนที่กรรมการถามจริง">
        <Button asChild variant="outline"><Link href="/interview/"><Mic />ไปสัมภาษณ์จำลอง</Link></Button>
      </PageHeader>
      <p className="flex items-start gap-2 rounded-2xl bg-cyan-soft px-4 py-3 text-sm text-navy dark:bg-cyan/15 dark:text-white"><ShieldCheck className="mt-0.5 size-4 shrink-0" />ข้อมูลในหน้านี้เก็บไว้ในเครื่องนี้เท่านั้น ไม่ส่งขึ้นเซิร์ฟเวอร์ และไม่ต้องล็อกอิน</p>

      {list.map((w, i) => (
        <Card key={w.id} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <CardTitle>ผลงานที่ {i + 1}</CardTitle>
            {list.length > 1 && <Button size="icon" variant="outline" className="text-alert" aria-label={`ลบผลงานที่ ${i + 1}`} onClick={() => { setSaved(false); setList((l) => l.filter((_, j) => j !== i)); }}><Trash2 /></Button>}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm font-semibold text-ink/80 dark:text-white/80">ชื่อโครงการ *<input className={field} value={w.name} onChange={(e) => upd(i, { name: e.target.value })} placeholder="เช่น ติดตั้งสถานีไฟฟ้าย่อย 22 kV อาคาร A" /></label>
            <label className="block text-sm font-semibold text-ink/80 dark:text-white/80">บทบาทของคุณ<input className={field} value={w.role} onChange={(e) => upd(i, { role: e.target.value })} placeholder="เช่น วิศวกรออกแบบ, ผู้ควบคุมงาน" /></label>
            <label className="block text-sm font-semibold text-ink/80 dark:text-white/80">ระดับแรงดัน<input className={field} value={w.voltage} onChange={(e) => upd(i, { voltage: e.target.value })} placeholder="เช่น 22 kV / 0.4 kV" /></label>
            <label className="block text-sm font-semibold text-ink/80 dark:text-white/80">ขนาดหม้อแปลง<input className={field} value={w.transformer} onChange={(e) => upd(i, { transformer: e.target.value })} placeholder="เช่น 2,000 kVA" /></label>
            <label className="block text-sm font-semibold text-ink/80 md:col-span-2 dark:text-white/80">อุปกรณ์หลักอื่น ๆ<input className={field} value={w.equipment} onChange={(e) => upd(i, { equipment: e.target.value })} placeholder="เช่น RMU, MDB 4,000 A, Inverter 100 kW" /></label>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink/80 dark:text-white/80">ลักษณะงานที่คุณทำในผลงานนี้</legend>
            <div className="flex flex-wrap gap-2">
              {WORK_TYPES.map((t) => {
                const on = w.workTypes.includes(t);
                return <button key={t} type="button" aria-pressed={on} onClick={() => upd(i, { workTypes: toggle(w.workTypes, t) })}
                  className={cn("flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-sm font-medium transition focus-ring", on ? "border-navy bg-navy text-white dark:border-cyan dark:bg-cyan dark:text-navy" : "border-navy/10 bg-white/70 text-ink/80 dark:border-white/10 dark:bg-white/5 dark:text-white/80")}>{on && <Check className="size-4" />}{t}</button>;
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink/80 dark:text-white/80">ระบบที่เกี่ยวข้อง (ใช้เลือกคำถามเทคนิค)</legend>
            <div className="flex flex-wrap gap-2">
              {bank.categories.filter((c) => TECH_CATS.includes(c.id)).map((c) => {
                const on = w.systems.includes(c.id);
                return <button key={c.id} type="button" aria-pressed={on} onClick={() => upd(i, { systems: toggle(w.systems, c.id) })}
                  className={cn("flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-sm font-medium transition focus-ring", on ? "border-navy bg-navy text-white dark:border-cyan dark:bg-cyan dark:text-navy" : "border-navy/10 bg-white/70 text-ink/80 dark:border-white/10 dark:bg-white/5 dark:text-white/80")}><CatIcon name={c.icon} className="size-4" />{c.name}</button>;
              })}
            </div>
          </fieldset>
        </Card>
      ))}

      <div className="flex flex-wrap gap-3">
        {list.length < 3 && <Button variant="outline" onClick={() => { setSaved(false); setList((l) => [...l, blank()]); }}><Plus />เพิ่มผลงาน</Button>}
        <Button onClick={save} disabled={!list.some((w) => w.name.trim())}><Save />บันทึกผลงาน</Button>
        {saved && <p className="flex items-center gap-1.5 self-center text-sm font-semibold text-navy dark:text-cyan" role="status"><Check className="size-4" />บันทึกในเครื่องนี้แล้ว</p>}
      </div>

      {preview.length > 0 && (
        <Card>
          <CardTitle>ตัวอย่างคำถามจากผลงานของคุณ</CardTitle>
          <CardDesc className="mt-1">คำถามเหล่านี้จะอยู่ในช่วง "ผลงานและบทบาท" ของรอบสัมภาษณ์</CardDesc>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink dark:text-white/90">{preview.map((q) => <li key={q.id}>{q.question}</li>)}</ul>
        </Card>
      )}
    </div>
  );
}
