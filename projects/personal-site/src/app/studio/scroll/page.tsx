import type { Metadata } from "next";

import { ScrollStudio } from "@/components/scroll-studio/scroll-studio";
import { works } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "画卷方案对比工作台 | 许怡然",
  description: "对比提供的竖向卷轴参考图与当前 WebGL 画卷实现方案。",
};

export default function ScrollStudioPage() {
  return <ScrollStudio work={works[0]} />;
}
