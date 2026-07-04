import { AgentStepOutput, ConstraintSuggestion, Project, ProjectStep, StepId, StepInputField } from "@/lib/types";
import { getStepInputFields } from "@/lib/stepInputs";
import { createAgentRegistry, createStepAgent } from "@/lib/agentSystem";

type StepFieldMap = Record<Exclude<StepId, "final-prd">, string[]>;

const STEP_OUTPUT_FIELDS: StepFieldMap = {
  "problem-discovery": [
    "问题一句话描述",
    "目标用户",
    "用户场景",
    "当前痛点",
    "需求真实性判断",
    "可验证方式",
    "风险点",
    "后续扩展空间",
    "本步骤记忆"
  ],
  "problem-definition": [
    "精准问题定义",
    "用户画像",
    "使用场景",
    "输入 / 输出",
    "核心任务路径",
    "非目标范围",
    "成功标准",
    "后续扩展空间",
    "本步骤记忆"
  ],
  "solution-design": [
    "方案概述",
    "核心功能",
    "AI 能力拆解",
    "非 AI 功能拆解",
    "技术路径",
    "页面结构",
    "数据流",
    "风险点",
    "后续扩展空间",
    "本步骤记忆"
  ],
  "mvp-design": [
    "MVP 范围",
    "必做功能",
    "暂不做功能",
    "用户操作流程",
    "Demo 成功标准",
    "验收标准",
    "后续扩展空间",
    "本步骤记忆"
  ],
  "build-plan": [
    "技术栈选择",
    "项目目录结构",
    "模块拆解",
    "开发步骤",
    "数据结构",
    "API 设计",
    "部署方式",
    "后续扩展空间",
    "本步骤记忆"
  ],
  "ship-iterate": [
    "展示页面方案",
    "项目介绍文案",
    "简历描述",
    "GitHub README 结构",
    "部署方案",
    "反馈收集方式",
    "版本迭代路线",
    "后续扩展空间",
    "本步骤记忆"
  ]
};

const STEP_QUESTIONS: StepFieldMap = {
  "problem-discovery": [
    "用户想解决什么问题",
    "这个问题是否真实存在",
    "目标用户是谁",
    "当前方案的痛点是什么",
    "AI 是否真的有增益"
  ],
  "problem-definition": [
    "第一版不做什么",
    "只解决哪一个最小问题",
    "输入与输出分别是什么",
    "用户完成任务的最短路径是什么",
    "是否适合先做 Demo"
  ],
  "solution-design": [
    "AI 负责哪部分",
    "哪些部分不用 AI",
    "需要什么模型、工具或 API",
    "是否需要记忆或 Agent",
    "用户如何与系统交互"
  ],
  "mvp-design": [
    "第一版只做什么",
    "哪些功能必须砍掉",
    "最短闭环是什么",
    "用户如何看到结果",
    "Demo 是否能证明价值"
  ],
  "build-plan": [
    "采用什么技术栈",
    "是否本地部署",
    "是否需要数据库",
    "是否需要登录",
    "是否依赖外部 API"
  ],
  "ship-iterate": [
    "如何部署",
    "如何展示给别人",
    "项目介绍怎么写",
    "如何放进简历",
    "后续如何收集反馈和迭代"
  ]
};

const STEP_SUMMARIES: Record<Exclude<StepId, "final-prd">, string> = {
  "problem-discovery": "先确认用户痛点是否真实，再判断 AI 是否值得介入。",
  "problem-definition": "把想法收敛成第一版最小、可验证、可演示的问题。",
  "solution-design": "把产品思路拆为 AI 能力、非 AI 能力、页面和数据流。",
  "mvp-design": "把范围继续压缩到最短闭环，确保 Demo 能展示产品价值。",
  "build-plan": "选择小白也能跟着执行的技术栈、模块和开发顺序。",
  "ship-iterate": "把 Demo 包装成能展示、能讲述、能继续迭代的项目。"
};

const STEP_SCOPE_HINTS: Record<Exclude<StepId, "final-prd">, [string, string, string]> = {
  "problem-discovery": ["只看一个目标用户", "只看一个高频场景", "只验证问题真实性"],
  "problem-definition": ["只定义一个最小问题", "只保留一个输入输出闭环", "先明确不做什么"],
  "solution-design": ["只设计一个核心能力", "只保留一个交互入口", "只用最简单技术路径"],
  "mvp-design": ["只做一个可演示闭环", "只保留必做功能", "只展示一个价值结果"],
  "build-plan": ["只选一套简单技术栈", "只做最少模块", "只依赖可控资源"],
  "ship-iterate": ["只准备一个展示页面", "只写一个项目卖点", "只规划一轮迭代"]
};

export const callLLM = async (): Promise<never> => {
  throw new Error("真实 LLM API 尚未接入。当前版本通过可扩展 Agent 系统使用 mock 输出。");
};

const trimSentence = (value: string): string => {
  const cleaned = value.replace(/\s+/g, " ").trim();
  return cleaned.length > 60 ? `${cleaned.slice(0, 60)}...` : cleaned;
};

const getFocusDirection = (project: Project, step: ProjectStep): string => {
  const stepInputText = getStepInputFields(step.id)
    .map((field) => step.stepInputs?.[field.id])
    .filter(Boolean)
    .join(" ");

  return trimSentence(stepInputText || step.userInput || step.extensionSpace || project.initialIdea || project.name || "当前产品方向");
};

const buildConstraintSuggestionsForStep = (project: Project, step: ProjectStep): ConstraintSuggestion[] => {
  if (step.id === "final-prd") {
    return [];
  }

  const [focusScope, pathScope, resourceScope] = STEP_SCOPE_HINTS[step.id];
  const focus = getFocusDirection(project, step);
  const baseTechnicalConstraint = project.globalMemory.technicalConstraints || "仅使用当前前端本地能力";

  return [
    {
      id: `${step.id}-focus-user`,
      title: focusScope,
      description: `围绕“${focus}”只保留一个最核心的用户对象或问题切口。`,
      value: `本步骤限制为：围绕“${focus}”，只服务一个最核心的目标用户，不同时覆盖多个用户群。`
    },
    {
      id: `${step.id}-focus-path`,
      title: pathScope,
      description: `围绕“${focus}”只保留一个最短任务路径，减少功能发散。`,
      value: `本步骤限制为：围绕“${focus}”，只保留一个从输入到输出的最短闭环，不展开额外分支功能。`
    },
    {
      id: `${step.id}-focus-resource`,
      title: resourceScope,
      description: "基于当前资源和技术限制，只采用最简单、最可控的实现方式。",
      value: `本步骤限制为：优先采用最简单可控的实现方式，并遵守“${baseTechnicalConstraint}”，暂不引入额外复杂依赖。`
    }
  ];
};

const pickKeywords = (text: string): string[] => {
  const normalized = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

  return Array.from(new Set(normalized)).slice(0, 8);
};

const getStepInputValue = (step: ProjectStep, fieldId: string, fallback: string): string => {
  return step.stepInputs?.[fieldId]?.trim() || fallback;
};

const getFilledStepInputs = (step: ProjectStep): string[] => {
  return getStepInputFields(step.id)
    .map((field) => {
      const value = step.stepInputs?.[field.id]?.trim();
      return value ? `${field.label}：${value}` : "";
    })
    .filter(Boolean);
};

const getSelectedAnswerProfiles = (step: ProjectStep, fieldId: string) => {
  const field = getStepInputFields(step.id).find((item) => item.id === fieldId);
  const selectedIds = step.selectedStepInputOptionIds?.[fieldId] ?? [];
  const systemProfiles =
    field?.options
      .map((optionItem, index) => ({
        id: optionItem.id,
        label: optionItem.label,
        value: optionItem.value,
        narrowHint: optionItem.narrowHint,
        priority: optionItem.priority - index
      }))
      .filter((optionItem) => selectedIds.includes(optionItem.id)) ?? [];
  const customValue = step.customStepInputValues?.[fieldId]?.trim();

  if (selectedIds.includes("custom") && customValue) {
    return [
      ...systemProfiles,
      {
        label: "自己补充",
        value: customValue,
        narrowHint: "后续问题优先遵守用户自由输入，因为它比系统选项更贴近当前项目的真实边界。",
        priority: 100
      }
    ];
  }

  return systemProfiles;
};

const getPriorityAnswerLabel = (step: ProjectStep, fieldId: string): string => {
  const answers = getSelectedAnswerProfiles(step, fieldId);
  if (answers.length === 0) {
    return "未回答";
  }

  return [...answers].sort((a, b) => b.priority - a.priority)[0].label;
};

const buildSequentialQuestionTrail = (step: ProjectStep): string[] => {
  const fields = getStepInputFields(step.id);

  return fields.map((field, index) => {
    const answerValue = step.stepInputs?.[field.id]?.trim() || "未回答";
    const previousField = fields[index - 1];
    const previousPriority = previousField ? getPriorityAnswerLabel(step, previousField.id) : "";
    const prefix = previousField ? `承接上一题“${previousField.label}”中优先级更高的「${previousPriority}」` : "起始问题";

    return `${prefix}，本题「${field.label}」的答案是：${answerValue}`;
  });
};

const buildPriorityNotes = (step: ProjectStep): string[] => {
  return getStepInputFields(step.id)
    .map((field) => {
      const answers = getSelectedAnswerProfiles(step, field.id);
      if (answers.length <= 1) {
        return "";
      }

      const priorityAnswer = [...answers].sort((a, b) => b.priority - a.priority)[0];
      const labels = answers.map((answer) => answer.label).join("、");

      return `「${field.label}」同时选择了 ${labels}，方向存在发散；当前优先采用「${priorityAnswer.label}」。`;
    })
    .filter(Boolean);
};

const joinInputEvidence = (step: ProjectStep): string => {
  const filledInputs = getFilledStepInputs(step);
  return filledInputs.length > 0 ? filledInputs.join("；") : "当前还没有填写关键问题，以下内容按初始想法生成。";
};

const buildLocalCodexPrompt = (
  project: Project,
  step: ProjectStep,
  suggestedOutput: Record<string, string | string[]>
): string => {
  return [
    `你是本地 Codex，请作为「${step.name}」阶段 Agent 协助执行。`,
    "",
    "注意：当前网页 Demo 不自动调用任何外部 API，也不自动触发模型消耗。以下内容是给本地 Codex 使用的执行提示。",
    "",
    "项目上下文：",
    `- 项目名称：${project.name}`,
    `- 初始想法：${project.initialIdea || "未填写"}`,
    `- 当前步骤：${step.name}`,
    `- 当前限制：${step.constraints || "未填写"}`,
    "",
    "当前步骤输入：",
    ...getFilledStepInputs(step).map((item) => `- ${item}`),
    "",
    "请基于以上内容完成：",
    "- 提炼当前步骤最重要的 1 个判断。",
    "- 指出 2-3 个风险或缺口。",
    "- 给出下一步最小可执行动作。",
    "- 保持输出结构化，不要扩散到未确认范围。",
    "",
    "当前网页 Agent 已生成的建议输出：",
    JSON.stringify(suggestedOutput, null, 2)
  ].join("\n");
};

const buildContextSummary = (project: Project, currentStep: ProjectStep): string => {
  const lockedSteps = project.steps.filter((step) => step.locked && step.generatedContent);
  const completedSteps = project.steps.filter((step) => step.id !== currentStep.id && step.generatedContent);
  const stepInputSummary = getStepInputFields(currentStep.id)
    .map((field) => `${field.label}：${currentStep.stepInputs?.[field.id] || "未填写"}`)
    .join("\n");
  const keywords = pickKeywords([project.name, project.initialIdea, stepInputSummary, currentStep.userInput, currentStep.constraints].join(" "));

  return [
    `项目：${project.name}`,
    `初始想法：${project.initialIdea || "未填写"}`,
    `当前步骤输入：\n${stepInputSummary || "未填写"}`,
    `当前限制：${currentStep.constraints || "未填写"}`,
    `阶段记忆：${currentStep.memory || "未填写"}`,
    `全局目标：${project.globalMemory.longTermGoal || "未填写"}`,
    `技术限制：${project.globalMemory.technicalConstraints || "未填写"}`,
    `已锁定步骤：${lockedSteps.map((step) => step.name).join("、") || "无"}`,
    `已完成步骤：${completedSteps.map((step) => step.name).join("、") || "无"}`,
    `关键词：${keywords.join(" / ") || "通用产品"}`
  ].join("\n");
};

const buildDiscoveryOutput = (project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const realProblem = getStepInputValue(step, "realProblem", "用户还没有明确真实问题，需要先从痛点和使用场景中验证。");
  const targetUser = getStepInputValue(step, "targetUser", "目标用户暂未明确，建议先选择一个最典型用户。");
  const currentPain = getStepInputValue(step, "currentPain", "当前痛点暂未明确，需要补充用户现在的替代方案。");
  const aiValue = getStepInputValue(step, "aiValue", "AI 价值暂未明确，需要判断是否真的比普通规则更有增益。");

  return {
    "问题一句话描述": `${targetUser} 在处理「${project.initialIdea || project.name}」相关任务时，主要被「${realProblem}」阻碍。`,
    "目标用户": targetUser,
    "用户场景": `用户在需要完成该任务但缺少清晰流程或专业能力时，会进入这个产品寻求引导。`,
    "当前痛点": currentPain,
    "需求真实性判断": `当前需求有验证价值。判断依据是：${realProblem}；如果 3 个目标用户都能复述类似痛点，就可以继续推进。`,
    "可验证方式": [
      "找 3 个目标用户复述当前问题，看他们是否愿意描述真实经历。",
      "让用户用现有方式完成一次任务，记录耗时、卡点和放弃点。",
      "用一个低保真 Demo 验证 AI 输出是否明显减少用户思考成本。"
    ],
    "风险点": [
      "问题可能只是用户的想法，不一定是高频真实需求。",
      "目标用户如果过宽，后续方案会变成泛用工具。",
      "AI 价值如果只停留在新鲜感，产品留存会弱。"
    ],
    "后续扩展空间": [
      "补充不同用户类型的痛点差异。",
      "加入竞品或替代方案对比。",
      "把验证方式变成页面内访谈清单。"
    ],
    "本步骤记忆": `记住：目标用户是「${targetUser}」；核心痛点是「${currentPain}」；AI 价值判断是「${aiValue}」。`
  };
};

const buildDefinitionOutput = (project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const nonGoals = getStepInputValue(step, "nonGoals", "第一版不做登录、协作、高级配置等复杂能力。");
  const minimumProblem = getStepInputValue(step, "minimumProblem", "第一版只解决一个从输入到输出的最小问题。");
  const inputOutput = getStepInputValue(step, "inputOutput", "输入为用户想法或表单，输出为结构化方案。");
  const shortestPath = getStepInputValue(step, "shortestPath", "用户输入信息后，通过生成按钮得到可编辑结果。");
  const demoFit = getStepInputValue(step, "demoFit", "适合 Demo，因为能展示从模糊想法到结构化结果的变化。");

  return {
    "精准问题定义": `${project.name} 第一版只解决：${minimumProblem}`,
    "用户画像": "对产品流程不熟、希望被引导完成判断和文档输出的新手用户。",
    "使用场景": `用户有一个模糊想法，但不知道如何定义范围、拆方案和形成 PRD。`,
    "输入 / 输出": inputOutput,
    "核心任务路径": shortestPath,
    "非目标范围": nonGoals,
    "成功标准": [
      "用户能在 10 分钟内完成一个步骤的填写和生成。",
      "最终 PRD 至少包含问题、用户、MVP、实现路径和迭代路线。",
      "用户能复制或导出结果继续使用。"
    ],
    "后续扩展空间": [
      "增加不同产品类型的问题模板。",
      "增加步骤版本历史。",
      "增加真实 LLM 生成质量优化。"
    ],
    "本步骤记忆": `记住：最小问题是「${minimumProblem}」；非目标范围是「${nonGoals}」；Demo 判断是「${demoFit}」。`
  };
};

const buildSolutionOutput = (project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const aiScope = getStepInputValue(step, "aiScope", "AI 负责结构化整理和生成初稿。");
  const nonAiScope = getStepInputValue(step, "nonAiScope", "流程导航、本地保存和导出由普通前端完成。");
  const modelTools = getStepInputValue(step, "modelTools", "首版先用 mock，后续通过 callLLM 接真实模型。");
  const knowledgeMemory = getStepInputValue(step, "knowledgeMemory", "首版保留全局记忆和阶段记忆。");
  const interaction = getStepInputValue(step, "interaction", "用户通过分步表单和 3+1 选项完成输入。");

  return {
    "方案概述": `${project.name} 用「流程引导 + AI 结构化生成」帮助用户从想法推进到 PRD。`,
    "核心功能": [
      "按产品流程拆分步骤。",
      "每个关键问题提供 3+1 输入。",
      "生成结构化阶段结果并支持锁定。",
      "整合最终 PRD 并支持复制导出。"
    ],
    "AI 能力拆解": aiScope,
    "非 AI 功能拆解": nonAiScope,
    "技术路径": modelTools,
    "页面结构": "左侧流程导航，中间步骤输入与生成结果，右侧可隐藏全局记忆，最终 PRD 页面单独汇总。",
    "数据流": `用户输入 -> stepInputs / constraints / memory -> Step Agent -> generatedContent -> finalPRD。`,
    "风险点": [
      "mock 输出质量有限，后续需要真实模型增强理解能力。",
      "如果用户不选择关键问题，生成内容仍会偏模板化。",
      "记忆字段需要控制优先级，避免后续步骤被旧结论误导。"
    ],
    "后续扩展空间": [
      "把每个 Step Agent 接入独立 prompt。",
      "加入 PRD 审稿 Agent。",
      "加入用户访谈或竞品分析 Agent。"
    ],
    "本步骤记忆": `记住：AI 负责「${aiScope}」；非 AI 负责「${nonAiScope}」；交互方式是「${interaction}」；记忆策略是「${knowledgeMemory}」。`
  };
};

const buildMvpOutput = (project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const firstVersionScope = getStepInputValue(step, "firstVersionScope", "第一版只做新建项目、步骤输入和结构化生成。");
  const cutFeatures = getStepInputValue(step, "cutFeatures", "第一版砍掉登录、数据库、团队协作和真实模型调用。");
  const shortLoop = getStepInputValue(step, "shortLoop", "用户从想法到单步结果，再到最终 PRD。");
  const visibleResult = getStepInputValue(step, "visibleResult", "结果以结构化卡片和 Markdown PRD 展示。");
  const valueProof = getStepInputValue(step, "valueProof", "证明用户不需要从空白开始写 PRD。");

  return {
    "MVP 范围": firstVersionScope,
    "必做功能": [
      "新建项目",
      "步骤输入 3+1",
      "限制范围 3+1",
      "步骤生成和锁定",
      "全局记忆",
      "最终 PRD 汇总与导出"
    ],
    "暂不做功能": cutFeatures,
    "用户操作流程": shortLoop,
    "Demo 成功标准": valueProof,
    "验收标准": [
      "用户能创建项目并完成至少一个步骤生成。",
      "刷新后数据不丢失。",
      "最终 PRD 可以复制和导出 Markdown。",
      "锁定步骤后不会被重新生成覆盖。"
    ],
    "后续扩展空间": [
      "增加多项目管理。",
      "接入真实 LLM。",
      "加入模板市场和示例项目。"
    ],
    "本步骤记忆": `记住：MVP 只做「${firstVersionScope}」；暂不做「${cutFeatures}」；展示结果是「${visibleResult}」。`
  };
};

const buildPlanOutput = (project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const techStack = getStepInputValue(step, "techStack", "Next.js + React + TypeScript。");
  const deploymentMode = getStepInputValue(step, "deploymentMode", "第一版本地运行，后续可部署到 Vercel。");
  const storageNeed = getStepInputValue(step, "storageNeed", "使用 localStorage 保存项目数据。");
  const authNeed = getStepInputValue(step, "authNeed", "第一版不做登录。");
  const externalApi = getStepInputValue(step, "externalApi", "第一版不调用外部 API，只保留 mock。");

  return {
    "技术栈选择": techStack,
    "项目目录结构": [
      "src/app：主页面",
      "src/components：页面组件",
      "src/lib：Agent、存储、PRD 和类型",
      "src/styles：全局样式"
    ],
    "模块拆解": [
      "ProjectSetup：新建项目",
      "StepEditor：步骤输入与生成",
      "MemoryPanel：全局记忆",
      "PRDPreview：最终 PRD",
      "AgentSystem：任务分发"
    ],
    "开发步骤": [
      "先跑通本地项目和 localStorage。",
      "再完善步骤输入和生成结果。",
      "最后接入真实 LLM 或部署。"
    ],
    "数据结构": `${storageNeed}；核心对象为 project、globalMemory、steps、finalPRD。`,
    "API 设计": `${externalApi}；后续真实接入时建议新增服务端 /api/generate 代理模型调用。`,
    "部署方式": `${deploymentMode}；${authNeed}`,
    "后续扩展空间": [
      "增加服务端 API。",
      "增加数据库。",
      "增加鉴权和多项目同步。"
    ],
    "本步骤记忆": `记住：技术栈是「${techStack}」；存储方式是「${storageNeed}」；外部 API 策略是「${externalApi}」。`
  };
};

const buildShipOutput = (project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const deployPlan = getStepInputValue(step, "deployPlan", "先本地演示，后续部署到 Vercel。");
  const showPlan = getStepInputValue(step, "showPlan", "展示给目标用户或面试官，突出流程闭环。");
  const projectIntro = getStepInputValue(step, "projectIntro", `${project.name} 是一个帮助小白逐步生成 PRD 的产品流程 Agent。`);
  const feedback = getStepInputValue(step, "feedback", "用简单反馈表和试用观察收集问题。");
  const iteration = getStepInputValue(step, "iteration", "下一版接入真实 LLM 并增加多项目管理。");

  return {
    "展示页面方案": `${deployPlan}；展示时从初始想法开始，演示一个步骤生成，再进入最终 PRD。`,
    "项目介绍文案": projectIntro,
    "简历描述": `设计并实现 ${project.name}，通过分步产品流程、可扩展 Agent 系统和本地持久化，帮助用户从模糊想法生成结构化 PRD。`,
    "GitHub README 结构": [
      "项目介绍",
      "适合人群",
      "核心流程",
      "本地运行",
      "Agent 系统扩展方式",
      "真实 LLM 接入方式",
      "后续计划"
    ],
    "部署方案": deployPlan,
    "反馈收集方式": feedback,
    "版本迭代路线": [
      `V1：完成本地 Demo 和 mock Agent。`,
      `V2：${iteration}`,
      "V3：支持模板、历史版本和更完整的项目管理。"
    ],
    "后续扩展空间": [
      "增加演示模式。",
      "增加作品集页面。",
      "增加真实用户反馈面板。"
    ],
    "本步骤记忆": `记住：展示策略是「${showPlan}」；介绍文案是「${projectIntro}」；反馈方式是「${feedback}」。`
  };
};

const buildSuggestedOutput = (stepId: Exclude<StepId, "final-prd">, project: Project, step: ProjectStep): Record<string, string | string[]> => {
  const outputBuilders: Record<Exclude<StepId, "final-prd">, () => Record<string, string | string[]>> = {
    "problem-discovery": () => buildDiscoveryOutput(project, step),
    "problem-definition": () => buildDefinitionOutput(project, step),
    "solution-design": () => buildSolutionOutput(project, step),
    "mvp-design": () => buildMvpOutput(project, step),
    "build-plan": () => buildPlanOutput(project, step),
    "ship-iterate": () => buildShipOutput(project, step)
  };

  return outputBuilders[stepId]();
};

const buildStepOutput = (project: Project, step: ProjectStep): AgentStepOutput => {
  const stepId = step.id as Exclude<StepId, "final-prd">;
  const contextSummary = buildContextSummary(project, step);
  const suggestedOutput = buildSuggestedOutput(stepId, project, step);
  const priorityNotes = buildPriorityNotes(step);
  const previousDecisions = project.steps
    .filter((item) => item.id !== step.id && item.generatedContent)
    .flatMap((item) => item.decisions)
    .slice(0, 3);

  return {
    summary: `${step.name}已生成。AI 已根据当前输入提炼出阶段判断：${STEP_SUMMARIES[stepId]}`,
    keyQuestions: buildSequentialQuestionTrail(step),
    analysis: [
      "AI 输入依据：",
      joinInputEvidence(step),
      priorityNotes.length > 0 ? `\n矛盾与优先级：\n${priorityNotes.join("\n")}` : "",
      "",
      "上下文摘要：",
      contextSummary,
      "",
      "AI 概括判断：",
      `当前阶段的关键不是补全所有功能，而是把“${step.name}”收敛成可验证、可保存、可进入下一步的结论。`,
      `当前限制：${step.constraints || project.globalMemory.technicalConstraints || "未设置明确限制，建议先选择一个限制范围。"}`,
      previousDecisions.length > 0 ? `前序已确认：${previousDecisions.join("；")}` : "前序尚无已确认决策。"
    ].join("\n"),
    suggestedOutput,
    risks: [
      "如果用户输入过于宽泛，步骤内容会偏向收敛范围。",
      "如果当前步骤未锁定，后续重新生成可能改变表述。",
      "mock 输出能保证结构化，但不能替代真实行业研究。"
    ],
    decisions: [
      `本阶段优先围绕“${project.initialIdea || project.name}”收敛最小价值点。`,
      priorityNotes.length > 0 ? `本阶段已处理选项冲突：${priorityNotes.join("；")}` : "本阶段没有发现需要显式处理的选项冲突。",
      `本阶段必须保留“${step.constraints || "用户当前限制"}”作为后续实现约束。`
    ],
    extensionSpace: [
      `${step.name}后续可补充更多案例、竞品或用户访谈证据。`,
      "后续接入真实 LLM 后，可替换为更细致的分角色分析。"
    ],
    nextStepHint: stepId === "ship-iterate" ? "下一步进入最终 PRD 汇总。" : `完成保存后，继续进入下一步：${getNextStepLabel(step.id)}。`,
    localCodexPrompt: buildLocalCodexPrompt(project, step, suggestedOutput),
    aiCapability: {
      mode: "local-mock",
      provider: "Local Mock Agent",
      model: "mockAgentGenerate",
      description: "当前结果由本地 mock Agent 生成，未调用外部 API。"
    }
  };
};

const getNextStepLabel = (stepId: StepId): string => {
  const order: StepId[] = [
    "problem-discovery",
    "problem-definition",
    "solution-design",
    "mvp-design",
    "build-plan",
    "ship-iterate",
    "final-prd"
  ];
  const nextId = order[order.indexOf(stepId) + 1];
  if (!nextId) {
    return "最终 PRD";
  }

  const labelMap: Record<StepId, string> = {
    "problem-discovery": "需求发现",
    "problem-definition": "问题定义",
    "solution-design": "方案设计",
    "mvp-design": "最小 Demo",
    "build-plan": "实现路径",
    "ship-iterate": "展示迭代",
    "final-prd": "最终 PRD"
  };

  return labelMap[nextId];
};

export const mockAgentGenerate = async (project: Project, step: ProjectStep): Promise<AgentStepOutput> => {
  return agentRegistry.dispatch("generate-step", { project, step });
};

export const generateStepContent = async (project: Project, step: ProjectStep): Promise<AgentStepOutput> => {
  try {
    const response = await fetch("/api/generate-step", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ project, step })
    });

    if (!response.ok) {
      return mockAgentGenerate(project, step);
    }

    const payload = (await response.json()) as { output?: AgentStepOutput };
    if (!payload.output) {
      return mockAgentGenerate(project, step);
    }

    return payload.output;
  } catch {
    return mockAgentGenerate(project, step);
  }
};

export const generateNextStepQuestion = async (
  project: Project,
  step: ProjectStep,
  targetIndex: number
): Promise<{ field: StepInputField; priorityNote: string; aiCapability: { description: string } }> => {
  const response = await fetch("/api/generate-step-question", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ project, step, targetIndex })
  });

  const responseText = await response.text();
  let payload: {
    field?: StepInputField;
    priorityNote?: string;
    aiCapability?: { description?: string };
    error?: string;
    detail?: string;
  };

  try {
    payload = responseText ? JSON.parse(responseText) : { error: "API returned an empty response." };
  } catch {
    payload = {
      error: "API returned a non-JSON response.",
      detail: responseText.slice(0, 500)
    };
  }

  if (!response.ok || !payload.field) {
    throw new Error([payload.error || "生成下一题失败。", payload.detail].filter(Boolean).join(" "));
  }

  return {
    field: payload.field,
    priorityNote: payload.priorityNote ?? "",
    aiCapability: {
      description: payload.aiCapability?.description || "下一题由 API 动态生成。"
    }
  };
};

const createProductFlowStepAgent = (stepId: Exclude<StepId, "final-prd">, name: string) =>
  createStepAgent({
    id: `${stepId}-agent`,
    name,
    stepId,
    taskTypes: ["generate-step", "suggest-constraints"],
    generateStep: async ({ project, step }) => {
      await new Promise((resolve) => window.setTimeout(resolve, 200));
      return buildStepOutput(project, step);
    },
    suggestConstraints: ({ project, step }) => buildConstraintSuggestionsForStep(project, step)
  });

const agentRegistry = createAgentRegistry([
  createProductFlowStepAgent("problem-discovery", "需求发现 Agent"),
  createProductFlowStepAgent("problem-definition", "问题定义 Agent"),
  createProductFlowStepAgent("solution-design", "方案设计 Agent"),
  createProductFlowStepAgent("mvp-design", "MVP 设计 Agent"),
  createProductFlowStepAgent("build-plan", "实现路径 Agent"),
  createProductFlowStepAgent("ship-iterate", "展示迭代 Agent")
]);

export const buildConstraintSuggestions = (project: Project, step: ProjectStep): ConstraintSuggestion[] => {
  if (step.id === "final-prd") {
    return [];
  }

  return agentRegistry.getAgentForStep(step.id).suggestConstraints({ project, step });
};
