import type {
  AiGenerationStatus,
  ContentFormat,
  ContentSourceType,
  ContentTaskStatus,
  MainContentStatus,
  PlatformCode,
  PlatformContentGenerationSource,
  PlatformContentPublishStatus,
  PlatformContentReviewStatus,
  PlatformDefinition,
  PlatformPublishStrategyStatus,
  PlatformStatus,
  PlatformTargetStatus,
  PlatformTemplateStatus,
  PublishChannel,
  PublishExecutionStatus,
  PublishLogType,
  PublishMode,
  RiskLevel,
} from "./types";

export const PLATFORM_STATUSES: PlatformStatus[] = ["active", "inactive"];
export const CONTENT_TASK_STATUSES: ContentTaskStatus[] = [
  "draft",
  "in_progress",
  "ready_for_publish",
  "publishing",
  "partially_published",
  "completed",
  "archived",
];
export const CONTENT_SOURCE_TYPES: ContentSourceType[] = [
  "manual",
  "ai_generated",
  "ai_refined",
  "imported",
];
export const CONTENT_FORMATS: ContentFormat[] = [
  "rich_text",
  "markdown",
  "plain_text",
];
export const MAIN_CONTENT_STATUSES: MainContentStatus[] = [
  "draft",
  "edited",
  "ready",
  "archived",
];
export const PLATFORM_TEMPLATE_STATUSES: PlatformTemplateStatus[] = [
  "active",
  "inactive",
];
export const PLATFORM_TARGET_STATUSES: PlatformTargetStatus[] = [
  "selected",
  "generating",
  "ready",
  "publishing",
  "completed",
  "blocked",
];
export const PLATFORM_CONTENT_GENERATION_SOURCES: PlatformContentGenerationSource[] =
  ["manual", "ai_derived", "ai_refined"];
export const PLATFORM_CONTENT_REVIEW_STATUSES: PlatformContentReviewStatus[] = [
  "not_generated",
  "generated",
  "edited",
  "pending_review",
  "approved",
];
export const PLATFORM_CONTENT_PUBLISH_STATUSES: PlatformContentPublishStatus[] = [
  "not_ready",
  "ready",
  "queued",
  "published_to_draft",
  "pending_confirmation",
  "published",
  "failed",
];
export const PUBLISH_CHANNELS: PublishChannel[] = [
  "manual",
  "browser_sync",
  "api_publish",
];
export const PUBLISH_MODES: PublishMode[] = ["draft", "direct_publish"];
export const RISK_LEVELS: RiskLevel[] = ["low", "medium", "high"];
export const PLATFORM_PUBLISH_STRATEGY_STATUSES: PlatformPublishStrategyStatus[] =
  ["draft", "confirmed", "downgraded"];
export const PUBLISH_EXECUTION_STATUSES: PublishExecutionStatus[] = [
  "pending",
  "running",
  "draft_created",
  "awaiting_confirmation",
  "success",
  "failed",
  "cancelled",
];
export const PUBLISH_LOG_TYPES: PublishLogType[] = [
  "info",
  "warning",
  "error",
  "user_action",
  "system_action",
];

export const PLATFORM_CODES: PlatformCode[] = [
  "xiaohongshu",
  "wechat_official_account",
  "douyin",
  "weibo",
];

export const DEFAULT_PUBLISH_CHANNEL: PublishChannel = "manual";
export const DEFAULT_PUBLISH_MODE: PublishMode = "draft";
export const DEFAULT_RISK_LEVEL: RiskLevel = "medium";

export const taskStatusLabels: Record<ContentTaskStatus, string> = {
  draft: "草稿中",
  in_progress: "处理中",
  ready_for_publish: "待发布",
  publishing: "发布中",
  partially_published: "部分完成",
  completed: "已完成",
  archived: "已归档",
};

export const sourceTypeLabels: Record<ContentSourceType, string> = {
  manual: "人工撰写",
  ai_generated: "AI 生成",
  ai_refined: "AI 润色",
  imported: "外部导入",
};

export const reviewStatusLabels: Record<PlatformContentReviewStatus, string> = {
  not_generated: "未生成",
  generated: "已生成",
  edited: "已修改",
  pending_review: "待复核",
  approved: "已确认",
};

export const publishStatusLabels: Record<PlatformContentPublishStatus, string> = {
  not_ready: "未就绪",
  ready: "可发布",
  queued: "已排队",
  published_to_draft: "已入草稿箱",
  pending_confirmation: "待人工确认",
  published: "已发布",
  failed: "发布失败",
};

export const channelLabels: Record<PublishChannel, string> = {
  manual: "Manual",
  browser_sync: "Browser Sync",
  api_publish: "API Publish",
};

export const publishModeLabels: Record<PublishMode, string> = {
  draft: "草稿优先",
  direct_publish: "直接发布",
};

export const riskLevelLabels: Record<RiskLevel, string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险",
};

export const executionStatusLabels: Record<PublishExecutionStatus, string> = {
  pending: "待执行",
  running: "执行中",
  draft_created: "已创建草稿",
  awaiting_confirmation: "待人工确认",
  success: "执行成功",
  failed: "执行失败",
  cancelled: "已取消",
};

export const aiGenerationStatusLabels: Record<AiGenerationStatus, string> = {
  queued: "已排队",
  running: "执行中",
  succeeded: "成功",
  failed: "失败",
};

export const PLATFORM_DEFINITIONS: PlatformDefinition[] = [
  {
    id: "platform-xiaohongshu",
    code: "xiaohongshu",
    name: "小红书",
    description: "图文与短笔记优先，强调种草感、标题吸引力与标签表达。",
    status: "active",
    supportedChannels: ["manual", "browser_sync"],
    defaultPublishMode: "draft",
    draftOnly: false,
    supportsTitle: true,
  },
  {
    id: "platform-wechat-official-account",
    code: "wechat_official_account",
    name: "微信公众号",
    description: "长文表达优先，强调结构完整、可读性与封面摘要配合。",
    status: "active",
    supportedChannels: ["manual", "browser_sync", "api_publish"],
    defaultPublishMode: "draft",
    draftOnly: false,
    supportsTitle: true,
  },
  {
    id: "platform-douyin",
    code: "douyin",
    name: "抖音",
    description: "短内容与强节奏表达优先，当前阶段建议以文案稿与说明文本为主。",
    status: "inactive",
    supportedChannels: ["manual", "browser_sync"],
    defaultPublishMode: "draft",
    draftOnly: true,
    supportsTitle: true,
  },
  {
    id: "platform-weibo",
    code: "weibo",
    name: "微博",
    description: "短文案、热点表达与话题标签优先，适合快节奏分发。",
    status: "inactive",
    supportedChannels: ["manual", "browser_sync", "api_publish"],
    defaultPublishMode: "draft",
    draftOnly: false,
    supportsTitle: false,
  },
];
