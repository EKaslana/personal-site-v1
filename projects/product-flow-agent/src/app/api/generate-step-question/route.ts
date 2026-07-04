import { NextResponse } from "next/server";
import { getStepInputFieldsForStep } from "@/lib/stepInputs";
import { Project, ProjectStep, StepInputField, StepInputOption } from "@/lib/types";

export const runtime = "nodejs";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";
const DEFAULT_DEEPSEEK_MODEL = "deepseek-v4-flash";

const stripCodeFence = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed.startsWith("```")) {
    return trimmed;
  }

  return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
};

const normalizeOption = (value: unknown, fieldId: string, index: number): StepInputOption | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const payload = value as Partial<StepInputOption>;
  const label = String(payload.label ?? "").trim();
  const optionValue = String(payload.value ?? "").trim();

  if (!label || !optionValue) {
    return null;
  }

  return {
    id: `${fieldId}-api-${index + 1}`,
    label,
    value: optionValue,
    priority: Number.isFinite(payload.priority) ? Number(payload.priority) : 70 - index,
    focus: String(payload.focus ?? label).trim() || label,
    narrowHint:
      String(payload.narrowHint ?? "").trim() ||
      `下一题优先围绕“${label}”继续收束，避免同时展开多个方向。`
  };
};

const normalizeQuestion = (value: unknown, targetTemplate: StepInputField): { field: StepInputField; priorityNote: string } | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const payload = value as {
    label?: unknown;
    placeholder?: unknown;
    options?: unknown;
    priorityNote?: unknown;
  };
  const label = String(payload.label ?? "").trim();
  const placeholder = String(payload.placeholder ?? "").trim();
  const rawOptions = Array.isArray(payload.options) ? payload.options : [];
  const options = rawOptions
    .map((item, index) => normalizeOption(item, targetTemplate.id, index))
    .filter((item): item is StepInputOption => Boolean(item))
    .slice(0, 3);

  if (!label || !placeholder || options.length !== 3) {
    return null;
  }

  return {
    field: {
      id: targetTemplate.id,
      label,
      placeholder,
      options
    },
    priorityNote: String(payload.priorityNote ?? "").trim()
  };
};

const getSelectedAnswerProfiles = (step: ProjectStep, field: StepInputField) => {
  const selectedIds = step.selectedStepInputOptionIds?.[field.id] ?? [];
  const systemProfiles = field.options
    .map((optionItem, index) => ({
      id: optionItem.id,
      label: optionItem.label,
      value: optionItem.value,
      priority: optionItem.priority - index,
      narrowHint: optionItem.narrowHint
    }))
    .filter((optionItem) => selectedIds.includes(optionItem.id));
  const customValue = step.customStepInputValues?.[field.id]?.trim();

  if (selectedIds.includes("custom") && customValue) {
    return [
      ...systemProfiles,
      {
        label: "自己补充",
        value: customValue,
        priority: 100,
        narrowHint: "用户自由输入优先，因为它比系统选项更贴近当前项目。"
      }
    ];
  }

  return systemProfiles;
};

const buildAnsweredInputs = (step: ProjectStep, fields: StepInputField[], targetIndex: number): string[] => {
  return fields.slice(0, targetIndex).map((field) => `${field.label}: ${step.stepInputs?.[field.id] || "未填写"}`);
};

const buildPrompt = (project: Project, step: ProjectStep, targetIndex: number): string => {
  const fields = getStepInputFieldsForStep(step);
  const previousField = fields[targetIndex - 1];
  const targetTemplate = fields[targetIndex];
  const previousAnswers = previousField ? getSelectedAnswerProfiles(step, previousField) : [];
  const priorityAnswer = previousAnswers.length > 0 ? [...previousAnswers].sort((a, b) => b.priority - a.priority)[0] : null;
  const conflictText =
    previousAnswers.length > 1
      ? `上一题存在多个方向：${previousAnswers.map((answer) => answer.label).join("、")}。必须明确优先采用“${priorityAnswer?.label}”。`
      : "上一题没有多方向冲突。";

  return [
    "你是 Product Flow Agent 的动态追问 Agent。",
    "任务：基于用户上一题答案生成下一题，下一题必须是在上一题基础上继续收束，不允许只是复述固定模板。",
    "必须只输出 JSON，不要 Markdown 代码块，不要额外解释。",
    "",
    "JSON schema:",
    JSON.stringify(
      {
        label: "string，下一题标题",
        placeholder: "string，下一题输入提示，必须体现上一题答案",
        options: [
          {
            label: "string",
            value: "string，选择该项后写入 stepInputs 的完整语义",
            focus: "string，收束方向",
            narrowHint: "string，下一轮继续收束时如何承接该选项",
            priority: "number，1-99，越高越优先"
          }
        ],
        priorityNote: "string，若上一题选项存在冲突，说明哪个优先级更高及原因"
      },
      null,
      2
    ),
    "",
    "硬性要求:",
    "- options 必须正好 3 个。",
    "- 三个选项必须针对上一题答案生成，不能使用泛化模板。",
    "- priorityNote 必须说明上一题是否存在冲突；如果存在，明确最高优先级选项。",
    "- 不要编造外部事实；只能基于项目上下文和用户答案收束。",
    "",
    "项目上下文:",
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
        targetQuestionSlot: targetTemplate ? `${targetIndex + 1}/${fields.length}: ${targetTemplate.label}` : "未知题位",
        answeredInputs: buildAnsweredInputs(step, fields, targetIndex),
        constraints: step.constraints,
        extensionSpace: step.extensionSpace
      },
      null,
      2
    ),
    "",
    "上一题答案与优先级:",
    JSON.stringify(
      {
        previousQuestion: previousField?.label,
        selectedAnswers: previousAnswers,
        priorityAnswer,
        conflict: conflictText
      },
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

  const body = (await request.json()) as { project?: Project; step?: ProjectStep; targetIndex?: number };
  if (!body.project || !body.step || typeof body.targetIndex !== "number") {
    return NextResponse.json({ error: "Missing project, step, or targetIndex." }, { status: 400 });
  }

  const fields = getStepInputFieldsForStep(body.step);
  const targetTemplate = fields[body.targetIndex];
  if (!targetTemplate || body.targetIndex <= 0) {
    return NextResponse.json({ error: "Invalid targetIndex." }, { status: 400 });
  }

  const model = process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_MODEL;
  let response: Response;
  try {
    response = await fetch(DEEPSEEK_API_URL, {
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
            content: "你是严谨的动态产品追问 Agent，只输出可解析 JSON。"
          },
          {
            role: "user",
            content: buildPrompt(body.project, body.step, body.targetIndex)
          }
        ],
        temperature: 0.35,
        stream: false
      })
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "DeepSeek API network request failed.",
        detail: error instanceof Error ? error.message : String(error)
      },
      { status: 502 }
    );
  }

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
    const normalized = normalizeQuestion(parsed, targetTemplate);
    if (!normalized) {
      return NextResponse.json({ error: "DeepSeek API returned invalid question JSON.", raw: content.slice(0, 500) }, { status: 502 });
    }

    return NextResponse.json({
      field: normalized.field,
      priorityNote: normalized.priorityNote,
      aiCapability: {
        mode: "api",
        provider: "DeepSeek",
        model,
        description: `下一题由 DeepSeek API 动态生成，模型：${model}`
      }
    });
  } catch {
    return NextResponse.json({ error: "DeepSeek API returned non-JSON content.", raw: content.slice(0, 500) }, { status: 502 });
  }
}
