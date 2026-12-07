import Link from "next/link";
export default function NotFound() {
  return (
    <div className="glass mx-auto max-w-lg p-10 text-center">
      <p className="text-6xl font-bold text-cyan">404</p>
      <h1 className="mt-2 text-2xl font-bold text-navy dark:text-white">ไม่พบหน้านี้</h1>
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-2xl bg-navy px-6 font-semibold text-white">กลับหน้าแรก</Link>
    </div>
  );
}
