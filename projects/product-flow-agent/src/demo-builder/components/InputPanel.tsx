import { DemoInput, DemoStatus } from "../types";

interface BoundaryOption {
  id: string;
  title: string;
  description: string;
}

interface InputPanelProps {
  input: DemoInput;
  status: DemoStatus;
  onChange: (input: DemoInput) => void;
  onGenerate: () => void;
  onUseExample: () => void;
  onReset: () => void;
}

function buildBoundaryOptions(idea: string): BoundaryOption[] {
  const text = idea.toLowerCase();
  const isVideo = /视频|剪辑|分镜|短片|video/.test(text);
  const isAgent = /agent|智能体|多代理/.test(text);
  const isKnowledge = /知识库|文档|笔记|资料/.test(text);

  if (isVideo) {
    return [
      {
        id: "video-storyboard",
        title: "最小视频闭环",
        description: "只做文本输入到 15 秒分镜方案，不做真实视频渲染。"
      },
      {
        id: "video-asset-plan",
        title: "素材规划 Demo",
        description: "输出镜头、素材、字幕和配乐清单，验证创作流程。"
      },
      {
        id: "video-showcase",
        title: "作品集展示版",
        description: "强化结果页和展示文案，适合录屏讲清 AI 产品价值。"
      }
    ];
  }

  if (isAgent || isKnowledge) {
    return [
      {
        id: "single-agent",
        title: "单 Agent 闭环",
        description: "只保留一个输入、一个分析过程、一个可编辑输出。"
      },
      {
        id: "workflow-agent",
        title: "流程编排 Demo",
        description: "展示 3 步工作流，但每步先用 mock 结果跑通。"
      },
      {
        id: "knowledge-lite",
        title: "轻量知识输入",
        description: "只支持粘贴文本或示例数据，不做完整知识库。"
      }
    ];
  }

  return [
    {
      id: "mvp-loop",
      title: "最小闭环",
      description: "只做输入、生成、编辑、保存这一条核心路径。"
    },
    {
      id: "portfolio-demo",
      title: "作品集展示",
      description: "优先把页面、输出和项目亮点做清楚，便于展示。"
    },
    {
      id: "validation-demo",
      title: "真实验证",
      description: "围绕一个目标用户和一个场景，验证需求是否成立。"
    }
  ];
}

export default function InputPanel({ input, status, onChange, onGenerate, onUseExample, onReset }: InputPanelProps) {
  const boundaryOptions = input.idea.trim() ? buildBoundaryOptions(input.idea) : [];
  const selectedBoundary = input.boundaryOptionId || "";
  const statusLabel = status === "idle" ? "待输入" : status === "processing" ? "处理中" : status === "generated" ? "已生成" : "错误";

  return (
    <section className="rounded-[28px] border border-white/12 bg-white/8 p-5 shadow-[0_24px_70px_rgba(8,15,32,0.18)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Input Layer</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">给 AI 一个足够克制的起点</h2>
        </div>
        <span className="rounded-full border border-emerald-500/15 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700">
          {statusLabel}
        </span>
      </div>

      <label className="mt-6 block">
        <span className="mb-3 block text-sm text-slate-600">核心想法</span>
        <textarea
          className="min-h-[136px] rounded-[24px] border border-slate-200 bg-white px-4 py-3 text-slate-950 shadow-inner shadow-slate-100/70 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          value={input.idea}
          onChange={(event) => onChange({ ...input, idea: event.target.value })}
          rows={5}
          placeholder="例如：把一句模糊产品想法转成可展示的 AI Demo 与 PRD 骨架"
        />
      </label>

      {boundaryOptions.length ? (
        <div className="mt-6 grid gap-3" aria-label="产品边界 3+1 选项">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-950">产品边界 3+1</h3>
              <p className="mt-1 text-sm text-slate-500">先选边界，再让结果真正聚焦。</p>
            </div>
            <span className="text-xs uppercase tracking-[0.2em] text-slate-400">bounded</span>
          </div>
          {boundaryOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`rounded-[22px] border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 ${
                selectedBoundary === option.id
                  ? "border-sky-400/70 bg-sky-50 shadow-[0_18px_45px_rgba(56,189,248,0.12)]"
                  : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300"
              }`}
              onClick={() => onChange({ ...input, boundaryOptionId: option.id, customBoundary: "" })}
            >
              <strong className="block text-base text-slate-950">{option.title}</strong>
              <small className="mt-2 block text-sm leading-6 text-slate-600">{option.description}</small>
            </button>
          ))}
          <button
            type="button"
            className={`rounded-[22px] border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 ${
              selectedBoundary === "custom"
                ? "border-sky-400/70 bg-sky-50 shadow-[0_18px_45px_rgba(56,189,248,0.12)]"
                : "border-dashed border-slate-300 bg-slate-50 hover:border-slate-400"
            }`}
            onClick={() => onChange({ ...input, boundaryOptionId: "custom" })}
          >
            <strong className="block text-base text-slate-950">+ 自定义边界</strong>
            <small className="mt-2 block text-sm leading-6 text-slate-600">自己写清楚本次只做什么、不做什么。</small>
          </button>
          {selectedBoundary === "custom" ? (
            <label className="block">
              <span className="mb-3 block text-sm text-slate-600">自定义边界</span>
              <textarea
                className="rounded-[22px] border border-slate-200 bg-white px-4 py-3 text-slate-950 shadow-inner shadow-slate-100/70 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                value={input.customBoundary || ""}
                onChange={(event) => onChange({ ...input, customBoundary: event.target.value, boundaryOptionId: "custom" })}
                rows={2}
                placeholder="例如：只做上传文本到生成 3 条建议，不做登录、数据库和付费能力。"
              />
            </label>
          ) : null}
        </div>
      ) : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-3 block text-sm text-slate-600">目标用户</span>
          <input
            className="rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-slate-950 shadow-inner shadow-slate-100/70 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            value={input.audience}
            onChange={(event) => onChange({ ...input, audience: event.target.value })}
            placeholder="例如：独立开发者 / 产品设计师"
          />
        </label>
        <label className="block">
          <span className="mb-3 block text-sm text-slate-600">限制条件</span>
          <textarea
            className="min-h-[112px] rounded-[18px] border border-slate-200 bg-white px-4 py-3 text-slate-950 shadow-inner shadow-slate-100/70 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            value={input.constraints}
            onChange={(event) => onChange({ ...input, constraints: event.target.value })}
            rows={3}
            placeholder="例如：首版只做前端，不接真实 API，不做账号体系"
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 disabled:cursor-wait disabled:opacity-70"
          onClick={onGenerate}
          disabled={status === "processing"}
        >
          生成结果
        </button>
        <button
          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
          type="button"
          onClick={onUseExample}
        >
          填入示例
        </button>
        <button
          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-100 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200"
          type="button"
          onClick={onReset}
        >
          清空重置
        </button>
      </div>

      <div className="mt-5 rounded-[22px] border border-sky-100 bg-sky-50/70 px-4 py-4 text-sm leading-6 text-slate-600">
        生成逻辑会优先根据你的产品边界收束范围，再决定是突出展示价值、需求验证还是上线准备。
      </div>
    </section>
  );
}
