export type ISODateString = string;
export type EntityId = string;

export type PlatformStatus = "active" | "inactive";
export type ContentTaskStatus =
  | "draft"
  | "in_progress"
  | "ready_for_publish"
  | "publishing"
  | "partially_published"
  | "completed"
  | "archived";
export type ContentSourceType =
  | "manual"
  | "ai_generated"
  | "ai_refined"
  | "imported";
export type ContentFormat = "rich_text" | "markdown" | "plain_text";
export type MainContentStatus = "draft" | "edited" | "ready" | "archived";
export type PlatformTemplateStatus = "active" | "inactive";
export type PlatformTargetStatus =
  | "selected"
  | "generating"
  | "ready"
  | "publishing"
  | "completed"
  | "blocked";
export type PlatformContentGenerationSource =
  | "manual"
  | "ai_derived"
  | "ai_refined";
export type PlatformContentReviewStatus =
  | "not_generated"
  | "generated"
  | "edited"
  | "pending_review"
  | "approved";
export type PlatformContentPublishStatus =
  | "not_ready"
  | "ready"
  | "queued"
  | "published_to_draft"
  | "pending_confirmation"
  | "published"
  | "failed";
export type PublishChannel = "manual" | "browser_sync" | "api_publish";
export type PublishMode = "draft" | "direct_publish";
export type RiskLevel = "low" | "medium" | "high";
export type PlatformPublishStrategyStatus = "draft" | "confirmed" | "downgraded";
export type PublishExecutionStatus =
  | "pending"
  | "running"
  | "draft_created"
  | "awaiting_confirmation"
  | "success"
  | "failed"
  | "cancelled";
export type PublishLogType =
  | "info"
  | "warning"
  | "error"
  | "user_action"
  | "system_action";
export type AiGenerationActionType =
  | "generate_main_content"
  | "refine_main_content"
  | "generate_platform_content"
  | "refine_platform_content"
  | "risk_assist";
export type AiGenerationStatus = "queued" | "running" | "succeeded" | "failed";
export type PlatformCode =
  | "xiaohongshu"
  | "wechat_official_account"
  | "douyin"
  | "weibo";

export interface PlatformDefinition {
  id: EntityId;
  code: PlatformCode;
  name: string;
  description: string;
  status: PlatformStatus;
  supportedChannels: PublishChannel[];
  defaultPublishMode: PublishMode;
  draftOnly: boolean;
  supportsTitle: boolean;
}

export interface ContentTask {
  id: EntityId;
  userId: EntityId;
  title: string;
  summary: string | null;
  taskStatus: ContentTaskStatus;
  sourceType: ContentSourceType;
  selectedPlatformCount: number;
  lastActivityAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface MainContent {
  id: EntityId;
  taskId: EntityId;
  title: string;
  body: string;
  contentFormat: ContentFormat;
  assetNotes: string | null;
  versionNo: number;
  lastGeneratedByAi: boolean;
  status: MainContentStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface PlatformTemplate {
  id: EntityId;
  userId: EntityId;
  platformId: EntityId;
  templateName: string;
  toneStyle: string | null;
  writingRules: string | null;
  promptPreset: string | null;
  isDefault: boolean;
  status: PlatformTemplateStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface TaskPlatformTarget {
  id: EntityId;
  taskId: EntityId;
  platformId: EntityId;
  selectedAt: ISODateString;
  targetStatus: PlatformTargetStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface PlatformContent {
  id: EntityId;
  taskId: EntityId;
  platformId: EntityId;
  mainContentId: EntityId;
  templateId: EntityId | null;
  title: string | null;
  body: string;
  contentFormat: ContentFormat;
  versionNo: number;
  generationSource: PlatformContentGenerationSource;
  needsRegeneration: boolean;
  reviewStatus: PlatformContentReviewStatus;
  publishStatus: PlatformContentPublishStatus;
  lastEditedAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface PlatformPublishStrategy {
  id: EntityId;
  taskId: EntityId;
  platformId: EntityId;
  publishMode: PublishMode;
  preferredChannel: PublishChannel;
  riskLevel: RiskLevel;
  riskReason: string | null;
  autoDowngradedToDraft: boolean;
  requiresSecondConfirmation: boolean;
  strategyStatus: PlatformPublishStrategyStatus;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface PublishTask {
  id: EntityId;
  taskId: EntityId;
  platformId: EntityId;
  platformContentId: EntityId;
  strategyId: EntityId;
  channel: PublishChannel;
  publishMode: PublishMode;
  executionStatus: PublishExecutionStatus;
  resultSummary: string | null;
  platformReference: string | null;
  startedAt: ISODateString | null;
  finishedAt: ISODateString | null;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface PublishLog {
  id: EntityId;
  publishTaskId: EntityId;
  logType: PublishLogType;
  message: string;
  detailJson: Record<string, unknown> | null;
  createdAt: ISODateString;
}

export interface AiGenerationLog {
  id: EntityId;
  taskId: EntityId;
  mainContentId: EntityId | null;
  platformContentId: EntityId | null;
  actionType: AiGenerationActionType;
  inputSummary: string | null;
  outputSummary: string | null;
  modelName: string | null;
  status: AiGenerationStatus;
  createdAt: ISODateString;
}

export interface ContentTaskListItem {
  task: ContentTask;
  mainContent: MainContent | null;
  platforms: Array<{
    target: TaskPlatformTarget;
    platform: PlatformDefinition;
    platformContent: PlatformContent | null;
  }>;
}

export interface TaskPlatformWorkspaceItem {
  target: TaskPlatformTarget;
  platform: PlatformDefinition;
  content: PlatformContent | null;
  strategy: PlatformPublishStrategy | null;
  latestPublishTask: PublishTask | null;
}

export interface ContentTaskDetail {
  task: ContentTask;
  mainContent: MainContent;
  platformItems: TaskPlatformWorkspaceItem[];
  publishTasks: PublishTask[];
  publishLogs: PublishLog[];
  aiGenerationLogs: AiGenerationLog[];
}

export interface ContentOpsMockData {
  platforms: PlatformDefinition[];
  contentTasks: ContentTask[];
  mainContents: MainContent[];
  platformTemplates: PlatformTemplate[];
  taskPlatformTargets: TaskPlatformTarget[];
  platformContents: PlatformContent[];
  platformPublishStrategies: PlatformPublishStrategy[];
  publishTasks: PublishTask[];
  publishLogs: PublishLog[];
  aiGenerationLogs: AiGenerationLog[];
  taskDetails: ContentTaskDetail[];
  taskListItems: ContentTaskListItem[];
}
