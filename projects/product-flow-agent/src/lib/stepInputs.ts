import { StepId, StepInputField, StepInputOption } from "@/lib/types";
import type { ProjectStep } from "@/lib/types";

const option = (
  id: string,
  label: string,
  value: string,
  priority = 50,
  focus = label,
  narrowHint = `下一题优先围绕“${label}”继续收束，避免同时展开多个方向。`
): StepInputOption => ({
  id,
  label,
  value,
  priority,
  focus,
  narrowHint
});

export const STEP_INPUT_FIELDS: Record<Exclude<StepId, "final-prd">, StepInputField[]> = {
  "problem-discovery": [
    {
      id: "realProblem",
      label: "真实问题",
      placeholder: "用户真正想解决的问题是什么？",
      options: [
        option("efficiency", "效率太低", "用户完成当前任务耗时太长，需要减少重复操作和等待时间。"),
        option("quality", "结果不稳定", "用户现在得到的结果质量不稳定，需要更可控、更一致的输出。"),
        option("threshold", "门槛太高", "用户缺少专业技能或工具经验，需要降低上手和完成任务的门槛。")
      ]
    },
    {
      id: "targetUser",
      label: "目标用户",
      placeholder: "谁最需要这个产品？请尽量具体到人群。",
      options: [
        option("beginner", "新手用户", "目标用户是没有专业经验、需要被流程引导的新手。"),
        option("creator", "内容创作者", "目标用户是需要高频产出内容、重视效率和结果展示的创作者。"),
        option("small-team", "小团队", "目标用户是资源有限、希望用轻量工具完成工作的个人或小团队。")
      ]
    },
    {
      id: "currentPain",
      label: "现有痛点",
      placeholder: "用户现在怎么解决？现有方式哪里麻烦、低效或不满意？",
      options: [
        option("manual", "手动流程重", "用户现在主要靠手动操作，步骤多、耗时长，容易中途放弃。"),
        option("tool-switch", "工具切换多", "用户需要在多个工具之间来回切换，流程割裂，信息容易丢失。"),
        option("unclear", "不知道怎么做", "用户知道目标，但不知道从哪里开始，也不知道每一步该怎么判断。")
      ]
    },
    {
      id: "aiValue",
      label: "AI 是否有价值",
      placeholder: "AI 能带来什么明确增益？如果不用 AI 是否也能解决？",
      options: [
        option("generate", "自动生成", "AI 的价值在于自动生成初稿，帮助用户从空白快速进入可编辑状态。"),
        option("complete", "智能补全", "AI 的价值在于根据用户已有输入补全缺口，减少用户思考和整理成本。"),
        option("judge", "辅助判断", "AI 的价值在于帮助用户判断优先级、风险和下一步行动。")
      ]
    }
  ],
  "problem-definition": [
    {
      id: "nonGoals",
      label: "不做什么",
      placeholder: "第一版明确不做哪些功能或场景？",
      options: [
        option("no-login", "不做登录", "第一版不做登录系统，只保留本地或单用户体验。"),
        option("no-collab", "不做协作", "第一版不做多人协作、权限和团队空间。"),
        option("no-advanced", "不做高级功能", "第一版不做复杂配置、高级自动化和完整商业化功能。")
      ]
    },
    {
      id: "minimumProblem",
      label: "最小问题",
      placeholder: "第一版只解决哪一个最小、最具体的问题？",
      options: [
        option("one-output", "产出一个结果", "第一版只解决用户从输入想法到产出一个可用结果的问题。"),
        option("one-flow", "跑通一个流程", "第一版只跑通一个完整流程，不覆盖多个业务场景。"),
        option("one-user", "服务一个用户", "第一版只服务一个最典型用户，不同时兼顾多类用户。")
      ]
    },
    {
      id: "inputOutput",
      label: "输入 / 输出",
      placeholder: "用户输入什么？系统输出什么？",
      options: [
        option("text-to-doc", "文本到文档", "输入是一段文字想法，输出是一份结构化文档。"),
        option("file-to-result", "文件到结果", "输入是用户上传的文件或素材，输出是整理后的结果。"),
        option("form-to-plan", "表单到方案", "输入是分步表单，输出是一份可执行方案。")
      ]
    },
    {
      id: "shortestPath",
      label: "最短任务路径",
      placeholder: "用户从打开页面到得到结果，最短需要几步？",
      options: [
        option("three-step", "三步完成", "用户输入想法，选择限制，点击生成后得到结果。"),
        option("guided-step", "逐步引导", "用户按步骤回答关键问题，每一步保存后进入下一步。"),
        option("one-click", "一键初稿", "用户输入初始方向后先生成初稿，再逐步编辑。")
      ]
    },
    {
      id: "demoFit",
      label: "是否适合 Demo",
      placeholder: "这个问题能否用一个小 Demo 展示价值？展示点是什么？",
      options: [
        option("visible-before-after", "前后对比明显", "适合 Demo，因为能展示从模糊输入到结构化结果的前后变化。"),
        option("short-loop", "闭环足够短", "适合 Demo，因为用户能在短时间内完成一次完整体验。"),
        option("clear-output", "结果可展示", "适合 Demo，因为最终输出可以被复制、导出或展示给别人。")
      ]
    }
  ],
  "solution-design": [
    {
      id: "aiScope",
      label: "AI 负责部分",
      placeholder: "哪些环节必须由 AI 完成？",
      options: [
        option("structure", "结构化整理", "AI 负责把用户输入整理成结构化内容。"),
        option("generate-draft", "生成初稿", "AI 负责生成每一步的初稿，用户再编辑确认。"),
        option("recommend", "推荐下一步", "AI 负责根据上下文推荐问题、限制和下一步行动。")
      ]
    },
    {
      id: "nonAiScope",
      label: "非 AI 部分",
      placeholder: "哪些环节用普通规则、页面或人工输入就够？",
      options: [
        option("navigation", "流程导航", "流程步骤、状态和锁定逻辑使用普通前端状态管理。"),
        option("storage", "本地存储", "项目数据先用 localStorage 保存，不依赖 AI。"),
        option("export", "复制导出", "复制 Markdown、导出 JSON 和 Markdown 文件使用普通前端逻辑。")
      ]
    },
    {
      id: "modelTools",
      label: "模型 / 工具 / API",
      placeholder: "需要哪些模型、工具或外部 API？首版是否先 mock？",
      options: [
        option("mock-first", "先用 mock", "首版先用 mockAgentGenerate 模拟输出，不接真实 API。"),
        option("openai-later", "后续接 OpenAI", "后续通过 callLLM 接入 OpenAI API，首版保留接口。"),
        option("local-model-later", "后续接本地模型", "后续可接本地模型或 Hugging Face，首版只保留扩展点。")
      ]
    },
    {
      id: "knowledgeMemory",
      label: "知识库 / 记忆 / Agent",
      placeholder: "是否需要知识库、历史记忆、RAG 或多步 Agent？",
      options: [
        option("global-memory", "只做全局记忆", "首版只保留全局记忆和阶段记忆，不做 RAG。"),
        option("step-memory", "强化步骤记忆", "首版重点保存每一步的决策、风险和记忆。"),
        option("agent-later", "Agent 后置", "首版不做复杂 Agent 编排，后续再扩展多步自动执行。")
      ]
    },
    {
      id: "interaction",
      label: "用户交互方式",
      placeholder: "用户通过表单、聊天、上传文件还是按钮流程来操作？",
      options: [
        option("guided-form", "引导式表单", "用户通过分步表单输入关键问题，系统生成结构化结果。"),
        option("chat-plus-form", "聊天 + 表单", "用户用聊天补充想法，关键内容落到结构化字段。"),
        option("click-options", "选项驱动", "用户主要通过 3+1 选项收窄范围，再少量自由输入。")
      ]
    }
  ],
  "mvp-design": [
    {
      id: "firstVersionScope",
      label: "第一版只做什么",
      placeholder: "第一版必须保留的最小能力是什么？",
      options: [
        option("create-generate", "创建并生成", "第一版只做新建项目、步骤输入和结构化生成。"),
        option("save-lock", "保存并锁定", "第一版只保留保存、锁定和重新生成这些关键动作。"),
        option("prd-output", "输出 PRD", "第一版只确保最终能汇总出一份可编辑 PRD。")
      ]
    },
    {
      id: "cutFeatures",
      label: "必须砍掉的功能",
      placeholder: "哪些功能先不做，避免 Demo 变重？",
      options: [
        option("cut-auth-db", "砍登录数据库", "第一版不做登录、数据库和服务端持久化。"),
        option("cut-real-ai", "砍真实 AI", "第一版不接真实模型 API，只保留 mock 和接口。"),
        option("cut-team", "砍团队协作", "第一版不做多人协作、评论和权限管理。")
      ]
    },
    {
      id: "shortLoop",
      label: "最短闭环",
      placeholder: "用户完成一次体验的最短闭环是什么？",
      options: [
        option("idea-step-prd", "想法到 PRD", "输入初始想法，完成关键步骤，生成最终 PRD。"),
        option("one-step-result", "单步生成", "选择一个步骤，填写关键问题，生成该步骤结果。"),
        option("lock-final", "锁定后汇总", "生成关键步骤，锁定确认内容，再汇总最终文档。")
      ]
    },
    {
      id: "visibleResult",
      label: "结果展示",
      placeholder: "用户如何看到结果？结果以什么形式呈现？",
      options: [
        option("structured-card", "结构化卡片", "结果以分区卡片展示，便于小白阅读和修改。"),
        option("markdown", "Markdown 文档", "最终结果以 Markdown PRD 展示，方便复制和导出。"),
        option("json", "JSON 数据", "结果保留 JSON 导出，方便后续接入系统或数据库。")
      ]
    },
    {
      id: "valueProof",
      label: "产品价值证明",
      placeholder: "Demo 如何证明这个产品值得继续做？",
      options: [
        option("less-blank", "减少空白感", "Demo 证明用户不需要从空白开始写 PRD。"),
        option("clear-flow", "流程更清楚", "Demo 证明产品流程能帮助用户一步步收敛想法。"),
        option("exportable", "结果可交付", "Demo 证明最终产物能复制、导出和继续编辑。")
      ]
    }
  ],
  "build-plan": [
    {
      id: "techStack",
      label: "技术栈",
      placeholder: "前端、后端、部署和 AI 接入准备使用什么？",
      options: [
        option("next", "Next.js 前端", "使用 Next.js + React + TypeScript 完成网页 Demo。"),
        option("vite", "Vite 前端", "使用 Vite + React + TypeScript 完成轻量前端 Demo。"),
        option("streamlit", "Streamlit", "使用 Streamlit 快速做 Python 交互 Demo。")
      ]
    },
    {
      id: "deploymentMode",
      label: "部署方式",
      placeholder: "只本地运行，还是需要网页部署？",
      options: [
        option("local", "只本地运行", "第一版只要求本地 npm run dev 能运行。"),
        option("vercel", "Vercel 部署", "后续部署到 Vercel，方便分享网页链接。"),
        option("static", "静态导出", "尽量做成可静态部署的前端页面。")
      ]
    },
    {
      id: "storageNeed",
      label: "数据存储",
      placeholder: "是否需要数据库？localStorage、JSON 或 SQLite 是否足够？",
      options: [
        option("localstorage", "localStorage", "第一版使用 localStorage 保存项目数据。"),
        option("json", "JSON 文件", "后续可导出 JSON，用文件方式保存和迁移。"),
        option("sqlite-later", "SQLite 后置", "暂不接数据库，后续需要多项目管理时再接 SQLite。")
      ]
    },
    {
      id: "authNeed",
      label: "登录系统",
      placeholder: "是否需要登录？第一版能否不做登录？",
      options: [
        option("no-auth", "不做登录", "第一版不做登录，降低开发复杂度。"),
        option("single-user", "单用户模式", "第一版按单用户本地使用设计。"),
        option("auth-later", "后续再接", "后续需要云端保存和协作时再增加登录。")
      ]
    },
    {
      id: "externalApi",
      label: "外部 API",
      placeholder: "是否使用现成 AI 模型或外部 API？首版是否先 mock？",
      options: [
        option("mock", "首版 mock", "第一版不调用外部 API，只用 mock 数据模拟。"),
        option("openai", "OpenAI 后续接入", "后续通过服务端接口接入 OpenAI API。"),
        option("huggingface", "Hugging Face 后续接入", "后续可接 Hugging Face 或本地模型做替代方案。")
      ]
    }
  ],
  "ship-iterate": [
    {
      id: "deployPlan",
      label: "如何部署",
      placeholder: "Demo 准备部署到哪里？本地、Vercel、Netlify 还是其他平台？",
      options: [
        option("local-demo", "本地演示", "先用本地地址演示，保证流程完整。"),
        option("vercel-demo", "Vercel 链接", "部署到 Vercel，方便发给别人体验。"),
        option("recording", "录屏展示", "用一段录屏展示从想法到 PRD 的完整过程。")
      ]
    },
    {
      id: "showPlan",
      label: "如何展示",
      placeholder: "准备给谁看？展示时希望突出什么？",
      options: [
        option("interview", "面试展示", "展示给面试官，突出产品流程和 AI 应用能力。"),
        option("portfolio", "作品集展示", "放进作品集，突出从问题到 Demo 的完整闭环。"),
        option("user-test", "用户测试", "给目标用户试用，观察是否能顺利生成 PRD。")
      ]
    },
    {
      id: "projectIntro",
      label: "项目介绍",
      placeholder: "一句话介绍这个项目的价值。",
      options: [
        option("beginner-prd", "小白 PRD 助手", "这是一个帮助小白从模糊想法逐步生成 PRD 的产品流程 Agent。"),
        option("product-flow", "产品流程 Agent", "这是一个把问题、定义、方案、MVP、实现和展示串起来的交互式 Agent。"),
        option("ai-copilot", "AI 产品副驾", "这是一个辅助用户完成产品思考、范围收敛和文档输出的 AI 副驾。")
      ]
    },
    {
      id: "feedback",
      label: "反馈收集",
      placeholder: "如何收集用户、同学、面试官或朋友的反馈？",
      options: [
        option("form", "反馈表单", "用简单表单收集是否看得懂、是否有帮助、哪里卡住。"),
        option("interview", "访谈记录", "找 3 个目标用户试用并记录他们的问题。"),
        option("usage", "观察行为", "观察用户在哪一步停留、修改或放弃。")
      ]
    },
    {
      id: "iteration",
      label: "后续迭代",
      placeholder: "下一版最值得加的能力是什么？",
      options: [
        option("real-llm", "接入真实 LLM", "下一版接入真实 LLM API，提高生成质量。"),
        option("multi-project", "多项目管理", "下一版支持多个项目切换和历史记录。"),
        option("templates", "模板体系", "下一版增加不同类型产品的 PRD 模板。")
      ]
    }
  ]
};

export const getStepInputFields = (stepId: StepId): StepInputField[] => {
  if (stepId === "final-prd") {
    return [];
  }

  return STEP_INPUT_FIELDS[stepId];
};

export const getStepInputFieldsForStep = (step: Pick<ProjectStep, "id" | "generatedStepInputFields">): StepInputField[] => {
  return getStepInputFields(step.id).map((field, index) => {
    if (index === 0) {
      return field;
    }

    return step.generatedStepInputFields?.[field.id] ?? field;
  });
};
