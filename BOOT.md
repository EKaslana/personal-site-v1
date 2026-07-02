# BOOT.md — 启动检查清单

> 每个会话启动时自动执行。保持简短。

---

## ✅ 启动检查

1. [ ] 加载今日 `memory/YYYY-MM-DD.md`
   - 不存在 → 用模板创建
2. [ ] 检查 `memory/` 下是否有未完成的待办
3. [ ] 检查 `projects/` 各项目状态是否需更新
4. [ ] 确认 Git 工作区干净（`git status` 快速过）

## 🛑 异常处理
- 工作区文件被意外修改 → 先检查 `git diff` 再继续
- Gateway 未运行 → `openclaw status` 确认

---

_Updated: 2026-07-02_
