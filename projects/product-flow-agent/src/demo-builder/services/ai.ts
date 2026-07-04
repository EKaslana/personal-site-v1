import { DemoInput, DemoResult, ProductContext } from "../types";

function keywordScore(input: DemoInput) {
  const text = [input.idea, input.audience, input.constraints, input.boundaryOptionId, input.customBoundary].join(" ");
  const keywords = ["AI", "Agent", "生成", "保存", "历史", "流程", "Demo", "PRD"].filter((keyword) =>
    text.toLowerCase().includes(keyword.toLowerCase())
  );

  return {
    keywords,
    complexity: Math.min(5, Math.max(1, Math.ceil(text.length / 80)))
  };
}

function boundaryText(input: DemoInput) {
  if (input.boundaryOptionId === "custom") {
    return input.customBoundary?.trim() || "自定义边界未填写，建议先写清楚本次只做什么、不做什么。";
  }

  const labels: Record<string, string> = {
    "video-storyboard": "只做文本到 15 秒分镜方案，不做真实视频渲染。",
    "video-asset-plan": "只做镜头、素材、字幕和配乐规划，不做完整视频平台。",
    "video-showcase": "优先完成可录屏展示的作品集版本。",
    "single-agent": "只保留一个 Agent 的输入、分析和输出闭环。",
    "workflow-agent": "展示 3 步流程编排，但每步先用 mock 跑通。",
    "knowledge-lite": "只支持轻量文本或示例数据，不做完整知识库。",
    "mvp-loop": "只做输入、生成、编辑、保存这一条核心路径。",
    "portfolio-demo": "优先作品集展示效果，不扩展复杂后台。",
    "validation-demo": "围绕一个目标用户和一个真实场景做需求验证。"
  };

  return labels[input.boundaryOptionId || ""] || "未选择边界，建议先从 3+1 选项中确定 MVP 范围。";
}

export async function mockGenerate(input: DemoInput, context: ProductContext): Promise<DemoResult> {
  const signal = keywordScore(input);
  const audience = input.audience.trim() || context.targetUsers[0] || "早期用户";
  const focus = input.idea.trim() || context.goal;
  const hasStorage = /保存|历史|记忆|localStorage/i.test(input.constraints + context.constraints.join(" "));
  const boundary = boundaryText(input);

  return {
    title: context.productName + " MVP Demo",
    summary: `为${audience}验证「${focus.slice(0, 80)}」的最小闭环。产品边界：${boundary} 当前 mock 识别到 ${signal.keywords.length || 1} 个关键线索，复杂度 ${signal.complexity}/5。`,
    flow: [
      "填写核心需求与限制",
      "选择 3+1 产品边界",
      "查看系统拆解出的最小流程",
      "生成可编辑结果",
      hasStorage ? "保存到本地历史并支持重新载入" : "复制结果进入下一轮迭代"
    ],
    features: [
      "3+1 产品边界选择",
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
      `目标用户：${audience}`,
      `核心目标：${focus}`,
      `产品边界：${boundary}`,
      "",
      "## 建议 Demo 闭环",
      "- 输入需求",
      "- 生成结果",
      "- 编辑结果",
      "- 保存历史",
      "",
      "## 下一步",
      "- 接入真实 API 时，不要在前端写入 API Key。"
    ].join("\n")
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
