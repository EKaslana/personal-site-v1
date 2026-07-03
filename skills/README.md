# 工作区技能

> 存放 OVO 工作区专用的技能文件（SKILL.md）。
> 优先级高于系统级技能和内置技能。

---

## 目录说明

- 每个技能一个目录：`<skill-name>/SKILL.md`
- 文件名与技能名一致，kebab-case

## 当前技能

（暂无）

## 技能归属判断

新增 skill 时，OVO 先自行判断归属，给出建议后由 EK 确认。

| 归属 | 存放位置 | 适用场景 |
|------|----------|----------|
| 🏠 OVO 自用 | `workspace/skills/` | 日常工作流、本地工具、个性化脚本 |
| 🔄 共享 | skill_workshop（系统级） | 可复用给其他 agent 的通用能力 |

**判断逻辑：**
- 该 skill 是否依赖 OVO 工作区特定结构（memory/、rules/、Obsidian vault）？
- 该 skill 是否纯粹是 EK/OVO 的个性化工作流？
  - → **是：OVO 自用 → `workspace/skills/`**
- 该 skill 是否通用（天气查询、代码审查、任意项目都能用）？
  - → **是：共享 → skill_workshop**

## 参考

- 技能创建和管理 → `skill_workshop` 工具
- 从 ClawHub 搜索技能 → 使用 clawhub 能力

---

_Updated: 2026-07-03_
