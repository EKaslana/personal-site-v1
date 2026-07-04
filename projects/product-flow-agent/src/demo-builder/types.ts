export type DemoStatus = "idle" | "processing" | "generated" | "error";

export interface ProductContext {
  productName: string;
  goal: string;
  targetUsers: string[];
  problemDefinition: string;
  mvpFeatures: string[];
  userFlow: string[];
  inputs: string[];
  outputs: string[];
  constraints: string[];
  nonMvpFeatures: string[];
  extensionPoints: string[];
}

export interface DemoInput {
  idea: string;
  audience: string;
  constraints: string;
  boundaryOptionId?: string;
  customBoundary?: string;
}

export interface DemoResult {
  title: string;
  summary: string;
  flow: string[];
  features: string[];
  risks: string[];
  nextSteps: string[];
  editableText: string;
}

export interface HistoryRecord {
  id: string;
  input: DemoInput;
  result: DemoResult;
  createdAt: string;
}
