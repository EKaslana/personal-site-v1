# Product Flow Agent

一个面向小白的网页交互式 Agent Demo，用来把一个模糊产品想法，按「问题 -> 定义 -> 方案 -> 最小 Demo -> 实现 -> 展示 -> 最终 PRD」的流程，逐步整理成结构化 PRD。

## 适合谁用

- 想把脑海中的产品想法快速变成 PRD 的新手
- 想练习产品流程拆解的独立开发者
- 想先做 Demo，再逐步接入真实 AI 能力的团队

## 核心流程

1. 需求发现 Problem Discovery
2. 问题定义 Problem Definition
3. 方案设计 Solution Design
4. 最小 Demo / MVP 设计
5. 实现路径 Build Plan
6. 展示与迭代 Ship & Iterate
7. 最终 PRD 输出

每一步都支持：

- 用户补充输入
- 限制条件输入
- 扩展方向输入
- 阶段记忆输入
- 结构化生成
- 保存
- 锁定
- 重新生成

## 本地运行

```bash
npm install
npm run dev
```

默认访问：

- [http://localhost:3000](http://localhost:3000)

## DeepSeek API 配置

项目已通过服务端路由接入 DeepSeek API，API key 只从本地 `.env` 读取，不会暴露给浏览器。

```env
DEEPSEEK_API_KEY=你的 DeepSeek API Key
DEEPSEEK_MODEL=deepseek-v4-flash
```

说明：

- 点击“生成 / 重新生成本步骤”时会优先调用 `/api/generate-step`
- 如果 API key 未配置、请求失败或返回格式不合法，会自动回退到本地 mock Agent
- `.env` 已被 `.gitignore` 忽略，不会提交到 GitHub

## 智谱 CogVideoX-3 视频生成配置（MVP）

当前版本新增了一个最小可用的视频生成面板，入口在 `/workspace`。它通过服务端路由调用智谱 `CogVideoX-3` 异步视频接口，首版只做文生视频，不暴露密钥给浏览器。

```env
ZAI_API_KEY=你的智谱 API Key
ZHIPU_VIDEO_MODEL=cogvideox-3
```

说明：

- 点击工作台里的“生成视频”会先创建智谱视频任务，再轮询异步结果，直到返回结果视频 URL
- 当前默认模型是 `cogvideox-3`，聚焦 5-10 秒产品概念短片，默认使用 `quality` 模式与 30fps
- 现有面板只开放三种常用尺寸：`1280x720`、`720x1280`、`1024x1024`
- 智谱官方能力还支持图生视频、首尾帧生视频、最高 4K 等更高阶模式；本项目当前 MVP 仍只覆盖文生视频
- 真实生成会消耗智谱视频调用额度，使用前需要在智谱开放平台创建 API key

## 项目结构

```text
product-flow-agent/
  package.json
  README.md
  src/
    app/
      layout.tsx
      page.tsx
    components/
      MemoryPanel.tsx
      PRDPreview.tsx
      ProjectSetup.tsx
      StepEditor.tsx
      StepNav.tsx
    lib/
      agent.ts
      agentSystem.ts
      prd.ts
      stepInputs.ts
      storage.ts
      types.ts
    styles/
      globals.css
```

## mock Agent 如何工作

- 当前版本使用 `src/lib/agentSystem.ts` 提供可扩展 Agent 注册表
- 当前已区分两类任务：
  - `generate-step`：生成当前步骤结构化内容
  - `suggest-constraints`：生成当前步骤限制范围建议
- 每个流程步骤都有独立 Step Agent：
  - 需求发现 Agent
  - 问题定义 Agent
  - 方案设计 Agent
  - MVP 设计 Agent
  - 实现路径 Agent
  - 展示迭代 Agent
- `src/lib/agent.ts` 中的 `mockAgentGenerate()` 会通过 Agent 注册表分发任务
- 它会读取：
  - 项目初始想法
  - 当前步骤输入
  - 当前步骤限制
  - 当前步骤记忆
  - 全局记忆
  - 前面步骤已确认内容
  - 锁定步骤内容
- 然后输出统一结构：

```json
{
  "summary": "",
  "keyQuestions": [],
  "analysis": "",
  "suggestedOutput": {},
  "risks": [],
  "decisions": [],
  "extensionSpace": [],
  "nextStepHint": ""
}
```

## 如何扩展 Agent 系统

1. 打开 [src/lib/agentSystem.ts](/Users/xuyiran/Desktop/project/01_代码项目/01_进行中/product-flow-agent/src/lib/agentSystem.ts)
2. 如需增加任务类型，扩展 `AgentTaskType`
3. 打开 [src/lib/agent.ts](/Users/xuyiran/Desktop/project/01_代码项目/01_进行中/product-flow-agent/src/lib/agent.ts)
4. 为步骤 Agent 增加新的任务处理函数，或新增新的 Agent
5. 保持页面调用稳定，让 UI 继续通过统一入口触发 Agent 任务

如需修改 mock 生成质量，优先修改 `buildStepOutput()`、`buildConstraintSuggestionsForStep()` 和步骤 Agent 注册逻辑。

## 如何接入真实 LLM API

当前已预留 `callLLM()` 接口：

1. 打开 [src/lib/agent.ts](/Users/xuyiran/Desktop/project/01_代码项目/01_进行中/product-flow-agent/src/lib/agent.ts)
2. 用真实 API 调用替换 `callLLM()`
3. 在具体 Step Agent 的 `generateStep` 中按需切换：
   - 先调用真实 LLM
   - 失败时回退到 `mockAgentGenerate()`

建议接入方式：

- 前端直连测试：仅用于本地 Demo
- 后端代理：适合正式项目
- 保持返回结构不变，避免影响页面组件

## 如何部署

### 本地演示

- 直接运行 `npm run dev`

### 生产部署

- Vercel
- Netlify
- 任意支持 Next.js 的 Node 环境

如果后续加入真实 API，建议：

- 使用环境变量保存密钥
- 将模型调用迁移到服务端路由
- 对视频输出补对象存储，避免直接暴露临时 URL

## 后续扩展方向

- 接入真实 LLM API
- 增加多项目管理
- 增加步骤版本历史
- 增加一键导出 PDF
- 增加团队协作批注
- 增加模板市场


## 发布与入库前建议

- 先看 `00_发布前检查清单.md`
- 再看 `00_本地运行与入库边界.md`
