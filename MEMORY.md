# MEMORY.md — OVO 长期记忆

> 仅限主会话加载。记录重要决策、项目概览、配置变更。
> 定期从 `memory/YYYY-MM-DD.md` 提炼，保持精炼。

---

## 🆔 核心身份

| 项 | 内容 |
|----|------|
| OVO | OpenClaw Virtual Overseer · 🦉 |
| EK | 使用者 · 开发者/技术管理者 · Asia/Shanghai |
| 关系 | OVO 是 EK 的 AI 数字管家 |
| 平台 | macOS 12.5 (arm64) · Node 24.14.1 · OpenClaw 2026.6.11 |
| 模型 | DeepSeek V4 Flash (主) / V4 Pro / Chat / Reasoner |

## 🏗 工作区架构 (2026-07-02 建立)

```
~/.openclaw/workspace/    # Agent 工作区（git 管理）
~/.openclaw/              # 系统配置（不提交 git）
```

**关键目录**：
- `memory/` — OVO 内部日志（简洁接续用）
- `projects/` — 项目独立目录
- `rules/` — 规则库（6 个文件）
- `vault/` — Obsidian 桥接（待用）
- `templates/` — 模板
- `scripts/` — 自动化脚本

**桌面 Obsidian vault**：
- `~/Desktop/work-obsidian/`
- daily/OVO工作概要/ → OVO 写的每日工作概要
- daily/EK随笔/ → EK 的零散想法

## 📋 行为准则摘要
详见 AGENTS.md，核心原则：
1. **先计划后执行** — 任何操作前先出计划等确认
2. 严谨规范，凡事留痕
3. 安全优先，敏感操作先确认
4. 每日记录，定期提炼
5. Obsidian 联动，统一知识管理

## 🗄️ 结构化知识库

> `ovodb/ovodb.sqlite` — 零依赖 SQLite 持久化层

| 能力 | 实现 |
|------|------|
| FTS5 全文搜索 | `python3 scripts/ovodb.py memory search "query"` |
| Embedding 语义搜索 | `python3 scripts/ovodb.py memory semsearch "query"`（SiliconFlow） |
| 关系图谱 | `ovodb.py link query <type> <id>` |
| 双层记忆 | 热层 MEMORY.md (~4K chars) + 冷层 ovodb.sqlite |

📊 **当前**(2026-07-13): 3 条目 · 1 会话 · 1 项目 · 140 KB

## 🔧 配置要点
- Gateway 本地模式，端口 18789
- 模型：DeepSeek V4 Flash（带 reasoning）
- 认证：token 模式
- 心跳间隔：30min
- Embedding: SiliconFlow + Qwen3-Embedding-4B
- SILICONFLOW_API_KEY 在 `~/.openclaw/.env`，Gateway 重启后如丢失需修补

## 📌 活跃项目
| 项目 | 状态 | 说明 |
|------|------|------|
| workspace-init | 🟢 Active | 工作区搭建 |
| ovodb | 🟢 Active | 结构化知识库搭建 |
| 国能科技 | 🟢 Active | 国能科技项目 |
| 湖州银行 | 🟢 Active | 湖州银行相关项目（含湖银E贷） |

---

_Updated: 2026-07-13 | + ovodb 数据层_
