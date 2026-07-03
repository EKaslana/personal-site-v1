---
title: 线程管理规范
tags: [rules, session, thread]
---

# 线程管理规范

> 管理 OpenClaw 会话线程的命名、生命周期与清理。

---

## 🏷 线程命名规范

### 命名时机

每次会话开始时（或切换任务时），使用 `/name <title>` 命名当前线程。

```
/name <项目/任务>-<动作/目标>
```

### 命名模式

| 场景 | 格式 | 示例 |
|------|------|------|
| 项目工作 | `项目名-动作` | `workspace-init-框架搭建` |
| Bug 修复 | `bug-问题简述` | `bug-渲染锁死` |
| 日常维护 | `维护-事项` | `维护-规则整理` |
| 调研 | `调研-主题` | `调研-embedding方案` |
| 收尾 | `收尾-日期` | `收尾-0702` |

### 原则

- **简短明确** — 一看就知道在干什么（≤ 30 字）
- **动作导向** — 包含动词或目标
- **前后一致** — 同一项目保持前缀一致

---

## 🧵 线程生命周期

```
创建 → 命名 → 工作 → 保存 → 关闭/归档
```

### 1. 创建
- 主会话自动创建（`agent:main:main`）
- 子会话通过 dashboard `/new` 创建

### 2. 命名
- 创建后立即执行 `/name <title>`
- 任务切换时重新命名或 `/new`

### 3. 工作
- 正常对话即可
- 注意观察会话上下文占用（tok 数）

### 4. 保存
- 工作结束后，确保 `memory/YYYY-MM-DD.md` 已更新
- OVO 工作概要同步
- git commit & push

### 5. 关闭/归档
- 自然结束即可，不需要手动删除
- 会话数据由 `session.maintenance` 自动清理（默认 30d 过期）

---

## 🗑 线程删除/清理机制

### 可用的删除方式

| 方式 | 命令 | 说明 | 推荐场景 |
|------|------|------|----------|
| `/new` | 终端输入 | 归档当前会话，开启新会话 | 日常任务切换 |
| `/reset` | 终端输入 | 原地重置，保留 transcript | 同一任务重启 |
| `openclaw sessions cleanup` | CLI | 商店级维护，清理过期条目 | 定期维护 |
| `openclaw sessions compact` | CLI | 压缩会话转录，减少体积 | 大会话瘦身 |
| 硬删除 | 手动删 sessions.json 条目 | 彻底抹除 | 仅限极端情况 |

### 定期清理

```
# 查看所有会话
openclaw sessions list --agent main

# 清理过期条目
openclaw sessions cleanup

# 会话商店自动维护
# 配置在 session.maintenance 中，默认 30d 自动清理
```

### 自动清理配置

在 `openclaw.json` 中可配置：

```json5
{
  session: {
    maintenance: {
      mode: "enforce",          // enforce | warn
      pruneAfter: "30d",        // 30 天后自动清理
      maxEntries: 500,          // 最多保留 500 条
      maxDiskBytes: "500mb",    // 磁盘上限
    },
    reset: {
      mode: "daily",            // daily | idle
      atHour: 4,                // 凌晨 4 点自动重置
    },
  },
}
```

---

## ⚠️ 线程异常处理

### 识别「被污染」的线程

出现以下情况之一，该线程已受损：

- **渲染锁死** — 模型无限循环重试，无法正常输出
- **推理闭环** — reasoning 进入死循环，重复同一逻辑
- **上下文爆满** — token 占用 >80%，模型行为异常
- **工具调用风暴** — 连续 N 次重复工具调用且无进展

### 异常时的操作流程

```
① 识别异常 → ② 记录现场 → ③ 启动新会话 → ④ 继续工作
```

**步骤：**

1. **识别异常** — 观察上述信号
2. **记录现场** — 记下线程名称、当前进度、失败原因
   - 写入当前 `memory/YYYY-MM-DD.md`
3. **启动新会话** — 用 dashboard 的 `/new` 或新建对话
4. **继续工作** — 在新会话中带上上下文摘要继续

### 被污染线程的处理

```
# 记录后，保留现场或压缩
openclaw sessions compact --agent main

# 需要彻底清理时
openclaw sessions cleanup
```

> **原则：** 宁可新开线程重来，不在污染线程里挣扎。新线程开销远低于排查死循环的时间。

---

## 📋 快速参考

### 日常命令速查

| 操作 | 命令 |
|------|------|
| 命名线程 | `/name 项目-动作` |
| 开新线程 | `/new` |
| 重置线程 | `/reset` |
| 停止运行 | `/stop` |
| 查看会话列表 | `openclaw sessions list --agent main` |
| 清理过期会话 | `openclaw sessions cleanup` |
| 压缩会话 | `openclaw sessions compact` |
| 导出会话 | `/export-session` |

### 会话状态颜色

| 颜色 | 含义 | 操作 |
|------|------|------|
| 🟢 正常 | 上下文健康，推理正常 | 继续工作 |
| 🟡 警惕 | tokens >60%，或偶发工具重试 | 考虑 `/compact` 或 `/new` |
| 🔴 异常 | 死循环、锁死、推理异常 | 立即 `/stop` → 记录 → `/new` |

---

_建立: 2026-07-03_
