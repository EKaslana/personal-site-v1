import fs from "node:fs/promises";
import path from "node:path";
import { buildMarkdownContent } from "./markdown.js";
import type { FolderName, NoteFrontmatter } from "./types.js";

const starterNotes: Array<{
  folder: FolderName;
  fileName: string;
  frontmatter: NoteFrontmatter;
  body: string;
}> = [
  {
    folder: "知识笔记",
    fileName: "AI 产品方向的阶段性判断.md",
    frontmatter: {
      id: "note-ai-direction",
      title: "AI 产品方向的阶段性判断",
      type: "知识笔记",
      status: "活跃",
      tags: ["AI产品", "方向判断", "阶段复盘"],
      source_refs: ["来自 2026 年 7 月的一次产品方向讨论"],
      created_at: "2026-07-09T09:00:00.000Z",
      updated_at: "2026-07-09T09:00:00.000Z"
    },
    body: `
# AI 产品方向的阶段性判断

## 当前判断

- 不做“万能助手”，而是优先做最顺手、最容易长期留下来的个人知识工作台。
- 价值入口不是模型有多强，而是用户能不能在 10 分钟内真的保存一篇有用内容。

## 为什么是文件优先

- 文件能被看见、被带走、被继续编辑。
- 黑盒记忆很方便，但很难形成真正属于用户的资产。
- Markdown 能直接进 Obsidian，也方便做长期迁移。

## 下一步

1. 把学习输出默认变成文件。
2. 把搜索结果优先展示为人类可读标题。
3. 把“保存内容”做成显式面板，而不是隐藏在系统里。
`.trim()
  },
  {
    folder: "对话记录",
    fileName: "2026-07-09-怎么快速理解期权基础.md",
    frontmatter: {
      id: "session-option-basics",
      title: "怎么快速理解期权基础",
      type: "对话记录",
      status: "已整理",
      tags: ["期权", "学习", "金融"],
      source_refs: ["来自一次关于金融学习方式的对话整理"],
      created_at: "2026-07-09T10:30:00.000Z",
      updated_at: "2026-07-09T10:30:00.000Z"
    },
    body: `
# 怎么快速理解期权基础

## 这次对话得到的结论

- 先抓住三个核心：权利、期限、价格。
- 不要一开始就陷在复杂公式里，先建立概念地图。
- 学习顺序可以是：定义 -> 看涨/看跌 -> 盈亏图 -> 场景例子。

## 后续可以继续补的内容

- 一张知识地图
- 5 个最常见误区
- 7 天入门计划
`.trim()
  },
  {
    folder: "长期主题",
    fileName: "个人知识助手的第一版边界.md",
    frontmatter: {
      id: "project-boundary",
      title: "个人知识助手的第一版边界",
      type: "长期主题",
      status: "推进中",
      tags: ["产品规划", "MVP", "边界"],
      source_refs: ["项目规划讨论结论"],
      created_at: "2026-07-09T11:20:00.000Z",
      updated_at: "2026-07-09T11:20:00.000Z"
    },
    body: `
# 个人知识助手的第一版边界

## 要做的

- 学习模式
- 文件工作台
- Markdown 真相源
- SQLite 搜索索引

## 暂时不做的

- 系统修复
- 通用网页代理
- 团队协作
- Windows 支持
`.trim()
  }
];

export async function seedStarterNotes(vaultRoot: string): Promise<void> {
  for (const note of starterNotes) {
    const folderPath = path.join(vaultRoot, note.folder);
    const filePath = path.join(folderPath, note.fileName);
    try {
      await fs.access(filePath);
    } catch {
      await fs.mkdir(folderPath, { recursive: true });
      await fs.writeFile(filePath, buildMarkdownContent(note.frontmatter, note.body), "utf8");
    }
  }
}
