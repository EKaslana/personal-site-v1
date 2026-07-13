import { Suspense } from "react";
import type { Metadata } from "next";

import { BackgroundStudio } from "@/components/background-studio/background-studio";

export const metadata: Metadata = {
  title: "墨渍背景工作室 | 许怡然",
  description: "用于当前个人网站内部调试的 LiquidEther 背景参数工作台。",
};

export default function BackgroundStudioPage() {
  return (
    <Suspense fallback={null}>
      <BackgroundStudio />
    </Suspense>
  );
}
