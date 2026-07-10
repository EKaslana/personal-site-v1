export type NavigationKey = "对话" | "文件" | "学习" | "保存内容" | "搜索";

export type EntrySlot = "morning" | "afternoon" | "evening" | "custom";
export type TemplateKind = "meeting" | "coding" | "interview" | "freeform";
export type GenerationState = "idle" | "draft" | "generating" | "ready" | "failed";

export type FileTreeItem = {
  name: string;
  path: string;
  kind: "directory" | "file";
  title?: string;
  children?: FileTreeItem[];
};

export type NoteRecord = {
  id: string;
  path: string;
  folder: string;
  title: string;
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
  sourceMode?: "quick" | "full";
  aiStatus?: "draft" | "generating" | "ready" | "failed";
  todos: string[];
};

export type SearchResult = {
  path: string;
  title: string;
  folder: string;
  summary: string;
  updatedAt: string;
  score?: number;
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

export type AppMeta = {
  productName: string;
  vaultName: string;
  folderNames: string[];
  templates: EntryTemplate[];
};

export type SuggestionResponse = {
  title: string;
  fileName: string;
};

export type EntryTemplate = {
  kind: TemplateKind;
  label: string;
  titlePrefix: string;
  placeholder: string;
  suggestedTags: string[];
  scaffold: string;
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
  sourceMode: "quick" | "full";
  aiStatus: "draft" | "generating" | "ready" | "failed";
};
