import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { WeddingDataProvider } from "@/components/providers/WeddingDataProvider";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#F8F5EF",
};

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wedding Planner A&M — Hari Bahagia",
  description:
    "Pusat perencanaan pernikahan personal A&M — anggaran, tamu, vendor, checklist, dan rangkaian acara.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`h-full antialiased ${cormorant.variable} ${manrope.variable}`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] text-[14px] leading-relaxed antialiased selection:bg-[var(--champagne-soft)] selection:text-[var(--ink-primary)]">
        <WeddingDataProvider>{children}</WeddingDataProvider>
      </body>
    </html>
  );
}
