import { humanReadableTitleFromText } from "./naming.js";
import { getTemplateByKind } from "./templates.js";
import type { TemplateKind } from "./types.js";

export type GeneratedEntryPayload = {
  title: string;
  summary: string;
  todos: string[];
  tags: string[];
};

type GenerateEntryOptions = {
  content: string;
  templateKind: TemplateKind;
};

function normalizeStringArray(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => String(item).trim())
    .filter(Boolean)
    .slice(0, limit);
}

function buildMockPayload({ content, templateKind }: GenerateEntryOptions): GeneratedEntryPayload {
  const template = getTemplateByKind(templateKind);
  const shortTitle = humanReadableTitleFromText(content, template.titlePrefix);
  return {
    title: `${template.titlePrefix}：${shortTitle}`.slice(0, 32),
    summary: `${shortTitle}。这条记录已按「${template.label}」模板整理，后续可以继续补充细节和行动项。`,
    todos: ["补充更完整背景", "确认下一步动作", "回看是否需要转成长线主题"],
    tags: Array.from(new Set([...template.suggestedTags, template.label])).slice(0, 5)
  };
}

export async function generateStructuredEntry(
  options: GenerateEntryOptions
): Promise<GeneratedEntryPayload> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return buildMockPayload(options);
  }

  const template = getTemplateByKind(options.templateKind);
  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "你是一个中文工作记录整理助手。请把用户的一条记录整理成 JSON，对象必须只包含 title, summary, todos, tags。title 不超过 28 个中文字符，summary 2 到 4 句，todos 1 到 4 条，tags 2 到 5 条。不要输出 markdown，不要输出额外字段。"
        },
        {
          role: "user",
          content: `模板：${template.label}\n推荐标签：${template.suggestedTags.join("、")}\n原始记录：\n${options.content}`
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`LLM request failed with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("LLM returned empty content");
  }

  const parsed = JSON.parse(content) as Partial<GeneratedEntryPayload>;
  const title =
    typeof parsed.title === "string" && parsed.title.trim()
      ? parsed.title.trim().slice(0, 32)
      : `${template.titlePrefix}：${humanReadableTitleFromText(options.content, template.titlePrefix)}`.slice(0, 32);
  const summary =
    typeof parsed.summary === "string" && parsed.summary.trim()
      ? parsed.summary.trim()
      : buildMockPayload(options).summary;

  return {
    title,
    summary,
    todos: normalizeStringArray(parsed.todos, 4).length
      ? normalizeStringArray(parsed.todos, 4)
      : buildMockPayload(options).todos,
    tags: normalizeStringArray(parsed.tags, 5).length
      ? normalizeStringArray(parsed.tags, 5)
      : buildMockPayload(options).tags
  };
}
