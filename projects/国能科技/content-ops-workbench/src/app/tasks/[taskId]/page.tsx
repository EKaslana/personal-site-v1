import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import {
  channelLabels,
  executionStatusLabels,
  publishModeLabels,
  publishStatusLabels,
  reviewStatusLabels,
  riskLevelLabels,
  taskStatusLabels,
} from "@/lib/constants";
import { getTaskDetail } from "@/lib/mock-data";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const { taskId } = await params;
  const record = getTaskDetail(taskId);

  if (!record) {
    notFound();
  }

  return (
    <AppShell eyebrow="Task Workspace" title={record.task.title}>
      <div className="space-y-6">
        <SectionCard
          kicker="Task Summary"
          title="主内容与任务状态"
          description="这里先把主内容、素材备注和任务状态集中在一个工作区里。后面接 Supabase 后，可以直接用这块结构承接真实 task + main_content 查询。"
        >
          <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[24px] bg-[rgba(244,239,228,0.72)] p-5">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge
                  label={taskStatusLabels[record.task.taskStatus]}
                  tone="teal"
                />
                <StatusBadge
                  label={`主内容版本 ${record.mainContent.versionNo}`}
                />
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-[var(--ink-strong)]">
                {record.mainContent.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
                {record.mainContent.body}
              </p>
            </div>

            <div className="rounded-[24px] border border-[rgba(54,45,31,0.09)] bg-white p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--ink-muted)]">
                素材与备注
              </p>
              <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
                {record.mainContent.assetNotes}
              </p>
              <div className="mt-5 grid gap-3 text-sm text-[var(--ink-soft)]">
                <div className="flex items-center justify-between rounded-[18px] bg-[rgba(244,239,228,0.56)] px-4 py-3">
                  <span>AI 参与生成</span>
                  <span>{record.mainContent.lastGeneratedByAi ? "是" : "否"}</span>
                </div>
                <div className="flex items-center justify-between rounded-[18px] bg-[rgba(244,239,228,0.56)] px-4 py-3">
                  <span>最近活跃</span>
                  <span>{record.task.lastActivityAt}</span>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          kicker="Platform Contents"
          title="分平台内容"
          description="每个平台内容单独存、单独看、单独改，这样主内容更新时才能精确提示哪些平台稿需要重新生成或人工确认。"
        >
          <div className="grid gap-4 xl:grid-cols-2">
            {record.platformItems.map((item) => (
              <article
                key={item.target.id}
                className="rounded-[24px] border border-[rgba(54,45,31,0.08)] bg-[rgba(255,252,247,0.92)] p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={item.platform.name} tone="teal" />
                  {item.content ? (
                    <>
                      <StatusBadge
                        label={reviewStatusLabels[item.content.reviewStatus]}
                        tone="neutral"
                      />
                      <StatusBadge
                        label={publishStatusLabels[item.content.publishStatus]}
                        tone={
                          item.content.publishStatus === "failed"
                            ? "rose"
                            : item.content.publishStatus === "published_to_draft"
                              ? "emerald"
                              : "amber"
                        }
                      />
                    </>
                  ) : (
                    <StatusBadge label="未生成平台稿" tone="neutral" />
                  )}
                </div>
                <h4 className="mt-4 text-lg font-semibold tracking-[-0.03em] text-[var(--ink-strong)]">
                  {item.content?.title ?? "未设置标题"}
                </h4>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  {item.content?.body ?? "当前平台稿尚未生成。"}
                </p>
                {item.content ? (
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--ink-muted)]">
                    <span>版本 {item.content.versionNo}</span>
                    <span>格式 {item.content.contentFormat}</span>
                    <span>需重新生成 {item.content.needsRegeneration ? "是" : "否"}</span>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </SectionCard>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <SectionCard
            kicker="Strategies"
            title="发布策略与风险复核"
            description="高风险不会静默直发，而是先降级为草稿待确认。这个策略和发布执行是分层建模的。"
          >
            <div className="space-y-4">
              {record.platformItems.map((item) => (
                <div
                  key={`strategy-${item.target.id}`}
                  className="rounded-[22px] border border-[rgba(54,45,31,0.08)] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold text-[var(--ink-strong)]">
                      {item.platform.name}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {item.strategy ? (
                        <>
                          <StatusBadge
                            label={publishModeLabels[item.strategy.publishMode]}
                            tone="neutral"
                          />
                          <StatusBadge
                            label={channelLabels[item.strategy.preferredChannel]}
                            tone="teal"
                          />
                          <StatusBadge
                            label={riskLevelLabels[item.strategy.riskLevel]}
                            tone={
                              item.strategy.riskLevel === "high"
                                ? "rose"
                                : item.strategy.riskLevel === "medium"
                                  ? "amber"
                                  : "emerald"
                            }
                          />
                        </>
                      ) : (
                        <StatusBadge label="未配置发布策略" tone="neutral" />
                      )}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                    {item.strategy?.riskReason ?? "该平台尚未配置风险说明。"}
                  </p>
                  {item.strategy ? (
                    <div className="mt-4 grid gap-3 text-sm text-[var(--ink-soft)] lg:grid-cols-2">
                      <div className="rounded-[18px] bg-[rgba(244,239,228,0.56)] px-4 py-3">
                        自动降级：{item.strategy.autoDowngradedToDraft ? "是" : "否"}
                      </div>
                      <div className="rounded-[18px] bg-[rgba(244,239,228,0.56)] px-4 py-3">
                        二次确认：{item.strategy.requiresSecondConfirmation ? "需要" : "不需要"}
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            kicker="Execution"
            title="发布任务与执行记录"
            description="manual、browser_sync、api_publish 最终都统一落到 publish_tasks 与 publish_logs，这样后续真实接通道时不需要重构页面。"
          >
            <div className="space-y-4">
              {record.publishTasks.map((publishTask) => {
                const platform = record.platformItems.find(
                  (item) => item.platform.id === publishTask.platformId,
                )?.platform;

                return (
                  <article
                    key={publishTask.id}
                    className="rounded-[22px] border border-[rgba(54,45,31,0.08)] bg-[rgba(255,252,247,0.92)] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[var(--ink-strong)]">
                          {platform?.name ?? publishTask.platformId}
                        </p>
                        <p className="mt-1 text-sm text-[var(--ink-soft)]">
                          {channelLabels[publishTask.channel]} ·{" "}
                          {publishModeLabels[publishTask.publishMode]}
                        </p>
                      </div>
                      <StatusBadge
                        label={executionStatusLabels[publishTask.executionStatus]}
                        tone={
                          publishTask.executionStatus === "success" ||
                          publishTask.executionStatus === "draft_created"
                            ? "emerald"
                            : publishTask.executionStatus === "failed"
                              ? "rose"
                              : "amber"
                        }
                      />
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                      {publishTask.resultSummary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--ink-muted)]">
                      <span>开始于 {publishTask.startedAt}</span>
                      {publishTask.finishedAt ? (
                        <span>完成于 {publishTask.finishedAt}</span>
                      ) : null}
                      {publishTask.platformReference ? (
                        <span>平台标识 {publishTask.platformReference}</span>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
