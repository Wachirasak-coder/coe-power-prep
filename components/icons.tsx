import { Briefcase, Layers, FileText, Target, Scale, BookOpen, Zap, ShieldCheck, CloudLightning, HardHat, ClipboardCheck, Building2, Sun, type LucideIcon } from "lucide-react";
export const ICONS: Record<string, LucideIcon> = { Briefcase, Layers, FileText, Target, Scale, BookOpen, Zap, ShieldCheck, CloudLightning, HardHat, ClipboardCheck, Building2, Sun };
export function CatIcon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Zap;
  return <I className={className} aria-hidden />;
}
