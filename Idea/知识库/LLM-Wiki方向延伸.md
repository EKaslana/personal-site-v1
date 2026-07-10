---
created: 2026-07-10
tags: [idea, LLM-Wiki, 知识库, 方向规划]
status: seedling
---

# LLM Wiki 方向延伸

## 背景

当前 OVO 工作区是一个 **Agent Workspace**，核心模式是：

> EK 写日记/随笔 → OVO 读取 → 结构化为 `memory/` + `projects/` → 会话时加载 context → 接续工作

目标：管理"我做了什么"——工作追踪、项目状态、上下文连续性。

Karpathy 的 LLM Wiki 是另一个方向：**Research Knowledge Compiler**，核心模式是：

> 外部文章/论文 → LLM 读取 → 编译为概念页/实体页/对比表 → 查询回答 → 好回答归档回 wiki

目标：管理"我知道了什么"——知识沉淀、跨来源综合、复利增长。

两者互补，不冲突。

## 已对齐的部分

- ✅ 分工模式：EK 写原始内容，OVO 负责结构化和维护
- ✅ Schema 文件：`AGENTS.md` 相当于 Wiki 的 schema
- ✅ Git + Markdown + Obsidian 技术栈
- ✅ 日志系统：`memory/` 类似 `log.md`
- ✅ 主动维护：OVO 每天整理、归档、提取想法

## 需要新增的部分（如要延伸）

```
工作区（已有）        LLM Wiki（新建）
├── memory/           ├── raw/          ← 外部资料（文章/论文/网页）
├── projects/         ├── wiki/         ← 编译后的知识页面
├── rules/            └── CLAUDE.md     ← Wiki schema
└── AGENTS.md
```

### 具体要建的

1. `raw/` 目录 — 存外部来源（只读，LLM 不改）
2. `wiki/` 目录 — LLM 编译的概念页/实体页/对比表（LLM 写，人读）
3. 工作流：Ingest（摄入）→ Query（查询 + 归档）→ Lint（健康检查）
4. 可在 `AGENTS.md` 中增加对应的 Wiki 操作规则

## 状态

🟡 方向已明确，尚未落地。

## 相关材料

- `special-topics/LLM-Wiki/Karpathy-LLM-Wiki-原始gist中文版.md` — Karpathy 原文存档
- Karpathy 原始 gist：https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
- 原始推文：https://x.com/karpathy/status/2039805659525644595
