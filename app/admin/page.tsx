"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import { Plus, Upload, Pencil, Trash2, Save, X, ShieldAlert, Download, Flag, Check } from "lucide-react";
import { PageHeader, Loading } from "@/components/common";
import { Card, CardDesc, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSupabase } from "@/lib/supabase";
import { useSession } from "@/lib/auth";
import { refreshBank, useBank } from "@/lib/data";
import type { Question, Level, QType } from "@/lib/types";
import { LEVEL_LABEL, TYPE_LABEL } from "@/lib/types";

const blank = (): Question => ({ id: "", level: "saman", category: "portfolio", type: "interview", question: "", choices: null, answer_index: null, explanation: null, model_answer: "", checklist: [], difficulty: 2, source: "", tags: [], needs_check: false, flag: null });
const toRow = (q: Question) => ({ id: q.id || crypto.randomUUID().slice(0, 12), level: q.level, category_id: q.category, type: q.type, question: q.question, choices: q.type === "mcq" ? q.choices : null, answer_index: q.type === "mcq" ? q.answer_index : null, explanation: q.explanation || null, model_answer: q.model_answer || null, checklist: q.checklist || [], difficulty: q.difficulty, source: q.source, tags: q.tags || [], needs_check: q.needs_check, flag: q.needs_check ? q.flag || "ควรตรวจสอบประกาศสภาวิศวกรล่าสุด" : null });
const field = "w-full rounded-xl border-2 border-navy/10 bg-white/90 px-3 py-2 text-base text-ink focus:border-cyan focus:outline-none dark:border-white/10 dark:bg-navy-deep dark:text-white";

export default function Admin() {
  const { session, isAdmin, ready } = useSession();
  const bank = useBank();
  const [list, setList] = useState<Question[]>([]);
  const [edit, setEdit] = useState<Question | null>(null);
  const [term, setTerm] = useState("");
  const [msg, setMsg] = useState("");
  const [reports, setReports] = useState<{ id: number; question_id: string; message: string; created_at: string }[]>([]);
  useEffect(() => { if (bank) setList(bank.questions); }, [bank]);
  useEffect(() => {
    const c = getSupabase(); if (!isAdmin || !c) return;
    c.from("question_reports").select("id,question_id,message,created_at").eq("status", "open").order("created_at", { ascending: false }).limit(100).then(({ data }) => setReports(data ?? []));
  }, [isAdmin]);
  const shown = useMemo(() => list.filter((q) => !term || (q.question + q.source).toLowerCase().includes(term.toLowerCase())).slice(0, 80), [list, term]);
  const sb = getSupabase();
  if (!ready || !bank) return <Loading />;
  if (!session || !isAdmin || !sb) return (
    <Card className="mx-auto max-w-lg text-center">
      <ShieldAlert className="mx-auto size-10 text-alert" />
      <CardTitle className="mt-3">เฉพาะผู้ดูแลระบบ</CardTitle>
      <CardDesc className="mt-2">{session ? "บัญชีนี้ยังไม่มีสิทธิ์ Admin (กำหนดสิทธิ์ที่ตาราง profiles.role = 'admin')" : "กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลก่อน"}</CardDesc>
      {!session && <Button asChild className="mt-5"><Link href="/login/">เข้าสู่ระบบ</Link></Button>}
    </Card>
  );
  const reload = async () => { const b = await refreshBank(); setList(b.questions); };
  const save = async () => {
    if (!edit) return;
    const row = toRow(edit);
    const { error } = await sb.from("questions").upsert(row);
    let rev = null;
    if (!error) rev = (edit.reviewed ? await sb.from("question_reviews").upsert({ question_id: row.id }, { onConflict: "question_id", ignoreDuplicates: true }) : await sb.from("question_reviews").delete().eq("question_id", row.id)).error;
    setMsg(error ? `บันทึกไม่สำเร็จ: ${error.message}` : rev ? `บันทึกคำถามแล้ว แต่บันทึกป้ายตรวจแล้วไม่สำเร็จ: ${rev.message}` : "บันทึกแล้ว"); if (!error) { setEdit(null); reload(); }
  };
  const closeReport = async (id: number) => {
    const { error } = await sb.from("question_reports").update({ status: "done" }).eq("id", id);
    if (error) setMsg(`ปิดเรื่องไม่สำเร็จ: ${error.message}`); else setReports((r) => r.filter((x) => x.id !== id));
  };
  const del = async (id: string) => {
    if (!confirm("ลบคำถามนี้ถาวร?")) return;
    const { error } = await sb.from("questions").delete().eq("id", id);
    setMsg(error ? `ลบไม่สำเร็จ: ${error.message}` : "ลบแล้ว"); if (!error) reload();
  };
  const importCsv = (f: File) => {
    Papa.parse<Record<string, string>>(f, { header: true, skipEmptyLines: true, complete: async (r) => {
      const rows = r.data.filter((x) => x.question).map((x) => toRow({
        ...blank(), id: x.id || "", level: (x.level as Level) || "saman", category: x.category || "portfolio", type: (x.type as QType) || "interview", question: x.question,
        choices: x.choices ? x.choices.split("|").map((s) => s.trim()) : null, answer_index: x.answer_index ? Number(x.answer_index) : null, explanation: x.explanation || null,
        model_answer: x.model_answer || null, checklist: x.checklist ? x.checklist.split("|").map((s) => s.trim()) : [], difficulty: Number(x.difficulty) || 2, source: x.source || "นำเข้าจาก CSV",
        tags: x.tags ? x.tags.split("|") : [], needs_check: x.needs_check === "true" || x.needs_check === "1",
      }));
      const { error } = await sb.from("questions").upsert(rows);
      setMsg(error ? `นำเข้าไม่สำเร็จ: ${error.message}` : `นำเข้า ${rows.length} ข้อแล้ว`); if (!error) reload();
    } });
  };
  const template = () => {
    const csv = "id,level,category,type,question,choices,answer_index,explanation,model_answer,checklist,difficulty,source,tags,needs_check\n,saman,protection,mcq,คำถามตัวอย่าง,ตัวเลือก ก|ตัวเลือก ข|ตัวเลือก ค|ตัวเลือก ง,0,คำอธิบาย,,,2,ชื่อไฟล์ต้นทาง,,false\n";
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = "coe-questions-template.csv"; a.click();
  };
  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Admin" title="จัดการคลังคำถาม" desc={`${list.length} ข้อ · ข้อมูลจาก ${bank.origin === "supabase" ? "Supabase" : "ไฟล์ในเครื่อง"}`}>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setEdit(blank())}><Plus />เพิ่มคำถาม</Button>
          <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-navy/15 bg-white/70 px-5 font-semibold text-navy focus-within:ring-4 focus-within:ring-cyan/50 dark:border-white/20 dark:bg-white/5 dark:text-white">
            <Upload className="size-5" />นำเข้า CSV<input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} />
          </label>
          <Button variant="ghost" onClick={template}><Download />แม่แบบ CSV</Button>
        </div>
      </PageHeader>
      {msg && <p className="rounded-2xl bg-cyan-soft px-4 py-2 text-navy dark:bg-cyan/15 dark:text-white" role="status">{msg}</p>}
      {reports.length > 0 && (
        <Card className="space-y-3">
          <CardTitle className="flex items-center gap-2"><Flag className="size-5 text-alert" />แจ้งแก้ไขที่ยังไม่ปิด ({reports.length})</CardTitle>
          <ul className="divide-y divide-navy/10 dark:divide-white/10">
            {reports.map((r) => { const q = list.find((x) => x.id === r.question_id); return (
              <li key={r.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-semibold text-navy dark:text-white">{q?.question ?? `ไม่พบคำถาม (${r.question_id})`}</p>
                  <p className="whitespace-pre-line text-sm text-ink/80 dark:text-white/80">{r.message}</p>
                  <p className="text-xs text-ink/50 dark:text-white/50">{new Date(r.created_at).toLocaleString("th-TH")}</p>
                </div>
                {q && <Button size="icon" variant="outline" onClick={() => setEdit(q)} aria-label="แก้ไขข้อนี้"><Pencil /></Button>}
                <Button size="icon" variant="outline" onClick={() => closeReport(r.id)} aria-label="ปิดเรื่อง"><Check /></Button>
              </li>
            ); })}
          </ul>
        </Card>
      )}
      <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="ค้นหาคำถามหรือแหล่งที่มา" className={field + " h-12"} aria-label="ค้นหาคำถาม" />
      <ul className="space-y-2">
        {shown.map((q) => (
          <li key={q.id} className="glass flex items-start gap-3 p-4">
            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap gap-1.5"><Badge variant="navy">{LEVEL_LABEL[q.level]}</Badge><Badge variant="cyan">{TYPE_LABEL[q.type]}</Badge><Badge variant="outline">{bank.categories.find((c) => c.id === q.category)?.name}</Badge></div>
              <p className="font-medium text-navy dark:text-white">{q.question}</p>
              <p className="text-xs text-ink/55 dark:text-white/50">{q.source}</p>
            </div>
            <Button size="icon" variant="outline" onClick={() => setEdit(q)} aria-label="แก้ไข"><Pencil /></Button>
            <Button size="icon" variant="outline" onClick={() => del(q.id)} aria-label="ลบ" className="text-alert"><Trash2 /></Button>
          </li>
        ))}
      </ul>
      {edit && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy-deep/60 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-label="แก้ไขคำถาม">
          <Card className="max-h-[90dvh] w-full max-w-2xl space-y-3 overflow-y-auto bg-white dark:bg-navy-deep">
            <div className="flex items-center justify-between"><CardTitle>{edit.id ? "แก้ไขคำถาม" : "เพิ่มคำถาม"}</CardTitle><Button size="icon" variant="ghost" onClick={() => setEdit(null)} aria-label="ปิด"><X /></Button></div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <label className="text-sm">ระดับ<select className={field} value={edit.level} onChange={(e) => setEdit({ ...edit, level: e.target.value as Level })}>{(["saman", "wutti", "both"] as Level[]).map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}</select></label>
              <label className="text-sm">ประเภท<select className={field} value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as QType })}>{(["interview", "mcq", "flashcard"] as QType[]).map((l) => <option key={l} value={l}>{TYPE_LABEL[l]}</option>)}</select></label>
              <label className="text-sm">หมวด<select className={field} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>{bank.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
              <label className="text-sm">ความยาก<input type="number" min={1} max={5} className={field} value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: Number(e.target.value) })} /></label>
            </div>
            <label className="block text-sm">คำถาม<textarea className={field} rows={3} value={edit.question} onChange={(e) => setEdit({ ...edit, question: e.target.value })} /></label>
            {edit.type === "mcq" ? (<>
              <label className="block text-sm">ตัวเลือก (บรรทัดละ 1 ตัวเลือก)<textarea className={field} rows={4} value={(edit.choices || []).join("\n")} onChange={(e) => setEdit({ ...edit, choices: e.target.value.split("\n") })} /></label>
              <label className="block text-sm">ข้อที่ถูก (เริ่มที่ 0)<input type="number" min={0} className={field} value={edit.answer_index ?? 0} onChange={(e) => setEdit({ ...edit, answer_index: Number(e.target.value) })} /></label>
              <label className="block text-sm">คำอธิบายเฉลย<textarea className={field} rows={2} value={edit.explanation || ""} onChange={(e) => setEdit({ ...edit, explanation: e.target.value })} /></label>
            </>) : (<>
              <label className="block text-sm">แนวคำตอบ<textarea className={field} rows={3} value={edit.model_answer || ""} onChange={(e) => setEdit({ ...edit, model_answer: e.target.value })} /></label>
              <label className="block text-sm">Checklist (บรรทัดละ 1 ข้อ)<textarea className={field} rows={3} value={(edit.checklist || []).join("\n")} onChange={(e) => setEdit({ ...edit, checklist: e.target.value.split("\n").filter(Boolean) })} /></label>
            </>)}
            <label className="block text-sm">แหล่งที่มา (จำเป็น)<input className={field} value={edit.source} onChange={(e) => setEdit({ ...edit, source: e.target.value })} /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit.reviewed} onChange={(e) => setEdit({ ...edit, reviewed: e.target.checked })} className="size-5 accent-[#00AEEF]" />ติดป้าย “ตรวจโดยวุฒิวิศวกรแล้ว” (ตรวจแนวคำตอบข้อนี้แล้ว)</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.needs_check} onChange={(e) => setEdit({ ...edit, needs_check: e.target.checked })} className="size-5 accent-[#ED1C24]" />ติดป้าย “ควรตรวจสอบประกาศสภาวิศวกรล่าสุด”</label>
            <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setEdit(null)}>ยกเลิก</Button><Button onClick={save} disabled={!edit.question || !edit.source}><Save />บันทึก</Button></div>
          </Card>
        </div>
      )}
    </div>
  );
}
