import type { AboutCardItem, SectionItem, WorkDetailItem, WorkItem } from "@/types/site";

const DEFAULT_WORK_COVER = "/site-assets/project-ink-placeholder.jpg";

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

export const workDetails: WorkDetailItem[] = [
  {
    slug: "finance-dashboard",
    title: "金融数据决策看板",
    year: "2026",
    period: "2026-04 - 2026-05",
    role: "独立开发者",
    positioning:
      "面向中国市场与全球市场双视图的金融信息集成系统，用自动化链路把金融信息整理成持续可回看的决策看板。",
    overview:
      "系统性金融信息看板，支持中国市场和全球市场双视图。通过 Notion API + GitHub Actions 实现数据自动同步与站点部署，形成数据输入→自动处理→静态站点输出的自动化链路。该项目既是金融信息能力的展示窗口，也是从金融专业方向向 AI / 数据产品领域过渡的标志性作品，结合了金融领域理解与工程技术实现，体现了跨领域融合的实战能力。",
    tooling: ["Codex CLI 辅助开发", "Notion API", "GitHub Actions"],
    highlights: [
      "自动化数据同步链路",
      "双市场视图",
      "金融 + AI 交叉能力证明",
    ],
    deliverables: [
      "建立了 Notion 数据到静态站点的自动更新流程",
      "提供中国版与国际版双市场阅读视图",
      "沉淀为长期可维护的金融信息展示窗口",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/EKaslana/-" },
      { label: "线上站点", href: "https://ekaslana.github.io/-/" },
      { label: "CNB 仓库", href: "https://cnb.cool/ANranran/FinanceInformation" },
    ],
    cover: "/site-assets/project-finance.png",
  },
  {
    slug: "product-flow-agent",
    title: "Product Flow Agent｜AI 产品流程生成工具",
    year: "2026",
    period: "2026-05 - 2026-06",
    role: "独立开发者",
    positioning:
      "一个基于 Next.js 16 的全栈交互式 AI Agent，用完整流程把模糊产品想法收束为结构化 PRD。",
    overview:
      "一个基于 Next.js 16 的全栈交互式 AI Agent，引导用户按「需求发现 → 问题定义 → 方案设计 → MVP 设计 → 实现路径 → 展示迭代 → 最终 PRD」的完整流程，将模糊产品想法逐层收敛为结构化的产品需求文档。核心交互灵感来自「3+1 选项」收敛机制：Agent 在每个环节生成 3 个备选方向 + 1 个自定义入口，帮助用户快速聚焦而非空想发散。后端通过服务端路由接入 DeepSeek API，架构层面设计了 8 个专用子 Agent，为后续向多 Agent 协作系统演进预留了清晰的扩展路径。使用 Perplexity Computer 进行开发，负责产品定义、流程设计、交互逻辑与验收部署。",
    tooling: ["Perplexity Computer 辅助开发", "Next.js", "LLM API 集成", "TypeScript"],
    highlights: [
      "3+1 收束机制设计",
      "多 Agent 协作架构",
      "已完成全栈部署与真实 LLM 推理接入",
    ],
    deliverables: [
      "完成从前端交互到服务端调用的全栈流程工具",
      "沉淀为可继续扩展到多 Agent 系统的架构雏形",
      "交付可在线体验的真实推理版本与源码仓库",
    ],
    links: [
      { label: "线上体验", href: "https://builder-demo-coach.onrender.com" },
      { label: "GitHub", href: "https://github.com/EKaslana/-git-remote-v1" },
    ],
    cover: "/site-assets/project-product-flow-agent.png",
  },
  {
    slug: "rule-horror-library",
    title: "规则怪谈知识库",
    year: "2026",
    period: "2026",
    role: "独立开发者",
    positioning:
      "以结构治理与阅读路径设计为核心，把分散的规则怪谈样本沉淀成可持续维护的正式索引系统。",
    overview:
      "将分散的样本、机制和主题线索整理成可持续维护的正式索引，强调结构治理与阅读路径设计。该项目的重点不在单篇内容生产，而在于如何把不断增长的素材压缩进统一结构、保证后续补充时仍然可检索、可分线维护、可逐步沉淀为正式知识库。",
    tooling: ["知识库", "内容系统", "结构化整理"],
    highlights: [
      "分散样本的正式索引化",
      "主题与机制双维度整理",
      "持续维护导向的阅读路径设计",
    ],
    deliverables: [
      "建立可持续扩展的规则怪谈索引框架",
      "沉淀主题线索、机制线索与阅读入口",
      "为后续正式知识库维护提供稳定结构底座",
    ],
    links: [],
    cover: "/site-assets/project-rule-horror.png",
  },
  {
    slug: "sudoku-miniapp",
    title: "数独小游戏｜ToC 产品原型与验证闭环",
    year: "2026",
    period: "2026-05 - 2026-06",
    role: "独立开发者",
    positioning:
      "一个覆盖 Web 与微信小程序双端、并带独立访问统计 API 的数独产品原型，用统一逻辑验证多端适配与轻量分析能力。",
    overview:
      "一个支持 Web 端与微信小程序双端运行、含独立访问统计 API 的数独游戏。Web 端提供 9×9 和 4×4 两种难度棋盘；微信小程序复用同一套共享数独逻辑，实现统一配置、一键导入开发工具即可调试。配套的访问统计模块基于 Node.js + SQLite，记录 UV、PV、渠道来源和 7 日趋势，为企业级小程序分析提供了可复用的轻量方案。",
    tooling: ["Codex CLI 辅助开发", "前端开发", "Node.js", "SQLite"],
    highlights: [
      "多端适配架构（Web + Mini Program）",
      "低开销统计系统",
      "Render 与 GitHub Pages 双渠道部署",
    ],
    deliverables: [
      "交付 Web 端与微信小程序共享逻辑版本",
      "落地独立访问统计 API 与趋势数据记录",
      "完成多渠道部署与真实线上验证",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/EKaslana/shudu-" },
      { label: "GitHub Pages", href: "https://ekaslana.github.io/shudu-" },
      { label: "统计服务", href: "https://shudu-node.onrender.com" },
      { label: "线上体验", href: "https://shudu.onrender.com/shudu4" },
    ],
    cover: "/site-assets/project-sudoku.png",
  },
  {
    slug: "energy-carbon-dashboard",
    title: "能碳数据可视化平台｜ToB 数据产品",
    year: "2026",
    period: "2026-05 - 2026-06",
    role: "独立开发者",
    positioning:
      "面向工业企业和园区的能碳管理可视化看板，从 0 到 1 打通数据导入、识别、配置、展示、导出与部署的完整产品链路。",
    overview:
      "面向工业企业和园区的能碳管理可视化看板。从 0 到 1 全闭环交付，围绕「数据导入→字段识别→指标配置→聚合展示→品牌化导出→静态部署」设计产品链路，以本地解析为核心约束，推动产品方案在安全合规前提下形成完整闭环。使用 Codex CLI 辅助开发，负责产品定义、架构决策与验收部署。3 天完成首版，1 周根据企业反馈完成迭代。支持 .xlsx/.xls/.csv 格式、多图表模块、PNG 水印化导出、GitHub/Render 一键发布。",
    tooling: ["Codex CLI 辅助开发", "前端开发", "数据可视化"],
    highlights: [
      "3 天首版，1 周迭代",
      "从 0 到 1 全闭环交付",
      "完整项目已交付企业",
    ],
    deliverables: [
      "支持 .xlsx / .xls / .csv 多格式导入",
      "完成字段识别、指标配置、聚合展示与品牌导出闭环",
      "支持 PNG 水印化导出与 GitHub / Render 一键发布",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/EKaslana/guoneng1" },
      { label: "线上体验", href: "https://carbon-energy-dashboard.onrender.com" },
    ],
    cover: DEFAULT_WORK_COVER,
  },
  {
    slug: "aigc-qiuyi",
    title: "AIGC求翼生成｜原创动画作品",
    year: "2026",
    period: "2026-06 - 2026-07",
    role: "独立创作者",
    positioning:
      "以浙江大学「求是鹰」为灵感的原创 AIGC 动画项目，重点在于角色一致性、分镜推进与多平台发布的完整创作链路。",
    overview:
      "以浙江大学「求是鹰」为灵感，创作 Q 版吉祥物「求翼」并完成一部原创动画短片。使用 AI 视频生成工具（Kling 等）实现动画帧制作，涵盖角色设定、分镜设计、视频生成与多平台发布全流程。项目核心挑战在于保持 AI 生成内容的角色一致性。同时，作为非官方校园文化衍生作品，严格处理了版权边界与 AI 生成内容标识。",
    tooling: ["无限画布", "Seedance 视频生成", "Image 2 生图"],
    highlights: [
      "AI 视频生成实战",
      "原创角色设计",
      "跨平台发布与版权边界合规处理",
    ],
    deliverables: [
      "完成求翼角色设定与动画短片制作",
      "打通从分镜到视频生成再到发布的完整链路",
      "在创作中同步处理版权边界与 AI 标识问题",
    ],
    links: [],
    cover: DEFAULT_WORK_COVER,
  },
  {
    slug: "openclaw-localization",
    title: "OpenClaw 本地化部署与框架搭建",
    year: "2026",
    period: "2026-07 - 至今",
    role: "独立开发者",
    positioning:
      "从零部署 OpenClaw 本地 Agent 环境，并为其搭建一套可追溯、可扩展、可日常运行的 AI 管家工作区框架。",
    overview:
      "从零部署 OpenClaw 本地 Agent 环境（macOS ARM64），设计并搭建了一套完整的 AI 管家工作区框架。包括 Gateway 配置、Agent 身份定义（OVO）、工作区目录架构设计、8 个规则规范文件建立、Obsidian 知识库桥接、以及每日工作留痕体系。部署过程中从安全风控、凭证管理、执行权限、任务可追溯性等维度进行了系统对比，建立了 OpenClaw（日常管理）与 Codex（工程交付）的职责分工方案。",
    tooling: ["OpenClaw", "Codex CLI", "Obsidian", "macOS ARM64"],
    highlights: [
      "完整工作区框架设计",
      "Agent 职责分工体系",
    ],
    deliverables: [
      "完成 OpenClaw 本地环境部署与规则体系搭建",
      "打通 Agent 身份、知识库桥接与每日留痕机制",
      "建立 OpenClaw 与 Codex 的职责分工方案",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/EKaslana/-git-remote-v1" },
    ],
    cover: DEFAULT_WORK_COVER,
  },
  {
    slug: "openclaw-codex-comparison",
    title: "OpenClaw 与 Codex CLI 对比分析",
    year: "2026",
    period: "2026-07 - 至今",
    role: "独立开发者",
    positioning:
      "围绕两种本地 AI Agent 方案做系统性对比，把安全风控、权限边界与任务追溯问题前置到真实使用之前。",
    overview:
      "对比研究了两种主流的本地 AI Agent 部署方案 —— OpenClaw（通用数字管家）与 Codex CLI（代码生成 Agent），从安全风控、凭证管理、执行权限、任务可追溯性等维度进行了系统对比。核心发现：Codex CLI 的「直接执行、无前置确认」设计在快速迭代场景下高效，但存在权限盲区；OpenClaw 的 L0-L3 风控等级 + SecretRef 隔离机制更适合需要安全兜底的使用场景。",
    tooling: ["OpenClaw", "Codex CLI", "安全风控方案对比"],
    highlights: [
      "安全架构对比研究",
      "Agent 分工方案落地",
      "风险识别先于事故",
    ],
    deliverables: [
      "形成可落地的对比分析结论与使用边界",
      "沉淀为本地 Agent 选型与职责分工依据",
      "把安全风控纳入工程实践的前置判断条件",
    ],
    links: [
      { label: "GitHub", href: "https://github.com/EKaslana/-git-remote-v1" },
    ],
    cover: DEFAULT_WORK_COVER,
  },
];

const workDetailsBySlug = new Map(workDetails.map((item) => [item.slug, item]));

export function getWorkDetailBySlug(slug: string) {
  return workDetailsBySlug.get(slug);
}

export const wechatHandle = "xuyiran-studio";
