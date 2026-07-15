import type { Metadata } from "next";
import localFont from "next/font/local";
import { Zhi_Mang_Xing } from "next/font/google";
import { PointerMemory } from "@/components/pointer-memory";
import "./globals.css";

const brandFont = localFont({
  src: "./fonts/tsanger-zhouke-zhengda-bangshu.ttf",
  variable: "--font-brand",
  display: "swap",
});

const displayFont = Zhi_Mang_Xing({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "许怡然 | 水墨作品集",
  description: "一座以水墨、流体与卷轴叙事展开的个人作品集网站。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${brandFont.variable} ${displayFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PointerMemory />
        {children}
      </body>
    </html>
  );
}
