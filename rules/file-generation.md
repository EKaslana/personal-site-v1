# 新文件生成规则

> 文件生成时先问「属于哪个域」，再放到正确的位置。

---

## 文件归属表

| 文件类型 | 归属目录 | 生成时机 |
|----------|----------|----------|
| OVO 每日日志 | `memory/YYYY-MM-DD-中文概要.md` | 会话开始时检查，不存在则创建 |
| 工作计划/沟通 | 会话内完成，内容记入 memory/ | 操作前出计划 |
| 项目文档 | `projects/<project>/` | 项目启动/变更时 |
| 规则文件 | `rules/` | 发现新规范需求时 |
| 脚本 | `scripts/` | 需要自动化时 |
| 技能 | `skills/` | 添加工作区技能时 |
| Canvas | `canvas/` | 需要 Canvas UI 时 |
| Obsidian 笔记 | 桌面 vault 目录 | 按 Obsidian 框架规划 |
| 临时文件 | 用完后立即清理 | 避免残留 |

---

## 会话流程

### 启动时
1. 检查今日 `memory/YYYY-MM-DD-中文概要.md`
2. 不存在 → 用 `memory/templates/daily.md` 创建
3. 检查 `memory/` 是否有未完成的待办

### 操作时
1. 出计划（遵循 `templates/communication.md`）
2. 等 EK 确认
3. 执行
4. 写文件时按上文归属表定位目录

### 会话结束时
1. 更新 `memory/` 今日日志（做了什么、改了哪些文件、待办）
2. 如有重要决策 → 更新 `MEMORY.md`
3. 如有项目变更 → 更新 `projects/<project>/README.md`
4. `git add + git commit`

---

## 禁止规则

- 不生成无主文件到工作区根目录
- 不生成无意义文件名（`新建文件.md`、`untitled`）
- Obsidian 笔记不在工作区内创建（走 vault 桥接）
- 临时文件用完即删，不留在 `temp/` 或根目录

---

_Updated: 2026-07-02_
