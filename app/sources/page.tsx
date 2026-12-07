"use client";
import { AlertTriangle, FileText } from "lucide-react";
import { PageHeader, Loading } from "@/components/common";
import { Card, CardTitle } from "@/components/ui/card";
import { useBank } from "@/lib/data";

export default function Sources() {
  const bank = useBank();
  if (!bank) return <Loading />;
  const files = new Map<string, number>();
  bank.questions.forEach((q) => { const f = q.source.split(/ — | หัวข้อ | หน้า | \(หน้า| ข้อ \d/)[0].trim(); files.set(f, (files.get(f) || 0) + 1); });
  return (
    <div className="space-y-5">
      <PageHeader eyebrow="แหล่งที่มา" title="แหล่งที่มาและข้อควรตรวจสอบ" desc="คำถามทุกข้อในแอปนี้มาจากเอกสารด้านล่าง ไม่ได้แต่งขึ้นเอง ใช้เพื่อการฝึกฝนเท่านั้น ไม่ใช่ข้อสอบจริงหรือคำวินิจฉัยของสภาวิศวกร" />
      <Card>
        <CardTitle className="flex items-center gap-2"><FileText className="size-5 text-cyan" />เอกสารต้นทาง</CardTitle>
        <ul className="mt-3 divide-y divide-navy/10 dark:divide-white/10">
          {[...files.entries()].sort((a, b) => b[1] - a[1]).map(([f, n]) => (
            <li key={f} className="flex items-start justify-between gap-4 py-2.5 text-[0.95rem]"><span className="text-ink dark:text-white/90">{f}</span><span className="shrink-0 font-semibold text-navy dark:text-cyan">{n} ข้อ</span></li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink/65 dark:text-white/60">ข้อสอบปรนัยหมวด “อาคารและระบบความปลอดภัยอัคคีภัย” และบางข้อในหมวดจรรยาบรรณ มาจากแนวข้อสอบผู้ตรวจสอบอาคาร ใช้เป็นคลังเสริมความรู้ และใช้เฉลยตามที่ขีดเส้นใต้หรือระบุในเอกสารต้นฉบับ</p>
      </Card>
      <Card className="border-alert/30">
        <CardTitle className="flex items-center gap-2 text-alert dark:text-[#ff8a8f]"><AlertTriangle className="size-5" />ควรตรวจสอบประกาศสภาวิศวกรล่าสุด</CardTitle>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink dark:text-white/90">{bank.check_further.map((c) => <li key={c}>{c}</li>)}
          <li>นิยามลักษณะงานและขอบเขตงานในเอกสารคำแนะนำฯ ของคุณลือชัย ทองนิล อ้างกฎกระทรวง พ.ศ. 2550 และข้อบังคับ พ.ศ. 2551 ซึ่งมีฉบับใหม่ (กฎกระทรวง พ.ศ. 2565 / ข้อบังคับ พ.ศ. 2566) แล้ว</li>
          <li>แนวข้อสอบผู้ตรวจสอบอาคารอ้างกฎหมายอาคารบางฉบับที่อาจแก้ไขแล้ว ข้อที่อ้าง พ.ศ./กฎกระทรวง มีป้ายเตือนกำกับ</li>
        </ul>
      </Card>
    </div>
  );
}
