import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { seedStarterNotes } from "./sample-data.js";
import type { FolderName, TreeItem } from "./types.js";

export const humanReadableFolders: FolderName[] = [
  "收集箱",
  "对话记录",
  "长期主题",
  "知识笔记",
  "重要决定",
  "个人偏好",
  "已归档"
];

export async function ensureVaultStructure(vaultRoot: string): Promise<void> {
  await fsp.mkdir(vaultRoot, { recursive: true });

  for (const folder of humanReadableFolders) {
    await fsp.mkdir(path.join(vaultRoot, folder), { recursive: true });
  }

  await seedStarterNotes(vaultRoot);
}

export async function scanMarkdownFiles(rootPath: string): Promise<string[]> {
  const entries = await fsp.readdir(rootPath, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(rootPath, entry.name);
      if (entry.isDirectory()) {
        return scanMarkdownFiles(entryPath);
      }

      if (entry.isFile() && entry.name.endsWith(".md")) {
        return [entryPath];
      }

      return [];
    })
  );

  return files.flat().sort();
}

export function buildTreeFromDisk(rootPath: string, currentPath = rootPath): TreeItem[] {
  const entries = fs.readdirSync(currentPath, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isDirectory() || entry.name.endsWith(".md"))
    .sort((left, right) => {
      if (left.isDirectory() !== right.isDirectory()) {
        return left.isDirectory() ? -1 : 1;
      }

      return left.name.localeCompare(right.name, "zh-CN");
    })
    .map((entry) => {
      const entryPath = path.join(currentPath, entry.name);
      const relativePath = path.relative(rootPath, entryPath).split(path.sep).join("/");

      if (entry.isDirectory()) {
        return {
          name: entry.name,
          path: relativePath,
          kind: "directory" as const,
          children: buildTreeFromDisk(rootPath, entryPath)
        };
      }

      return {
        name: entry.name,
        path: relativePath,
        kind: "file" as const
      };
    });
}
