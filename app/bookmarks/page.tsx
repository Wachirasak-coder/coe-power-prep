"use client";
import Link from "next/link";
import { PageHeader, Loading, Empty } from "@/components/common";
import { QuestionItem } from "@/components/question-list";
import { Button } from "@/components/ui/button";
import { useBank } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Bookmarks() {
  const bank = useBank();
  const { bookmarks } = useStore();
  if (!bank) return <Loading />;
  const list = bank.questions.filter((q) => bookmarks.includes(q.id));
  return (
    <div>
      <PageHeader eyebrow="บุ๊กมาร์ก" title="คำถามที่บันทึกไว้" desc="กดไอคอนบุ๊กมาร์กบนคำถามใดก็ได้เพื่อเก็บไว้ทบทวนที่นี่" />
      {!list.length ? (
        <div className="space-y-4"><Empty text="ยังไม่มีคำถามที่บันทึกไว้" /><div className="text-center"><Button asChild><Link href="/search/">ไปค้นหาคำถาม</Link></Button></div></div>
      ) : <ul className="space-y-3">{list.map((q) => <QuestionItem key={q.id} q={q} cats={bank.categories} />)}</ul>}
    </div>
  );
}
