---
name: "daily-summary"
description: "每日结束时的系统化总结流程：更新日志、工作概要、同步Codex、整理笔记、提取想法、git备份"
platforms: [macos]
---

# Daily Summary

每日结束时执行。分三阶段：处理 OVO 日志 → Codex 同步 + 进化自检 + 摘要 → git 提交。

## 阶段一：当日日志处理

### Step 1: 打开今日 OVO 日志
```
# 确认 memory/YYYY-MM-DD.md 存在并更新标题
# 格式：memory/templates/daily.md
```

### Step 2: 路径名称自查
- `7月/` ✅（正确）
- `07月/` ❌（避免前导零）

### Step 3: 填写「✅ 完成」
- 从会话中提取所有完成项，逐条列出
- 格式：`- [ ] 未完成 / - [x] 已完成`

### Step 4: 填写「⚙️ 变更」
- 列出今日所有文件变更（added / modified / deleted / removed）
- 每行用 `- added/modified/deleted:` 开头

### Step 5: 整理笔记 — Obsidian Bridge
- 读取 `~/Desktop/work-obsidian/daily/EK随笔/YYYY-MM-DD.md`
- 将独立、未落地的想法用 `templates/idea.md` → `Idea/` 对应目录

### Step 5b: 提取专项内容
- 若发现可归入 `special-topics/` 的内容，提取并归入对应专项库

## 阶段二：Codex 同步 + 进化自检

### Step 6: 同步当日 Codex 会话
```bash
python3 scripts/sync-codex.py --days 1
```
将当日 Codex CLI 会话导入 ovodb，提取关键知识和项目上下文。

### Step 7: 提取 Codex 会话摘要
```bash
python3 scripts/sync-codex.py --today
```
捕获输出。对每个会话，取其 `📝 标题` 和后面的 `summary` 文字。

### Step 8: 🧬 进化自检（每日一次）
回顾今日所有对话（OVO 会话 + Codex 会话），执行三项检查，产出**计划列表**：

**8a — 新知识检查**
识别本轮中明确的新偏好、环境变化、约定、经验教训、决策、跨会话待办。
→ 产出：`ovodb.py memory add` 命令列表

**8b — Skill 检测**
今日是否有 ≥3 步、跨项目/跨工具的复杂流程，下次可能复用？
→ 产出：`skill_workshop create` 提案（如有）

**8c — 重复纠正检测**
今日 EK 是否重复纠正同一件事 ≥2 次？
→ 产出：`ovodb.py memory add --priority 2` 升级命令

### Step 9: 输出执行计划，等待确认
将 Step 8a/b/c 的产出整理为清晰计划，输出给 EK，格式如下：

```
🧬 进化自检计划

📝 memory 写入（X 条）：
  1. category: preference | content: ... → ovodb.py memory add ...
  2. category: decision  | content: ... → ovodb.py memory add ...

📦 skill 提案（X 个）：
  1. 名称 | 依据 ... → skill_workshop create ...

是否执行以上计划？
```

**等待 EK 确认后再执行。** 遵循「先计划后执行」原则。

### Step 10: 执行确认后的计划
EK 确认后，逐条执行 Step 9 中的命令。

### Step 11: 撰写完整日摘要（含 Codex 内容 + 自检结果）
综合以下信息生成日摘要：
- 今日完成的重点工作（来自 Step 3）
- Codex 会话摘要（来自 Step 7）
- 进化自检执行结果（来自 Step 9-10）
- 项目进展

## 阶段三：写入 + git 提交

### Step 12: 更新 OVO 日志 + ovodb
- 在 `memory/YYYY-MM-DD.md` 文件开头（YAML frontmatter 之后）插入 `## 📋 今日概要`
- 更新 `## ✅ 完成`、`## ⚙️ 变更`、`## 📎 待办` 区块
- 如有进化自检发现新知识，在 `## 🧠 关键决策` 区块记录

### Step 13: 更新 ovodb 日常日志
```bash
python3 scripts/ovodb.py daily update $(date +%Y-%m-%d) \
  --summary "完整摘要" \
  --completed <N> \
  --todo <N> \
  --tags "tag1,tag2"
```

### Step 14: 工作区 git 提交
```bash
cd ~/.openclaw/workspace
git add -A
git status
# 确认后：
git commit -m "YYYY-MM-DD 每日更新（含 Codex 摘要 + 进化自检）"
git push
```

### Step 15: 检查待办
- 更新 `## 📎 待办` 区块
- 标记已完成的待办
- 检查 HEARTBEAT.md 中的未完成任务

---

## 流程图示

```
OVO 日志 (1-5) → Codex 同步 (6-7) → 🧬 进化自检 (8) → 出计划等确认 (9) → 执行 (10)
                                                                  ⬆ 先计划后执行
→ 完整摘要 (11) → 写入 (12-13) → git (14) → 待办 (15)
```

## 执行原则
- **进化自检只在每日总结时触发一次**，不在每轮对话后执行
- 自检产出为计划列表，**必须等待 EK 确认后再执行**
- Skill 创建需给出依据，避免过度泛化

---

_Updated: 2026-07-13 | v2.2.0 新增 Step 8 进化自检 + Step 9 先计划后执行_
