"use client";
import { useState } from "react";
import Link from "next/link";
import { Mail, LogOut, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/common";
import { Card, CardDesc, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getSupabase, googleEnabled, supabaseEnabled } from "@/lib/supabase";
import { useSession } from "@/lib/auth";

export default function Login() {
  const { session, isAdmin } = useSession();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const sb = getSupabase();
  const redirect = typeof window !== "undefined" ? `${window.location.origin}/dashboard/` : undefined;
  if (!supabaseEnabled || !sb) return <Card className="mx-auto max-w-lg"><CardTitle>ยังไม่ได้เชื่อมต่อระบบบัญชี</CardTitle><CardDesc className="mt-2">ใช้งานได้เต็มรูปแบบโดยไม่ต้องล็อกอิน ความคืบหน้าเก็บในเครื่องนี้</CardDesc></Card>;
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setState("sending"); setErr("");
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
    if (error) { setErr(error.message); setState("error"); } else setState("sent");
  };
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader eyebrow="บัญชี" title={session ? "บัญชีของฉัน" : "เข้าสู่ระบบ"} desc="ไม่บังคับ ล็อกอินเพื่อซิงก์ความคืบหน้าและบุ๊กมาร์กข้ามอุปกรณ์" />
      {session ? (
        <Card className="space-y-4">
          <p className="flex items-center gap-2 text-ink dark:text-white"><CheckCircle2 className="size-5 text-cyan" />เข้าสู่ระบบเป็น <b>{session.user.email}</b></p>
          <div className="flex flex-wrap gap-3">
            <Button asChild><Link href="/dashboard/">ดูความคืบหน้า</Link></Button>
            {isAdmin && <Button asChild variant="cyan"><Link href="/admin/">หน้า Admin</Link></Button>}
            <Button variant="outline" onClick={() => sb.auth.signOut()}><LogOut />ออกจากระบบ</Button>
          </div>
        </Card>
      ) : (
        <Card className="space-y-5">
          {state === "sent" ? (
            <div className="text-center"><Mail className="mx-auto size-10 text-cyan" /><CardTitle className="mt-3">ส่งลิงก์เข้าสู่ระบบแล้ว</CardTitle><CardDesc className="mt-1">เปิดอีเมล {email} แล้วกดลิงก์เพื่อเข้าสู่ระบบ (ตรวจในกล่องสแปมด้วย)</CardDesc></div>
          ) : (
            <form onSubmit={send} className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-ink/80 dark:text-white/80">อีเมล</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"
                  className="h-13 w-full rounded-2xl border-2 border-navy/10 bg-white/85 px-4 py-3 text-base text-ink focus:border-cyan focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white" />
              </label>
              <Button type="submit" size="lg" className="w-full" disabled={state === "sending"}><Mail />{state === "sending" ? "กำลังส่ง..." : "ส่ง Magic Link ทางอีเมล"}</Button>
              {err && <p className="text-sm text-alert">ส่งไม่สำเร็จ: {err}</p>}
            </form>
          )}
          {googleEnabled && (
            <>
              <div className="flex items-center gap-3 text-sm text-ink/50 dark:text-white/50"><span className="h-px flex-1 bg-navy/10 dark:bg-white/10" />หรือ<span className="h-px flex-1 bg-navy/10 dark:bg-white/10" /></div>
              <Button variant="outline" size="lg" className="w-full" onClick={() => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect } })}>เข้าสู่ระบบด้วย Google</Button>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
