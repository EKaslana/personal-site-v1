# OVO Database — 结构化知识库

> 零依赖 SQLite + FTS5 知识持久化层。
> OVO 的"第二大脑"：结构化的跨会话记忆。

## 架构

```
ovodb/
├── ovodb.sqlite      ← SQLite 数据库 (gitignored)
├── schema.sql        ← Schema 定义 (版本受控)
└── README.md         ← 本文件

scripts/ovodb.py      ← CLI 工具 (版本受控)
skills/knowledge-search/  ← OVO 使用技能的入口
```

## 核心表

| 表 | 用途 | 检索方式 |
|----|------|----------|
| `memory_entries` | 知识条目（偏好/项目/环境/约定/经验/决策/待办） | FTS5 + Embedding |
| `memory_fts` | FTS5 全文索引 | 自动同步触发器 |
| `sessions` | 会话元数据 | + sessions_fts |
| `projects` | 项目状态镜像 | 结构化查询 |
| `skill_metadata` | 技能目录索引 | 标签/分类过滤 |
| `entity_links` | 实体关系图谱 | 双向查询 |
| `daily_logs` | 每日日志元数据 | 日期范围 |

## 双层记忆策略

```
热层 (MEMORY.md, ~4K chars)
  ├─ system prompt 中持续可见
  └─ 高频访问/当前上下文信息
          ↓ 溢出/归档
冷层 (ovodb.sqlite)
  ├─ FTS5 关键词搜索 (~ms)
  ├─ Embedding 语义搜索
  └─ 关系图谱查询
```

## 关键设计

- **统一索引**：每条记忆同时走 FTS5 + 可选 Embedding
- **关系图谱**：`entity_links` 支持精确关联查询（哪个决策来自哪个会话的哪个项目）
- **类型安全**：category/priority/relation 全部 CHECK 约束
- **零依赖**：stdlib only（Python + SQLite + urllib）

## CLI 工具

```bash
python3 scripts/ovodb.py --help
```

---

*Created: 2026-07-13*
