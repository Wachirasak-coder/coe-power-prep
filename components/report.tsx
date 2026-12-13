"use client";
import { useState } from "react";
import { Flag, X, Send, BadgeCheck } from "lucide-react";
import type { Question } from "@/lib/types";
import { getSupabase } from "@/lib/supabase";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

/** Shown only on questions an admin (the senior engineer) has checked. */
export function ReviewedBadge({ q }: { q: Question }) {
  if (!q.reviewed) return null;
  return <Badge variant="cyan"><BadgeCheck />ตรวจโดยวุฒิวิศวกรแล้ว</Badge>;
}

/** "แจ้งแก้ไข": anyone can send a short note without logging in. Saved to Supabase table question_reports. */
export function ReportBtn({ q }: { q: Question }) {
  const sb = getSupabase();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (!sb || q.id.startsWith("mywork-")) return null;
  const send = async () => {
    setState("sending");
    const { error } = await sb.from("question_reports").insert({ question_id: q.id, message: text.trim(), page: location.pathname });
    setState(error ? "error" : "sent");
    if (!error) setText("");
  };
  return (
    <div>
      {!open ? (
        <button type="button" onClick={() => { setOpen(true); setState("idle"); }} className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1 text-xs font-semibold text-ink/60 hover:text-alert focus-ring dark:text-white/55">
          <Flag className="size-3.5" />แจ้งแก้ไข
        </button>
      ) : (
        <div className="space-y-2 rounded-2xl border border-navy/10 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-navy dark:text-white">ข้อนี้ผิดหรือล้าสมัยตรงไหน</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="ปิด" className="grid size-8 place-items-center rounded-lg focus-ring"><X className="size-4" /></button>
          </div>
          {state === "sent" ? (
            <p className="text-sm text-navy dark:text-cyan" role="status">ขอบคุณครับ ส่งให้ผู้ดูแลตรวจแล้ว</p>
          ) : (<>
            <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 1000))} rows={3} placeholder="เช่น ค่าพิกัดไม่ตรงกับ วสท. ฉบับล่าสุด"
              className="w-full rounded-xl border-2 border-navy/10 bg-white/90 p-2.5 text-sm text-ink focus:border-cyan focus:outline-none dark:border-white/10 dark:bg-navy-deep dark:text-white" />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={send} disabled={text.trim().length < 3 || state === "sending"}><Send />ส่ง</Button>
              {state === "error" && <span className="text-sm text-alert">ส่งไม่สำเร็จ ลองใหม่อีกครั้ง</span>}
            </div>
          </>)}
        </div>
      )}
    </div>
  );
}
