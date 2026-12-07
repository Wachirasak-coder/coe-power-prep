"use client";
import { motion } from "framer-motion";
export function Radar({ data, size = 320 }: { data: { label: string; value: number }[]; size?: number }) {
  const n = data.length, cx = size / 2, cy = size / 2, R = size / 2 - 52, pad = 70;
  if (n < 3) return <p className="text-sm text-ink/60 dark:text-white/60">ต้องฝึกอย่างน้อย 3 หมวดเพื่อแสดงกราฟเรดาร์</p>;
  const pt = (i: number, r: number) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const poly = data.map((d, i) => pt(i, (R * Math.max(4, d.value)) / 100).join(",")).join(" ");
  return (
    <svg viewBox={`${-pad} -10 ${size + pad * 2} ${size + 20}`} className="h-auto w-full max-w-[34rem]" role="img" aria-label={"กราฟเรดาร์ความแม่นยำรายหมวด: " + data.map((d) => `${d.label} ${Math.round(d.value)}%`).join(", ")}>
      {[25, 50, 75, 100].map((g) => <polygon key={g} points={data.map((_, i) => pt(i, (R * g) / 100).join(",")).join(" ")} fill="none" stroke="currentColor" className="text-navy/10 dark:text-white/15" />)}
      {data.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" className="text-navy/10 dark:text-white/15" />; })}
      <motion.polygon points={poly} fill="rgba(0,174,239,0.25)" stroke="#00AEEF" strokeWidth={2.5} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} style={{ transformOrigin: "center" }} transition={{ duration: 0.8 }} />
      {data.map((d, i) => { const [x, y] = pt(i, (R * Math.max(4, d.value)) / 100); return <circle key={i} cx={x} cy={y} r={4} fill="#17166B" stroke="#fff" strokeWidth={1.5} />; })}
      {data.map((d, i) => {
        const [x, y] = pt(i, R + 26);
        return <text key={i} x={x} y={y} textAnchor={Math.abs(x - cx) < 10 ? "middle" : x > cx ? "start" : "end"} dominantBaseline="middle" className="fill-ink text-[11px] font-medium dark:fill-white">
          {d.label.length > 18 ? d.label.slice(0, 17) + "…" : d.label}<tspan x={x} dy="12" className="fill-navy font-bold dark:fill-cyan">{Math.round(d.value)}%</tspan></text>;
      })}
    </svg>
  );
}
