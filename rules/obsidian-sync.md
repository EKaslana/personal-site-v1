# Obsidian 桥接细则

> OVO 工作区 ↔ EK Obsidian vault 之间的联动规则。

---

## Vault 路径

- **本地**：`~/Desktop/work-obsidian/`
- 不链入 workspace，独立存放

---

## 目录结构

```
~/Desktop/work-obsidian/
├── daily/                       # 📓 日常
│   ├── OVO工作概要/             # OVO 写的今日工作概要
│   │   └── YYYY/M月/
│   │       └── DD-今日工作概要.md
│   └── EK随笔/                  # EK 写的原始日记（Obsidian 日记插件生成）
│       └── YYYY/
│           ├── M月/             # 原始日记：YYYY-MM-DD.md（Obsidian 默认格式）
│           └── M月-随笔/        # OVO 整理的版本
│               └── YYYY-MM-DD.md
├── special-topics/              # 后期从 daily 提取的专项库
├── inbox/                       # Obsidian 自动生成的未分类文件
├── attachments/                 # 图片附件
└── templates/                   # Obsidian 模板（Templater 插件用）
```

---

## 文件命名

| 类型 | 格式 | 例子 |
|------|------|------|
| OVO 工作概要 | `DD-今日工作概要.md` | `02-今日工作概要.md` |
| EK 原始日记 | `YYYY-MM-DD.md`（Obsidian 日记插件格式） | `2026-07-02.md` |
| OVO 整理随笔 | `YYYY-MM-DD.md` | `2026-07-02.md` |
| 专项笔记 | `中文概要.md` | `工作区搭建原则.md` |

---

## 每日整理流程

### OVO 职责（每会话结束时，依次执行）

1. **更新 OVO 内部日志** — `workspace/memory/YYYY-MM-DD.md`
2. **更新 OVO 工作概要** — `OVO工作概要/YYYY/M月/DD-今日工作概要.md`
3. **整理 EK 随笔** — 读 `EK随笔/YYYY/M月/YYYY-MM-DD.md` → 写入 `M月-随笔/YYYY-MM-DD.md`
4. **git 备份** — `cd ~/.openclaw/workspace && git add -A && git commit -m "..." && git push`

内容要求：
- 今日工作概要：今日目标、完成事项、关键决策、未完成
- 整理随笔：提取要点、归类、结构化
- commit 信息：中文概要，清晰表达做了什么

### 专项库提取（运行一段时间后）

OVO 定期扫描 `daily/OVO工作概要/`，将同类内容整理到 `special-topics/`：
- 工作区搭建相关 → `special-topics/工作区搭建.md`
- 规则相关 → `special-topics/规则规划.md`

### 随笔归纳（每天结束前）

OVO 读 `daily/EK随笔/` 中当天的随记 → 提取要点、归类、关联到相关项目。

---

## Obsidian 配置建议

| 设置 | 建议值 |
|------|--------|
| 附件文件夹 | `attachments/` |
| 新笔记位置 | `inbox/` |
| 模板文件夹 | `templates/` |
| 插件推荐 | Templater + Git + Calendar |

---

_Updated: 2026-07-02 | 首次建立_
