import { AgentStepOutput, ConstraintSuggestion, Project, ProjectStep, StepId } from "@/lib/types";

export type AgentTaskType = "generate-step" | "suggest-constraints";

export interface AgentTaskContext {
  project: Project;
  step: ProjectStep;
}

export interface StepAgent {
  id: string;
  name: string;
  stepId: Exclude<StepId, "final-prd">;
  taskTypes: AgentTaskType[];
  generateStep: (context: AgentTaskContext) => Promise<AgentStepOutput>;
  suggestConstraints: (context: AgentTaskContext) => ConstraintSuggestion[];
}

export interface AgentTaskMap {
  "generate-step": AgentStepOutput;
  "suggest-constraints": ConstraintSuggestion[];
}

export const createStepAgent = (agent: StepAgent): StepAgent => agent;

export const createAgentRegistry = (agents: StepAgent[]) => {
  const agentsByStepId = new Map<Exclude<StepId, "final-prd">, StepAgent>();

  agents.forEach((agent) => {
    agentsByStepId.set(agent.stepId, agent);
  });

  const getAgentForStep = (stepId: StepId): StepAgent => {
    if (stepId === "final-prd") {
      throw new Error("最终 PRD 不属于步骤 Agent，请使用 PRD 汇总任务。");
    }

    const agent = agentsByStepId.get(stepId);
    if (!agent) {
      throw new Error(`没有找到可处理 ${stepId} 的 Agent。`);
    }

    return agent;
  };

  return {
    agents,
    getAgentForStep,
    dispatch: async <TTaskType extends AgentTaskType>(
      taskType: TTaskType,
      context: AgentTaskContext
    ): Promise<AgentTaskMap[TTaskType]> => {
      const agent = getAgentForStep(context.step.id);

      if (!agent.taskTypes.includes(taskType)) {
        throw new Error(`${agent.name} 不支持任务：${taskType}`);
      }

      if (taskType === "generate-step") {
        return agent.generateStep(context) as Promise<AgentTaskMap[TTaskType]>;
      }

      return agent.suggestConstraints(context) as AgentTaskMap[TTaskType];
    }
  };
};
