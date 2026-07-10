export type FolderName =
  | "收集箱"
  | "对话记录"
  | "长期主题"
  | "知识笔记"
  | "重要决定"
  | "个人偏好"
  | "已归档";

export type EntrySlot = "morning" | "afternoon" | "evening" | "custom";
export type TemplateKind = "meeting" | "coding" | "interview" | "freeform";
export type SourceMode = "quick" | "full";
export type AIStatus = "draft" | "generating" | "ready" | "failed";

export type NoteFrontmatter = {
  id: string;
  title: string;
  type: string;
  status: string;
  tags: string[];
  source_refs: string[];
  created_at: string;
  updated_at: string;
  entry_date?: string;
  entry_time?: string;
  entry_slot?: EntrySlot;
  template_kind?: TemplateKind;
  source_mode?: SourceMode;
  ai_status?: AIStatus;
  todos?: string[];
};

export type ParsedNote = {
  id: string;
  path: string;
  title: string;
  folder: string;
  type: string;
  status: string;
  tags: string[];
  sourceRefs: string[];
  body: string;
  rawContent: string;
  createdAt: string;
  updatedAt: string;
  summary: string;
  entryDate?: string;
  entryTime?: string;
  entrySlot?: EntrySlot;
  templateKind?: TemplateKind;
  sourceMode?: SourceMode;
  aiStatus?: AIStatus;
  todos: string[];
};

export type TreeItem = {
  name: string;
  path: string;
  kind: "directory" | "file";
  title?: string;
  children?: TreeItem[];
};

export type SearchResult = {
  path: string;
  title: string;
  folder: string;
  summary: string;
  updatedAt: string;
  score: number;
};

export type SavedContentItem = {
  path: string;
  title: string;
  folder: string;
  summary: string;
  updatedAt: string;
};

export type RelatedItem = {
  path: string;
  title: string;
  sharedTags: string[];
};

export type EntryRecord = {
  id: string;
  path: string;
  title: string;
  summary: string;
  folder: string;
  body: string;
  tags: string[];
  todos: string[];
  createdAt: string;
  updatedAt: string;
  entryDate: string;
  entryTime: string;
  entrySlot: EntrySlot;
  templateKind: TemplateKind;
  sourceMode: SourceMode;
  aiStatus: AIStatus;
};
