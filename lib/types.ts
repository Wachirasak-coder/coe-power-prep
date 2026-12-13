export type Level = "saman" | "wutti" | "both";
export type QType = "flashcard" | "mcq" | "interview";
export interface Category { id: string; name: string; icon: string; sort?: number }
export interface Question {
  id: string;
  level: Level;
  category: string;
  type: QType;
  question: string;
  choices: string[] | null;
  answer_index: number | null;
  explanation: string | null;
  model_answer: string | null;
  checklist: string[];
  difficulty: number;
  source: string;
  tags: string[];
  needs_check: boolean;
  flag?: string | null;
  reviewed?: boolean;
}
export interface Bank { categories: Category[]; questions: Question[]; check_further: string[]; origin: "supabase" | "local" }
export interface Attempt { qid: string; cat: string; mode: "flashcard" | "quiz" | "interview"; correct: boolean; score?: number; ts: number }
export const LEVEL_LABEL: Record<Level, string> = { saman: "สามัญวิศวกร", wutti: "วุฒิวิศวกร", both: "ทั้งสองระดับ" };
export const TYPE_LABEL: Record<QType, string> = { flashcard: "Flashcard", mcq: "ปรนัย", interview: "สัมภาษณ์" };
export const DIFF_LABEL = ["", "ง่าย", "พื้นฐาน", "ปานกลาง", "ยาก", "ท้าทาย"];

/** One outstanding work the user enters in "ผลงานของฉัน" (kept in localStorage only). */
export interface MyWork {
  id: string;
  name: string;          // ชื่อโครงการ
  role: string;          // บทบาทของฉัน
  voltage: string;       // ระดับแรงดัน เช่น 22 kV / 0.4 kV
  transformer: string;   // ขนาดหม้อแปลง เช่น 2,000 kVA
  equipment: string;     // อุปกรณ์หลักอื่น ๆ
  workTypes: string[];   // ลักษณะงาน
  systems: string[];     // หมวดเทคนิคที่เกี่ยวข้อง (category id)
}
export const WORK_TYPES = ["งานวางโครงการ", "งานออกแบบและคำนวณ", "งานควบคุมการสร้างหรือการผลิต", "งานพิจารณาตรวจสอบ", "งานอำนวยการใช้"];
export const TECH_CATS = ["power-hv", "solar-pv", "protection", "earthing", "testing", "standards"];
