import { CheckCircle2, CircleDashed } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import { channelLabels } from "@/lib/constants";
import { integrationReadiness } from "@/lib/env";
import { mockContentOpsData } from "@/lib/mock-data";

export default function SettingsPage() {
  return (
    <AppShell eyebrow="Settings" title="平台与集成设置">
      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <SectionCard
            kicker="Integrations"
            title="环境变量就绪度"
            description="这一步先把 Supabase 和 OpenAI 的接入位准备好，不假设本地密钥已经配置。"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[24px] border border-[rgba(54,45,31,0.08)] bg-white p-5">
                <div className="flex items-center gap-3">
                  {integrationReadiness.supabase ? (
                    <CheckCircle2 className="text-emerald-600" size={20} />
                  ) : (
                    <CircleDashed className="text-amber-600" size={20} />
                  )}
                  <p className="font-semibold text-[var(--ink-strong)]">
                    Supabase
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  {integrationReadiness.supabase
                    ? "已检测到 NEXT_PUBLIC_SUPABASE_URL 与 NEXT_PUBLIC_SUPABASE_ANON_KEY。"
                    : "尚未检测到 Supabase 前端接入变量，当前页面仍使用示例数据运行。"}
                </p>
              </div>
              <div className="rounded-[24px] border border-[rgba(54,45,31,0.08)] bg-white p-5">
                <div className="flex items-center gap-3">
                  {integrationReadiness.openai ? (
                    <CheckCircle2 className="text-emerald-600" size={20} />
                  ) : (
                    <CircleDashed className="text-amber-600" size={20} />
                  )}
                  <p className="font-semibold text-[var(--ink-strong)]">
                    OpenAI Responses API
                  </p>
                </div>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  {integrationReadiness.openai
                    ? "已检测到 OPENAI_API_KEY，可以继续补 AI 生成与改写动作。"
                    : "尚未检测到 OPENAI_API_KEY，当前只保留 AI 服务接入结构。"}
                </p>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            kicker="Platform Matrix"
            title="平台能力矩阵"
            description="平台能力要单独建模，这样发布通道选择和风险编排才能共享同一份字典。"
          >
            <div className="space-y-4">
              {mockContentOpsData.platforms.map((platform) => (
                <div
                  key={platform.id}
                  className="rounded-[22px] border border-[rgba(54,45,31,0.08)] bg-[rgba(255,252,247,0.92)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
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
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        <SectionCard
          kicker="Next Connections"
          title="下一步接线建议"
          description="项目脚手架已经把数据模型、页面骨架和集成边界钉住。后面可以沿下面这条顺序继续接真实能力。"
        >
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="rounded-[24px] bg-[rgba(244,239,228,0.72)] p-5">
              <p className="text-sm font-semibold text-[var(--ink-strong)]">
                1. 接 Supabase
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                用真实表替换 mock 数据，先覆盖 content_tasks、main_contents、platform_contents。
              </p>
            </div>
            <div className="rounded-[24px] bg-[rgba(244,239,228,0.72)] p-5">
              <p className="text-sm font-semibold text-[var(--ink-strong)]">
                2. 接 OpenAI
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                先补主内容生成、分平台改写，再把动作日志写入 ai_generation_logs。
              </p>
            </div>
            <div className="rounded-[24px] bg-[rgba(244,239,228,0.72)] p-5">
              <p className="text-sm font-semibold text-[var(--ink-strong)]">
                3. 接 browser_sync
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                先做保存草稿和打开页面待确认，把执行状态统一回填到 publish_tasks。
              </p>
            </div>
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}
