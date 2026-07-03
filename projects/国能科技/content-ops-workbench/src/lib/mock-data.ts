import { PLATFORM_DEFINITIONS } from "./constants";
import type {
  AiGenerationLog,
  ContentOpsMockData,
  ContentTask,
  ContentTaskDetail,
  ContentTaskListItem,
  MainContent,
  PlatformContent,
  PlatformPublishStrategy,
  PlatformTemplate,
  PublishLog,
  PublishTask,
  TaskPlatformTarget,
} from "./types";

const contentTasks: ContentTask[] = [
  {
    id: "task-20260624-001",
    userId: "user-demo-001",
    title: "国能新型储能产品发布周预热内容",
    summary: "围绕产品亮点输出一篇主内容，并派生到小红书与公众号。",
    taskStatus: "ready_for_publish",
    sourceType: "ai_refined",
    selectedPlatformCount: 2,
    lastActivityAt: "2026-06-24T16:40:00+08:00",
    createdAt: "2026-06-24T15:30:00+08:00",
    updatedAt: "2026-06-24T16:40:00+08:00",
  },
];

const mainContents: MainContent[] = [
  {
    id: "main-content-001",
    taskId: "task-20260624-001",
    title: "国能新型储能产品发布周预热：为什么这次升级值得看",
    body: "本次发布周聚焦更高安全性、更低维护成本与更清晰的行业场景价值。主内容作为全平台母稿，先建立统一叙事，再拆成不同平台版本。",
    contentFormat: "markdown",
    assetNotes: "建议搭配产品细节图、应用场景图与一张参数对比长图。",
    versionNo: 3,
    lastGeneratedByAi: true,
    status: "ready",
    createdAt: "2026-06-24T15:35:00+08:00",
    updatedAt: "2026-06-24T16:20:00+08:00",
  },
];

const platformTemplates: PlatformTemplate[] = [
  {
    id: "template-xiaohongshu-default",
    userId: "user-demo-001",
    platformId: "platform-xiaohongshu",
    templateName: "小红书产品种草模板",
    toneStyle: "轻专业、强调真实感与价值点前置",
    writingRules: "前两句给出看点；每段不超过三句；结尾带行动引导。",
    promptPreset: "把主内容改写为更适合小红书阅读的图文笔记，保留专业性但避免过度营销。",
    isDefault: true,
    status: "active",
    createdAt: "2026-06-24T15:10:00+08:00",
    updatedAt: "2026-06-24T15:10:00+08:00",
  },
  {
    id: "template-wechat-default",
    userId: "user-demo-001",
    platformId: "platform-wechat-official-account",
    templateName: "公众号深度文章模板",
    toneStyle: "专业、结构化、适合长文阅读",
    writingRules: "使用三级结构；增加导语与结尾总结；保留技术价值表达。",
    promptPreset: "将主内容扩展为公众号长文，强化逻辑结构和场景说明。",
    isDefault: true,
    status: "active",
    createdAt: "2026-06-24T15:11:00+08:00",
    updatedAt: "2026-06-24T15:11:00+08:00",
  },
];

const taskPlatformTargets: TaskPlatformTarget[] = [
  {
    id: "target-001",
    taskId: "task-20260624-001",
    platformId: "platform-xiaohongshu",
    selectedAt: "2026-06-24T15:45:00+08:00",
    targetStatus: "ready",
    createdAt: "2026-06-24T15:45:00+08:00",
    updatedAt: "2026-06-24T16:25:00+08:00",
  },
  {
    id: "target-002",
    taskId: "task-20260624-001",
    platformId: "platform-wechat-official-account",
    selectedAt: "2026-06-24T15:45:00+08:00",
    targetStatus: "publishing",
    createdAt: "2026-06-24T15:45:00+08:00",
    updatedAt: "2026-06-24T16:40:00+08:00",
  },
];

const platformContents: PlatformContent[] = [
  {
    id: "platform-content-001",
    taskId: "task-20260624-001",
    platformId: "platform-xiaohongshu",
    mainContentId: "main-content-001",
    templateId: "template-xiaohongshu-default",
    title: "这次储能产品升级，真的不只是参数变好看了",
    body: "如果你最近在看储能产品升级，这次国能的新版本有三个点值得留意：安全性更稳、维护成本更低、场景适配更清楚。对内容运营来说，这类产品并不适合硬卖点堆砌，先把用户真正关心的问题讲明白，转化反而更自然。",
    contentFormat: "markdown",
    versionNo: 2,
    generationSource: "ai_refined",
    needsRegeneration: false,
    reviewStatus: "approved",
    publishStatus: "ready",
    lastEditedAt: "2026-06-24T16:12:00+08:00",
    createdAt: "2026-06-24T15:55:00+08:00",
    updatedAt: "2026-06-24T16:12:00+08:00",
  },
  {
    id: "platform-content-002",
    taskId: "task-20260624-001",
    platformId: "platform-wechat-official-account",
    mainContentId: "main-content-001",
    templateId: "template-wechat-default",
    title: "国能新型储能产品发布周预热：从安全性到场景价值，为什么这次升级值得关注",
    body: "这是一篇面向公众号的长文版本，围绕产品升级的行业背景、用户痛点和实际应用场景展开，适合作为活动预热主推稿。",
    contentFormat: "markdown",
    versionNo: 1,
    generationSource: "ai_derived",
    needsRegeneration: false,
    reviewStatus: "approved",
    publishStatus: "pending_confirmation",
    lastEditedAt: "2026-06-24T16:18:00+08:00",
    createdAt: "2026-06-24T16:00:00+08:00",
    updatedAt: "2026-06-24T16:38:00+08:00",
  },
];

const platformPublishStrategies: PlatformPublishStrategy[] = [
  {
    id: "strategy-001",
    taskId: "task-20260624-001",
    platformId: "platform-xiaohongshu",
    publishMode: "draft",
    preferredChannel: "manual",
    riskLevel: "medium",
    riskReason: "首批内容仍需人工确认标题与配图顺序。",
    autoDowngradedToDraft: false,
    requiresSecondConfirmation: false,
    strategyStatus: "confirmed",
    createdAt: "2026-06-24T16:05:00+08:00",
    updatedAt: "2026-06-24T16:05:00+08:00",
  },
  {
    id: "strategy-002",
    taskId: "task-20260624-001",
    platformId: "platform-wechat-official-account",
    publishMode: "draft",
    preferredChannel: "browser_sync",
    riskLevel: "high",
    riskReason: "公众号长文仍需人工核对封面、摘要与排版。",
    autoDowngradedToDraft: true,
    requiresSecondConfirmation: true,
    strategyStatus: "downgraded",
    createdAt: "2026-06-24T16:06:00+08:00",
    updatedAt: "2026-06-24T16:35:00+08:00",
  },
];

const publishTasks: PublishTask[] = [
  {
    id: "publish-task-001",
    taskId: "task-20260624-001",
    platformId: "platform-wechat-official-account",
    platformContentId: "platform-content-002",
    strategyId: "strategy-002",
    channel: "browser_sync",
    publishMode: "draft",
    executionStatus: "awaiting_confirmation",
    resultSummary: "已自动填充至公众号草稿页，等待人工复核后保存。",
    platformReference: "wechat-draft://draft/20260624-001",
    startedAt: "2026-06-24T16:36:00+08:00",
    finishedAt: null,
    createdAt: "2026-06-24T16:36:00+08:00",
    updatedAt: "2026-06-24T16:40:00+08:00",
  },
];

const publishLogs: PublishLog[] = [
  {
    id: "publish-log-001",
    publishTaskId: "publish-task-001",
    logType: "system_action",
    message: "根据高风险规则自动降级为草稿模式。",
    detailJson: {
      originalMode: "direct_publish",
      effectiveMode: "draft",
      riskLevel: "high",
    },
    createdAt: "2026-06-24T16:35:30+08:00",
  },
  {
    id: "publish-log-002",
    publishTaskId: "publish-task-001",
    logType: "info",
    message: "浏览器同步已打开目标草稿页并完成内容填充。",
    detailJson: {
      channel: "browser_sync",
      filledFields: ["title", "body", "summary"],
    },
    createdAt: "2026-06-24T16:39:00+08:00",
  },
];

const aiGenerationLogs: AiGenerationLog[] = [
  {
    id: "ai-log-001",
    taskId: "task-20260624-001",
    mainContentId: "main-content-001",
    platformContentId: null,
    actionType: "refine_main_content",
    inputSummary: "将产品预热草稿调整为更适合多平台分发的母稿。",
    outputSummary: "完成主内容结构整理，补齐行业背景与价值点排序。",
    modelName: "gpt-5.1",
    status: "succeeded",
    createdAt: "2026-06-24T15:50:00+08:00",
  },
  {
    id: "ai-log-002",
    taskId: "task-20260624-001",
    mainContentId: "main-content-001",
    platformContentId: "platform-content-001",
    actionType: "generate_platform_content",
    inputSummary: "基于主内容生成小红书版本。",
    outputSummary: "生成图文笔记版初稿，并保留标题备选。",
    modelName: "gpt-5.1-mini",
    status: "succeeded",
    createdAt: "2026-06-24T15:56:00+08:00",
  },
  {
    id: "ai-log-003",
    taskId: "task-20260624-001",
    mainContentId: "main-content-001",
    platformContentId: "platform-content-002",
    actionType: "generate_platform_content",
    inputSummary: "基于主内容生成公众号长文版本。",
    outputSummary: "生成深度版长文结构，待人工排版确认。",
    modelName: "gpt-5.1",
    status: "succeeded",
    createdAt: "2026-06-24T16:01:00+08:00",
  },
];

const taskListItems: ContentTaskListItem[] = contentTasks.map((task) => ({
  task,
  mainContent: mainContents.find((item) => item.taskId === task.id) ?? null,
  platforms: taskPlatformTargets
    .filter((target) => target.taskId === task.id)
    .map((target) => ({
      target,
      platform:
        PLATFORM_DEFINITIONS.find((platform) => platform.id === target.platformId)!,
      platformContent:
        platformContents.find(
          (content) =>
            content.taskId === target.taskId &&
            content.platformId === target.platformId,
        ) ?? null,
    })),
}));

const taskDetails: ContentTaskDetail[] = contentTasks.map((task) => ({
  task,
  mainContent: mainContents.find((item) => item.taskId === task.id)!,
  platformItems: taskPlatformTargets
    .filter((target) => target.taskId === task.id)
    .map((target) => ({
      target,
      platform:
        PLATFORM_DEFINITIONS.find((platform) => platform.id === target.platformId)!,
      content:
        platformContents.find(
          (content) =>
            content.taskId === target.taskId &&
            content.platformId === target.platformId,
        ) ?? null,
      strategy:
        platformPublishStrategies.find(
          (strategy) =>
            strategy.taskId === target.taskId &&
            strategy.platformId === target.platformId,
        ) ?? null,
      latestPublishTask:
        publishTasks.find(
          (publishTask) =>
            publishTask.taskId === target.taskId &&
            publishTask.platformId === target.platformId,
        ) ?? null,
    })),
  publishTasks: publishTasks.filter((item) => item.taskId === task.id),
  publishLogs: publishLogs.filter((log) =>
    publishTasks.some(
      (publishTask) =>
        publishTask.taskId === task.id && publishTask.id === log.publishTaskId,
    ),
  ),
  aiGenerationLogs: aiGenerationLogs.filter((item) => item.taskId === task.id),
}));

export const mockContentOpsData: ContentOpsMockData = {
  platforms: PLATFORM_DEFINITIONS,
  contentTasks,
  mainContents,
  platformTemplates,
  taskPlatformTargets,
  platformContents,
  platformPublishStrategies,
  publishTasks,
  publishLogs,
  aiGenerationLogs,
  taskDetails,
  taskListItems,
};

export const dashboardMetrics = [
  {
    label: "活跃内容任务",
    value: String(mockContentOpsData.contentTasks.length).padStart(2, "0"),
    note: "当前示例项目先用 1 条真实结构化任务跑通工作台主链路。",
  },
  {
    label: "待人工确认平台稿",
    value: String(
      mockContentOpsData.platformContents.filter(
        (item) => item.publishStatus === "pending_confirmation",
      ).length,
    ).padStart(2, "0"),
    note: "高风险或需人工排版的平台稿会自动进入待确认状态。",
  },
  {
    label: "已建模发布通道",
    value: "03",
    note: "manual 已可演示，browser_sync 与 api_publish 已进入统一数据模型。",
  },
];

export function getTaskDetail(taskId: string) {
  return mockContentOpsData.taskDetails.find((item) => item.task.id === taskId);
}
