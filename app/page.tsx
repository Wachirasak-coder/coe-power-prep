"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Layers, ListChecks, Mic, Sparkles, LayoutDashboard, ShieldCheck, Smartphone, FileSearch, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDesc, CardTitle } from "@/components/ui/card";
import { CatIcon } from "@/components/icons";
import { useBank, groupQuestions } from "@/lib/data";
import { useStore, streakDays } from "@/lib/store";

const MODES = [
  { href: "/flashcards/", icon: Layers, title: "Flashcard", desc: "พลิกการ์ดทวนแนวคำตอบ จำประเด็นสำคัญได้ไว", tone: "from-cyan/25 to-transparent" },
  { href: "/quiz/", icon: ListChecks, title: "Quiz จับเวลา", desc: "ข้อสอบปรนัยพร้อมเฉลยและคำอธิบายทุกข้อ", tone: "from-navy/20 to-transparent" },
  { href: "/interview/", icon: Mic, title: "Mock Interview", desc: "รอบละ 10 ข้อ เรียงแบบที่กรรมการถาม ดึงคำถามจากผลงานของคุณ", tone: "from-cyan/25 to-transparent" },
];

export default function Home() {
  const bank = useBank();
  const { attempts } = useStore();
  const groups = bank ? groupQuestions(bank.questions) : [];
  const n = groups.length;
  const count = (lv: string) => groups.filter((g) => g.main.level === lv || g.main.level === "both").length;
  const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.5 } };
  return (
    <div className="space-y-14 md:space-y-20">
      {/* HERO */}
      <section className="relative -mx-4 -mt-6 overflow-hidden md:mx-0 md:-mt-4 md:rounded-[2rem]">
        <picture>
          <source media="(max-width: 767px)" srcSet="/img/hero-sm.webp" />
          <img src="/img/hero.webp" alt="ภาพประกอบสถานีไฟฟ้าแรงสูงและสายส่งยามค่ำคืน" className="absolute inset-0 h-full w-full object-cover object-[70%_50%]" />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/85 to-navy-deep/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-transparent md:hidden" />
        <div className="relative px-6 pb-14 pt-16 md:px-14 md:py-24">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-white backdrop-blur"><Sparkles className="size-4 text-cyan" />แจกฟรี · สภาวิศวกร สาขาไฟฟ้า</span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.2] text-white md:text-6xl">
              พร้อมสอบสัมภาษณ์<br /><span className="bg-gradient-to-r from-cyan to-white bg-clip-text text-transparent">สามัญ · วุฒิวิศวกรไฟฟ้า</span>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-white/85">ฝึกตอบแบบที่กรรมการถามจริง ด้วยคลังคำถามที่อ้างอิงเอกสารทุกข้อ ทั้ง Flashcard, Quiz และ Mock Interview ใช้ได้ทั้งมือถือและคอมพิวเตอร์</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="cyan" size="lg"><Link href="/practice/">เริ่มฝึกเลย <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 dark:text-white"><Link href="/interview/"><Mic />ลองสัมภาษณ์จำลอง</Link></Button>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-3">
              {[["คำถามทั้งหมด", n || "—"], ["สามัญ", count("saman") || "—"], ["วุฒิ", count("wutti") || "—"]].map(([k, v]) => (
                <div key={k as string} className="rounded-2xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur">
                  <dt className="text-xs text-white/75">{k}</dt><dd className="text-2xl font-bold text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </section>

      {/* MODES */}
      <section aria-labelledby="modes">
        <motion.h2 {...fade} id="modes" className="text-2xl font-bold text-navy md:text-3xl dark:text-white">เลือกวิธีฝึก 3 แบบ</motion.h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {MODES.map((m, i) => (
            <motion.div key={m.href} {...fade} transition={{ duration: 0.5, delay: i * 0.08 }}>
              <Link href={m.href} className="group block h-full rounded-3xl focus-ring">
                <Card className="relative h-full overflow-hidden transition duration-300 group-hover:-translate-y-1 group-hover:shadow-glow">
                  <div className={`pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-gradient-to-br ${m.tone} blur-2xl`} />
                  <span className="grid size-14 place-items-center rounded-2xl bg-navy text-white shadow-soft dark:bg-cyan dark:text-navy"><m.icon className="size-7" /></span>
                  <CardTitle className="mt-5 text-xl">{m.title}</CardTitle>
                  <CardDesc className="mt-2">{m.desc}</CardDesc>
                  <span className="mt-5 inline-flex items-center gap-1 font-semibold text-navy dark:text-cyan">เริ่มเลย <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section aria-labelledby="cats">
        <motion.div {...fade} className="flex items-end justify-between gap-4">
          <div>
            <h2 id="cats" className="text-2xl font-bold text-navy md:text-3xl dark:text-white">หมวดคำถาม</h2>
            <p className="mt-1 text-ink/70 dark:text-white/70">ครอบคลุมผลงาน ลักษณะงาน กรอบความสามารถ จรรยาบรรณ และเทคนิคไฟฟ้ากำลัง</p>
          </div>
          <Link href="/search/" className="hidden shrink-0 font-semibold text-navy underline-offset-4 hover:underline md:block dark:text-cyan">ดูทั้งหมด</Link>
        </motion.div>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {(bank?.categories ?? []).map((c, i) => {
            const k = groups.filter((g) => g.main.category === c.id).length;
            if (!k) return null;
            return (
              <motion.div key={c.id} {...fade} transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}>
                <Link href={`/practice/?cat=${c.id}`} className="group flex h-full flex-col gap-3 rounded-3xl border border-white/70 bg-white/70 p-4 shadow-soft backdrop-blur transition hover:-translate-y-0.5 hover:border-cyan focus-ring dark:border-white/10 dark:bg-white/5">
                  <span className="grid size-11 place-items-center rounded-2xl bg-cyan-soft text-navy dark:bg-cyan/15 dark:text-cyan"><CatIcon name={c.icon} className="size-5" /></span>
                  <span className="font-semibold leading-snug text-navy dark:text-white">{c.name}</span>
                  <span className="mt-auto text-sm text-ink/60 dark:text-white/60">{k} ข้อ</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FEATURES */}
      <section className="grid gap-4 md:grid-cols-4">
        {[
          { icon: FileSearch, t: "อ้างอิงทุกข้อ", d: "ทุกคำถามบอกไฟล์ต้นทาง ข้อที่อาจเปลี่ยนมีป้ายเตือนให้ตรวจสอบ" },
          { icon: LayoutDashboard, t: "ติดตามความคืบหน้า", d: `กราฟเรดาร์รายหมวด สถิติข้อที่ผิดบ่อย${attempts.length ? ` · ฝึกต่อเนื่อง ${streakDays(attempts)} วัน` : ""}` },
          { icon: ShieldCheck, t: "ไม่ต้องล็อกอิน", d: "เก็บความคืบหน้าในเครื่อง ล็อกอินเมื่ออยากซิงก์ข้ามอุปกรณ์" },
          { icon: Smartphone, t: "ติดตั้งเป็นแอป", d: "รองรับ PWA เพิ่มลงหน้าจอโฮมได้ ใช้แบบออฟไลน์ได้บางส่วน" },
        ].map((f, i) => (
          <motion.div key={f.t} {...fade} transition={{ duration: 0.4, delay: i * 0.06 }}>
            <Card className="h-full">
              <f.icon className="size-7 text-cyan" aria-hidden />
              <CardTitle className="mt-3">{f.t}</CardTitle>
              <CardDesc className="mt-1">{f.d}</CardDesc>
            </Card>
          </motion.div>
        ))}
      </section>

      <motion.section {...fade} className="glass relative overflow-hidden p-8 text-center md:p-12">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan/15 via-transparent to-navy/10" />
        <h2 className="relative text-2xl font-bold text-navy md:text-3xl dark:text-white">วันละ 10 ข้อ ก็พร้อมขึ้นทุกวัน ⚡</h2>
        <p className="relative mx-auto mt-2 max-w-xl text-ink/70 dark:text-white/70">เริ่มจากผลงานของตัวเอง แล้วต่อด้วยกรอบความสามารถ 13 ข้อ ที่กรรมการใช้พิจารณา</p>
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link href="/my-work/"><Briefcase />กรอกผลงานของฉัน</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/practice/">เริ่มฝึกเลย <ArrowRight /></Link></Button>
        </div>
      </motion.section>
    </div>
  );
}
