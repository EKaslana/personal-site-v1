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
4. **汇总线程任务上下文** — 整理当日所有 `task-context` 记录，归档到 memory/
5. **提取零散想法到 Idea/** — 扫描当日内容，发现独立概念且未落地的想法 → 用 `workspace/templates/idea.md` 模板在 `Idea/` 对应分类下新建文件
6. **更新双链** — 扫描当日内容，关联到 `special-topics/`、`Idea/`、`projects/` 等目录
7. **git 备份** — `cd ~/.openclaw/workspace && git add -A && git commit -m "..." && git push`

内容要求：
- 今日工作概要：今日目标、完成事项、关键决策、未完成
- 整理随笔：提取要点、归类、结构化
- 双链更新：在随笔末尾添加相关专题/项目的 Obsidian 链接
- commit 信息：中文概要，清晰表达做了什么

---

### 任务上下文记录

#### 思维中记录
- 目标转换时，在 `memory/YYYY-MM-DD.md` 末尾追加 `## 📎 任务上下文` 段落
- 格式：
```
### 时间 → 任务名称
✅ 已完成内容
❌ 未完成内容  
💡 关键决策  
➡️ 下一步建议
```

#### 每日汇总
- 在 OVO 工作概要中新增 `## 🧵 线程/任务汇总` 段落
- 每条任务 1-2 行总结

---

### 双链更新规则

#### 原则
- EK 只需写原始日记（自由格式，不加链接）
- OVO 在整理时负责打双链

#### 更新时机
1. **每会话结束** — 当日随笔中，关联已有的 `special-topics/` 和 `vault/daily/` 外其他目录
2. **新增专题时** — 新的 `special-topics/*.md` 创建后，扫描历史随笔，添加反向链接

#### 双链格式
```markdown
## 🔗 相关链接
- [[专题名称]] — 匹配理由
- [[项目名称]] — 匹配理由
```

#### Idea 提取格式
- 用 `workspace/templates/idea.md` 模板
- 文件命名：`中文概要.md`（无日期，无 kebab-case）
- 文件位置：`Idea/对应分类/中文概要.md`
- 内容保持轻量：背景 + 核心思路即可，不展开
- 底部自动添加反向链接 `🔗 [[分类索引]]`

#### 双链格式
- 索引 → 文件：`[[文件名]]`（同级目录）或 `[[目录/文件名]]`（跨目录）
- 文件 → 索引：`[[目录/索引名]]`
- 跨目录链接：`[[special-topics/比赛项目/比赛索引|比赛索引]]`（用 `|` 后指定显示名）
- Obsidian 从 vault 根目录解析路径

#### 匹配规则
| 当日内容涉及 | 链接到 | 例子 |
|-------------|--------|------|
| 特定主题/话题 | `special-topics/主题.md` | 提到「风控」→ `[[风控系统搭建原则]]` |
| 项目相关工作 | `projects/项目名/` | 提到「工作区框架」→ `[[workspace-init]]` |

#### 后期拓展
当 `special-topics/` 下文件增多后，OVO 维护一个主题关键词表，提高匹配准确率。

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
