import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import type { NoteFrontmatter, ParsedNote } from "./types.js";

export function summarizeMarkdown(body: string): string {
  return body
    .replace(/[#>*`-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

export function buildMarkdownContent(frontmatter: NoteFrontmatter, body: string): string {
  const metadata: Record<string, unknown> = {
    id: frontmatter.id,
    title: frontmatter.title,
    type: frontmatter.type,
    status: frontmatter.status,
    tags: frontmatter.tags,
    source_refs: frontmatter.source_refs,
    created_at: frontmatter.created_at,
    updated_at: frontmatter.updated_at
  };

  if (frontmatter.entry_date) metadata.entry_date = frontmatter.entry_date;
  if (frontmatter.entry_time) metadata.entry_time = frontmatter.entry_time;
  if (frontmatter.entry_slot) metadata.entry_slot = frontmatter.entry_slot;
  if (frontmatter.template_kind) metadata.template_kind = frontmatter.template_kind;
  if (frontmatter.source_mode) metadata.source_mode = frontmatter.source_mode;
  if (frontmatter.ai_status) metadata.ai_status = frontmatter.ai_status;
  if (frontmatter.todos?.length) metadata.todos = frontmatter.todos;

  return matter.stringify(body.trim() + "\n", metadata);
}

function fileTitleFromPath(filePath: string): string {
  return path
    .basename(filePath, ".md")
    .replace(/^\d{4}-\d{2}-\d{2}(?:-\d{2}-\d{2})?-/, "")
    .replace(/-/g, " ");
}

export async function parseMarkdownFile(filePath: string, vaultRoot: string): Promise<ParsedNote> {
  const raw = await fs.readFile(filePath, "utf8");
  const parsed = matter(raw);
  const folder = path.relative(vaultRoot, path.dirname(filePath)).split(path.sep)[0] || "收集箱";
  const data = parsed.data as Partial<NoteFrontmatter>;
  const title = data.title?.trim() || fileTitleFromPath(filePath);
  const body = parsed.content.trim();
  const createdAt = data.created_at || new Date().toISOString();
  const updatedAt = data.updated_at || createdAt;

  return {
    id: data.id || path.relative(vaultRoot, filePath),
    path: path.relative(vaultRoot, filePath).split(path.sep).join("/"),
    folder,
    title,
    type: data.type || folder,
    status: data.status || "活跃",
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    sourceRefs: Array.isArray(data.source_refs) ? data.source_refs.map(String) : [],
    body,
    rawContent: raw,
    createdAt,
    updatedAt,
    summary: summarizeMarkdown(body || title),
    entryDate: typeof data.entry_date === "string" ? data.entry_date : undefined,
    entryTime: typeof data.entry_time === "string" ? data.entry_time : undefined,
    entrySlot: typeof data.entry_slot === "string" ? data.entry_slot : undefined,
    templateKind: typeof data.template_kind === "string" ? data.template_kind : undefined,
    sourceMode: typeof data.source_mode === "string" ? data.source_mode : undefined,
    aiStatus: typeof data.ai_status === "string" ? data.ai_status : undefined,
    todos: Array.isArray(data.todos) ? data.todos.map(String) : []
  };
}
