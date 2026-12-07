import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/app-shell";

const prompt = Prompt({ subsets: ["thai", "latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-prompt", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://coe-power-prep.wachirasak.workers.dev"),
  title: "COE Power Prep · ฝึกสัมภาษณ์สามัญ-วุฒิวิศวกรไฟฟ้า",
  description: "ฝึกตอบคำถามสัมภาษณ์เลื่อนระดับสามัญวิศวกรและวุฒิวิศวกรไฟฟ้า ฟรี ทั้ง Flashcard, Quiz และ Mock Interview",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.png", apple: "/icons/apple-touch-icon.png" },
  openGraph: { title: "COE Power Prep", description: "ฝึกสัมภาษณ์เลื่อนระดับสามัญ-วุฒิวิศวกรไฟฟ้า ฟรี", images: ["/img/og.jpg"] },
  appleWebApp: { capable: true, title: "COE Prep", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F5F6F7" }, { media: "(prefers-color-scheme: dark)", color: "#0C0B3E" }],
  width: "device-width", initialScale: 1, viewportFit: "cover",
};

const themeScript = `try{var t=localStorage.getItem('cpp:theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={prompt.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
