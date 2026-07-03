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
├── rules/         # 规则库（8 个中文命名规范文件）
├── memory/        # OVO 内部日志（简洁接续用）
├── projects/      # 项目目录（可部署）
├── skills/        # 工作区技能
├── canvas/        # 保留目录（未使用）
├── vault/         # 保留目录（未使用）
├── templates/     # 通用模板
└── scripts/       # 自动化脚本
```

## 各目录用途

| 目录 | 写给谁 | 用途 |
|------|--------|------|
| `rules/` | OVO | 分主题的详细规范（8 个文件），AGENTS.md 引用到此 |
| `memory/` | OVO | 每日简洁日志，方便下次接续 |
| `projects/` | OVO + EK | 独立项目目录，支持直接部署 |
| `skills/` | OVO | 工作区独有技能 |
| `canvas/` | OVO | 保留目录（未使用） |
| `vault/` | EK | 保留目录（未使用） |
| `templates/` | OVO | 各类模板 |
| `scripts/` | OVO | 自动化脚本 |

## 核心原则

详见 `AGENTS.md`。

## 框架详解

工作区完整的架构蓝图（数据流、规则体系、决策记录、扩展指南）见：
[`projects/workspace-init/README.md`](projects/workspace-init/README.md)

---

_Updated: 2026-07-03 | OVO 🦉_
