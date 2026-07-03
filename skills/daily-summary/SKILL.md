---
name: daily-summary
description: "每日结束时的系统化总结流程：更新日志、工作概要、整理笔记、提取想法、git备份"
---

# daily-summary — 每日会话结束总结

## 触发条件

当 EK 说「总结今日」或「今日总结」时执行。

## 执行权限总览

| 步 | 内容 | 权限 |
|----|------|------|
| 1 | memory/ 日志汇总 | ✅ AI 直接执行 |
| 2 | Obsidian 工作概要 | ✅ AI 直接执行 |
| 3 | 整理 EK 随笔 | ✅ AI 直接执行 |
| 4 | 提取想法到 Idea/ | ❓ AI 出计划 → EK 确认 |
| 5a | 汇总线程到工作概要 | ✅ AI 直接执行 |
| 5b | 提取专项内容到专项库 | ❓ AI 出计划 → EK 确认 |
| 6 | 更新双链 | ❓ AI 出计划 → EK 确认 |
| 7 | git 备份 | ✅ AI 直接执行 |

---

## 执行流程

### 第一阶段：AI 直接执行（无等待）

按顺序执行以下步骤，不需等待 EK 确认。

#### 步骤 1 — 汇总 memory/ 日志

**文件：** `workspace/memory/YYYY-MM-DD.md`

**操作：** 整理当日所有临时记录，合并为完整日志。

**格式参考 `rules/memory-management.md`：**

```yaml
---
created: YYYY-MM-DD
tags: [daily, ...]
---

# YYYY-MM-DD

## ✅ 完成
- [x] 事项

## ⚙️ 变更
- changed/added: 路径 — 说明

## 📎 待办
- [ ] 未完成事项

## 会话记录
### 主-项目-动作
- 结论/待定项
```

#### 步骤 2 — 更新 Obsidian 工作概要

**文件：** `~/Desktop/work-obsidian/daily/OVO工作概要/YYYY/M月/DD-今日工作概要.md`

**要求：**
- 区分专项，后续专项库只写双链+简要概述
- 包含今日目标、完成事项（分模块）、线程/任务汇总、明日待办

#### 步骤 3 — 整理 EK 随笔（按需）

**条件：** `daily/EK随笔/YYYY/M月/YYYY-MM-DD.md` 有实质新内容。

**输出：** `daily/EK随笔/YYYY/M月-随笔/YYYY-MM-DD.md`

**无内容则跳过。**

#### 步骤 7 — git 备份

```bash
cd ~/.openclaw/workspace
git add -A
git commit -m "YYYY-MM-DD 工作总结"
git push
```

**注意事项：** 先 `git status` 检查变更范围，如有预期外变动先告知 EK。

---

### 第二阶段：AI 出计划，等待 EK 确认

第一阶段执行完毕后，进入判断阶段。

#### 步骤 4 — 提取想法到 Idea/（按需）

**AI 判断并出计划：**
- 扫描当日内容，判断是否有独立概念/想法
- 如有 → 建议写入哪个分类、用什么标题

**输出示例：**
```
💡 想法提取建议：
今日内容中发现以下独立概念：
1. 「XX」→ 建议写入 Idea/产品项目/XX.md
是否执行？
```

**EK 确认后执行。**

#### 步骤 5b — 提取专项内容到专项库（按需）

**AI 判断并出计划：**
- 判断今日内容是否匹配已有专项
- 判断是否可形成新专项

**输出示例：**
```
📂 专项库建议：
1. 「线程规范」内容已完成 → 建议追加到 系统框架搭建/线程管理规范.md
2. 「XX」可形成新专项 → 建议名称为 XX
是否执行？
```

**EK 确认后执行。**

#### 步骤 6 — 更新双链（按需）

**AI 判断并出计划：**
- 判断今日内容与新/旧专项、Idea、projects 的关系
- 建议具体要添加的双链

**EK 确认后执行。**

---

## 完成后告知

全部执行完毕后，输出摘要：

```
### 今日总结完成 ✅

已自动执行：
1. ✅ memory/ 日志 — 已汇总
2. ✅ Obsidian 工作概要 — 已更新
3. ⏭️ EK 随笔 — 无新内容，跳过
5a. ✅ 线程汇总 — 已写入工作概要
7.  ✅ git push — 提交完成

待确认（计划已出，等你回复）：
4. 💡 想法提取 — 建议 X 项
5b. 📂 专项库 — 建议 X 项
6. 🔗 双链 — 建议 X 项
```

---

## 参考规则

- `rules/memory-management.md` — OVO 内部日志规范
- `rules/obsidian-sync.md` — Obsidian 桥接细则
- `rules/threads.md` — 会话记录格式
- `rules/project-lifecycle.md` — 专项迁移流程
- `templates/daily.md` — daily 模板
- `templates/idea.md` — Idea 模板
- `skills/README.md` — 技能归属判断

---

_Updated: 2026-07-03 | 重构：分两阶段执行，对齐执行权限_
