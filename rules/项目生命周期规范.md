# 项目生命周期管理

> 每个项目在 `projects/<project>/` 下独立管理。

---

## 项目目录结构

```
projects/<project>/
├── README.md       # 项目说明、状态、技术栈
├── notes/          # OVO 内部项目笔记
├── CHANGELOG.md    # 变更记录（可选）
├── package.json    # 如需要独立依赖（部署用）
├── public/         # 静态部署目录（GitHub Pages 等）
├── _config.yml     # 部署配置（可选）
└── ...             # 项目自身的其他文件
```

> 部署场景下，`projects/<project>/` 本身就是仓库根目录，可直接 `git init` 并 push。

---

## 生命周期流程

### 🟢 立项

1. 用 `templates/project.md` 模板创建 README
2. 在 `projects/` 下建 `<project>/` 目录
3. 创建 `notes/`、CHANGELOG.md
4. 更新 `projects/README.md` 项目索引
5. 记录到 memory/
6. 写入 MEMORY.md

### 新增规则确认机制

新增规则时（无论 OVO 还是 Codex），需向 EK 明确确认：

> 这条规则是 **全局**（放入 `rules/`）还是 **本项目**（放入 `projects/<project>/rules/`）？

- 全局规则：放入 `workspace/rules/`，通过软链同步给 Codex
- 项目规则：放入 `projects/<project>/rules/`，仅该项目生效
- 默认倾向：先问，不替 EK 决定

### 🟡 活跃期
- 项目笔记 → `notes/` 目录
- 重要变更 → CHANGELOG.md
- 状态变更 → README.md 中更新标记 + 日期

### 🟡 暂停
- README.md 状态 → `🟡 Paused`
- 更新 projects/README.md 索引
- 记入 MEMORY.md

### 🔴 归档
- README.md 状态 → `🔴 Archived`
- 更新 projects/README.md 索引
- 项目文件不删除，只标记

---

## Idea → special-topics 迁移流程

当 Idea/ 下的某个想法开始落实（有代码、有设计、有实践）时：

1. 在 `special-topics/` 下创建对应目录
2. 将 Idea/ 下的文件移入
3. 补充或新建完善文档
4. 更新双链：在 Idea/ 原条目中注明「✅ 已落地」并指向新位置，不删除原条目
5. 创建反向链接指向 `special-topics/`

## 状态标记

| 标记 | 含义 |
|------|------|
| 🟢 Active | 活跃开发中 |
| 🟡 Paused | 暂停，将来可能恢复 |
| 🔴 Archived | 已完成/终止，不再维护 |

---

## 部署平台差异记录

> 项目部署到不同平台时，框架要求可能不同。
> 此处记录差异，后续遇到新平台再补充。

| 平台 | 框架要求 | 参考示例 |
|------|----------|----------|
| GitHub Pages | 根目录有 `index.html` 或 `_config.yml` | `projects/<project>/_config.yml` |
| Render（Static） | 根目录有 `package.json` + 构建命令 | `projects/<project>/package.json` |
| Render（Web Service） | `package.json` + `app.js` / `server.js` | `projects/<project>/app.js` |

> 遇到新部署平台时，更新此处并记录在当日的 memory/ 中。

---

_Updated: 2026-07-02_
