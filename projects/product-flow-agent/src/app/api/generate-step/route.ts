import { NextResponse } from "next/server";
import { getStepInputFields } from "@/lib/stepInputs";
import { AgentStepOutput, Project, ProjectStep } from "@/lib/types";

export const runtime = "nodejs";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEFAULT_DEEPSEEK_MODEL = "deepseek-v4-flash";

const REQUIRED_OUTPUT_KEYS: Array<keyof AgentStepOutput> = [
  "summary",
  "keyQuestions",
  "analysis",
  "suggestedOutput",
  "risks",
  "decisions",
  "extensionSpace",
  "nextStepHint",
  "localCodexPrompt"
];

const stripCodeFence = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed.startsWith("```")) {
    return trimmed;
  }

  return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
};

const normalizeStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }

  if (typeof value === "string" && value.trim()) {
    return [value];
  }

  return [];
};

const normalizeSuggestedOutput = (value: unknown): Record<string, string | string[]> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, Array.isArray(item) ? item.map((entry) => String(entry)) : String(item ?? "")])
  );
};

const normalizeAgentOutput = (value: unknown): AgentStepOutput | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const payload = value as Partial<AgentStepOutput>;
  const hasAnyRequiredKey = REQUIRED_OUTPUT_KEYS.some((key) => key in payload);
  if (!hasAnyRequiredKey) {
    return null;
  }

  return {
    summary: String(payload.summary ?? ""),
    keyQuestions: normalizeStringArray(payload.keyQuestions),
    analysis: String(payload.analysis ?? ""),
    suggestedOutput: normalizeSuggestedOutput(payload.suggestedOutput),
    risks: normalizeStringArray(payload.risks),
    decisions: normalizeStringArray(payload.decisions),
    extensionSpace: normalizeStringArray(payload.extensionSpace),
    nextStepHint: String(payload.nextStepHint ?? ""),
    localCodexPrompt: String(payload.localCodexPrompt ?? ""),
    aiCapability: {
      mode: "api",
      provider: "DeepSeek",
      model: process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_MODEL,
      description: `实际接入 DeepSeek API，模型：${process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_MODEL}`
    }
  };
};

const buildStepInputSummary = (step: ProjectStep): string => {
  return getStepInputFields(step.id)
    .map((field) => `${field.label}: ${step.stepInputs?.[field.id] || "未填写"}`)
    .join("\n");
};

const buildPrompt = (project: Project, step: ProjectStep): string => {
  return [
    "你是 Product Flow Agent 中的产品流程 Step Agent。",
    "请根据用户当前项目、步骤输入、限制范围、全局记忆和前序步骤，生成一个面向小白的结构化 PRD 阶段结果。",
    "",
    "必须只输出 JSON，不要输出 Markdown 代码块，不要输出额外解释。",
    "",
    "JSON schema:",
    JSON.stringify(
      {
        summary: "string",
        keyQuestions: ["string"],
        analysis: "string",
        suggestedOutput: {
          "字段名": "string 或 string[]"
        },
        risks: ["string"],
        decisions: ["string"],
        extensionSpace: ["string"],
        nextStepHint: "string",
        localCodexPrompt: "string"
      },
      null,
      2
    ),
    "",
    "生成要求:",
    "- summary 必须体现 AI 对当前阶段的概括判断。",
    "- suggestedOutput 必须使用中文字段名，且字段要贴合当前步骤。",
    "- risks 必须指出当前阶段最值得警惕的风险。",
    "- decisions 必须提炼已经能确认的产品决策。",
    "- localCodexPrompt 必须是可交给本地 Codex 继续执行的中文任务提示。",
    "- 不要编造外部调研事实；没有证据时明确写验证方式。",
    "",
    "项目:",
    JSON.stringify(
      {
        name: project.name,
        initialIdea: project.initialIdea,
        globalMemory: project.globalMemory
      },
      null,
      2
    ),
    "",
    "当前步骤:",
    JSON.stringify(
      {
        id: step.id,
        name: step.name,
        description: step.description,
        constraints: step.constraints,
        extensionSpace: step.extensionSpace,
        memory: step.memory,
        stepInputs: buildStepInputSummary(step)
      },
      null,
      2
    ),
    "",
    "前序已生成步骤:",
    JSON.stringify(
      project.steps
        .filter((item) => item.id !== step.id && item.generatedContent)
        .map((item) => ({
          id: item.id,
          name: item.name,
          locked: item.locked,
          decisions: item.decisions,
          risks: item.risks,
          memory: item.memory,
          generatedContent: item.generatedContent?.suggestedOutput
        })),
      null,
      2
    )
  ].join("\n");
};

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "DEEPSEEK_API_KEY is not configured." }, { status: 500 });
  }

  const body = (await request.json()) as { project?: Project; step?: ProjectStep };
  if (!body.project || !body.step) {
    return NextResponse.json({ error: "Missing project or step." }, { status: 400 });
  }

  const model = process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_MODEL;
  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: "你是严谨的产品经理 Agent，只输出可解析 JSON。"
        },
        {
          role: "user",
          content: buildPrompt(body.project, body.step)
        }
      ],
      temperature: 0.3,
      stream: false
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    return NextResponse.json(
      {
        error: "DeepSeek API request failed.",
        status: response.status,
        detail: errorText.slice(0, 500)
      },
      { status: 502 }
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return NextResponse.json({ error: "DeepSeek API returned empty content." }, { status: 502 });
  }

  try {
    const parsed = JSON.parse(stripCodeFence(content));
    const normalizedOutput = normalizeAgentOutput(parsed);
    if (!normalizedOutput) {
      return NextResponse.json({ error: "DeepSeek API returned invalid Agent output." }, { status: 502 });
    }

    return NextResponse.json({
      output: {
        ...normalizedOutput,
        aiCapability: {
          mode: "api",
          provider: "DeepSeek",
          model,
          description: `实际接入 DeepSeek API，模型：${model}`
        }
      }
    });
  } catch {
    return NextResponse.json({ error: "DeepSeek API returned non-JSON content.", raw: content.slice(0, 500) }, { status: 502 });
  }
}
