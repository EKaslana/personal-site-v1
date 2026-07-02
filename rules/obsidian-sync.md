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
│   └── EK随笔/                  # EK 写的零散想法
│       └── YYYY/M月/
│           └── DD-随记.md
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
| EK 随笔 | `DD-随记.md` | `02-随记.md` |
| 专项笔记 | `中文概要.md` | `工作区搭建原则.md` |

---

## 每日整理流程

### OVO 职责（每会话结束时）

1. 更新 `OVO工作概要/YYYY/M月/DD-今日工作概要.md`
2. 内容包含：今日目标、完成事项、关键决策、未完成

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
