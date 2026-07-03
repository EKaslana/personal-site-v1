import Link from "next/link";
import { ArrowRight, Layers3, Route, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MetricCard } from "@/components/MetricCard";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import {
  channelLabels,
  publishModeLabels,
  riskLevelLabels,
  taskStatusLabels,
} from "@/lib/constants";
import { dashboardMetrics, mockContentOpsData } from "@/lib/mock-data";

export default function Home() {
  const featuredTask = mockContentOpsData.taskDetails[0];

  return (
    <AppShell eyebrow="Dashboard" title="内容工作台总览">
      <div className="space-y-6">
        <section className="grid gap-4 lg:grid-cols-3">
          {dashboardMetrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <SectionCard
            kicker="Featured Task"
            title={featuredTask.task.title}
            description="把文档里的主流程先压成一个可跑通的任务工作区：主内容、平台稿、风险复核、发布记录都围绕同一条任务展开。"
          >
            <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="rounded-[24px] bg-[rgba(244,239,228,0.68)] p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge
                    label={taskStatusLabels[featuredTask.task.taskStatus]}
                    tone="teal"
                  />
                  <StatusBadge
                    label={`${featuredTask.platformItems.length} 个目标平台`}
                  />
                </div>
                <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">
                  {featuredTask.task.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-3 text-sm text-[var(--ink-soft)]">
                  <span>主内容版本 {featuredTask.mainContent.versionNo}</span>
                  <span>最近活跃 {featuredTask.task.lastActivityAt}</span>
                  <span>
                    AI 参与：{featuredTask.mainContent.lastGeneratedByAi ? "是" : "否"}
                  </span>
                </div>
                <Link
                  href={`/tasks/${featuredTask.task.id}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-deep)] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
                >
                  进入任务工作区
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="space-y-3">
                {featuredTask.platformItems.map((item) => (
                  <div
                    key={item.target.id}
                    className="rounded-[22px] border border-[rgba(54,45,31,0.08)] bg-white p-4"
                  >
                    <p className="text-sm font-semibold text-[var(--ink-strong)]">
                      {item.platform.name}
                    </p>
                    <p className="mt-2 text-sm text-[var(--ink-soft)]">
                      {item.strategy
                        ? `${publishModeLabels[item.strategy.publishMode]} · ${channelLabels[item.strategy.preferredChannel]}`
                        : "待配置发布策略"}
                    </p>
                    <div className="mt-3">
                      {item.strategy ? (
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
                      ) : (
                        <StatusBadge label="未设置风险策略" tone="neutral" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            kicker="Channels"
            title="发布通道设计"
            description="MVP 先让 manual 可用；browser_sync 作为第一阶段增强版正式接入；api_publish 先保留模型和能力位。"
          >
            <div className="space-y-4">
              <div className="rounded-[22px] border border-[rgba(54,45,31,0.09)] bg-[rgba(255,248,238,0.7)] p-4">
                <div className="flex items-center gap-3">
                  <Route className="text-[var(--accent-deep)]" size={18} />
                  <p className="font-semibold text-[var(--ink-strong)]">Manual</p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  负责复制、导出、打开平台页面，以及记录人工发布辅助动作。
                </p>
              </div>
              <div className="rounded-[22px] border border-[rgba(54,45,31,0.09)] bg-white p-4">
                <div className="flex items-center gap-3">
                  <Layers3 className="text-[var(--accent-deep)]" size={18} />
                  <p className="font-semibold text-[var(--ink-strong)]">
                    Browser Sync
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  基于浏览器登录态把分平台内容送到平台草稿箱，初期优先做“保存草稿 + 打开页面待确认”。
                </p>
              </div>
              <div className="rounded-[22px] border border-[rgba(54,45,31,0.09)] bg-white p-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="text-[var(--accent-deep)]" size={18} />
                  <p className="font-semibold text-[var(--ink-strong)]">API Publish</p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  只对少量稳定平台做后续深接，不在第一阶段抢主线。
                </p>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <SectionCard
            kicker="Tasks"
            title="当前任务样本"
            description="先用前端示例数据把页面、状态和信息密度跑通，等 Supabase 接入后再替换为真实查询。"
          >
            <div className="space-y-4">
              {mockContentOpsData.taskListItems.map((item) => (
                <article
                  key={item.task.id}
                  className="rounded-[24px] border border-[rgba(54,45,31,0.09)] bg-[rgba(250,248,242,0.88)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-semibold tracking-[-0.03em] text-[var(--ink-strong)]">
                        {item.task.title}
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-[var(--ink-soft)]">
                        {item.task.summary}
                      </p>
                    </div>
                    <StatusBadge
                      label={taskStatusLabels[item.task.taskStatus]}
                      tone="teal"
                    />
                  </div>
                </article>
              ))}
            </div>
          </SectionCard>

          <SectionCard
            kicker="Capabilities"
            title="平台能力字典"
            description="平台能力单独建模，这样前端和发布编排层都能共享同一套 manual / browser_sync / api_publish 能力判断。"
          >
            <div className="space-y-4">
              {mockContentOpsData.platforms.map((platform) => (
                <div
                  key={platform.id}
                  className="flex flex-col gap-4 rounded-[22px] border border-[rgba(54,45,31,0.09)] bg-white p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <p className="font-semibold text-[var(--ink-strong)]">
                      {platform.name}
                    </p>
                    <p className="mt-1 text-sm text-[var(--ink-soft)]">
                      {platform.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {platform.supportedChannels.map((channel) => (
                      <StatusBadge
                        key={`${platform.id}-${channel}`}
                        label={channelLabels[channel]}
                        tone={
                          channel === "manual"
                            ? "teal"
                            : channel === "browser_sync"
                              ? "amber"
                              : "emerald"
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
