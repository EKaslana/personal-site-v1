# 📓 AI Daily Log

> AI 驱动的每日工作记录器 — 你写废话，它出报告。

## 定位

一个 PWA 日记应用，面向**每天有一堆事但懒得写正式日志的知识工作者**。

输入零散流水，AI 自动生成结构化日报 + 摘要 + 待办。

## 路线图

```
Phase 1 ─ PWA 核心功能 (现在)
├── 文字输入 → AI 摘要
├── 历史日历查看
└── PWA 离线可用

Phase 2 ─ 手机端增强
├── 每日推送提醒
├── 语音输入转文字
└── 快捷小组件

Phase 3 ─ 自动追踪 (真 App)
├── 手机 App 使用统计
├── 自动生成日报告
└── 时间分析 AI 洞察
```

## 技术栈

- **前端**: React + Vite + TypeScript + Tailwind CSS + Workbox (PWA)
- **后端**: Express + better-sqlite3 + DeepSeek API + SSE
- **部署**: Render (后端) + Vercel/GitHub Pages (前端)

## 设计原型

`design/prototype.html` — 交互式 UI 原型

---

_Status: 🟢 Active | 2026-07-09_
