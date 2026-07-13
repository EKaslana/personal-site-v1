import type { AboutCardItem, SectionItem, WorkItem } from "@/types/site";

export const siteSections: SectionItem[] = [
  { id: "home", label: "首页", index: "01", subtitle: "序章" },
  { id: "about", label: "关于我", index: "02", subtitle: "题记" },
  { id: "works", label: "作品集", index: "03", subtitle: "卷册" },
  { id: "contact", label: "联系", index: "04", subtitle: "留白" },
];

export const aboutCards: AboutCardItem[] = [
  {
    title: "复杂项目的收束能力",
    accent: "Method",
    description:
      "我擅长从目标、资源与约束里找到真正的推进路径，把杂乱的信息压缩成可落地的结构，再继续推进到真实产物。",
  },
  {
    title: "AI 与产品之间的翻译",
    accent: "Bridge",
    description:
      "无论是 Agent 工作流、多模态内容生产还是前端原型，我更关心技术如何真正服务表达、流程与交付，而不是只停留在概念层。",
  },
  {
    title: "把体验做得有记忆点",
    accent: "Atmosphere",
    description:
      "我喜欢让界面拥有明确气质：留白、节奏、互动反馈和叙事方式，都应该一起构成用户对这个网站的第一层印象。",
  },
];

export const works: WorkItem[] = [
  {
    slug: "finance-dashboard",
    title: "金融情报工作台",
    summary:
      "围绕每日金融资讯汇总、分类和结构化复盘搭建的工作台，重点在于把资讯阅读变成持续可复用的决策输入。",
    tags: ["AI 工作流", "信息结构", "前端表达"],
    href: "https://github.com/",
    cover: "/site-assets/project-finance.png",
    year: "2026",
  },
  {
    slug: "product-flow-agent",
    title: "产品流程 Agent Demo",
    summary:
      "用原型方式展示多角色 Agent 如何协同处理产品需求、页面表达与执行衔接，突出流程的清晰度和视觉可读性。",
    tags: ["Agent", "流程设计", "交互原型"],
    href: "https://github.com/",
    cover: "/site-assets/project-product-flow-agent.png",
    year: "2026",
  },
  {
    slug: "rule-horror-library",
    title: "规则怪谈知识库",
    summary:
      "将分散的样本、机制和主题线索整理成可持续维护的正式索引，强调结构治理与阅读路径设计。",
    tags: ["知识库", "内容系统", "结构化整理"],
    href: "https://github.com/",
    cover: "/site-assets/project-rule-horror.png",
    year: "2026",
  },
  {
    slug: "sudoku-miniapp",
    title: "数独小游戏优化",
    summary:
      "针对微信小游戏场景做界面层级、交互反馈与规范对照，核心是把复杂操作压缩成更轻、更顺的体验。",
    tags: ["小游戏", "UI 优化", "体验迭代"],
    href: "https://github.com/",
    cover: "/site-assets/project-sudoku.png",
    year: "2026",
  },
];

export const wechatHandle = "xuyiran-studio";
