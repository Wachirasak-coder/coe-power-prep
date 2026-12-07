import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "COE Power Prep · ฝึกสัมภาษณ์สามัญ-วุฒิวิศวกรไฟฟ้า",
    short_name: "COE Prep",
    description: "ฝึกตอบคำถามสัมภาษณ์เลื่อนระดับสามัญและวุฒิวิศวกรไฟฟ้า",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F6F7",
    theme_color: "#17166B",
    lang: "th",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
