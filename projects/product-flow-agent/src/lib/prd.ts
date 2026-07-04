import { AgentStepOutput, Project, ProjectStep } from "@/lib/types";

const renderSuggestedOutput = (content: AgentStepOutput | null): string => {
  if (!content) {
    return "未生成";
  }

  return Object.entries(content.suggestedOutput)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return `- ${key}\n${value.map((item) => `  - ${item}`).join("\n")}`;
      }

      return `- ${key}：${value}`;
    })
    .join("\n");
};

const getStepById = (project: Project, stepId: ProjectStep["id"]): ProjectStep | undefined => {
  return project.steps.find((step) => step.id === stepId);
};

export const buildPRDMarkdown = (project: Project): string => {
  const discovery = getStepById(project, "problem-discovery");
  const definition = getStepById(project, "problem-definition");
  const solution = getStepById(project, "solution-design");
  const mvp = getStepById(project, "mvp-design");
  const buildPlan = getStepById(project, "build-plan");
  const shipIterate = getStepById(project, "ship-iterate");

  return [
    `# ${project.name}`,
    "",
    "## 一句话介绍",
    `${project.initialIdea || "待补充产品介绍"}`,
    "",
    "## 背景与问题",
    renderSuggestedOutput(discovery?.generatedContent ?? null),
    "",
    "## 目标用户",
    definition?.generatedContent?.suggestedOutput["用户画像"] || discovery?.generatedContent?.suggestedOutput["目标用户"] || "未生成",
    "",
    "## 用户场景",
    discovery?.generatedContent?.suggestedOutput["用户场景"] || definition?.generatedContent?.suggestedOutput["使用场景"] || "未生成",
    "",
    "## 核心痛点",
    discovery?.generatedContent?.suggestedOutput["当前痛点"] || "未生成",
    "",
    "## 产品目标",
    project.globalMemory.longTermGoal || "未填写长期目标",
    "",
    "## 功能范围",
    renderSuggestedOutput(solution?.generatedContent ?? null),
    "",
    "## MVP 范围",
    renderSuggestedOutput(mvp?.generatedContent ?? null),
    "",
    "## 用户流程",
    mvp?.generatedContent?.suggestedOutput["用户操作流程"] || definition?.generatedContent?.suggestedOutput["核心任务路径"] || "未生成",
    "",
    "## 页面结构",
    solution?.generatedContent?.suggestedOutput["页面结构"] || "未生成",
    "",
    "## 功能清单",
    solution?.generatedContent?.suggestedOutput["核心功能"] || "未生成",
    "",
    "## AI 能力说明",
    solution?.generatedContent?.suggestedOutput["AI 能力拆解"] || "未生成",
    "",
    "## 技术实现方案",
    buildPlan?.generatedContent?.suggestedOutput["技术栈选择"] || "未生成",
    "",
    "## 数据结构",
    buildPlan?.generatedContent?.suggestedOutput["数据结构"] || "未生成",
    "",
    "## 风险与限制",
    [
      ...(discovery?.risks || []),
      ...(solution?.risks || []),
      ...(mvp?.risks || []),
      ...(buildPlan?.risks || [])
    ]
      .map((item) => `- ${item}`)
      .join("\n") || "未生成",
    "",
    "## 验收标准",
    mvp?.generatedContent?.suggestedOutput["验收标准"] || "未生成",
    "",
    "## 后续迭代路线",
    shipIterate?.generatedContent?.suggestedOutput["版本迭代路线"] || "未生成",
    "",
    "## 简历项目描述",
    shipIterate?.generatedContent?.suggestedOutput["简历描述"] || "未生成",
    "",
    "## GitHub README 草稿",
    shipIterate?.generatedContent?.suggestedOutput["GitHub README 结构"] || "未生成"
  ].join("\n");
};

export const buildPRDJson = (project: Project): string => {
  const payload = {
    productName: project.name,
    initialIdea: project.initialIdea,
    globalMemory: project.globalMemory,
    steps: project.steps.map((step) => ({
      id: step.id,
      name: step.name,
      locked: step.locked,
      status: step.status,
      generatedContent: step.generatedContent,
      memory: step.memory,
      decisions: step.decisions,
      risks: step.risks
    }))
  };

  return JSON.stringify(payload, null, 2);
};
