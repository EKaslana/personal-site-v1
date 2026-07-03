# 内容运营工作台

这是“内容运营工作台”的起步项目，当前目标是把前期文档里已经确认的产品规则先落实到一个可运行的 `Next.js + TypeScript` 脚手架中。

当前实现重点：

- 工作台首页
- 任务工作区页面
- 平台与集成设置页
- `主内容 + 分平台内容` 的共享数据模型
- `manual / browser_sync / api_publish` 三类发布通道的统一界面表达
- `Supabase` 和 `OpenAI Responses API` 的接入预留

## 启动方式

1. 安装依赖

```bash
npm install
```

2. 如需准备后续真实接入，复制环境变量模板

```bash
cp .env.example .env.local
```

3. 启动开发环境

```bash
npm run dev
```

默认访问：[http://localhost:3000](http://localhost:3000)

## 当前目录结构

```text
src/
  app/
    page.tsx
    tasks/[taskId]/page.tsx
    settings/page.tsx
  components/
    AppShell.tsx
    MetricCard.tsx
    SectionCard.tsx
    StatusBadge.tsx
  lib/
    constants.ts
    env.ts
    mock-data.ts
    openai.ts
    supabase.ts
    types.ts
```

## 当前阶段说明

- 当前页面使用 `src/lib/mock-data.ts` 中的示例数据跑通结构。
- 当前不假设本地已经配置好 `Supabase` 或 `OpenAI`。
- `browser_sync` 目前仍处于结构预留阶段，尚未接入真实浏览器同步能力。

## 推荐下一步

1. 用真实 Supabase 表替换 mock 数据。
2. 增加主内容生成与分平台改写的服务动作。
3. 接入 `publish_tasks` / `publish_logs` 的真实回填。
4. 开始实现 `browser_sync` 的草稿保存链路。
