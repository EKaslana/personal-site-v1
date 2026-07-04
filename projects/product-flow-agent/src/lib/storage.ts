import { GlobalMemory, Project, ProjectSetupInput, ProjectStep, StepId } from "@/lib/types";
import { getStepInputFields } from "@/lib/stepInputs";

export const STORAGE_KEY = "product-flow-agent-project";

export const STEP_TEMPLATES: Array<Pick<ProjectStep, "id" | "name" | "description">> = [
  {
    id: "problem-discovery",
    name: "需求发现",
    description: "帮助用户确认真实问题、目标用户、现有痛点与 AI 是否有价值。"
  },
  {
    id: "problem-definition",
    name: "问题定义",
    description: "把模糊想法收敛为第一版真正要解决的最小问题。"
  },
  {
    id: "solution-design",
    name: "方案设计",
    description: "拆分 AI 能力、非 AI 能力、页面结构、技术路径与数据流。"
  },
  {
    id: "mvp-design",
    name: "最小 Demo",
    description: "只保留第一版最小闭环，确认必须做与暂不做。"
  },
  {
    id: "build-plan",
    name: "实现路径",
    description: "为小白生成可执行开发计划、目录结构、数据结构与 API 方案。"
  },
  {
    id: "ship-iterate",
    name: "展示迭代",
    description: "规划部署、展示文案、简历描述、README 和迭代路线。"
  },
  {
    id: "final-prd",
    name: "最终 PRD",
    description: "整合前六步结果，生成完整 Markdown PRD。"
  }
];

export const createEmptyGlobalMemory = (): GlobalMemory => ({
  longTermGoal: "",
  userPreference: "",
  technicalConstraints: "",
  confirmedDecisions: "",
  excludedScope: "",
  futureIdeas: "",
  risks: ""
});

const createStep = (template: Pick<ProjectStep, "id" | "name" | "description">): ProjectStep => {
  const now = new Date().toISOString();
  const stepInputs = Object.fromEntries(getStepInputFields(template.id).map((field) => [field.id, ""]));
  const selectedStepInputOptionIds = Object.fromEntries(getStepInputFields(template.id).map((field) => [field.id, []]));
  const customStepInputValues = Object.fromEntries(getStepInputFields(template.id).map((field) => [field.id, ""]));

  return {
    id: template.id,
    name: template.name,
    description: template.description,
    status: template.id === "problem-discovery" ? "in_progress" : "todo",
    locked: false,
    userInput: "",
    stepInputs,
    selectedStepInputOptionIds,
    customStepInputValues,
    currentStepInputIndex: 0,
    generatedStepInputFields: {},
    stepInputPriorityNotes: {},
    stepQuestionGenerationError: "",
    constraints: "",
    selectedConstraintOptionIds: [],
    customConstraintInput: "",
    generatedContent: null,
    extensionSpace: "",
    memory: "",
    risks: [],
    decisions: [],
    updatedAt: now
  };
};

export const createProject = (input: ProjectSetupInput): Project => {
  const now = new Date().toISOString();

  return {
    id: `project-${Date.now()}`,
    name: input.name.trim(),
    initialIdea: input.initialIdea.trim(),
    globalMemory: {
      ...createEmptyGlobalMemory(),
      longTermGoal: input.projectGoal.trim(),
      technicalConstraints: input.technicalConstraints.trim()
    },
    steps: STEP_TEMPLATES.map(createStep),
    finalPRD: {
      markdown: "",
      json: "",
      userEditedMarkdown: "",
      updatedAt: now
    },
    createdAt: now,
    updatedAt: now
  };
};

export const saveProject = (project: Project): void => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
};

export const loadProject = (): Project | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<Project>;
    const fallbackProblemDiscovery = STEP_TEMPLATES[0];
    const rawSteps = parsed.steps ?? [];

    const steps = rawSteps.map((step) => {
      const template = STEP_TEMPLATES.find((item) => item.id === step.id) ?? fallbackProblemDiscovery;
      const fallback = createStep(template);
      const legacyStep = step as ProjectStep & {
        selectedConstraintOptionId?: string;
        selectedConstraintOptionIds?: string[];
        selectedStepInputOptionIds?: Record<string, string | string[]>;
      };
      const normalizedSelectedStepInputOptionIds = Object.fromEntries(
        Object.entries({
          ...fallback.selectedStepInputOptionIds,
          ...(legacyStep.selectedStepInputOptionIds ?? {})
        }).map(([fieldId, value]) => [fieldId, Array.isArray(value) ? value : value ? [value] : []])
      );
      const normalizedSelectedConstraintOptionIds = Array.isArray(legacyStep.selectedConstraintOptionIds)
        ? legacyStep.selectedConstraintOptionIds
        : legacyStep.selectedConstraintOptionId
          ? [legacyStep.selectedConstraintOptionId]
          : [];

      return {
        ...fallback,
        ...step,
        stepInputs: {
          ...fallback.stepInputs,
          ...(step.stepInputs ?? {})
        },
        selectedStepInputOptionIds: normalizedSelectedStepInputOptionIds,
        customStepInputValues: {
          ...fallback.customStepInputValues,
          ...(step.customStepInputValues ?? {})
        },
        currentStepInputIndex: step.currentStepInputIndex ?? fallback.currentStepInputIndex,
        generatedStepInputFields: {
          ...fallback.generatedStepInputFields,
          ...(step.generatedStepInputFields ?? {})
        },
        stepInputPriorityNotes: {
          ...fallback.stepInputPriorityNotes,
          ...(step.stepInputPriorityNotes ?? {})
        },
        stepQuestionGenerationError: step.stepQuestionGenerationError ?? "",
        selectedConstraintOptionIds: normalizedSelectedConstraintOptionIds,
        customConstraintInput: step.customConstraintInput ?? ""
      };
    });

    return {
      id: parsed.id ?? `project-${Date.now()}`,
      name: parsed.name ?? "",
      initialIdea: parsed.initialIdea ?? "",
      globalMemory: {
        ...createEmptyGlobalMemory(),
        ...(parsed.globalMemory ?? {})
      },
      steps,
      finalPRD: {
        markdown: parsed.finalPRD?.markdown ?? "",
        json: parsed.finalPRD?.json ?? "",
        userEditedMarkdown: parsed.finalPRD?.userEditedMarkdown ?? "",
        updatedAt: parsed.finalPRD?.updatedAt ?? new Date().toISOString()
      },
      createdAt: parsed.createdAt ?? new Date().toISOString(),
      updatedAt: parsed.updatedAt ?? new Date().toISOString()
    };
  } catch {
    return null;
  }
};

export const updateStepInProject = (project: Project, stepId: StepId, updater: (step: ProjectStep) => ProjectStep): Project => {
  const now = new Date().toISOString();
  const steps = project.steps.map((step) => (step.id === stepId ? updater(step) : step));

  return {
    ...project,
    steps,
    updatedAt: now
  };
};

export const markStepInProgress = (project: Project, stepId: StepId): Project => ({
  ...project,
  steps: project.steps.map((step) => {
    if (step.id === stepId) {
      return {
        ...step,
        status: step.generatedContent || step.status === "completed" ? step.status : "in_progress"
      };
    }

    if (step.status === "in_progress") {
      return {
        ...step,
        status: step.generatedContent ? "completed" : "todo"
      };
    }

    return step;
  }),
  updatedAt: new Date().toISOString()
});
