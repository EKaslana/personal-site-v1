# 命名与格式规范

> 所有 OVO 创建的文件、目录、git commit 须遵循本规范。

---

## 文件命名

- 工作区根级文件：大写首字母，如 `AGENTS.md`、`README.md`
- 目录内文件：`kebab-case.md`，如 `project-lifecycle.md`
- 日期前缀：`YYYY-MM-DD-title.md`，如 `2026-07-02-demo.md`
- 配置/数据文件：`.json`、`.yaml` → `kebab-case`

## 目录命名

- 一律 `kebab-case`：`memory/`、`project-foo/`
- 单层扁平，除非有明确层级需要（如 `memory/templates/`）

## Markdown 格式

- 标题：`#` 一级 / `##` 二级 / `###` 三级，不跳级
- Obsidian 兼容 YAML frontmatter（规则文件除外）
- 列表用 `-` 或 `1.`，缩进 2 空格
- 代码块标注语言：` ```bash `、` ```json `
- 表格用 GFM 标准格式

## Git Commit 规范

- 信息用中文，简明扼要
- 格式：`<动词><名词>`，如「添加项目生命周期规则」「修复 README 路径错误」
- 内容较多时用 commit body 分行描述

## 模板用法

- 创建新项目 → 用 `templates/project.md`
- 沟通/计划 → 用 `templates/communication.md`
- 每日日志 → 用 `memory/templates/daily.md`

---

_Updated: 2026-07-02_
