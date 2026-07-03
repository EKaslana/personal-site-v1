---
type: session-note
date: 2026-06-25
tags: [session/2026-06-25, agent-record, openclaw]
---

# OpenClaw Dashboard 桌面快捷方式 + 侧边栏会话管理

## 目标 / 需求

1. Windows 桌面一键打开 OpenClaw Dashboard（带 token 认证）
2. Ubuntu WSL 后台保持在线，不关
3. 用 Google Chrome 以原生 App 模式打开（无地址栏、无标签页）
4. 侧边栏会话增加「重命名」和「删除」按钮

## 关键操作记录

### 文件 / 配置变更

| 文件 | 变更内容 |
|------|---------|
| `C:\Users\86186\Desktop\OpenClaw.lnk` | 桌面快捷方式，指向 PowerShell → 启动 WSL + Chrome --app |
| `C:\Users\86186\Desktop\OpenClaw Launcher.ps1` | PowerShell 脚本：启动 Gateway + 获取 token URL + 打开 Chrome |
| `C:\Users\86186\Desktop\openclaw.ico` | OpenClaw 龙虾钳图标，由 PNG 转为 ICO |
| `C:\Users\86186\Desktop\OpenClaw Install\` | 更新后的注入/恢复工具包 |
| `~/.openclaw/scripts/get_dashboard_url.sh` | 辅助脚本，从 config 提取 token 拼接 URL |
| `~/.npm-global/.../control-ui/index.html` | ⚠️ 注入 JS 脚本添加侧边栏按钮 |
| `~/.npm-global/.../control-ui/sw.js` | Service Worker 版本号 `0086→0087` |

### 执行过的命令

```bash
# 桌面快捷方式原理：PowerShell 隐藏窗口 → wsl 启动 Gateway → 获取 auth URL → Chrome --app 打开
"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" -WindowStyle Hidden -NoProfile -ExecutionPolicy Bypass -File "C:\Users\86186\Desktop\OpenClaw Launcher.ps1"

# WSL 辅助脚本（提取 token）
echo '#!/bin/bash
python3 -c "import json,urllib.parse;c=json.load(open(\"/home/visbella/.openclaw/openclaw.json\"));print(f\"http://127.0.0.1:{c[\"\"gateway\"\"][\"\"port\"\"]}/#token={c[\"\"gateway\"\"][\"\"auth\"\"][\"\"token\"]}\")"' > ~/.openclaw/scripts/get_dashboard_url.sh

# Service Worker 缓存版本更新
sed -i 's/0086/0087/g' ~/.npm-global/.../sw.js
sed -i 's/0086/0087/g' ~/.npm-global/.../index-BEWaPr0D.js
```

## 最终成果

- ✅ Windows 桌面 `OpenClaw.lnk` 一键打开 Dashboard（原生 App 窗口）
- ✅ Chrome `--app` 模式，无地址栏/标签页
- ✅ `--proxy-bypass-list=127.0.0.1` 绕过代理直连
- ✅ 等待 8 秒给 WSL 网络就绪时间
- ✅ 侧边栏会话悬停显示 **✏️ 重命名** / **🗑️ 删除**
- ✅ 安装包 `OpenClaw Install/` 支持重装/恢复

## 学到的知识 / 经验

### 技术 / 工具
1. **Chrome `--app` 模式**：`chrome.exe --app=http://url` 创建无边框独立窗口，像本地软件
2. **Chrome `--proxy-bypass-list`**：绕过系统代理直接访问指定地址
3. **WSL + Windows 快捷方式**：CLI 工具通过 WSL 运行，桌面用 `.lnk` 或 `.bat` 包装
4. **Service Worker 缓存**：OpenClaw Control UI 用 SW 缓存页面，修改后需要清理（`chrome://serviceworker-internals` → Unregister）
5. **ICO 格式**：PNG 可包装为 ICO（用于 Windows 快捷方式图标）
6. **Lit 组件架构**：Control UI 用 Lit 框架 + Light DOM（非 Shadow DOM），DOM 可被外部脚本操作
7. **Gateway RPC**：`sessions.patch`（重命名）和 `sessions.delete`（删除）API 可直接调用

### 注意事项
- ⚠️ 注入脚本在 `openclaw` 更新后会覆盖，需要用 `Install.bat` 重新注入
- ⚠️ 每次更新后还要清理 Service Worker 缓存（Unregister）
- ⚠️ WSL 代理警告不是错误，只是提示 Windows 有代理软件
- ⚠️ 修改 `dist/` 下的文件不是标准做法，仅作为临时方案

## 后续待办

- [ ] OpenClaw 官方更新后重新注入侧边栏按钮
- [ ] 考虑向 OpenClaw 提交 PR 将侧边栏管理功能合并到正式版本

## 相关链接 / 参考

- 特性提案：`~/.openclaw/skill-workshop/proposals/control-ui-session-rename-delete-20260625-44251745a8`
- 安装包位置：`C:\Users\86186\Desktop\OpenClaw Install\`
- 桌面快捷方式：`C:\Users\86186\Desktop\OpenClaw.lnk`
