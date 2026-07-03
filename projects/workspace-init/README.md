---
created: 2026-07-02
updated: 2026-07-03
status: active
tags: [project, workspace, framework]
---

# workspace-init — 工作区框架规范

> OVO 工作区的架构蓝图。定义组件关系、数据流向、规则体系与扩展准则。

---

## 一、架构概览

OVO 工作区分两层运行：

```
┌─────────────────────────────────────────────────┐
│  Layer 1: OVO 内部工作区                         │
│  (~/.openclaw/workspace/)                       │
│                                                  │
│  会话 → memory/（temp）→ 总结今日 → memory/（归档）│
│                                ↓                 │
│                          git commit & push       │
└─────────────────────────────────────────────────┘
                        │ 触发「总结今日」
                        ▼
┌─────────────────────────────────────────────────┐
│  Layer 2: Obsidian vault (桌面)                  │
│  (~/Desktop/work-obsidian/)                     │
│                                                  │
│  OVO工作概要/    ← AI 直接执行                    │
│  EK随笔/整理版   ← AI 直接执行                    │
│  special-topics/ ← AI 出计划 → EK 确认           │
│  Idea/          ← AI 出计划 → EK 确认            │
└─────────────────────────────────────────────────┘
```

---

## 二、文件层级与归属

| 归属 | 目录 | 谁可见 | 内容特征 |
|------|------|--------|----------|
| 🏠 OVO 自用 | `rules/` | OVO | 执行规范，中文命名 |
| 🏠 OVO 自用 | `memory/` | OVO | 简洁日志，下个会话接续用 |
| 🏠 OVO 自用 | `scripts/` | OVO | 自动化脚本 |
| 🏠 OVO 自用 | `skills/` | OVO | 工作区技能（如 daily-summary） |
| 🏠 OVO 自用 | `templates/` | OVO | 通用模板 |
| 🔄 共享 | `projects/` | OVO + EK | 项目文档 |
| 🔄 共享 | `AGENTS.md` 等根文件 | OVO + EK | 行为准则、身份、记忆 |
| 📖 EK 可见 | `README.md` | EK + OVO | 工作区框架总览 |
| 📖 EK 可见 | Obsidian vault | EK | 工作概要、随笔、专项、Idea |

---

## 三、数据流向

```
典型一日的数据流：

会话开始 → BOOT.md 提议命名 (/name 主-项目-动作)
    │
任务切换 → memory/ 追加会话记录（临时列表）
    │
任务切换 → memory/ 追加会话记录
    │
EK 说「总结今日」
    │
    ├→ Phase 1（自动执行）
    │   ├── memory/ 会话记录汇总为完整日志
    │   ├── Obsidian 工作概要（区分专项）
    │   ├── 整理 EK 随笔（如有）
    │   └── git backup
    │
    └→ Phase 2（出计划→等待确认）
        ├── 提取想法到 Idea/（如有）
        ├── 提取专项到 special-topics/（如有）
        └── 更新双链（如有）
```

---

## 四、规则体系结构

| 文件 | 分类 | 内容 | 优先级影响 |
|------|------|------|-----------|
| `文件命名规范.md` | 格式 | 命名、格式化、commit | 所有新建文件 |
| `任务执行规范.md` | 流程 | 先计划后执行、流程锁定 | 任何操作前 |
| `文件创建规范.md` | 归属 | 文件归属表、禁止规则 | 创建新文件时 |
| `安全风控规范.md` | 安全 | 风控等级、凭证管理、权限申请 | 敏感操作 |
| `项目生命周期规范.md` | 管理 | 立项/暂停/归档、专项迁移 | 项目操作 |
| `Obsidian同步规范.md` | 联动 | 桥接细则、执行权限划分 | 总结今日 |
| `会话线程规范.md` | 会话 | 命名、生命周期、删除机制 | 会话管理 |
| `内部日志规范.md` | 记录 | 切换时临时记录、日终汇总 | 任务切换 |

**规则冲突处理：** 同一事项多条规则→以最严格为准。冲突时记入当日 memory/ 并说明最终采用的规则。

---

## 五、关键决策记录

| 日期 | 决策 | 原因 | 影响文件 |
|------|------|------|----------|
| 07-02 | 工作区分 OVO 内部 + Obsidian 两层 | 隔离内部日志与 EK 可见内容 | AGENTS.md, obsidian-sync |
| 07-03 | 线程命名 `主-子-项目-动作`，中文 | 一眼区分会话角色 | 会话线程规范.md |
| 07-03 | Embedding: SiliconFlow Qwen3-Embedding-4B | OpenAI 配额耗尽，本地无 Ollama | openclaw.json |
| 07-03 | Skill 归属：自用→workspace，共享→workshop | 灵活控制技能可见性 | skills/README.md |
| 07-03 | daily-summary 两阶段执行 | 区分直接执行与需确认的操作 | daily-summary/SKILL.md |
| 07-03 | rules/ 中文命名整理 | 面向用户，一眼理解用途 | 全部规则文件 |
| 07-03 | 流程锁定：计划→确认→执行 | 防止跳过确认步骤 | 任务执行规范.md |
| 07-03 | 框架自检每周六 | 定期评估框架健康度 | HEARTBEAT.md |

---

## 六、框架扩展指南

### 新增规则文件

1. 确定是全局规则（`rules/`）还是项目规则（`projects/<x>/rules/`）
2. 命名：中文，`领域-功能.md`
3. 必须在 `rules/README.md` 注册索引
4. 涉及 AGENTS.md 的引用同步更新

### 新增技能

1. OVO 判断归属 → 给出建议 → EK 确认
2. 自用 → `workspace/skills/<name>/SKILL.md`
3. 共享 → skill_workshop
4. 更新 `skills/README.md`

### 新增专项

1. 目录：`中文名称/`
2. 命名：`主题-说明.md`
3. 创建 README.md 做索引
4. 更新 `special-topics/README.md`

---

## 项目信息

- **创建**：2026-07-02
- **状态**：🟢 Active
- **技术栈**：OpenClaw 2026.6.11 · DeepSeek V4 Flash
- **目的**：搭建并维护 EK 的 OpenClaw 工作区框架

---

_由 OVO 🦉 维护 · 更新 2026-07-03_
