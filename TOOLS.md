# TOOLS.md — 本地工具备注

## 系统信息
- **OS**: macOS 12.5 (arm64)
- **Shell**: zsh
- **Node**: 24.14.1
- **OpenClaw**: 2026.6.11
- **Gateway**: http://127.0.0.1:18789

## 常用命令
```bash
# OpenClaw 管理
openclaw status                  # 查看网关状态
openclaw dashboard               # 打开控制面板
openclaw logs                    # 查看日志

# 工作区 git
cd ~/.openclaw/workspace
git status
git add . && git commit -m "msg" && git push
```

## 项目规范
- 项目命名：`kebab-case`
- 每日笔记：`memory/YYYY-MM-DD.md`
- 长期记忆：`MEMORY.md`
- commit message：中文概要，清晰表达做了什么

## 安全提醒
- 工作区不含任何 API key 或密码
- 敏感操作先输出完整命令等待确认
- `trash` > `rm`

---

_Updated: 2026-07-02_
