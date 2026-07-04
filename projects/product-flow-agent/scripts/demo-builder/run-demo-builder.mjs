import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  buildPrdContext,
  parseArgs,
  readPrdSource,
  renderValidationReport
} from "./validate-prd.mjs";
import { detectProjectStack, ensureViteReactProject } from "./init-demo-project.mjs";

const PIPELINE = [
  "PRD Intake Agent",
  "Demo Planner Agent",
  "UX Flow Agent",
  "Data & Mock Agent",
  "Code Generation Agent",
  "Verification Agent",
  "Handoff Agent"
];

function usage() {
  return [
    "Usage:",
    "  node scripts/demo-builder/run-demo-builder.mjs",
    "  node scripts/demo-builder/run-demo-builder.mjs --prd docs/prd.md",
    "",
    "Default PRD search order:",
    "  docs/prd.md",
    "  docs/PRD.md",
    "  product-flow/outputs/prd.md",
    "  .product-flow/latest/prd.md"
  ].join("\n");
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function writeFile(rootDir, relativePath, content, changes) {
  const absolutePath = path.join(rootDir, relativePath);
  const existed = fs.existsSync(absolutePath);
  const before = existed ? fs.readFileSync(absolutePath, "utf8") : "";

  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, content);

  if (!existed || before !== content) {
    changes.push({
      path: relativePath,
      action: existed ? "updated" : "created"
    });
  }
}

function toChangeManifest(changes) {
  return changes.map((change) => ({
    path: change.path,
    action: change.action === "created" ? "create" : "update",
    owner_agent: change.path.startsWith("src/") ? "code-generation" : "pipeline",
    reason: change.path.startsWith("src/")
      ? "Generated runnable demo code from Demo Builder intermediate artifacts."
      : "Generated Demo Builder run artifact or framework file.",
    inputs_used: ["prd_context.json", "demo_plan.md", "ux_flow.md", "data_schema.json"],
    verification_target: change.path.startsWith("src/") ? "npm run build" : "contract completeness check",
    status: "completed"
  }));
}

function fieldItems(context, key, fallback) {
  const items = context.fields[key]?.items ?? [];
  return items.length > 0 ? items : fallback;
}

function renderDemoPlan(context, stack) {
  const hasAi = context.capabilities.needsAi;
  const hasStorage = context.capabilities.needsLocalStorage || true;

  return `# Demo Plan

## Demo 类型
- 前端 Demo: true
- Mock AI Demo: ${hasAi}
- 本地存储 Demo: ${hasStorage}
- 简易后端 Demo: false

## 技术栈选择
- 当前项目技术栈: ${stack.stack}
- 生成策略: 优先沿用现有项目；如果没有前端项目，则初始化 Vite + React + TypeScript。
- AI 策略: 默认 mockGenerate，真实接口只保留 realGenerate，不写入 API Key。

## 页面结构
- 主工作台: 展示产品标题、说明、输入、流程、结果、历史。
- 输入区: 用户输入核心需求和约束。
- 流程区: 展示从输入到生成结果的 MVP 步骤。
- 结果区: 展示并允许编辑生成结果。
- 历史区: 保存、查看、重新载入、删除历史记录。

## 功能列表
- 示例数据按钮
- 清空/重置按钮
- 状态提示: idle / processing / generated / error
- 根据输入生成不同 mock 结果
- localStorage 历史记录
- 结果可编辑

## Mock 数据设计
- 示例输入来自 PRD 中的产品目标和用户场景。
- AI mock 根据输入长度、关键词、约束数量生成不同建议。
- 历史记录保存 DemoInput、DemoResult、创建时间。

## 文件修改计划
- Next.js 项目: 生成 src/app/demo-builder/page.tsx 与 src/demo-builder/**。
- Vite 项目: 生成 src/App.tsx、src/main.tsx、src/types.ts、src/data/**、src/services/**、src/components/**。

## 不做哪些功能及原因
- 不做登录、权限、支付: MVP 展示不需要。
- 不做生产数据库: localStorage 足以验证单用户闭环。
- 不做复杂后端: 当前流程可由前端 mock 验证。
- 不写真实 API Key: 避免泄漏，后续通过环境变量和服务端代理接入。

## 验证方式
- npm install
- npm run build
- 打开 /demo-builder 验证输入、示例、生成、编辑、历史、删除、重置闭环。
`;
}

function renderUxFlow(context) {
  return `# UX Flow

## 页面
- Demo Builder 生成 Demo 工作台

## 组件
- InputPanel: 用户输入、示例数据、生成、重置。
- FlowPanel: 展示 PRD 到 Demo 的最小流程。
- ResultPanel: 展示并编辑生成结果。
- HistoryPanel: 查看、载入、删除历史。

## 用户操作路径
1. 用户打开 Demo 页面。
2. 用户点击示例数据或手动输入需求。
3. 用户点击生成。
4. 系统进入 processing 状态并调用 generateResult。
5. 系统展示结果，用户可以编辑。
6. 用户可以从历史记录重新载入结果或删除记录。

## 状态变化
- idle: 等待输入。
- processing: 正在生成。
- generated: 已生成结果。
- error: 输入缺失或生成异常。

## 错误状态
- 输入为空: 提示先填写核心需求。
- 生成失败: 保留当前输入，展示错误信息，允许重试。
- localStorage 不可用: 不阻塞生成，只提示历史保存失败。

## 产品上下文
- 产品名称: ${context.productName}
- 目标用户: ${fieldItems(context, "targetUsers", ["未提供"])[0]}
`;
}

function buildDataSchema(context) {
  return {
    version: "1.0",
    productName: context.productName,
    storageKey: "demo-builder.history.v1",
    needsAi: context.capabilities.needsAi,
    entities: {
      DemoInput: {
        idea: "string",
        audience: "string",
        constraints: "string"
      },
      DemoResult: {
        title: "string",
        summary: "string",
        flow: "string[]",
        features: "string[]",
        risks: "string[]",
        nextSteps: "string[]",
        editableText: "string"
      },
      HistoryRecord: {
        id: "string",
        input: "DemoInput",
        result: "DemoResult",
        createdAt: "string"
      }
    },
    aiInterface: {
      mockGenerate: "根据用户输入和 PRD 上下文生成不同结果",
      realGenerate: "读取环境变量 API 地址，禁止写死 API Key",
      generateResult: "默认调用 mockGenerate"
    }
  };
}

function renderVerificationReport(meta) {
  const lines = [
    "# Verification Report",
    "",
    `- 运行时间: ${meta.finishedAt}`,
    `- 输入 PRD: ${meta.prdPath || "README fallback / missing"}`,
    `- Agent 流程: ${PIPELINE.join(" -> ")}`,
    `- npm install: ${meta.install.ok ? "success" : "failed"}`,
    `- npm run build: ${meta.build.ok ? "success" : "failed"}`,
    `- demo 路径: ${meta.demoPath}`,
    "",
    "## 生成文件",
    "",
    ...meta.changes.map((change) => `- ${change.action}: ${change.path}`),
    "",
    "## 错误信息",
    "",
    meta.install.error ? `### npm install\n\n\`\`\`text\n${meta.install.error}\n\`\`\`` : "- npm install 无错误。",
    meta.build.error ? `### npm run build\n\n\`\`\`text\n${meta.build.error}\n\`\`\`` : "- npm run build 无错误。"
  ];

  return `${lines.join("\n")}\n`;
}

function renderHandoff(context, stack, demoPath) {
  return `# Handoff

## 启动命令
\`\`\`bash
npm run dev
\`\`\`

## 本地地址
- ${demoPath}

## 已实现功能
- Demo Builder Multi-Agent 运行目录与中间产物
- PRD 自动读取与字段校验
- demo_plan.md、ux_flow.md、data_schema.json 自动生成
- 隔离 Demo 代码生成
- mock AI 三层接口: mockGenerate / realGenerate / generateResult
- localStorage 历史记录
- npm install 与 npm run build 验证

## 未实现功能
- 未接入真实模型 API
- 未接入生产数据库
- 未实现登录、权限、支付、多租户

## 后续接入真实 AI/API 的位置
- ${stack.stack === "next" ? "src/demo-builder/services/ai.ts" : "src/services/ai.ts"}

## 与 Product Flow Agent 的接入方式
1. Product Flow Agent 将最终 PRD 写入 .product-flow/latest/prd.md。
2. 调用:
\`\`\`bash
node scripts/demo-builder/run-demo-builder.mjs --prd .product-flow/latest/prd.md
\`\`\`
3. Demo Builder 读取 PRD，生成 run 目录、Demo 代码与验证报告。

## 本次产品上下文
- 产品名称: ${context.productName}
- 技术栈: ${stack.stack}
`;
}

function buildProductContextLiteral(context) {
  return JSON.stringify(
    {
      productName: context.productName,
      goal: fieldItems(context, "productGoal", ["快速验证产品 Demo 的核心价值。"])[0],
      targetUsers: fieldItems(context, "targetUsers", ["早期用户"]),
      problemDefinition: fieldItems(context, "problemDefinition", ["需要把 PRD 快速变成可运行 Demo。"])[0],
      mvpFeatures: fieldItems(context, "mvpFeatures", ["输入需求", "生成结果", "保存历史"]),
      userFlow: fieldItems(context, "userFlow", ["输入", "生成", "编辑", "保存"]),
      inputs: fieldItems(context, "inputs", ["产品想法", "目标用户", "约束条件"]),
      outputs: fieldItems(context, "outputs", ["可编辑 Demo 结果", "历史记录"]),
      constraints: fieldItems(context, "constraints", ["使用本地 mock 和 localStorage"]),
      nonMvpFeatures: fieldItems(context, "nonMvpFeatures", ["登录", "支付", "生产数据库"]),
      extensionPoints: fieldItems(context, "extensionPoints", ["接入真实 AI", "导出更多格式"])
    },
    null,
    2
  );
}

function generatedTypes() {
  return `export type DemoStatus = "idle" | "processing" | "generated" | "error";

export interface ProductContext {
  productName: string;
  goal: string;
  targetUsers: string[];
  problemDefinition: string;
  mvpFeatures: string[];
  userFlow: string[];
  inputs: string[];
  outputs: string[];
  constraints: string[];
  nonMvpFeatures: string[];
  extensionPoints: string[];
}

export interface DemoInput {
  idea: string;
  audience: string;
  constraints: string;
}

export interface DemoResult {
  title: string;
  summary: string;
  flow: string[];
  features: string[];
  risks: string[];
  nextSteps: string[];
  editableText: string;
}

export interface HistoryRecord {
  id: string;
  input: DemoInput;
  result: DemoResult;
  createdAt: string;
}
`;
}

function generatedExamples(context) {
  const productContext = buildProductContextLiteral(context);
  return `import { DemoInput, ProductContext } from "../types";

export const productContext: ProductContext = ${productContext};

export const exampleInput: DemoInput = {
  idea: productContext.goal,
  audience: productContext.targetUsers.join("、"),
  constraints: productContext.constraints.join("；")
};
`;
}

function generatedAiService() {
  return `import { DemoInput, DemoResult, ProductContext } from "../types";

function keywordScore(input: DemoInput) {
  const text = [input.idea, input.audience, input.constraints].join(" ");
  const keywords = ["AI", "Agent", "生成", "保存", "历史", "流程", "Demo", "PRD"].filter((keyword) =>
    text.toLowerCase().includes(keyword.toLowerCase())
  );

  return {
    keywords,
    complexity: Math.min(5, Math.max(1, Math.ceil(text.length / 80)))
  };
}

export async function mockGenerate(input: DemoInput, context: ProductContext): Promise<DemoResult> {
  const signal = keywordScore(input);
  const audience = input.audience.trim() || context.targetUsers[0] || "早期用户";
  const focus = input.idea.trim() || context.goal;
  const hasStorage = /保存|历史|记忆|localStorage/i.test(input.constraints + context.constraints.join(" "));

  return {
    title: context.productName + " MVP Demo",
    summary: \`为\${audience}验证「\${focus.slice(0, 80)}」的最小闭环。当前 mock 识别到 \${signal.keywords.length || 1} 个关键线索，复杂度 \${signal.complexity}/5。\`,
    flow: [
      "填写核心需求与限制",
      "查看系统拆解出的最小流程",
      "生成可编辑结果",
      hasStorage ? "保存到本地历史并支持重新载入" : "复制结果进入下一轮迭代"
    ],
    features: [
      ...context.mvpFeatures.slice(0, 4),
      signal.keywords.includes("AI") || signal.keywords.includes("Agent") ? "Mock AI 生成结果" : "规则化结果生成",
      hasStorage ? "localStorage 历史记录" : "单次结果预览"
    ].filter(Boolean),
    risks: [
      "PRD 字段不完整时，Demo 只能验证核心流程。",
      signal.complexity >= 4 ? "输入范围较大，建议继续收敛 MVP。" : "当前范围适合先做展示 Demo。"
    ],
    nextSteps: [
      "用 1 个真实用户场景走通页面。",
      "替换 mockGenerate 为真实模型或后端代理。",
      "根据演示反馈补齐非 MVP 能力。"
    ],
    editableText: [
      "# 生成结果",
      "",
      \`目标用户：\${audience}\`,
      \`核心目标：\${focus}\`,
      "",
      "## 建议 Demo 闭环",
      "- 输入需求",
      "- 生成结果",
      "- 编辑结果",
      "- 保存历史",
      "",
      "## 下一步",
      "- 接入真实 API 时，不要在前端写入 API Key。"
    ].join("\\n")
  };
}

export async function realGenerate(input: DemoInput, context: ProductContext): Promise<DemoResult> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_DEMO_API_BASE_URL || process.env.VITE_API_BASE_URL;

  if (!apiBaseUrl) {
    throw new Error("真实 API 未配置。请通过环境变量配置 API Base URL，并在服务端代理中保存 API Key。");
  }

  const response = await fetch(apiBaseUrl + "/generate-demo-result", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ input, context })
  });

  if (!response.ok) {
    throw new Error("真实 API 调用失败: " + response.status);
  }

  return response.json() as Promise<DemoResult>;
}

export async function generateResult(input: DemoInput, context: ProductContext): Promise<DemoResult> {
  const mockMode = process.env.NEXT_PUBLIC_DEMO_MOCK_MODE ?? process.env.VITE_API_MOCK_MODE ?? "true";

  if (mockMode !== "false") {
    return mockGenerate(input, context);
  }

  try {
    return await realGenerate(input, context);
  } catch {
    return mockGenerate(input, context);
  }
}
`;
}

function generatedStorageService() {
  return `import { HistoryRecord } from "../types";

const STORAGE_KEY = "demo-builder.history.v1";

export function loadHistory(): HistoryRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: HistoryRecord[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 20)));
}

export function addHistory(record: HistoryRecord) {
  const records = [record, ...loadHistory().filter((item) => item.id !== record.id)];
  saveHistory(records);
  return records;
}

export function deleteHistory(id: string) {
  const records = loadHistory().filter((item) => item.id !== id);
  saveHistory(records);
  return records;
}
`;
}

function generatedInputPanel() {
  return `import { DemoInput, DemoStatus } from "../types";

interface InputPanelProps {
  input: DemoInput;
  status: DemoStatus;
  onChange: (input: DemoInput) => void;
  onGenerate: () => void;
  onUseExample: () => void;
  onReset: () => void;
}

export default function InputPanel({ input, status, onChange, onGenerate, onUseExample, onReset }: InputPanelProps) {
  return (
    <section className="demo-card">
      <div className="demo-card-header">
        <h2>输入</h2>
        <span>{status === "idle" ? "待输入" : status === "processing" ? "处理中" : status === "generated" ? "已生成" : "错误"}</span>
      </div>
      <label>
        核心想法
        <textarea value={input.idea} onChange={(event) => onChange({ ...input, idea: event.target.value })} rows={5} />
      </label>
      <label>
        目标用户
        <input value={input.audience} onChange={(event) => onChange({ ...input, audience: event.target.value })} />
      </label>
      <label>
        限制条件
        <textarea value={input.constraints} onChange={(event) => onChange({ ...input, constraints: event.target.value })} rows={3} />
      </label>
      <div className="demo-actions">
        <button onClick={onGenerate} disabled={status === "processing"}>生成结果</button>
        <button type="button" onClick={onUseExample}>示例数据</button>
        <button type="button" onClick={onReset}>清空/重置</button>
      </div>
    </section>
  );
}
`;
}

function generatedFlowPanel() {
  return `import { ProductContext } from "../types";

interface FlowPanelProps {
  context: ProductContext;
}

export default function FlowPanel({ context }: FlowPanelProps) {
  return (
    <section className="demo-card">
      <div className="demo-card-header">
        <h2>核心流程</h2>
        <span>{context.userFlow.length} steps</span>
      </div>
      <ol className="demo-flow">
        {context.userFlow.map((step, index) => (
          <li key={step + index}>
            <strong>{String(index + 1).padStart(2, "0")}</strong>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
`;
}

function generatedResultPanel() {
  return `import { DemoResult } from "../types";

interface ResultPanelProps {
  result: DemoResult | null;
  editableText: string;
  onEditableTextChange: (value: string) => void;
}

export default function ResultPanel({ result, editableText, onEditableTextChange }: ResultPanelProps) {
  return (
    <section className="demo-card result-card">
      <div className="demo-card-header">
        <h2>结果</h2>
        <span>{result ? "可编辑" : "等待生成"}</span>
      </div>
      {result ? (
        <>
          <h3>{result.title}</h3>
          <p>{result.summary}</p>
          <div className="result-grid">
            <div>
              <h4>功能</h4>
              <ul>{result.features.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
              <h4>风险</h4>
              <ul>{result.risks.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
          <label>
            可编辑结果
            <textarea value={editableText} onChange={(event) => onEditableTextChange(event.target.value)} rows={12} />
          </label>
        </>
      ) : (
        <p>输入一个场景后生成第一版 Demo 输出。</p>
      )}
    </section>
  );
}
`;
}

function generatedHistoryPanel() {
  return `import { HistoryRecord } from "../types";

interface HistoryPanelProps {
  records: HistoryRecord[];
  onLoad: (record: HistoryRecord) => void;
  onDelete: (id: string) => void;
}

export default function HistoryPanel({ records, onLoad, onDelete }: HistoryPanelProps) {
  return (
    <section className="demo-card">
      <div className="demo-card-header">
        <h2>历史记录</h2>
        <span>{records.length}</span>
      </div>
      <div className="history-list">
        {records.length === 0 ? <p>暂无历史记录。</p> : null}
        {records.map((record) => (
          <article key={record.id} className="history-item">
            <strong>{record.result.title}</strong>
            <small>{new Date(record.createdAt).toLocaleString()}</small>
            <div className="demo-actions">
              <button type="button" onClick={() => onLoad(record)}>载入</button>
              <button type="button" onClick={() => onDelete(record.id)}>删除</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
`;
}

function generatedApp() {
  return `"use client";

import { useEffect, useState } from "react";
import InputPanel from "./components/InputPanel";
import FlowPanel from "./components/FlowPanel";
import ResultPanel from "./components/ResultPanel";
import HistoryPanel from "./components/HistoryPanel";
import { exampleInput, productContext } from "./data/examples";
import { generateResult } from "./services/ai";
import { addHistory, deleteHistory, loadHistory, saveHistory } from "./services/storage";
import { DemoInput, DemoResult, DemoStatus, HistoryRecord } from "./types";

const emptyInput: DemoInput = {
  idea: "",
  audience: "",
  constraints: ""
};

export default function DemoBuilderApp() {
  const [input, setInput] = useState<DemoInput>(emptyInput);
  const [result, setResult] = useState<DemoResult | null>(null);
  const [editableText, setEditableText] = useState("");
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [status, setStatus] = useState<DemoStatus>("idle");
  const [message, setMessage] = useState("等待输入");

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const handleGenerate = async () => {
    if (!input.idea.trim()) {
      setStatus("error");
      setMessage("请先填写核心想法。");
      return;
    }

    setStatus("processing");
    setMessage("正在生成 mock 结果...");

    try {
      const generated = await generateResult(input, productContext);
      const record: HistoryRecord = {
        id: crypto.randomUUID(),
        input,
        result: generated,
        createdAt: new Date().toISOString()
      };

      setResult(generated);
      setEditableText(generated.editableText);
      setHistory(addHistory(record));
      setStatus("generated");
      setMessage("结果已生成并保存到本地历史。");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "生成失败，请重试。");
    }
  };

  const handleReset = () => {
    setInput(emptyInput);
    setResult(null);
    setEditableText("");
    setStatus("idle");
    setMessage("已重置。");
  };

  const handleLoadHistory = (record: HistoryRecord) => {
    setInput(record.input);
    setResult(record.result);
    setEditableText(record.result.editableText);
    setStatus("generated");
    setMessage("已载入历史记录。");
  };

  const handleDeleteHistory = (id: string) => {
    const nextHistory = deleteHistory(id);
    setHistory(nextHistory);
    setMessage("历史记录已删除。");
  };

  const handleEditableTextChange = (value: string) => {
    setEditableText(value);
    if (result) {
      const nextResult = { ...result, editableText: value };
      setResult(nextResult);
      const nextHistory = history.map((record, index) => (index === 0 ? { ...record, result: nextResult } : record));
      setHistory(nextHistory);
      saveHistory(nextHistory);
    }
  };

  return (
    <main className="demo-builder-page">
      <style>{css}</style>
      <header className="demo-hero">
        <div>
          <span>Demo Builder Multi-Agent Output</span>
          <h1>{productContext.productName}</h1>
          <p>{productContext.goal}</p>
        </div>
        <strong>{message}</strong>
      </header>
      <div className="demo-layout">
        <div className="demo-left">
          <InputPanel
            input={input}
            status={status}
            onChange={setInput}
            onGenerate={handleGenerate}
            onUseExample={() => setInput(exampleInput)}
            onReset={handleReset}
          />
          <FlowPanel context={productContext} />
        </div>
        <ResultPanel result={result} editableText={editableText} onEditableTextChange={handleEditableTextChange} />
        <HistoryPanel records={history} onLoad={handleLoadHistory} onDelete={handleDeleteHistory} />
      </div>
    </main>
  );
}

const css = \`
.demo-builder-page {
  min-height: 100vh;
  padding: 24px;
  background: #f7f8f3;
  color: #1d2320;
}
.demo-hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: flex-start;
  margin-bottom: 20px;
}
.demo-hero span {
  color: #116466;
  font-size: 13px;
  font-weight: 700;
}
.demo-hero h1 {
  margin: 8px 0;
  font-size: 34px;
}
.demo-hero p {
  max-width: 760px;
  color: #53615b;
  line-height: 1.6;
}
.demo-hero strong {
  min-width: 180px;
  border: 1px solid #cfd9d2;
  border-radius: 8px;
  padding: 12px;
  background: #ffffff;
}
.demo-layout {
  display: grid;
  grid-template-columns: minmax(280px, 0.9fr) minmax(360px, 1.2fr) minmax(240px, 0.8fr);
  gap: 16px;
  align-items: start;
}
.demo-left {
  display: grid;
  gap: 16px;
}
.demo-card {
  border: 1px solid #cfd9d2;
  border-radius: 8px;
  background: #ffffff;
  padding: 16px;
  display: grid;
  gap: 14px;
}
.demo-card-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}
.demo-card-header h2 {
  font-size: 18px;
}
.demo-card-header span {
  color: #116466;
  font-size: 13px;
}
.demo-card label {
  display: grid;
  gap: 6px;
  color: #53615b;
  font-size: 14px;
}
.demo-card input,
.demo-card textarea {
  width: 100%;
  border: 1px solid #cfd9d2;
  border-radius: 8px;
  padding: 10px;
  color: #1d2320;
  background: #fbfcfa;
}
.demo-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.demo-actions button {
  border: 1px solid #116466;
  border-radius: 8px;
  padding: 9px 12px;
  background: #116466;
  color: #ffffff;
}
.demo-actions button + button {
  background: #ffffff;
  color: #116466;
}
.demo-flow {
  display: grid;
  gap: 10px;
  padding-left: 0;
  list-style: none;
}
.demo-flow li {
  display: grid;
  grid-template-columns: 40px 1fr;
  gap: 10px;
  align-items: start;
}
.demo-flow strong {
  color: #116466;
}
.result-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.history-list {
  display: grid;
  gap: 10px;
}
.history-item {
  border-top: 1px solid #edf1ee;
  padding-top: 10px;
  display: grid;
  gap: 8px;
}
.history-item small {
  color: #6a756f;
}
@media (max-width: 1020px) {
  .demo-layout,
  .demo-hero,
  .result-grid {
    grid-template-columns: 1fr;
    display: grid;
  }
}
\`;
`;
}

function generatedNextPage() {
  return `import DemoBuilderApp from "@/demo-builder/App";

export default function DemoBuilderPage() {
  return <DemoBuilderApp />;
}
`;
}

function generatedViteMain() {
  return `import React from "react";
import ReactDOM from "react-dom/client";
import DemoBuilderApp from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <DemoBuilderApp />
  </React.StrictMode>
);
`;
}

function generateDemoCode(rootDir, context, stack, changes) {
  if (stack.stack === "next") {
    writeFile(rootDir, "src/app/demo-builder/page.tsx", generatedNextPage(), changes);
    writeFile(rootDir, "src/demo-builder/App.tsx", generatedApp(), changes);
    writeFile(rootDir, "src/demo-builder/types.ts", generatedTypes(), changes);
    writeFile(rootDir, "src/demo-builder/data/examples.ts", generatedExamples(context), changes);
    writeFile(rootDir, "src/demo-builder/services/ai.ts", generatedAiService(), changes);
    writeFile(rootDir, "src/demo-builder/services/storage.ts", generatedStorageService(), changes);
    writeFile(rootDir, "src/demo-builder/components/InputPanel.tsx", generatedInputPanel(), changes);
    writeFile(rootDir, "src/demo-builder/components/FlowPanel.tsx", generatedFlowPanel(), changes);
    writeFile(rootDir, "src/demo-builder/components/ResultPanel.tsx", generatedResultPanel(), changes);
    writeFile(rootDir, "src/demo-builder/components/HistoryPanel.tsx", generatedHistoryPanel(), changes);
    return "/demo-builder";
  }

  writeFile(rootDir, "src/main.tsx", generatedViteMain(), changes);
  writeFile(rootDir, "src/App.tsx", generatedApp(), changes);
  writeFile(rootDir, "src/types.ts", generatedTypes(), changes);
  writeFile(rootDir, "src/data/examples.ts", generatedExamples(context), changes);
  writeFile(rootDir, "src/services/ai.ts", generatedAiService(), changes);
  writeFile(rootDir, "src/services/storage.ts", generatedStorageService(), changes);
  writeFile(rootDir, "src/components/InputPanel.tsx", generatedInputPanel(), changes);
  writeFile(rootDir, "src/components/FlowPanel.tsx", generatedFlowPanel(), changes);
  writeFile(rootDir, "src/components/ResultPanel.tsx", generatedResultPanel(), changes);
  writeFile(rootDir, "src/components/HistoryPanel.tsx", generatedHistoryPanel(), changes);
  return "/";
}

function runCommand(command, rootDir) {
  try {
    execSync(command, {
      cwd: rootDir,
      stdio: "pipe",
      encoding: "utf8"
    });

    return { ok: true, error: "" };
  } catch (error) {
    return {
      ok: false,
      error: [error.stdout, error.stderr, error.message].filter(Boolean).join("\n")
    };
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();

  if (args.help) {
    console.log(usage());
    return;
  }

  const runId = timestamp();
  const runDirRelative = path.join(".demo-builder", "runs", runId);
  const runDir = path.join(rootDir, runDirRelative);
  const changes = [];

  fs.mkdirSync(runDir, { recursive: true });

  const source = readPrdSource(rootDir, args.prd);
  const context = buildPrdContext(source, rootDir);
  const initialStack = detectProjectStack(rootDir);
  const initChanges = initialStack.hasFrontend ? [] : ensureViteReactProject(rootDir);
  for (const file of initChanges) {
    changes.push({ path: file, action: "created" });
  }
  const stack = detectProjectStack(rootDir);
  const demoPath = generateDemoCode(rootDir, context, stack, changes);
  const dataSchema = buildDataSchema(context);

  writeFile(rootDir, path.join(runDirRelative, "prd_context.json"), `${JSON.stringify(context, null, 2)}\n`, changes);
  writeFile(rootDir, path.join(runDirRelative, "prd_validation_report.md"), renderValidationReport(context), changes);
  writeFile(rootDir, path.join(runDirRelative, "demo_plan.md"), renderDemoPlan(context, stack), changes);
  writeFile(rootDir, path.join(runDirRelative, "ux_flow.md"), renderUxFlow(context), changes);
  writeFile(rootDir, path.join(runDirRelative, "data_schema.json"), `${JSON.stringify(dataSchema, null, 2)}\n`, changes);

  const install = runCommand("npm install", rootDir);
  const build = install.ok ? runCommand("npm run build", rootDir) : { ok: false, error: "Skipped because npm install failed." };

  const meta = {
    inputPrdPath: source.relativePath,
    runId,
    runDir: runDirRelative,
    startedAt: context.extractedAt,
    finishedAt: new Date().toISOString(),
    agents: PIPELINE,
    stack: stack.stack,
    demoPath,
    generatedFiles: changes.map((change) => change.path),
    codeFiles: changes.filter((change) => change.path.startsWith("src/")).map((change) => change.path),
    install,
    build,
    prdPath: source.relativePath
  };

  writeFile(rootDir, path.join(runDirRelative, "verification_report.md"), renderVerificationReport({ ...meta, changes }), changes);
  writeFile(rootDir, path.join(runDirRelative, "handoff.md"), renderHandoff(context, stack, demoPath), changes);

  const fileChanges = {
    version: "0.1.0",
    run_id: runId,
    changes: toChangeManifest([
      ...changes,
      {
        path: path.join(runDirRelative, "file_changes.json"),
        action: fs.existsSync(path.join(rootDir, runDirRelative, "file_changes.json")) ? "updated" : "created"
      }
    ]),
    blocked_changes: [],
    notes: [],
    ...meta,
    buildSuccess: build.ok,
    errors: [install.error, build.error].filter(Boolean),
    fileChanges: changes
  };
  writeFile(rootDir, path.join(runDirRelative, "file_changes.json"), `${JSON.stringify(fileChanges, null, 2)}\n`, changes);

  console.log(JSON.stringify({ runDir: runDirRelative, demoPath, buildSuccess: build.ok }, null, 2));

  if (!install.ok || !build.ok) {
    process.exitCode = 1;
  }
}

main();
