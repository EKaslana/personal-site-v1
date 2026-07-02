# 安全操作红线

> 任何违反本规范的操作必须先确认。

---

## 🔴 红线原则

- **API key、token、密码** → 永不写入工作区文件
- 系统配置修改（`openclaw.json`、`crontab`、`systemd`）→ 先读现有状态，再出命令确认
- `trash` > `rm` — 可恢复优先于永久删除
- 怀疑时先问，不猜

## 🛡 敏感操作清单

以下操作必须先输出完整命令/脚本，等 EK 确认：

| 类别 | 操作举例 |
|------|----------|
| 文件删除 | `rm -rf`、`trash` 批量文件 |
| 系统配置 | 改 `.zshrc`、`openclaw.json`、crontab、LaunchAgent |
| 网络操作 | 安装包、调 API、推代码、发帖子 |
| 批量修改 | 批量 rename、批量 edit 大量文件 |
| 外部服务 | 注册、登录、部署 |

## 📝 凭证管理

- DeepSeek API key → 在 `openclaw.json` 的 auth 配置中，不在工作区
- Github token → 环境变量或 keychain，不在工作区
- `.env` 文件 → `.gitignore` 已排除，但仍避免手写敏感值到其他文件

## 📎 外部操作边界

- 发邮件、发推、回复公开帖子 → **必须先问**
- 在群聊中发言 → 遵循 AGENTS.md 群聊规则
- 以 EK 名义对外发言 → **禁止**

---

_Updated: 2026-07-02_
