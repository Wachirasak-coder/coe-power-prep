"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Home, GraduationCap, Mic, LayoutDashboard, Search, Moon, Sun, Zap, UserRound, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/store";
import { useSession } from "@/lib/auth";
import { supabaseEnabled } from "@/lib/supabase";

const NAV = [
  { href: "/", label: "หน้าแรก", icon: Home },
  { href: "/practice/", label: "ฝึกฝน", icon: GraduationCap },
  { href: "/interview/", label: "สัมภาษณ์", icon: Mic },
  { href: "/dashboard/", label: "ความคืบหน้า", icon: LayoutDashboard },
  { href: "/search/", label: "ค้นหา", icon: Search },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "/";
  const { dark, toggle } = useTheme();
  const { session, isAdmin } = useSession();
  useEffect(() => { if ("serviceWorker" in navigator && location.hostname !== "localhost") navigator.serviceWorker.register("/sw.js").catch(() => {}); }, []);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <div className="bg-mesh min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-navy focus:px-4 focus:py-2 focus:text-white">ข้ามไปเนื้อหาหลัก</a>
      <header className="sticky top-0 z-40 border-b border-white/60 bg-grey/70 backdrop-blur-xl dark:border-white/10 dark:bg-navy-deep/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link href="/" className="flex items-center gap-2 rounded-xl focus-ring" aria-label="COE Power Prep หน้าแรก">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-navy to-cyan text-white shadow-glow"><Zap className="size-5" fill="currentColor" /></span>
            <span className="whitespace-nowrap text-base font-bold tracking-tight text-navy sm:text-lg dark:text-white">COE <span className="text-cyan">Power</span> Prep</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="เมนูหลัก">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={cn("rounded-xl px-3 py-2 text-[0.95rem] font-medium transition focus-ring", active(n.href) ? "bg-navy text-white dark:bg-cyan dark:text-navy" : "text-ink/75 hover:bg-navy/5 dark:text-white/75 dark:hover:bg-white/10")}>{n.label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Link href="/bookmarks/" className="grid size-11 place-items-center rounded-xl text-navy hover:bg-navy/5 focus-ring dark:text-white dark:hover:bg-white/10" aria-label="บุ๊กมาร์ก"><Bookmark className="size-5" /></Link>
            <button onClick={toggle} className="grid size-11 place-items-center rounded-xl text-navy hover:bg-navy/5 focus-ring dark:text-white dark:hover:bg-white/10" aria-label={dark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}>
              {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            {supabaseEnabled && (
              <Link href={isAdmin ? "/admin/" : "/login/"} className="ml-1 flex h-11 items-center gap-2 rounded-xl border border-navy/10 bg-white/70 px-3 text-sm font-semibold text-navy focus-ring dark:border-white/15 dark:bg-white/5 dark:text-white">
                <UserRound className="size-4" />
                <span className="hidden sm:inline">{session ? (isAdmin ? "Admin" : "บัญชีของฉัน") : "เข้าสู่ระบบ"}</span>
              </Link>
            )}
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pb-32 pt-6 md:pb-16 md:pt-10">{children}</main>
      <footer className="mx-auto hidden max-w-6xl px-4 pb-10 text-sm text-ink/60 md:block dark:text-white/50">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-navy/10 pt-6 dark:border-white/10">
          <p>แจกฟรีโดยเพจ Electrical Engineer No.1 · ใช้เพื่อการฝึกฝน ไม่ใช่ข้อสอบจริงของสภาวิศวกร</p>
          <Link href="/sources/" className="font-medium text-navy underline-offset-4 hover:underline dark:text-cyan">แหล่งที่มาและข้อควรตรวจสอบ</Link>
        </div>
      </footer>
      <nav className="fixed inset-x-3 bottom-3 z-40 rounded-3xl border border-white/70 bg-white/85 p-1.5 shadow-soft backdrop-blur-xl md:hidden dark:border-white/10 dark:bg-navy-deep/85" style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }} aria-label="เมนูด้านล่าง">
        <ul className="grid grid-cols-5">
          {NAV.map((n) => {
            const on = active(n.href);
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={on ? "page" : undefined} className={cn("flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[0.7rem] font-semibold transition focus-ring", on ? "bg-navy text-white dark:bg-cyan dark:text-navy" : "text-ink/65 dark:text-white/65")}>
                  <n.icon className="size-5" aria-hidden />{n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
