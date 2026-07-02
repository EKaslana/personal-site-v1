# 📚 Obsidian 工作库桥接

> 本目录用于连接 OVO 工作区与 EK 的 Obsidian 知识库。

---

## 连接方式

### 方式 A：软链接（推荐）
```bash
# 将 Obsidian vault 链接到工作区
ln -s /path/to/your/obsidian/vault ~/.openclaw/workspace/vault

# 或反过来：将工作区的 memory/ 链接到 Obsidian
ln -s ~/.openclaw/workspace/memory /path/to/your/obsidian/vault/ov-memory
```

### 方式 B：rsync 双向同步
```bash
# 从 Obsidian 同步到工作区
rsync -avz /path/to/obsidian/vault/ ~/.openclaw/workspace/vault/

# 从工作区同步到 Obsidian
rsync -avz ~/.openclaw/workspace/memory/ /path/to/obsidian/vault/ov-memory/
```

### 方式 C：手动管理
- `memory/` 中的 `.md` 文件已包含 Obsidian 兼容 YAML frontmatter
- 可直接被 Obsidian 识别
- 通过 git 同步两边的笔记

## 格式约定

所有 OVO 写入的 `.md` 文件都包含 Obsidian frontmatter：
```yaml
---
created: 2026-07-02
tags: [daily, project-name]
---
```

## 建议 Obsidian 设置
- 新 vault 指向 `~/.openclaw/workspace/`
- 或新 vault 包含 `memory/` 和 `vault/` 两个文件夹
- 启用 Obsidian Git 插件自动同步

---

_Updated: 2026-07-02_
