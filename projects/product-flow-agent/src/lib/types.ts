export type StepStatus = "todo" | "in_progress" | "completed";

export type StepId =
  | "problem-discovery"
  | "problem-definition"
  | "solution-design"
  | "mvp-design"
  | "build-plan"
  | "ship-iterate"
  | "final-prd";

export interface AgentStepOutput {
  summary: string;
  keyQuestions: string[];
  analysis: string;
  suggestedOutput: Record<string, string | string[]>;
  risks: string[];
  decisions: string[];
  extensionSpace: string[];
  nextStepHint: string;
  localCodexPrompt: string;
  aiCapability: AICapabilityInfo;
}

export interface AICapabilityInfo {
  mode: "local-mock" | "api";
  provider: string;
  model: string;
  description: string;
}

export interface ConstraintSuggestion {
  id: string;
  title: string;
  description: string;
  value: string;
}

export interface StepInputField {
  id: string;
  label: string;
  placeholder: string;
  options: StepInputOption[];
}

export interface StepInputOption {
  id: string;
  label: string;
  value: string;
  priority: number;
  focus: string;
  narrowHint: string;
}

export interface ProjectStep {
  id: StepId;
  name: string;
  status: StepStatus;
  locked: boolean;
  description: string;
  userInput: string;
  stepInputs: Record<string, string>;
  selectedStepInputOptionIds: Record<string, string[]>;
  customStepInputValues: Record<string, string>;
  currentStepInputIndex: number;
  generatedStepInputFields: Record<string, StepInputField>;
  stepInputPriorityNotes: Record<string, string>;
  stepQuestionGenerationError: string;
  constraints: string;
  selectedConstraintOptionIds: string[];
  customConstraintInput: string;
  generatedContent: AgentStepOutput | null;
  extensionSpace: string;
  memory: string;
  risks: string[];
  decisions: string[];
  updatedAt: string;
}

export interface GlobalMemory {
  longTermGoal: string;
  userPreference: string;
  technicalConstraints: string;
  confirmedDecisions: string;
  excludedScope: string;
  futureIdeas: string;
  risks: string;
}

export interface FinalPRDState {
  markdown: string;
  json: string;
  userEditedMarkdown: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  initialIdea: string;
  globalMemory: GlobalMemory;
  steps: ProjectStep[];
  finalPRD: FinalPRDState;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSetupInput {
  name: string;
  initialIdea: string;
  projectGoal: string;
  technicalConstraints: string;
}
