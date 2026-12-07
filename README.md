# ⚡ COE Power Prep

เว็บแอปฝึกเตรียมสอบสัมภาษณ์ **เลื่อนระดับสามัญวิศวกรไฟฟ้า** และ **วุฒิวิศวกรไฟฟ้า** (สภาวิศวกร สาขาวิศวกรรมไฟฟ้า) แจกฟรีโดยเพจ Electrical Engineer No.1

- 🌐 Vercel: https://coe-power-prep.vercel.app
- ☁️ Cloudflare: https://coe-power-prep.wachirasak.workers.dev

> ⚠️ เนื้อหาใช้เพื่อการฝึกฝนเท่านั้น ไม่ใช่ข้อสอบจริงของสภาวิศวกร ข้อที่มีป้าย **"ควรตรวจสอบประกาศสภาวิศวกรล่าสุด"** ควรเทียบกับประกาศ/ข้อบังคับฉบับปัจจุบันก่อนใช้อ้างอิง

## ✨ ฟีเจอร์

| โหมด | รายละเอียด |
|---|---|
| 🃏 Flashcards | การ์ดพลิกได้ (คลิก/Space) จำได้แล้ว / ยังไม่แม่น |
| 📝 Quiz | จับเวลา ตัวเลือก + เฉลยและคำอธิบาย ทุกข้อแสดงแหล่งที่มา มีคอนเฟตติเมื่อได้เต็ม |
| 🎙️ Mock Interview | นับถอยหลัง ตอบด้วยการพิมพ์หรือเสียง (Web Speech) แล้วเทียบแนวคำตอบ + checklist |
| 📊 Dashboard | Radar chart รายหมวด, streak, สถิติ 14 วัน, ข้อที่ตอบผิดบ่อย |
| 🔖 Bookmark / ค้นหา | ค้นหาทุกข้อ กรองระดับ หมวด ความยาก |
| 🛠️ Admin | เพิ่ม/แก้/ลบคำถาม และนำเข้า CSV (เฉพาะ role admin ผ่าน RLS) |

- ใช้งานได้ทันทีโดยไม่ต้อง login (เก็บความคืบหน้าใน localStorage) และ login ด้วย Magic Link เพื่อซิงก์ข้ามอุปกรณ์
- PWA ติดตั้งลงมือถือได้, Dark mode, Mobile bottom nav, รองรับ WCAG AA
- Brand CI: Cyan `#00AEEF` · Navy `#17166B` · White · Light Grey `#F5F6F7` (แดง `#ED1C24` ใช้เฉพาะคำเตือน/คำตอบผิด) ฟอนต์ Prompt

## 📸 ภาพหน้าจอ

| หน้าแรก | Quiz | Mock Interview | Dashboard |
|---|---|---|---|
| ![home](docs/screens/home-mobile.png) | ![quiz](docs/screens/quiz-mobile.png) | ![interview](docs/screens/interview-mobile.png) | ![dashboard](docs/screens/dashboard-mobile.png) |

![desktop](docs/screens/home-desktop.png)

## 📚 คลังคำถาม

1563 ข้อ ใน 12 หมวด (สามัญ 1167 · วุฒิ 219 · ใช้ได้ทั้งสองระดับ 177) ทุกข้อบันทึกแหล่งที่มา ดูรายละเอียดได้ที่หน้า `/sources`

## 🧱 Tech stack

Next.js 15 (static export) · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide · Supabase (Postgres + Auth + RLS)

## 🚀 รันในเครื่อง

```bash
npm install
cp .env.example .env.local   # ใส่ NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

ถ้าไม่ตั้งค่า Supabase แอปจะใช้ `public/data/questions.json` และเก็บข้อมูลในเครื่องอย่างเดียว

### ตั้งค่า Supabase

1. รัน `supabase/migrations/*.sql` ตามลำดับ แล้วรัน `supabase/seed.sql`
2. Auth → URL Configuration: ตั้ง Site URL และ Redirect URLs เป็นโดเมนที่ deploy
3. ตั้งผู้ดูแล: `update public.profiles set role = 'admin' where id = '<user-id>';`

### Deploy

- `npm run build` → ได้โฟลเดอร์ `out/` (static) ใช้ได้ทั้ง Vercel และ Cloudflare Workers (static assets)

## 📄 License

MIT — แจกฟรีเพื่อการศึกษา
