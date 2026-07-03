"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LayoutGrid, PenSquare, Settings2 } from "lucide-react";
import type { ReactNode } from "react";

const navItems = [
  {
    href: "/",
    label: "工作台总览",
    description: "看任务盘面、风险与通道状态。",
    icon: LayoutGrid,
  },
  {
    href: "/tasks/task-20260624-001",
    label: "任务工作区",
    description: "主内容、平台稿、发布策略与执行记录。",
    icon: PenSquare,
  },
  {
    href: "/settings",
    label: "平台与集成设置",
    description: "模板、环境变量、后续接入准备。",
    icon: Settings2,
  },
];

export function AppShell({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#efe9dd,transparent_34%),linear-gradient(180deg,#fbf7ef_0%,#f7f1e5_48%,#f3ede2_100%)] text-[var(--ink-strong)]">
      <div className="mx-auto grid min-h-screen max-w-[1480px] gap-6 px-4 py-4 lg:grid-cols-[300px_minmax(0,1fr)] lg:px-6">
        <aside className="rounded-[28px] border border-[rgba(54,45,31,0.12)] bg-[rgba(255,250,242,0.88)] p-5 shadow-[0_20px_60px_rgba(80,61,30,0.08)] backdrop-blur">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">
              Content Ops Workbench
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.04em]">
              内容运营工作台
            </h1>
            <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">
              沿既定文档方向，把主内容、平台稿、风险确认和多通道发布先做成一套能跑通的工作台。
            </p>
          </div>

          <nav className="space-y-3" aria-label="主导航">
            {navItems.map(({ href, label, description, icon: Icon }) => {
              const active = pathname === href;

              return (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    "block rounded-[22px] border px-4 py-4 transition",
                    active
                      ? "border-[rgba(56,94,87,0.34)] bg-[rgba(83,125,118,0.12)] shadow-[0_12px_30px_rgba(83,125,118,0.14)]"
                      : "border-transparent bg-[rgba(255,255,255,0.56)] hover:border-[rgba(54,45,31,0.1)] hover:bg-white",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-[rgba(83,125,118,0.14)] p-2 text-[var(--accent-deep)]">
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink-strong)]">
                        {label}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[var(--ink-soft)]">
                        {description}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 rounded-[24px] border border-[rgba(56,94,87,0.18)] bg-[linear-gradient(180deg,rgba(83,125,118,0.12),rgba(83,125,118,0.04))] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-deep)]">
              当前推进顺序
            </p>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-[var(--ink-soft)]">
              <li>1. 工作台本体</li>
              <li>2. browser_sync 增强版</li>
              <li>3. 稳定平台深度接入</li>
            </ol>
          </div>
        </aside>

        <main className="rounded-[32px] border border-[rgba(54,45,31,0.08)] bg-[rgba(255,252,247,0.92)] px-5 py-6 shadow-[0_24px_80px_rgba(77,58,25,0.08)] lg:px-8">
          <header className="mb-8 rounded-[28px] border border-[rgba(54,45,31,0.1)] bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(242,237,226,0.9))] px-5 py-5 lg:px-7">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--ink-muted)]">
              {eyebrow}
            </p>
            <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-3xl font-semibold tracking-[-0.05em] lg:text-4xl">
                  {title}
                </h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--ink-soft)] lg:text-base">
                  保持“主内容先行、分平台派生、草稿优先、风险先于发布”的执行顺序，把已经确认的产品规则直接落实到项目结构里。
                </p>
              </div>
              <div className="rounded-full border border-[rgba(56,94,87,0.16)] bg-[rgba(83,125,118,0.08)] px-4 py-2 text-sm font-medium text-[var(--accent-deep)]">
                MVP 起步项目
              </div>
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
