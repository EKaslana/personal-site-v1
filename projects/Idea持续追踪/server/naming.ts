import path from "node:path";

export function humanReadableTitleFromText(input: string, fallback: string): string {
  const compact = input
    .replace(/[#>*`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!compact) {
    return fallback;
  }

  const firstSentence = compact
    .split(/[。！？!?]/)
    .map((part) => part.trim())
    .find(Boolean);

  const candidate = firstSentence || compact;
  return candidate.slice(0, 28).trim() || fallback;
}

export function toReadableFileStem(title: string): string {
  const normalized = title
    .normalize("NFKC")
    .replace(/[\\/:*?"<>|]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || "未命名笔记";
}

export function datedReadableFileName(title: string, date = new Date()): string {
  const isoDate = date.toISOString().slice(0, 10);
  return `${isoDate}-${toReadableFileStem(title)}.md`;
}

export function datedTimeReadableFileName(title: string, date = new Date()): string {
  const localDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
  const localTime = `${String(date.getHours()).padStart(2, "0")}-${String(date.getMinutes()).padStart(2, "0")}`;
  return `${localDate}-${localTime}-${toReadableFileStem(title)}.md`;
}

export function plainReadableFileName(title: string): string {
  return `${toReadableFileStem(title)}.md`;
}

export function nextAvailablePath(
  folderPath: string,
  fileName: string,
  exists: (candidatePath: string) => boolean
): string {
  const extension = path.extname(fileName);
  const stem = fileName.slice(0, Math.max(0, fileName.length - extension.length));
  let attempt = 0;
  let candidate = path.join(folderPath, fileName);

  while (exists(candidate)) {
    attempt += 1;
    candidate = path.join(folderPath, `${stem}-${attempt}${extension}`);
  }

  return candidate;
}
