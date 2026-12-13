import type { Bank, Level, MyWork, Question } from "./types";
import { TECH_CATS } from "./types";
import { matchLevel } from "./data";
import { shuffle } from "./utils";

/** Questions built from the user's own outstanding work. Ids start with "mywork-" so they stay on this device. */
export function myWorkQuestions(w: MyWork, level: Level): Question[] {
  const name = w.name.trim() || "ผลงานของคุณ";
  const base = { level, category: "portfolio", type: "interview" as const, choices: null, answer_index: null, explanation: null, difficulty: 3, source: "สร้างจากข้อมูลในหน้า \"ผลงานของฉัน\"", tags: ["ผลงานของฉัน"], needs_check: false, flag: null };
  const qs: Question[] = [];
  const add = (key: string, question: string, model: string, checklist: string[]) =>
    qs.push({ ...base, id: `mywork-${w.id}-${key}`, question, model_answer: model, checklist });

  add("overview", `เล่าโครงการ "${name}" ให้ฟังสั้น ๆ ว่าคืออะไร และคุณรับผิดชอบส่วนไหน${w.role ? ` ในฐานะ${w.role}` : ""}`,
    "เล่าบริบทโครงการ ขนาดงาน แล้วแยกให้ชัดว่า \"ข้าพเจ้า\" ทำอะไรเอง ตัดสินใจเรื่องใด และผลลัพธ์เป็นอย่างไร",
    ["บอกขนาดและขอบเขตโครงการ", "แยกงานที่ทำเองออกจากงานของทีม", "ยกการตัดสินใจทางวิศวกรรมอย่างน้อย 1 เรื่อง", "บอกผลลัพธ์พร้อมหลักฐาน"]);
  if (w.transformer.trim()) add("tx", `ทำไมเลือกหม้อแปลง ${w.transformer.trim()} ในโครงการ "${name}" คำนวณมาอย่างไร`,
    "อธิบายจากโหลดรวม Demand/Diversity Factor การเผื่อขยาย และพิกัดมาตรฐาน แล้วเช็กแรงดันตกและกระแสลัดวงจรประกอบ",
    ["โหลดรวมและ Demand Factor", "การเผื่อขยายในอนาคต", "เลือกพิกัดมาตรฐานที่ใกล้ที่สุด", "ตรวจแรงดันตก/กระแสลัดวงจร", "อ้างมาตรฐานหรือข้อกำหนดการไฟฟ้า"]);
  if (w.voltage.trim()) add("std", `ระบบ ${w.voltage.trim()} ในโครงการ "${name}" ใช้มาตรฐานและข้อกำหนดใดอ้างอิง`,
    "ระบุมาตรฐานที่ใช้จริงในงาน เช่น วสท. IEC IEEE หรือข้อกำหนดการไฟฟ้า แล้วบอกว่าใช้ข้อใดกับการตัดสินใจเรื่องไหน",
    ["ระบุชื่อมาตรฐานให้ถูกต้อง", "โยงมาตรฐานกับการตัดสินใจจริง", "พูดถึงข้อกำหนดของการไฟฟ้าที่เกี่ยวข้อง"]);
  if (w.equipment.trim()) add("eq", `อุปกรณ์ ${w.equipment.trim()} ในโครงการ "${name}" เลือกพิกัดอย่างไร และทดสอบอะไรก่อนจ่ายไฟ`,
    "อธิบายเกณฑ์เลือกพิกัด (แรงดัน กระแส กระแสลัดวงจร สภาพแวดล้อม) และการทดสอบก่อนจ่ายไฟพร้อมเกณฑ์ผ่าน",
    ["เกณฑ์เลือกพิกัด", "ค่ากระแสลัดวงจร/พิกัดตัด", "รายการทดสอบก่อนจ่ายไฟ", "เกณฑ์ผ่านและผลที่ได้"]);
  if (w.workTypes.length) add("wt", `ในโครงการ "${name}" คุณทำ${w.workTypes.join(" และ ")} อย่างไร ยกตัวอย่างเอกสารหรือหลักฐาน`,
    "เล่าทีละลักษณะงาน ว่าทำขั้นตอนใด ใช้เอกสารอะไร และหลักฐานที่ยืนยันว่าทำจริง",
    ["อธิบายครบทุกลักษณะงานที่อ้าง", "บอกเอกสาร/หลักฐานประกอบ", "บอกบทบาทและการลงนาม"]);
  add("problem", `ปัญหาที่ยากที่สุดในโครงการ "${name}" คืออะไร คุณแก้อย่างไร`,
    "ใช้รูปแบบ บริบท → ปัญหา → สิ่งที่ข้าพเจ้าทำ → มาตรฐานที่อ้างอิง → ผลลัพธ์",
    ["อธิบายปัญหาให้ชัด", "บอกทางเลือกที่พิจารณา", "เหตุผลที่เลือกวิธีนั้น", "ผลลัพธ์ที่วัดได้"]);
  return qs;
}

export type Slot = { label: string; picks: number; pool: (q: Question) => boolean; fromMyWork?: boolean };

const INTRO = /แนะนำตัว/;
// process questions about applying (fees, Zoom links, timelines) are not what the committee asks
const PROCESS_TAGS = ["FAQ สภาวิศวกร", "การยื่นเลื่อนระดับ"];
const isProcessFaq = (q: Question) => (q.tags || []).some((t) => PROCESS_TAGS.includes(t));

export function roundSlots(level: Level, techCats: string[]): Slot[] {
  const tech = (q: Question) => techCats.includes(q.category);
  if (level === "wutti") return [
    { label: "ผลงานและบทบาท", picks: 3, pool: (q) => q.category === "portfolio" || q.category === "work-types", fromMyWork: true },
    { label: "เทคนิค", picks: 3, pool: tech },
    { label: "การบริหารและการตัดสินใจ", picks: 2, pool: (q) => q.category === "competency" || q.category === "report" || q.category === "work-types" },
    { label: "จรรยาบรรณ กฎหมาย และความปลอดภัย", picks: 2, pool: (q) => q.category === "ethics-law" || q.category === "safety" },
  ];
  return [
    { label: "ผลงานและบทบาท", picks: 3, pool: (q) => q.category === "portfolio" || q.category === "work-types", fromMyWork: true },
    { label: "เทคนิค", picks: 4, pool: tech },
    { label: "จรรยาบรรณและกฎหมาย", picks: 2, pool: (q) => q.category === "ethics-law" },
    { label: "ความปลอดภัย", picks: 1, pool: (q) => q.category === "safety" },
  ];
}

export interface RoundItem { q: Question; slot: string }

/** A fixed 10-question round in the order a committee usually asks. */
export function buildRound(bank: Bank, level: Level, myWork: MyWork[]): RoundItem[] {
  const answerable = (q: Question) => (q.type === "interview" || q.type === "flashcard") && !!q.model_answer && !isProcessFaq(q);
  const usable = bank.questions.filter((q) => answerable(q) && matchLevel(q, level));
  const chosenCats = Array.from(new Set(myWork.flatMap((w) => w.systems))).filter((c) => TECH_CATS.includes(c));
  let techCats = chosenCats.length ? chosenCats : TECH_CATS;
  // fall back to all technical topics when the chosen ones have too few questions at this level
  if (usable.filter((q) => techCats.includes(q.category)).length < 4) techCats = TECH_CATS;
  const used = new Set<string>();
  const out: RoundItem[] = [];
  const take = (list: Question[], n: number, slot: string) => {
    for (const q of shuffle(list)) { if (n <= 0) break; if (used.has(q.question)) continue; used.add(q.question); out.push({ q, slot }); n--; }
    return n;
  };
  for (const s of roundSlots(level, techCats)) {
    let n = s.picks;
    if (s.fromMyWork) {
      // the self-introduction opener applies to both levels even when the bank files it under one
      const intro = bank.questions.find((q) => INTRO.test(q.question) && q.type === "interview" && answerable(q));
      if (intro) n = take([intro], n, s.label);
      const mine = myWork.flatMap((w) => myWorkQuestions(w, level));
      // overview of each work first, then the rest at random
      const overview = mine.filter((q) => q.id.endsWith("-overview"));
      if (n > 0 && overview.length) n -= 1 - take(overview, 1, s.label);
      n = take(mine.filter((q) => !q.id.endsWith("-overview")), n, s.label);
    }
    take(usable.filter((q) => s.pool(q) && !INTRO.test(q.question)), n, s.label);
  }
  return out;
}
