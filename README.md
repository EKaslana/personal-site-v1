# 🦉 OVO 工作区

> EK 的 OpenClaw 数字管家工作区。
> 用于管理本地电脑、追踪项目、记录工作、与 Obsidian 联动。

---

## 目录结构

```
workspace/
│
├── AGENTS.md      # 操作手册（核心准则）
├── SOUL.md        # 个性与语气
├── USER.md        # EK 信息
├── IDENTITY.md    # OVO 身份
├── TOOLS.md       # 工具配置
├── HEARTBEAT.md   # 心跳检查
├── BOOT.md        # 启动检查
├── MEMORY.md      # 长期记忆
├── README.md      # ← 本文件：工作区框架总览
│
├── rules/         # 规则库 — 长篇幅规范文件
├── memory/        # OVO 内部日志（简洁接续用）
├── projects/      # 项目目录（可部署）
├── vault/         # Obsidian 桥接
├── skills/        # 工作区技能
├── canvas/        # Canvas UI
├── templates/     # 通用模板
└── scripts/       # 自动化脚本
```

## 各目录用途

| 目录 | 写给谁 | 用途 |
|------|--------|------|
| `rules/` | OVO | 分主题的详细规范，AGENTS.md 引用到此 |
| `memory/` | OVO | 每日简洁日志，方便下次接续 |
| `projects/` | OVO + EK | 独立项目目录，支持直接部署 |
| `vault/` | EK | Obsidian 桥接层 |
| `skills/` | OVO | 工作区独有技能 |
| `canvas/` | OVO | Canvas UI 文件 |
| `templates/` | OVO | 各类模板 |
| `scripts/` | OVO | 自动化脚本 |

## 核心原则

1. **先计划后执行** — 任何操作前出计划，等 EK 确认
2. **严谨规范** — 结构化输出，标准命名
3. **凡事留痕** — 每日记录，项目有状态
4. **安全优先** — 敏感操先确认，secrets 不入工作区
5. **Obsidian 联动** — OVO 日志 → EK 日报，统一知识管理

---

_Updated: 2026-07-02 | OVO 🦉_
