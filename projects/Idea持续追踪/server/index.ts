import cors from "cors";
import chokidar from "chokidar";
import express from "express";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { buildMarkdownContent, parseMarkdownFile } from "./markdown.js";
import { generateStructuredEntry } from "./llm.js";
import {
  datedReadableFileName,
  datedTimeReadableFileName,
  humanReadableTitleFromText,
  nextAvailablePath,
  plainReadableFileName
} from "./naming.js";
import { KnowledgeIndex } from "./storage.js";
import { entryTemplates, getTemplateByKind } from "./templates.js";
import type { EntrySlot, NoteFrontmatter, ParsedNote, TemplateKind, TreeItem } from "./types.js";
import { buildTreeFromDisk, ensureVaultStructure, humanReadableFolders, scanMarkdownFiles } from "./vault.js";

const app = express();
const port = 3001;
const projectRoot = process.cwd();
const vaultRoot = path.join(projectRoot, "我的知识库");
const appDataRoot = path.join(projectRoot, "本地索引");
const databasePath = path.join(appDataRoot, "知识库索引.db");
const productName = "你的知识助手";
const vaultName = "我的知识库";
const index = new KnowledgeIndex(databasePath);

app.use(cors());
app.use(express.json({ limit: "2mb" }));

async function rebuildIndex() {
  index.clearAll();
  const files = await scanMarkdownFiles(vaultRoot);
  for (const filePath of files) {
    const note = await parseMarkdownFile(filePath, vaultRoot);
    index.upsertNote(note);
  }
}

async function noteForPath(relativePath: string): Promise<ParsedNote> {
  const filePath = path.join(vaultRoot, relativePath);
  return parseMarkdownFile(filePath, vaultRoot);
}

function localDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

function localTimeKey(date = new Date()): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function detectEntrySlot(date = new Date()): EntrySlot {
  const hour = date.getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  if (hour <= 23) return "evening";
  return "custom";
}

function treeWithTitles(items: TreeItem[]): TreeItem[] {
  return items.map((item) => {
    if (item.kind === "file") {
      return {
        ...item,
        title: index.titleForPath(item.path) ?? item.name.replace(/\.md$/, "")
      };
    }

    return {
      ...item,
      children: item.children ? treeWithTitles(item.children) : []
    };
  });
}

function createFrontmatterPayload(input: {
  id?: string;
  title: string;
  type: string;
  status: string;
  tags?: string[];
  sourceRefs?: string[];
  createdAt?: string;
}): NoteFrontmatter {
  const now = new Date().toISOString();
  return {
    id:
      input.id ||
      `note-${Math.random().toString(36).slice(2, 10)}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title,
    type: input.type,
    status: input.status,
    tags: input.tags ?? [],
    source_refs: input.sourceRefs ?? [],
    created_at: input.createdAt || now,
    updated_at: now
  };
}

async function persistNote(filePath: string, frontmatter: NoteFrontmatter, body: string): Promise<ParsedNote> {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  await fsp.writeFile(filePath, buildMarkdownContent(frontmatter, body), "utf8");
  const note = await parseMarkdownFile(filePath, vaultRoot);
  index.upsertNote(note);
  return note;
}

async function moveNoteToArchive(relativePath: string): Promise<ParsedNote> {
  const currentNote = await noteForPath(relativePath);
  const currentAbsolutePath = path.join(vaultRoot, relativePath);
  const archiveFolderPath = path.join(vaultRoot, "已归档");
  const archivedFilePath = nextAvailablePath(
    archiveFolderPath,
    path.basename(relativePath),
    fs.existsSync
  );

  await fsp.mkdir(archiveFolderPath, { recursive: true });
  await fsp.rename(currentAbsolutePath, archivedFilePath);
  index.removeNote(relativePath);

  const archivedFrontmatter = createFrontmatterPayload({
    id: currentNote.id,
    title: currentNote.title,
    type: currentNote.type,
    status: "已归档",
    tags: currentNote.tags,
    sourceRefs: currentNote.sourceRefs,
    createdAt: currentNote.createdAt
  });
  archivedFrontmatter.entry_date = currentNote.entryDate;
  archivedFrontmatter.entry_time = currentNote.entryTime;
  archivedFrontmatter.entry_slot = currentNote.entrySlot;
  archivedFrontmatter.template_kind = currentNote.templateKind;
  archivedFrontmatter.source_mode = currentNote.sourceMode;
  archivedFrontmatter.ai_status = currentNote.aiStatus;
  archivedFrontmatter.todos = currentNote.todos;

  return persistNote(archivedFilePath, archivedFrontmatter, currentNote.body);
}

function buildDraftEntryBody(rawContent: string, templateKind: TemplateKind): string {
  const template = getTemplateByKind(templateKind);
  return `
# 原始记录

${rawContent.trim()}

## 模板提示

${template.scaffold}
`.trim();
}

function buildFinalEntryBody(input: {
  title: string;
  summary: string;
  todos: string[];
  rawContent: string;
  templateKind: TemplateKind;
}): string {
  const template = getTemplateByKind(input.templateKind);
  const todoLines = input.todos.length ? input.todos.map((item) => `- [ ] ${item}`).join("\n") : "- [ ] 暂无待办";
  return `
# ${input.title}

## 今日摘要

${input.summary}

## 待办

${todoLines}

## 原始记录

${input.rawContent.trim()}

## 记录模版

${template.label}
`.trim();
}

function writeSse(response: express.Response, event: string, payload: unknown) {
  response.write(`event: ${event}\n`);
  response.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function copyEntryMetadata(frontmatter: NoteFrontmatter, note: ParsedNote) {
  frontmatter.entry_date = note.entryDate;
  frontmatter.entry_time = note.entryTime;
  frontmatter.entry_slot = note.entrySlot;
  frontmatter.template_kind = note.templateKind;
  frontmatter.source_mode = note.sourceMode;
  frontmatter.ai_status = note.aiStatus;
  frontmatter.todos = note.todos;
}

function createKnowledgeMapBody(topic: string, sourceBody?: string): string {
  const summary = humanReadableTitleFromText(sourceBody || topic, `${topic} 的知识地图`);
  return `
# ${topic}

## 一句话理解

${summary}

## 核心概念

- 概念 1：先补上最基础的定义。
- 概念 2：写清楚它和相邻概念的区别。
- 概念 3：用一个真实场景帮助记忆。

## 学习顺序

1. 先理解这个主题想解决什么问题。
2. 再梳理关键名词和它们的关系。
3. 最后用一个例子把概念串起来。

## 常见误区

- 只记答案，不记结构。
- 一上来就钻细节，没有先建地图。
- 没有把概念和真实问题联系起来。

## 下一步

- 补 3 个关键例子。
- 把每个概念写成一句自己的话。
- 再生成一份学习计划。
`.trim();
}

function createLearningPlanBody(topic: string, goal: string, days: number): string {
  const planLines = Array.from({ length: days }, (_, indexValue) => {
    const day = indexValue + 1;
    return `## 第 ${day} 天\n\n- 目标：围绕「${topic}」推进一步。\n- 建议动作：阅读、整理、复述、写下一条自己的判断。\n- 当天产出：至少留下一篇可回看的 Markdown 记录。\n`;
  }).join("\n");

  return `
# ${topic} 的 ${days} 天学习计划

## 学习目标

${goal}

## 节奏原则

- 每天只推进一个最重要的问题。
- 每天都要落成文件，而不是只看不记。
- 每两天做一次回顾，确认自己是否真正理解。

${planLines}

## 最后复盘

- 哪些概念已经能用自己的话说清楚？
- 哪些地方还停留在“看懂了但讲不出”？
- 下一轮要补的是例子、结构，还是推导过程？
`.trim();
}

app.get("/api/app", (_request, response) => {
  response.json({
    productName,
    vaultName,
    folderNames: humanReadableFolders,
    templates: entryTemplates
  });
});

app.get("/api/entries", (request, response) => {
  const date = String(request.query.date || localDateKey());
  response.json(index.entriesByDate(date, 50));
});

app.get("/api/files/tree", async (_request, response, next) => {
  try {
    const tree = buildTreeFromDisk(vaultRoot);
    response.json(treeWithTitles(tree));
  } catch (error) {
    next(error);
  }
});

app.get("/api/notes", async (request, response, next) => {
  try {
    const targetPath = String(request.query.path || "");
    if (!targetPath) {
      response.status(400).send("缺少 path");
      return;
    }

    const note = await noteForPath(targetPath);
    response.json({
      note,
      related: index.relatedNotes(targetPath)
    });
  } catch (error) {
    next(error);
  }
});

app.put("/api/notes", async (request, response, next) => {
  try {
    const currentPath = String(request.query.path || "");
    if (!currentPath) {
      response.status(400).send("缺少 path");
      return;
    }

    const currentNote = await noteForPath(currentPath);
    const renameFile = Boolean(request.body.renameFile);
    const nextTitle = String(request.body.title || currentNote.title).trim();
    const nextFolder = currentNote.folder;
    const targetFolder = path.join(vaultRoot, nextFolder);
    const candidateFileName =
      currentNote.folder === "对话记录"
        ? datedTimeReadableFileName(nextTitle, new Date(currentNote.createdAt))
        : plainReadableFileName(nextTitle);
    const desiredPath = path.join(targetFolder, candidateFileName);
    const currentAbsolutePath = path.join(vaultRoot, currentPath);
    let targetPath = currentAbsolutePath;

    if (renameFile && desiredPath !== currentAbsolutePath) {
      targetPath = nextAvailablePath(targetFolder, candidateFileName, (candidate) => {
        if (candidate === currentAbsolutePath) {
          return false;
        }

        return fs.existsSync(candidate);
      });

      await fsp.rename(currentAbsolutePath, targetPath);
      index.removeNote(currentPath);
    }

    const frontmatter = createFrontmatterPayload({
      id: currentNote.id,
      title: nextTitle,
      type: String(request.body.type || currentNote.type),
      status: String(request.body.status || currentNote.status),
      tags: Array.isArray(request.body.tags) ? request.body.tags.map(String) : currentNote.tags,
      sourceRefs: Array.isArray(request.body.sourceRefs)
        ? request.body.sourceRefs.map(String)
        : currentNote.sourceRefs,
      createdAt: currentNote.createdAt
    });
    copyEntryMetadata(frontmatter, currentNote);

    const note = await persistNote(targetPath, frontmatter, String(request.body.body || currentNote.body));
    response.json({ note });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/notes", async (request, response, next) => {
  try {
    const currentPath = String(request.query.path || "");
    if (!currentPath) {
      response.status(400).send("缺少 path");
      return;
    }

    const archived = await moveNoteToArchive(currentPath);
    response.json({ archived });
  } catch (error) {
    next(error);
  }
});

app.post("/api/notes/create", async (request, response, next) => {
  try {
    const folder = String(request.body.folder || "知识笔记");
    const title = String(request.body.title || "").trim();

    if (!title) {
      response.status(400).send("标题不能为空");
      return;
    }

    const folderPath = path.join(vaultRoot, folder);
    const fileName = plainReadableFileName(title);
    const filePath = nextAvailablePath(folderPath, fileName, fs.existsSync);
    const frontmatter = createFrontmatterPayload({
      title,
      type: String(request.body.type || folder),
      status: "活跃",
      tags: Array.isArray(request.body.tags) ? request.body.tags.map(String) : [],
      sourceRefs: Array.isArray(request.body.sourceRefs) ? request.body.sourceRefs.map(String) : []
    });

    const note = await persistNote(filePath, frontmatter, String(request.body.body || `# ${title}`));
    response.json({ path: note.path });
  } catch (error) {
    next(error);
  }
});

app.post("/api/entries", async (request, response, next) => {
  try {
    const templateKind = String(request.body.templateKind || "freeform") as TemplateKind;
    const content = String(request.body.content || "").trim();
    const sourceMode = String(request.body.sourceMode || "full");

    if (!content) {
      response.status(400).send("记录内容不能为空");
      return;
    }

    const template = getTemplateByKind(templateKind);
    const now = new Date();
    const entryDate = localDateKey(now);
    const entryTime = localTimeKey(now);
    const entrySlot = detectEntrySlot(now);
    const title =
      String(request.body.title || "").trim() ||
      `${template.titlePrefix}：${humanReadableTitleFromText(content, template.titlePrefix)}`.slice(0, 32);
    const folderPath = path.join(vaultRoot, "对话记录");
    const filePath = nextAvailablePath(folderPath, datedTimeReadableFileName(title, now), fs.existsSync);
    const frontmatter = createFrontmatterPayload({
      title,
      type: "对话记录",
      status: "待整理",
      tags: template.suggestedTags,
      sourceRefs: ["来自产品内的一次快速记录"]
    });
    frontmatter.entry_date = entryDate;
    frontmatter.entry_time = entryTime;
    frontmatter.entry_slot = entrySlot;
    frontmatter.template_kind = templateKind;
    frontmatter.source_mode = sourceMode === "quick" ? "quick" : "full";
    frontmatter.ai_status = "draft";
    frontmatter.todos = [];

    const note = await persistNote(filePath, frontmatter, buildDraftEntryBody(content, templateKind));
    response.json({ entry: note });
  } catch (error) {
    next(error);
  }
});

app.post("/api/actions/suggest-title", (request, response) => {
  const purpose = String(request.body.purpose || "知识笔记");
  const content = String(request.body.content || "");
  const fallback =
    purpose === "学习计划" ? "新的学习计划" : purpose === "知识地图" ? "新的知识地图" : "新的对话记录";
  const title = humanReadableTitleFromText(content, fallback);
  response.json({
    title,
    fileName: purpose === "对话记录" ? datedReadableFileName(title) : plainReadableFileName(title)
  });
});

app.post("/api/actions/session-note", async (request, response, next) => {
  try {
    const conversation = String(request.body.conversation || "").trim();
    if (!conversation) {
      response.status(400).send("对话内容不能为空");
      return;
    }

    const title = String(request.body.title || "").trim() || humanReadableTitleFromText(conversation, "新的对话记录");
    const folderPath = path.join(vaultRoot, "对话记录");
    const fileName = datedReadableFileName(title);
    const filePath = nextAvailablePath(folderPath, fileName, fs.existsSync);
    const frontmatter = createFrontmatterPayload({
      title,
      type: "对话记录",
      status: "已整理",
      tags: ["对话整理"],
      sourceRefs: ["来自产品内的一次对话整理"]
    });
    const body = `
# ${title}

## 这次对话的核心内容

${conversation}

## 后续可以继续补充

- 哪个判断值得单独展开成知识笔记？
- 哪个问题值得变成长期主题？
- 哪部分内容适合转成学习计划？
`.trim();

    const note = await persistNote(filePath, frontmatter, body);
    response.json({ path: note.path });
  } catch (error) {
    next(error);
  }
});

app.post("/api/actions/session-note/stream", async (request, response, next) => {
  response.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  response.setHeader("Cache-Control", "no-cache, no-transform");
  response.setHeader("Connection", "keep-alive");
  response.flushHeaders?.();

  let workingRelativePath = String(request.body.path || "");
  let workingAbsolutePath = workingRelativePath ? path.join(vaultRoot, workingRelativePath) : "";

  try {
    const targetPath = workingRelativePath;
    const content = String(request.body.content || "").trim();
    const templateKind = String(request.body.templateKind || "freeform") as TemplateKind;

    if (!targetPath || !content) {
      response.statusCode = 400;
      writeSse(response, "error", { message: "缺少 path 或 content" });
      response.end();
      return;
    }

    const currentNote = await noteForPath(targetPath);
    const generatingFrontmatter = createFrontmatterPayload({
      id: currentNote.id,
      title: currentNote.title,
      type: currentNote.type,
      status: "整理中",
      tags: currentNote.tags,
      sourceRefs: currentNote.sourceRefs,
      createdAt: currentNote.createdAt
    });
    generatingFrontmatter.entry_date = currentNote.entryDate;
    generatingFrontmatter.entry_time = currentNote.entryTime;
    generatingFrontmatter.entry_slot = currentNote.entrySlot;
    generatingFrontmatter.template_kind = currentNote.templateKind;
    generatingFrontmatter.source_mode = currentNote.sourceMode;
    generatingFrontmatter.ai_status = "generating";
    generatingFrontmatter.todos = currentNote.todos;

    await persistNote(workingAbsolutePath, generatingFrontmatter, currentNote.body);
    writeSse(response, "status", { state: "generating", path: targetPath });

    const generated = await generateStructuredEntry({
      content,
      templateKind
    });

    await wait(180);
    writeSse(response, "title", { title: generated.title });
    await wait(180);
    writeSse(response, "summary", { summary: generated.summary });
    await wait(180);
    writeSse(response, "todos", { todos: generated.todos });
    await wait(180);
    writeSse(response, "tags", { tags: generated.tags });

    const finalTitle = generated.title || currentNote.title;
    const finalFrontmatter = createFrontmatterPayload({
      id: currentNote.id,
      title: finalTitle,
      type: currentNote.type,
      status: "已整理",
      tags: generated.tags,
      sourceRefs: currentNote.sourceRefs,
      createdAt: currentNote.createdAt
    });
    finalFrontmatter.entry_date = currentNote.entryDate;
    finalFrontmatter.entry_time = currentNote.entryTime;
    finalFrontmatter.entry_slot = currentNote.entrySlot;
    finalFrontmatter.template_kind = currentNote.templateKind;
    finalFrontmatter.source_mode = currentNote.sourceMode;
    finalFrontmatter.ai_status = "ready";
    finalFrontmatter.todos = generated.todos;

    const targetFolder = path.join(vaultRoot, currentNote.folder);
    const desiredPath = path.join(targetFolder, datedTimeReadableFileName(finalTitle, new Date(currentNote.createdAt)));
    let finalAbsolutePath = workingAbsolutePath;

    if (desiredPath !== workingAbsolutePath) {
      finalAbsolutePath = nextAvailablePath(targetFolder, path.basename(desiredPath), (candidate) => {
        if (candidate === workingAbsolutePath) {
          return false;
        }
        return fs.existsSync(candidate);
      });
      await fsp.rename(workingAbsolutePath, finalAbsolutePath);
      index.removeNote(targetPath);
      workingAbsolutePath = finalAbsolutePath;
      workingRelativePath = path.relative(vaultRoot, finalAbsolutePath);
    }

    const finalNote = await persistNote(
      finalAbsolutePath,
      finalFrontmatter,
      buildFinalEntryBody({
        title: finalTitle,
        summary: generated.summary,
        todos: generated.todos,
        rawContent: content,
        templateKind
      })
    );

    writeSse(response, "completed", { entry: finalNote });
    response.end();
  } catch (error) {
    try {
      if (workingRelativePath && workingAbsolutePath) {
        const failedNote = await noteForPath(workingRelativePath);
        const failedFrontmatter = createFrontmatterPayload({
          id: failedNote.id,
          title: failedNote.title,
          type: failedNote.type,
          status: "整理失败",
          tags: failedNote.tags,
          sourceRefs: failedNote.sourceRefs,
          createdAt: failedNote.createdAt
        });
        failedFrontmatter.entry_date = failedNote.entryDate;
        failedFrontmatter.entry_time = failedNote.entryTime;
        failedFrontmatter.entry_slot = failedNote.entrySlot;
        failedFrontmatter.template_kind = failedNote.templateKind;
        failedFrontmatter.source_mode = failedNote.sourceMode;
        failedFrontmatter.ai_status = "failed";
        failedFrontmatter.todos = failedNote.todos;
        await persistNote(workingAbsolutePath, failedFrontmatter, failedNote.body);
      }
    } catch {
      // best effort failure update
    }

    writeSse(response, "error", {
      message: error instanceof Error ? error.message : "生成失败"
    });
    response.end();
  }
});

app.post("/api/actions/knowledge-map", async (request, response, next) => {
  try {
    const topic = String(request.body.topic || "").trim();
    if (!topic) {
      response.status(400).send("学习主题不能为空");
      return;
    }

    const sourcePath = String(request.body.sourcePath || "");
    const sourceBody = sourcePath ? (await noteForPath(sourcePath)).body : "";
    const title = String(request.body.title || "").trim() || `${topic} 的知识地图`;
    const folderPath = path.join(vaultRoot, "知识笔记");
    const filePath = nextAvailablePath(folderPath, plainReadableFileName(title), fs.existsSync);
    const frontmatter = createFrontmatterPayload({
      title,
      type: "知识笔记",
      status: "活跃",
      tags: [topic, "知识地图"],
      sourceRefs: sourcePath ? [`整理自：${sourcePath}`] : ["根据当前学习主题生成"]
    });
    const note = await persistNote(filePath, frontmatter, createKnowledgeMapBody(topic, sourceBody));
    response.json({ path: note.path });
  } catch (error) {
    next(error);
  }
});

app.post("/api/actions/learning-plan", async (request, response, next) => {
  try {
    const topic = String(request.body.topic || "").trim();
    const goal = String(request.body.goal || "").trim();
    const days = Math.max(1, Math.min(30, Number(request.body.days || 7)));

    if (!topic || !goal) {
      response.status(400).send("学习主题和目标不能为空");
      return;
    }

    const title = String(request.body.title || "").trim() || `${days} 天掌握 ${topic} 的学习计划`;
    const folderPath = path.join(vaultRoot, "长期主题");
    const filePath = nextAvailablePath(folderPath, plainReadableFileName(title), fs.existsSync);
    const frontmatter = createFrontmatterPayload({
      title,
      type: "长期主题",
      status: "推进中",
      tags: [topic, "学习计划"],
      sourceRefs: ["根据当前学习目标生成"]
    });
    const note = await persistNote(filePath, frontmatter, createLearningPlanBody(topic, goal, days));
    response.json({ path: note.path });
  } catch (error) {
    next(error);
  }
});

app.get("/api/search", (request, response) => {
  const query = String(request.query.q || "");
  response.json(index.search(query));
});

app.get("/api/saved-content", (_request, response) => {
  response.json(index.recentSavedContent(10));
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "服务器出错了";
  response.status(500).send(message);
});

async function bootstrap() {
  await ensureVaultStructure(vaultRoot);
  await rebuildIndex();

  const watcher = chokidar.watch(vaultRoot, {
    ignoreInitial: true
  });

  watcher.on("add", async (filePath) => {
    if (!filePath.endsWith(".md")) {
      return;
    }

    const note = await parseMarkdownFile(filePath, vaultRoot);
    index.upsertNote(note);
  });

  watcher.on("change", async (filePath) => {
    if (!filePath.endsWith(".md")) {
      return;
    }

    const note = await parseMarkdownFile(filePath, vaultRoot);
    index.upsertNote(note);
  });

  watcher.on("unlink", (filePath) => {
    const relative = path.relative(vaultRoot, filePath).split(path.sep).join("/");
    index.removeNote(relative);
  });

  app.listen(port, () => {
    console.log(`你的知识助手已启动：http://localhost:${port}`);
  });
}

void bootstrap();
