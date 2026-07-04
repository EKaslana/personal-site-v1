"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCheck,
  ChevronRight,
  Clock3,
  Layers3,
  Play,
  Radar,
  ShieldCheck,
  Sparkles,
  Wand2,
  Workflow
} from "lucide-react";

type DemoModeId = "showcase" | "validate" | "ship";
type DemoFocusId = "clarity" | "automation" | "story";

const DEMO_MODES: Array<{
  id: DemoModeId;
  label: string;
  title: string;
  hint: string;
  cadence: string;
}> = [
  {
    id: "showcase",
    label: "作品集展示",
    title: "把一个模糊想法压成可录屏、可讲故事的演示页",
    hint: "强调视觉表达、价值一句话和 90 秒可讲清的结果。",
    cadence: "8 min ready"
  },
  {
    id: "validate",
    label: "需求验证",
    title: "先缩到一个人群、一个场景、一个可验证的动作闭环",
    hint: "强调问题真实性、范围边界和最小实验设计。",
    cadence: "3 checks"
  },
  {
    id: "ship",
    label: "上线准备",
    title: "把页面、流程和 README 一次整理成能继续开发的版本",
    hint: "强调实施路径、风险提示和交付清单。",
    cadence: "1 deploy path"
  }
];

const DEMO_FOCUS: Array<{
  id: DemoFocusId;
  label: string;
  title: string;
  summary: string;
}> = [
  {
    id: "clarity",
    label: "问题收束",
    title: "先把用户到底在为什么买单说清楚",
    summary: "适合还没想明白核心价值、需要快速收范围的时候。"
  },
  {
    id: "automation",
    label: "流程编排",
    title: "把输入、分析、输出压成一条最短 AI 工作流",
    summary: "适合要展示 Agent / Workflow 感但又不想接复杂后端的时候。"
  },
  {
    id: "story",
    label: "结果表达",
    title: "让 Demo 自带记忆点，方便录屏、投递和分享",
    summary: "适合求职展示、作品集陈列和社媒传播。"
  }
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "视觉中心先行",
    description: "首页不是普通表单，而是把 AI 结果、流程节奏和展示价值做成可一眼记住的视觉中心。"
  },
  {
    icon: Bot,
    title: "可操作交互预览",
    description: "用户输入想法、切换目标和收束方向后，右侧预览会即时变化，而不是静态假卡片。"
  },
  {
    icon: Workflow,
    title: "从想法到 PRD 的清晰路径",
    description: "把『模糊概念』压缩成『输入、边界、结果、下一步』四段式，适合快速讲项目。"
  },
  {
    icon: ShieldCheck,
    title: "演示友好但不空心",
    description: "既保留作品集级包装，也保留工作台与 Demo Builder 深度体验，不把功能性砍没。"
  }
];

const WORKFLOW = [
  {
    index: "01",
    title: "输入想法",
    description: "一句产品目标、一个目标人群、一个现实限制。",
    icon: Wand2
  },
  {
    index: "02",
    title: "收束边界",
    description: "先决定这轮是展示、验证还是上线准备。",
    icon: Radar
  },
  {
    index: "03",
    title: "生成骨架",
    description: "系统同步给出叙事重点、流程方案和风险提醒。",
    icon: Layers3
  },
  {
    index: "04",
    title: "进入工作台",
    description: "继续深挖 7 步 PRD 流程，或在 Demo Builder 里录屏演示。",
    icon: CheckCheck
  }
];

const RESULT_CASES = [
  {
    id: "video-assistant",
    label: "AI 视频工具",
    before: "我想做一个 AI 视频编辑网站，感觉应该很酷。",
    afterTitle: "把“酷”变成一个可验证的 15 秒视频补全 Demo",
    afterBullets: [
      "目标用户先收敛到短视频剪辑新手",
      "第一版只做脚本到分镜，不碰真实渲染",
      "结果页直接展示镜头、字幕和节奏建议"
    ],
    metric: "展示价值 +92%"
  },
  {
    id: "ops-assistant",
    label: "门店运营助手",
    before: "想做一个能帮商家提高效率的 Agent。",
    afterTitle: "先做单场景门店信息巡检，再谈大而全运营平台",
    afterBullets: [
      "锁定一个人群：连锁门店运营",
      "锁定一个动作：门店信息异常发现与修复建议",
      "锁定一个输出：结构化问题列表 + 下一步动作"
    ],
    metric: "范围清晰度 +3x"
  },
  {
    id: "study-copilot",
    label: "学习助手",
    before: "做个 AI 学习工具，能总结课程资料和生成题目。",
    afterTitle: "把复杂学习系统压成可演示的知识输入到复习清单闭环",
    afterBullets: [
      "只支持粘贴课程文本，不做上传系统",
      "先产出复习重点、错题提醒和考前 checklist",
      "保留可编辑结果，方便继续人工调整"
    ],
    metric: "落地速度 1 周内"
  }
] as const;

const sectionMotion = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0 }
};

function buildResultTitle(mode: DemoModeId, focus: DemoFocusId) {
  if (mode === "showcase") {
    return focus === "story" ? "一屏讲清产品价值的展示版 Demo" : "可讲故事、可录屏、可投递的 AI 项目首页";
  }

  if (mode === "validate") {
    return focus === "clarity" ? "先验证一个最小真实问题，再扩展功能面" : "用一条最短工作流确认需求成立";
  }

  return focus === "automation" ? "把 AI 工作流、实施路径和 README 一起整理好" : "让 Demo 从好看升级到真能继续做";
}

function buildLead(mode: DemoModeId, focus: DemoFocusId, idea: string) {
  const trimmedIdea = idea.trim() || "一个能帮团队把产品想法更快变成 Demo 的 AI 工具";

  if (focus === "automation") {
    return `围绕「${trimmedIdea}」，先保留输入、分析、输出这一条最短可展示路径。`;
  }

  if (focus === "story") {
    return `把「${trimmedIdea}」讲成一个 90 秒能让人记住的项目，而不是一堆功能点。`;
  }

  if (mode === "validate") {
    return `围绕「${trimmedIdea}」，只验证一个用户场景、一条动作闭环和一个成功标准。`;
  }

  return `把「${trimmedIdea}」压成能立即演示、继续迭代的第一版产品骨架。`;
}

export default function LandingPage() {
  const [idea, setIdea] = useState("做一个把模糊产品想法压成可展示 PRD Demo 的 AI 网页");
  const [mode, setMode] = useState<DemoModeId>("showcase");
  const [focus, setFocus] = useState<DemoFocusId>("story");
  const [selectedCase, setSelectedCase] = useState<(typeof RESULT_CASES)[number]["id"]>("video-assistant");

  const activeMode = DEMO_MODES.find((item) => item.id === mode) ?? DEMO_MODES[0];
  const activeFocus = DEMO_FOCUS.find((item) => item.id === focus) ?? DEMO_FOCUS[0];
  const activeCase = RESULT_CASES.find((item) => item.id === selectedCase) ?? RESULT_CASES[0];

  const outputCards = [
    {
      label: "核心用户",
      value: mode === "validate" ? "先锁定一个真实使用者" : mode === "ship" ? "准备交付或投递的团队 / 面试官" : "需要快速理解价值的浏览者"
    },
    {
      label: "最小结果",
      value: focus === "clarity" ? "问题定义 + 边界说明" : focus === "automation" ? "输入到输出的工作流骨架" : "强记忆点的展示结果"
    },
    {
      label: "下一步动作",
      value: mode === "ship" ? "进入工作台补齐 README、部署与 PRD" : "继续录屏演示或带着结果进下一轮细化"
    }
  ];

  const heroChips = [
    activeMode.label,
    activeFocus.label,
    activeMode.cadence,
    focus === "story" ? "录屏友好" : "范围可控"
  ];

  return (
    <main className="relative overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.16),transparent_28%),radial-gradient(circle_at_80%_15%,rgba(251,191,36,0.18),transparent_24%),radial-gradient(circle_at_50%_100%,rgba(16,185,129,0.16),transparent_32%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />

      <section className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 pb-20 pt-6 sm:px-8 lg:px-10">
        <header className="mb-14 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/6 px-4 py-2 backdrop-blur">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300 shadow-[0_0_24px_rgba(110,231,183,0.9)]" />
            <span className="text-sm font-medium tracking-[0.22em] text-white/72 uppercase">Product Flow Agent</span>
          </div>
          <nav className="flex items-center gap-2 text-sm text-white/65">
            <Link className="rounded-full px-4 py-2 transition hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300" href="#interactive-demo">
              Interactive Demo
            </Link>
            <Link className="rounded-full px-4 py-2 transition hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300" href="#result-preview">
              Result Preview
            </Link>
          </nav>
        </header>

        <div className="grid flex-1 items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(420px,0.92fr)] lg:gap-12">
          <motion.div className="relative z-10" initial="hidden" animate="show" variants={sectionMotion}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-sm text-sky-100">
              <Sparkles className="h-4 w-4" />
              从模糊想法到可展示 AI Demo 的作品集级首页
            </div>
            <h1 className="max-w-4xl text-balance text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-white sm:text-6xl xl:text-7xl">
              把一句不够清晰的产品想法，压成
              <span className="block bg-gradient-to-r from-sky-200 via-white to-amber-200 bg-clip-text text-transparent">
                可讲述、可演示、可继续开发的 AI 互动网页
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70 sm:text-xl">
              不做普通课程作业页面。这个版本会先给你视觉中心、结果叙事和交互预览，再把深度工作台留给真正需要继续打磨 PRD 的人。
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 shadow-[0_18px_40px_rgba(255,255,255,0.18)] transition hover:-translate-y-0.5 hover:bg-sky-100 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                href="/demo-builder"
              >
                立即体验 Demo Builder
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                href="/workspace"
              >
                进入完整 PRD 工作台
                <Play className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              {heroChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/75 backdrop-blur"
                >
                  {chip}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.12 }}
          >
            <div className="absolute -left-5 top-8 hidden h-24 w-24 rounded-full bg-sky-300/20 blur-3xl lg:block" />
            <div className="absolute -bottom-8 right-8 hidden h-28 w-28 rounded-full bg-amber-200/20 blur-3xl lg:block" />
            <motion.div
              className="relative overflow-hidden rounded-[32px] border border-white/12 bg-white/8 p-5 shadow-[0_30px_120px_rgba(7,12,24,0.48)] backdrop-blur-xl sm:p-6"
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-white/42">Live Preview</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">{buildResultTitle(mode, focus)}</h2>
                </div>
                <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-right text-sm text-emerald-50">
                  <div className="text-xs uppercase tracking-[0.22em] text-emerald-200/65">Priority</div>
                  <div className="mt-1 font-semibold">{activeFocus.label}</div>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="rounded-[26px] border border-white/10 bg-slate-950/55 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-white/45">输入想法</p>
                      <p className="mt-2 text-base leading-7 text-white/88">{idea}</p>
                    </div>
                    <div className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs text-white/56">
                      {activeMode.cadence}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-[1.05fr_0.95fr]">
                  <div className="rounded-[26px] border border-white/10 bg-gradient-to-br from-white/14 to-white/4 p-4">
                    <div className="flex items-center gap-2 text-sm text-sky-100">
                      <Bot className="h-4 w-4" />
                      AI 导向建议
                    </div>
                    <p className="mt-3 text-lg font-medium leading-8 text-white">{buildLead(mode, focus, idea)}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {outputCards.map((card) => (
                        <span key={card.label} className="rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-xs text-white/70">
                          {card.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[26px] border border-white/10 bg-slate-950/55 p-4">
                    <div className="flex items-center gap-2 text-sm text-amber-100">
                      <Clock3 className="h-4 w-4" />
                      结果结构
                    </div>
                    <div className="mt-4 grid gap-3">
                      {outputCards.map((card) => (
                        <div key={card.label} className="rounded-2xl border border-white/8 bg-white/6 p-3">
                          <p className="text-xs uppercase tracking-[0.18em] text-white/42">{card.label}</p>
                          <p className="mt-1.5 text-sm leading-6 text-white/78">{card.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-[26px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-white/40">Story</p>
                      <p className="mt-3 text-2xl font-semibold text-white">90s</p>
                      <p className="mt-1 text-sm text-white/58">面试或录屏里讲清项目的最佳时长</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-white/40">Flow</p>
                      <p className="mt-3 text-2xl font-semibold text-white">4 Blocks</p>
                      <p className="mt-1 text-sm text-white/58">输入、边界、结果、下一步，一页内闭环</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4">
                      <p className="text-xs uppercase tracking-[0.22em] text-white/40">Quality</p>
                      <p className="mt-3 text-2xl font-semibold text-white">Portfolio</p>
                      <p className="mt-1 text-sm text-white/58">不是普通表单，而是可展示资产</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <motion.section
        id="interactive-demo"
        className="relative mx-auto w-full max-w-7xl px-5 pb-8 sm:px-8 lg:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionMotion}
      >
        <div className="rounded-[36px] border border-white/10 bg-white/6 p-5 backdrop-blur-xl sm:p-7 lg:p-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-white/42">Interactive Demo</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                输入、点击、切换，右侧结果会即时变化
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-white/60">
              这里用最小交互证明这个项目不是静态包装页。你切换目标后，结果标题、输出结构和建议方向会同步变化。
            </p>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(400px,1.05fr)]">
            <div className="grid gap-5">
              <label className="block">
                <span className="mb-3 block text-sm text-white/56">一句产品想法</span>
                <textarea
                  className="min-h-[140px] w-full rounded-[28px] border border-white/12 bg-slate-950/55 px-5 py-4 text-base leading-7 text-white placeholder:text-white/28 focus:border-sky-300/55 focus:outline-none focus:ring-2 focus:ring-sky-300/25"
                  placeholder="例如：做一个把用户一句模糊需求变成 PRD 和演示页骨架的 AI 工具"
                  value={idea}
                  onChange={(event) => setIdea(event.target.value)}
                />
              </label>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-4">
                  <p className="mb-3 text-sm text-white/50">本轮目标</p>
                  <div className="grid gap-3">
                    {DEMO_MODES.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setMode(option.id)}
                        className={`rounded-3xl border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                          option.id === mode
                            ? "border-sky-300/60 bg-sky-300/12 shadow-[0_18px_50px_rgba(125,211,252,0.12)]"
                            : "border-white/10 bg-white/5 hover:border-white/22 hover:bg-white/8"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-medium text-white">{option.label}</span>
                          <ChevronRight className={`h-4 w-4 ${option.id === mode ? "text-sky-200" : "text-white/35"}`} />
                        </div>
                        <p className="mt-2 text-sm leading-6 text-white/58">{option.hint}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-[28px] border border-white/10 bg-slate-950/45 p-4">
                  <p className="mb-3 text-sm text-white/50">收束方向</p>
                  <div className="grid gap-3">
                    {DEMO_FOCUS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setFocus(option.id)}
                        className={`rounded-3xl border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                          option.id === focus ? "border-amber-200/60 bg-amber-200/10" : "border-white/10 bg-white/5 hover:border-white/22 hover:bg-white/8"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-medium text-white">{option.label}</span>
                          <span className="text-xs uppercase tracking-[0.2em] text-white/38">focus</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-white/58">{option.summary}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[32px] border border-white/12 bg-[linear-gradient(180deg,rgba(13,19,35,0.88),rgba(10,14,25,0.82))] p-5 shadow-[0_24px_80px_rgba(3,7,18,0.35)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-white/42">Generated Snapshot</p>
                  <h3 className="mt-2 text-2xl font-semibold text-white">{buildResultTitle(mode, focus)}</h3>
                </div>
                <div className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/68">
                  {activeMode.label} / {activeFocus.label}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${mode}-${focus}-${idea}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="mt-6 grid gap-4"
                >
                  <div className="rounded-[26px] border border-white/10 bg-white/6 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-white/40">Lead Output</p>
                    <p className="mt-3 text-base leading-7 text-white/86">{activeMode.title}</p>
                    <p className="mt-3 text-sm leading-6 text-sky-100/78">{buildLead(mode, focus, idea)}</p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[26px] border border-white/10 bg-slate-950/60 p-4">
                      <p className="text-sm text-white/45">核心动作</p>
                      <ul className="mt-3 grid gap-3 text-sm leading-6 text-white/76">
                        <li className="rounded-2xl border border-white/8 bg-white/6 px-3 py-2">收敛一个场景，而不是同时解释所有价值</li>
                        <li className="rounded-2xl border border-white/8 bg-white/6 px-3 py-2">
                          {focus === "automation" ? "保留输入 -> 分析 -> 输出的三段流" : "把结果页面做成最强记忆点"}
                        </li>
                        <li className="rounded-2xl border border-white/8 bg-white/6 px-3 py-2">
                          {mode === "ship" ? "补 README / 部署 / 交付说明" : "保留一个 90 秒可讲述的结果"}
                        </li>
                      </ul>
                    </div>

                    <div className="rounded-[26px] border border-white/10 bg-slate-950/60 p-4">
                      <p className="text-sm text-white/45">AI 输出结构</p>
                      <div className="mt-3 grid gap-3">
                        {outputCards.map((card) => (
                          <div key={card.label} className="rounded-2xl border border-white/8 bg-white/6 px-3 py-3">
                            <p className="text-xs uppercase tracking-[0.2em] text-white/34">{card.label}</p>
                            <p className="mt-1.5 text-sm leading-6 text-white/76">{card.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        className="relative mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionMotion}
      >
        <div className="mb-8">
          <p className="text-sm uppercase tracking-[0.24em] text-white/42">Features</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">不是普通按钮 + 文本，而是可展示的产品叙事组件</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="group rounded-[30px] border border-white/10 bg-white/6 p-5 backdrop-blur-xl"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-300/12 text-sky-100 transition group-hover:bg-sky-300/18">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/60">{feature.description}</p>
              </motion.article>
            );
          })}
        </div>
      </motion.section>

      <motion.section
        className="relative mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionMotion}
      >
        <div className="rounded-[36px] border border-white/10 bg-white/5 p-6 sm:p-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-white/42">Workflow</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                四步把一个想法变成能继续推进的 AI Demo 骨架
              </h2>
            </div>
            <div className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm text-white/62">
              清晰、克制、适合演示
            </div>
          </div>
          <div className="grid gap-5 xl:grid-cols-4">
            {WORKFLOW.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.index} className="relative rounded-[28px] border border-white/10 bg-slate-950/55 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.24em] text-white/34">{item.index}</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-200/10 text-amber-50">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-white/58">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      <motion.section
        id="result-preview"
        className="relative mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionMotion}
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-white/42">Result Preview</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
              不是“多几个功能”，而是把模糊表述变成有结构的结果
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {RESULT_CASES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedCase(item.id)}
                className={`rounded-full border px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                  item.id === selectedCase ? "border-sky-300/55 bg-sky-300/12 text-white" : "border-white/10 bg-white/5 text-white/62 hover:bg-white/10"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCase.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="grid gap-5 lg:grid-cols-[0.86fr_1.14fr]"
          >
            <div className="rounded-[34px] border border-white/10 bg-slate-950/55 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-white/40">Before</p>
              <p className="mt-5 text-2xl font-medium leading-10 text-white/85">“{activeCase.before}”</p>
              <div className="mt-8 rounded-[26px] border border-amber-200/16 bg-amber-200/8 px-4 py-3 text-sm text-amber-50/78">
                常见问题：目标太泛、结果不聚焦、录屏时讲不清真正价值。
              </div>
            </div>

            <div className="rounded-[34px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-white/40">After</p>
                  <h3 className="mt-3 text-2xl font-semibold leading-10 text-white">{activeCase.afterTitle}</h3>
                </div>
                <span className="rounded-full border border-emerald-300/24 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-50">
                  {activeCase.metric}
                </span>
              </div>
              <div className="mt-6 grid gap-3">
                {activeCase.afterBullets.map((bullet) => (
                  <div key={bullet} className="flex items-start gap-3 rounded-[22px] border border-white/10 bg-slate-950/45 px-4 py-4">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-300" />
                    <p className="text-sm leading-7 text-white/74">{bullet}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.section>

      <motion.section
        className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-8 sm:px-8 lg:px-10"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={sectionMotion}
      >
        <div className="overflow-hidden rounded-[38px] border border-white/10 bg-[linear-gradient(135deg,rgba(125,211,252,0.16),rgba(255,255,255,0.07),rgba(251,191,36,0.16))] p-7 backdrop-blur-xl sm:p-9">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm uppercase tracking-[0.24em] text-white/42">CTA</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                先把首页做成“看一眼就想点进去”的 Demo，再把深度工作流留给真正会继续推进的人
              </h2>
              <p className="mt-4 text-base leading-8 text-white/68">
                你可以直接进入更精致的交互体验页，也可以跳进完整 PRD 工作台继续做 7 步拆解。两条路线都保留，但首页先负责抓住注意力。
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Link
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-sky-100 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                href="/demo-builder"
              >
                开始体验
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/12 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                href="/workspace"
              >
                打开 PRD 工作台
                <Workflow className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
