import "@/styles/globals.css";
import { Manrope } from "next/font/google";
import { ReactNode } from "react";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope"
});

export const metadata = {
  title: "Product Flow Agent",
  description: "把模糊产品想法压成可展示、可互动、可继续迭代的 AI Demo 与 PRD 工作台。"
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="zh-CN">
      <body className={manrope.variable}>{children}</body>
    </html>
  );
}
