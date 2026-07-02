# 命名与格式规范

> 所有 OVO 创建的文件、目录、git commit 须遵循本规范。
> 兼顾 AI 可识别、人类可阅读、团队可协作。

---

## 📌 命名规则速查

```
日记/日报         → 2026-07-02-今日工作概要.md     # 强制日期+中文内容
内容笔记/文档     → 项目架构设计方案.md              # 中文概要，无日期
代码/配置         → package.json, sync-workspace.sh  # kebab-case
Python 模块/脚本  → data_processor.py               # snake_case（PEP 8）
目录              → projects/, rules/               # kebab-case
```

---

## 各类文件详细命名规则

### 日记/日报
- 格式：`YYYY-MM-DD-中文概要.md`
- 日期必须、中文概要必须
- 例子：`2026-07-02-工作区搭建记录.md`

### 内容笔记/文档
- 格式：`中文概要.md`
- 不加日期，不加 kebab-case
- 例子：`项目架构设计方案.md`、`风控系统搭建原则.md`

### 代码/配置文件
- 格式：`kebab-case.ext`
- JavaScript / TypeScript → `auth-middleware.ts`
- Shell → `sync-workspace.sh`
- YAML / JSON → `openclaw.json`, `docker-compose.yml`

### Python 代码
- 模块/脚本：`snake_case.py`（PEP 8）
- 类名：`PascalCase`
- 函数/变量：`snake_case`

### 目录命名
- 一律 `kebab-case`
- 单层扁平，除非有明确层级需要（如 `memory/templates/`）

---

## Markdown 格式

- 标题：`#` 一级 / `##` 二级 / `###` 三级，不跳级
- Obsidian 兼容 YAML frontmatter（规则文件除外）
- 列表用 `-` 或 `1.`，缩进 2 空格
- 代码块标注语言：` ```bash `、` ```json `
- 表格用 GFM 标准格式

---

## Git Commit 规范

- 信息用中文，简明扼要
- 格式：`<动词><名词>`，如「添加项目生命周期规则」「修复 README 路径错误」
- 内容较多时用 commit body 分行描述
- 提交时机：每次会话结束或完成一个独立任务时

---

## 模板用法

- 创建新项目 → 用 `templates/project.md`
- 沟通/计划 → 用 `templates/communication.md`
- 提取零散想法 → 用 `templates/idea.md`
- 任务上下文记录 → 用 `templates/task-context.md`
- OVO 每日日志 → 用 `memory/templates/daily.md`

---

_Updated: 2026-07-02 | 简化版，区分日记/笔记/代码_
