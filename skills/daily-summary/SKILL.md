---
name: daily-summary
description: 每日结束时的系统化总结流程：更新日志、工作概要、整理笔记、提取想法、git备份
version: 2.0.0
platforms: [macos]
---

# Daily Summary

每日结束时执行。分两阶段：处理 OVO 日志 → 同步 Codex → 更新 Obsidian + git。

## 阶段一：当日日志处理

### Step 1: 打开今日 OVO 日志
```bash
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

### Step 6: 更新 ovodb 日常日志
```bash
python3 scripts/ovodb.py daily update $(date +%Y-%m-%d) \
  --summary "今日概要" \
  --completed <N> \
  --todo <N> \
  --tags "tag1,tag2"
```

## 阶段二：Codex 同步 + 外部整合

### Step 7: 同步当日 Codex 会话
```bash
python3 scripts/sync-codex.py --days 1
```
将当日 Codex CLI 会话导入 ovodb，提取关键知识和项目上下文。

### Step 8: 查今日 Codex 摘要（可选）
```bash
python3 scripts/sync-codex.py --today
```
确认已同步的 Codex 会话清单，如有需要补充到今日日志。

### Step 9: 工作区 git 提交
```bash
cd ~/.openclaw/workspace
git add -A
git status
# 确认后：
git commit -m "YYYY-MM-DD 每日更新"
git push
```

### Step 10: 检查待办
- 更新 `## 📎 待办` 区块
- 标记已完成的待办
- 检查 HEARTBEAT.md 中的未完成任务

---

_Updated: 2026-07-13 | + Codex 同步步骤 (Step 7-8)_
