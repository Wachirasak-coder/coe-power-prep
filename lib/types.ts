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
}
export interface Bank { categories: Category[]; questions: Question[]; check_further: string[]; origin: "supabase" | "local" }
export interface Attempt { qid: string; cat: string; mode: "flashcard" | "quiz" | "interview"; correct: boolean; score?: number; ts: number }
export const LEVEL_LABEL: Record<Level, string> = { saman: "สามัญวิศวกร", wutti: "วุฒิวิศวกร", both: "ทั้งสองระดับ" };
export const TYPE_LABEL: Record<QType, string> = { flashcard: "Flashcard", mcq: "ปรนัย", interview: "สัมภาษณ์" };
export const DIFF_LABEL = ["", "ง่าย", "พื้นฐาน", "ปานกลาง", "ยาก", "ท้าทาย"];
