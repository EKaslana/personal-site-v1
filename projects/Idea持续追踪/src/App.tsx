import {
  Archive,
  BookOpenText,
  Bot,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  FilePenLine,
  FileSearch,
  FolderKanban,
  FolderOpen,
  Link2,
  Pencil,
  Plus,
  SaveAll,
  Search,
  Sparkles,
  Tags,
  WandSparkles,
  Zap
} from "lucide-react";
import { startTransition, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { SurfaceCard } from "./components/ui/surface-card";
import { Textarea } from "./components/ui/textarea";
import { cn } from "./lib/utils";
import type {
  AppMeta,
  EntryRecord,
  EntryTemplate,
  FileTreeItem,
  GenerationState,
  NavigationKey,
  NoteRecord,
  RelatedItem,
  SavedContentItem,
  SearchResult,
  SuggestionResponse,
  TemplateKind
} from "./types";

const navigationItems: Array<{
  key: NavigationKey;
  icon: typeof Bot;
  label: string;
  description: string;
}> = [
  { key: "对话", icon: Bot, label: "记录中心", description: "快速记一条，再让 AI 在后台整理" },
  { key: "文件", icon: FilePenLine, label: "文件", description: "深度编辑 Markdown 内容" },
  { key: "学习", icon: BrainCircuit, label: "学习", description: "生成知识地图和学习计划" },
  { key: "保存内容", icon: SaveAll, label: "保存内容", description: "按日期回看最近沉淀" },
  { key: "搜索", icon: Search, label: "搜索", description: "优先按自然语言标题查找" }
];

const folderNames = [
  "收集箱",
  "对话记录",
  "长期主题",
  "知识笔记",
  "重要决定",
  "个人偏好",
  "已归档"
] as const;

const beginnerGuideSections = [
  {
    title: "第一次怎么开始",
    points: [
      "先去“记录中心”或“快速记录”，选一个场景模板，写一句最重要的话。",
      "点“AI 整理”后，系统会把这条内容整理成标题、摘要、待办和标签。",
      "如果内容还没想清楚，也没关系，先记下来，之后再到“文件”里慢慢改。"
    ]
  },
  {
    title: "这些目录分别放什么",
    points: [
      "收集箱：临时收进来、还没来得及整理的内容。",
      "对话记录：你每天快速记录下来的原始条目和整理结果。",
      "长期主题：你会反复回看的长期项目或长期关注主题。",
      "知识笔记：已经整理成知识结构、适合复习和沉淀的内容。",
      "重要决定：关键判断、取舍理由和阶段性结论。",
      "个人偏好：你的固定习惯、偏好和长期设定。",
      "已归档：暂时不活跃，但希望保留的旧内容。"
    ]
  },
  {
    title: "三个最常用入口",
    points: [
      "记录中心：最常用，适合随手记和看今天的记录。",
      "文件：适合精修 Markdown，逐段改正文。",
      "搜索：当你已经记过很多内容时，直接按自然语言标题找回来。"
    ]
  }
] as const;

type NotePayload = {
  title: string;
  type: string;
  status: string;
  tags: string[];
  sourceRefs: string[];
  body: string;
  renameFile?: boolean;
};

type NavCardProps = {
  active: boolean;
  description: string;
  icon: typeof Bot;
  label: string;
  onClick: () => void;
};

type GenerationPreview = {
  state: GenerationState;
  entryPath?: string;
  title?: string;
  summary?: string;
  todos: string[];
  tags: string[];
  error?: string;
};

type StreamEvent =
  | { event: "status"; data: { state: GenerationState; path: string } }
  | { event: "title"; data: { title: string } }
  | { event: "summary"; data: { summary: string } }
  | { event: "todos"; data: { todos: string[] } }
  | { event: "tags"; data: { tags: string[] } }
  | { event: "completed"; data: { entry: NoteRecord } }
  | { event: "error"; data: { message: string } };

async function fetchJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "请求失败");
  }

  return response.json() as Promise<T>;
}

function flattenTree(items: FileTreeItem[]): FileTreeItem[] {
  return items.flatMap((item) => [item, ...(item.children ? flattenTree(item.children) : [])]);
}

function folderLabelForPath(path: string): string {
  return path.split("/")[0] || "收集箱";
}

function splitCommaValues(input: string): string[] {
  return input
    .split(/[,\n]/)
    .map((value) => value.trim())
    .filter(Boolean);
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function slotLabel(slot: EntryRecord["entrySlot"]) {
  switch (slot) {
    case "morning":
      return "上午";
    case "afternoon":
      return "下午";
    case "evening":
      return "晚上";
    default:
      return "自定义";
  }
}

async function consumeSseStream(
  response: Response,
  onEvent: (event: StreamEvent) => Promise<void> | void
) {
  if (!response.body) {
    throw new Error("流式响应不可用");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    while (buffer.includes("\n\n")) {
      const boundary = buffer.indexOf("\n\n");
      const chunk = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);

      const eventLine = chunk
        .split("\n")
        .map((line) => line.trim())
        .find((line) => line.startsWith("event:"));
      const dataLine = chunk
        .split("\n")
        .map((line) => line.trim())
        .find((line) => line.startsWith("data:"));

      if (!eventLine || !dataLine) {
        continue;
      }

      const event = eventLine.replace("event:", "").trim();
      const rawData = dataLine.replace("data:", "").trim();
      await onEvent({
        event,
        data: JSON.parse(rawData)
      } as StreamEvent);
    }
  }
}

export function App() {
  const [meta, setMeta] = useState<AppMeta | null>(null);
  const [tree, setTree] = useState<FileTreeItem[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>("");
  const [selectedNote, setSelectedNote] = useState<NoteRecord | null>(null);
  const [relatedItems, setRelatedItems] = useState<RelatedItem[]>([]);
  const [savedItems, setSavedItems] = useState<SavedContentItem[]>([]);
  const [entries, setEntries] = useState<EntryRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [activeNav, setActiveNav] = useState<NavigationKey>("对话");
  const [globalError, setGlobalError] = useState<string>("");
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [learningTopic, setLearningTopic] = useState("");
  const [learningGoal, setLearningGoal] = useState("");
  const [learningDays, setLearningDays] = useState(7);
  const [knowledgeMapTitle, setKnowledgeMapTitle] = useState("");
  const [planTitle, setPlanTitle] = useState("");
  const [newFileFolder, setNewFileFolder] = useState<(typeof folderNames)[number]>("知识笔记");
  const [newFileTitle, setNewFileTitle] = useState("");
  const [editorTitle, setEditorTitle] = useState("");
  const [editorType, setEditorType] = useState("");
  const [editorStatus, setEditorStatus] = useState("");
  const [editorTagsText, setEditorTagsText] = useState("");
  const [editorSourceRefsText, setEditorSourceRefsText] = useState("");
  const [editorBody, setEditorBody] = useState("");
  const [renameFile, setRenameFile] = useState(true);
  const [selectedTemplateKind, setSelectedTemplateKind] = useState<TemplateKind>("freeform");
  const [entryDraft, setEntryDraft] = useState("");
  const [showBeginnerGuide, setShowBeginnerGuide] = useState(false);
  const [quickHash, setQuickHash] = useState(window.location.hash);
  const [generation, setGeneration] = useState<GenerationPreview>({
    state: "idle",
    todos: [],
    tags: []
  });
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const templates = meta?.templates ?? [];
  const selectedTemplate = useMemo<EntryTemplate | null>(
    () => templates.find((template) => template.kind === selectedTemplateKind) ?? templates[0] ?? null,
    [templates, selectedTemplateKind]
  );

  const vaultStats = useMemo(() => {
    const allItems = flattenTree(tree);
    const files = allItems.filter((item) => item.kind === "file");
    const folders = allItems.filter((item) => item.kind === "directory");
    return { files: files.length, folders: folders.length };
  }, [tree]);

  const isQuickMode = quickHash === "#/quick";
  const isGenerating = generation.state === "generating" || generation.state === "draft";

  async function loadMeta() {
    const appMeta = await fetchJson<AppMeta>("/api/app");
    setMeta(appMeta);
  }

  async function loadEntries(date = selectedDate) {
    const items = await fetchJson<EntryRecord[]>(`/api/entries?date=${encodeURIComponent(date)}`);
    setEntries(items);
  }

  async function loadTree(nextSelectedPath?: string) {
    const nextTree = await fetchJson<FileTreeItem[]>("/api/files/tree");
    setTree(nextTree);

    const firstFile = flattenTree(nextTree).find((item) => item.kind === "file");
    const targetPath = nextSelectedPath || selectedPath || firstFile?.path;
    if (targetPath) {
      void loadNote(targetPath);
    }
  }

  async function loadNote(path: string) {
    const response = await fetchJson<{ note: NoteRecord; related: RelatedItem[] }>(
      `/api/notes?path=${encodeURIComponent(path)}`
    );
    setSelectedPath(path);
    setSelectedNote(response.note);
    setRelatedItems(response.related);
    setEditorTitle(response.note.title);
    setEditorType(response.note.type);
    setEditorStatus(response.note.status);
    setEditorTagsText(response.note.tags.join(", "));
    setEditorSourceRefsText(response.note.sourceRefs.join("\n"));
    setEditorBody(response.note.body);
  }

  async function loadSavedItems() {
    const items = await fetchJson<SavedContentItem[]>("/api/saved-content");
    setSavedItems(items);
  }

  async function refreshAll(nextSelectedPath?: string, date = selectedDate) {
    setGlobalError("");
    try {
      await Promise.all([loadMeta(), loadSavedItems(), loadEntries(date)]);
      await loadTree(nextSelectedPath);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "加载失败");
    }
  }

  useEffect(() => {
    void refreshAll();
    const timer = window.setInterval(() => {
      void Promise.all([loadSavedItems(), loadEntries(selectedDate)]);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setQuickHash(window.location.hash);
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    void loadEntries(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    if (!deferredSearchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    startTransition(() => {
      void fetchJson<SearchResult[]>(
        `/api/search?q=${encodeURIComponent(deferredSearchQuery.trim())}`
      )
        .then(setSearchResults)
        .catch((error) => {
          setGlobalError(error instanceof Error ? error.message : "搜索失败");
        });
    });
  }, [deferredSearchQuery]);

  useEffect(() => {
    if (!feedbackMessage) {
      return;
    }

    const timer = window.setTimeout(() => setFeedbackMessage(""), 2800);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  function setQuickRoute(enabled: boolean) {
    if (enabled) {
      window.location.hash = "/quick";
    } else {
      history.replaceState(null, "", window.location.pathname + window.location.search);
      setQuickHash("");
    }
  }

  async function saveCurrentNote() {
    if (!selectedNote) {
      return;
    }

    const payload: NotePayload = {
      title: editorTitle,
      type: editorType,
      status: editorStatus,
      tags: splitCommaValues(editorTagsText),
      sourceRefs: splitCommaValues(editorSourceRefsText),
      body: editorBody,
      renameFile
    };

    setIsSaving(true);
    setGlobalError("");

    try {
      const response = await fetchJson<{ note: NoteRecord }>(
        `/api/notes?path=${encodeURIComponent(selectedNote.path)}`,
        {
          method: "PUT",
          body: JSON.stringify(payload)
        }
      );

      setSelectedNote(response.note);
      await refreshAll(response.note.path, selectedDate);
      setFeedbackMessage("修改已保存");
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  }

  async function archiveEntry(path: string) {
    try {
      const response = await fetchJson<{ archived: NoteRecord }>(
        `/api/notes?path=${encodeURIComponent(path)}`,
        { method: "DELETE" }
      );

      if (selectedPath === path) {
        setSelectedNote(null);
        setSelectedPath("");
      }

      await refreshAll(undefined, selectedDate);
      setFeedbackMessage(`已移动到“已归档”：${response.archived.title}`);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "归档失败");
    }
  }

  async function createSimpleNote() {
    if (!newFileTitle.trim()) {
      setGlobalError("请先填写文件标题");
      return;
    }

    try {
      const response = await fetchJson<{ path: string }>("/api/notes/create", {
        method: "POST",
        body: JSON.stringify({
          folder: newFileFolder,
          title: newFileTitle.trim(),
          type: folderLabelForPath(newFileFolder),
          body: `# ${newFileTitle.trim()}\n\n在这里开始整理你的内容。`
        })
      });

      setNewFileTitle("");
      setActiveNav("文件");
      await refreshAll(response.path, selectedDate);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "新建失败");
    }
  }

  async function requestSuggestion(
    purpose: "对话记录" | "知识地图" | "学习计划",
    content: string,
    setter: (value: string) => void
  ) {
    try {
      const suggestion = await fetchJson<SuggestionResponse>("/api/actions/suggest-title", {
        method: "POST",
        body: JSON.stringify({ purpose, content })
      });
      setter(suggestion.title);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "生成建议标题失败");
    }
  }

  async function startEntryFlow(sourceMode: "quick" | "full") {
    if (!entryDraft.trim() || !selectedTemplate) {
      setGlobalError("请先写下一条记录");
      return;
    }

    setGlobalError("");
    setGeneration({
      state: "draft",
      title: undefined,
      summary: undefined,
      todos: [],
      tags: [],
      error: undefined
    });

    try {
      const created = await fetchJson<{ entry: NoteRecord }>("/api/entries", {
        method: "POST",
        body: JSON.stringify({
          templateKind: selectedTemplate.kind,
          content: entryDraft,
          sourceMode
        })
      });

      setGeneration((current) => ({
        ...current,
        state: "generating",
        entryPath: created.entry.path,
        title: created.entry.title
      }));
      await loadEntries(selectedDate);

      const streamResponse = await fetch("/api/actions/session-note/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          path: created.entry.path,
          content: entryDraft,
          templateKind: selectedTemplate.kind
        })
      });

      if (!streamResponse.ok) {
        throw new Error(await streamResponse.text());
      }

      await consumeSseStream(streamResponse, async (streamEvent) => {
        if (streamEvent.event === "status") {
          setGeneration((current) => ({
            ...current,
            state: streamEvent.data.state,
            entryPath: streamEvent.data.path
          }));
          return;
        }

        if (streamEvent.event === "title") {
          setGeneration((current) => ({
            ...current,
            title: streamEvent.data.title
          }));
          return;
        }

        if (streamEvent.event === "summary") {
          setGeneration((current) => ({
            ...current,
            summary: streamEvent.data.summary
          }));
          return;
        }

        if (streamEvent.event === "todos") {
          setGeneration((current) => ({
            ...current,
            todos: streamEvent.data.todos
          }));
          return;
        }

        if (streamEvent.event === "tags") {
          setGeneration((current) => ({
            ...current,
            tags: streamEvent.data.tags
          }));
          return;
        }

        if (streamEvent.event === "completed") {
          setGeneration((current) => ({
            ...current,
            state: "ready",
            title: streamEvent.data.entry.title,
            summary: streamEvent.data.entry.summary,
            todos: streamEvent.data.entry.todos,
            tags: streamEvent.data.entry.tags
          }));
          setEntryDraft("");
          await refreshAll(streamEvent.data.entry.path, selectedDate);
          if (!isQuickMode) {
            setSelectedPath(streamEvent.data.entry.path);
          }
          setFeedbackMessage("AI 已整理完成");
          return;
        }

        if (streamEvent.event === "error") {
          setGeneration((current) => ({
            ...current,
            state: "failed",
            error: streamEvent.data.message
          }));
        }
      });
    } catch (error) {
      setGeneration((current) => ({
        ...current,
        state: "failed",
        error: error instanceof Error ? error.message : "整理失败"
      }));
      setGlobalError(error instanceof Error ? error.message : "整理失败");
      await loadEntries(selectedDate);
    }
  }

  async function createKnowledgeMap() {
    if (!learningTopic.trim()) {
      setGlobalError("请先填写学习主题");
      return;
    }

    try {
      const response = await fetchJson<{ path: string }>("/api/actions/knowledge-map", {
        method: "POST",
        body: JSON.stringify({
          topic: learningTopic,
          title: knowledgeMapTitle || undefined,
          sourcePath: selectedPath || undefined
        })
      });

      setActiveNav("文件");
      await refreshAll(response.path, selectedDate);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "生成知识地图失败");
    }
  }

  async function createLearningPlan() {
    if (!learningTopic.trim() || !learningGoal.trim()) {
      setGlobalError("请先填写学习主题和目标");
      return;
    }

    try {
      const response = await fetchJson<{ path: string }>("/api/actions/learning-plan", {
        method: "POST",
        body: JSON.stringify({
          topic: learningTopic,
          goal: learningGoal,
          days: learningDays,
          title: planTitle || undefined
        })
      });

      setActiveNav("文件");
      await refreshAll(response.path, selectedDate);
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : "生成学习计划失败");
    }
  }

  function openEntryForEditing(path: string) {
    setActiveNav("文件");
    void loadNote(path);
  }

  function applyTemplate(kind: TemplateKind) {
    setSelectedTemplateKind(kind);
    const template = templates.find((item) => item.kind === kind);
    if (template) {
      setEntryDraft(template.scaffold);
    }
  }

  function renderGenerationPreview() {
    if (generation.state === "idle") {
      return null;
    }

    return (
      <SurfaceCard className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="eyebrow-chip">AI 整理</span>
            <h3 className="mt-3 text-xl font-semibold text-slate-950">
              {generation.state === "ready"
                ? "整理完成"
                : generation.state === "failed"
                  ? "整理失败"
                  : "正在整理中"}
            </h3>
          </div>
          <Badge variant={generation.state === "ready" ? "accent" : generation.state === "failed" ? "warm" : "default"}>
            {generation.state}
          </Badge>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">标题</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">
              {generation.title || "正在生成标题..."}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">摘要</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              {generation.summary || "正在逐段整理你的记录内容..."}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-500">待办</p>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {(generation.todos.length ? generation.todos : ["等待 AI 提炼行动项"]).map((todo) => (
                  <li className="flex items-start gap-2" key={todo}>
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                    <span>{todo}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-500">标签</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(generation.tags.length ? generation.tags : ["整理中"]).map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>
          </div>

          {generation.error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {generation.error}
            </div>
          ) : null}
        </div>
      </SurfaceCard>
    );
  }

  function renderEntryComposer(sourceMode: "quick" | "full") {
    return (
      <SurfaceCard className="p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <span className="eyebrow-chip">{sourceMode === "quick" ? "快速记录" : "记录中心"}</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              {sourceMode === "quick" ? "写下一句话，剩下的交给 AI 整理" : "先随手记，再后台整理成可回看的记录"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              先选场景模板，再填最关键的信息。你不需要先想好结构，只需要先把事情记下来。
            </p>
          </div>
          <div className="rounded-3xl bg-amber-100 p-3 text-amber-950">
            <Zap className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {templates.map((template) => (
            <button
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition",
                template.kind === selectedTemplateKind
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              )}
              key={template.kind}
              onClick={() => applyTemplate(template.kind)}
              type="button"
            >
              {template.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_300px]">
          <div className="space-y-4">
            <Field label="快速记录内容">
              <Textarea
                className={cn(sourceMode === "quick" ? "min-h-[180px]" : "min-h-[220px]")}
                onChange={(event) => setEntryDraft(event.target.value)}
                placeholder={selectedTemplate?.placeholder || "今天最想先记住的那句话是什么？"}
                value={entryDraft}
              />
            </Field>
            <p className="text-xs leading-5 text-slate-400">
              切换上面的场景时，这里的预填框架会一起切换，帮助你更快开始。
            </p>

            <div className="flex flex-wrap gap-3">
              <Button disabled={isGenerating} onClick={() => void startEntryFlow(sourceMode)} type="button">
                <Sparkles className="h-4 w-4" />
                {isGenerating ? "正在整理..." : "AI 整理"}
              </Button>
              {sourceMode === "full" ? (
                <Button onClick={() => setQuickRoute(true)} type="button" variant="secondary">
                  <Zap className="h-4 w-4" />
                  打开极简快速模式
                </Button>
              ) : (
                <Button onClick={() => setQuickRoute(false)} type="button" variant="secondary">
                  返回完整工作台
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">当前模板</p>
            <h3 className="mt-2 text-xl font-semibold text-slate-950">{selectedTemplate?.label ?? "自由记录"}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{selectedTemplate?.placeholder}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(selectedTemplate?.suggestedTags ?? []).map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-4">
              <p className="text-sm font-medium text-slate-500">模板框架</p>
              <pre className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {selectedTemplate?.scaffold}
              </pre>
            </div>
          </div>
        </div>
      </SurfaceCard>
    );
  }

  function renderEntryList() {
    return (
      <SurfaceCard className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow-chip">今日记录</span>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              同一天可以记很多条，AI 会分别整理
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              记录是最小单位，所以你可以上午记一条、下午记一条、晚上再补一条，而不是被迫凑成一篇。
            </p>
          </div>
          <Field className="w-full max-w-[220px]" label="查看日期">
            <Input onChange={(event) => setSelectedDate(event.target.value)} type="date" value={selectedDate} />
          </Field>
        </div>

        <div className="mt-6 grid gap-3">
          {entries.length ? (
            entries.map((entry) => (
              <div
                className="rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
                key={entry.path}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{slotLabel(entry.entrySlot)}</Badge>
                      <Badge>{entry.entryTime}</Badge>
                      <Badge variant={entry.aiStatus === "ready" ? "accent" : entry.aiStatus === "failed" ? "warm" : "default"}>
                        {entry.aiStatus === "ready"
                          ? "已整理"
                          : entry.aiStatus === "failed"
                            ? "整理失败"
                            : entry.aiStatus === "generating"
                              ? "整理中"
                              : "草稿"}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-950">{entry.title}</h3>
                    <p className="text-sm leading-6 text-slate-500">{entry.summary}</p>
                    <div className="flex flex-wrap gap-2">
                      {entry.tags.map((tag) => (
                        <Badge key={tag}>{tag}</Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => openEntryForEditing(entry.path)} size="sm" type="button" variant="secondary">
                      <Pencil className="h-4 w-4" />
                      编辑
                    </Button>
                    <Button onClick={() => void archiveEntry(entry.path)} size="sm" type="button" variant="ghost">
                      <Archive className="h-4 w-4" />
                      归档
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-8 text-sm text-slate-500">
              这一天还没有记录。先选一个模板，记下一句最重要的话。
            </div>
          )}
        </div>
      </SurfaceCard>
    );
  }

  function renderConversationView() {
    return (
      <div className="space-y-4">
        {renderEntryComposer("full")}
        {renderGenerationPreview()}
        {renderEntryList()}
      </div>
    );
  }

  function renderEditorView() {
    return (
      <div className="grid gap-4">
        <SurfaceCard className="p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="space-y-2">
              <span className="eyebrow-chip">文件工作台</span>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                  {selectedNote ? selectedNote.title : "选择一个文件开始编辑"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  当前是文件优先模式，任何保存都会回写真实 Markdown 文件。
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-600">
                <input
                  checked={renameFile}
                  className="h-4 w-4 accent-slate-900"
                  onChange={(event) => setRenameFile(event.target.checked)}
                  type="checkbox"
                />
                同时更新文件名
              </label>
              <Button
                disabled={!selectedNote || isSaving}
                onClick={() => void saveCurrentNote()}
                type="button"
              >
                <SaveAll className="h-4 w-4" />
                {isSaving ? "保存中..." : "保存修改"}
              </Button>
            </div>
          </div>
        </SurfaceCard>

        {!selectedNote ? (
          <SurfaceCard className="p-10">
            <div className="mx-auto max-w-md space-y-3 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-950 text-white">
                <FolderOpen className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold text-slate-950">还没有选中文件</h3>
              <p className="text-sm leading-6 text-slate-500">
                从左侧知识库里选一个文件，或者先在记录中心快速记下一条内容。
              </p>
            </div>
          </SurfaceCard>
        ) : (
          <div className="grid gap-4 2xl:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
            <SurfaceCard className="p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="标题">
                  <Input value={editorTitle} onChange={(event) => setEditorTitle(event.target.value)} />
                </Field>
                <Field label="类型">
                  <Input value={editorType} onChange={(event) => setEditorType(event.target.value)} />
                </Field>
                <Field label="状态">
                  <Input value={editorStatus} onChange={(event) => setEditorStatus(event.target.value)} />
                </Field>
                <Field label="标签">
                  <Input
                    value={editorTagsText}
                    onChange={(event) => setEditorTagsText(event.target.value)}
                    placeholder="用逗号分隔，例如：AI产品, 调研"
                  />
                </Field>
              </div>

              <Field className="mt-4" label="来源引用">
                <Textarea
                  className="min-h-[108px]"
                  value={editorSourceRefsText}
                  onChange={(event) => setEditorSourceRefsText(event.target.value)}
                  placeholder="每行一个来源说明"
                />
              </Field>

              <Field className="mt-4" label="编辑内容">
                <Textarea
                  className="min-h-[540px] font-mono text-[13px]"
                  value={editorBody}
                  onChange={(event) => setEditorBody(event.target.value)}
                />
              </Field>
            </SurfaceCard>

            <SurfaceCard className="p-5">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">实时预览</p>
                  <h3 className="text-xl font-semibold text-slate-950">你正在编辑的文件长这样</h3>
                </div>
                <Badge variant="accent">{selectedNote.folder}</Badge>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selectedNote.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
                <div className="markdown-preview max-h-[680px] overflow-auto pr-2">
                  <ReactMarkdown>{editorBody}</ReactMarkdown>
                </div>
              </div>
            </SurfaceCard>
          </div>
        )}
      </div>
    );
  }

  function renderLearningView() {
    return (
      <div className="grid gap-4 2xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <SurfaceCard className="p-6">
          <div className="space-y-2">
            <span className="eyebrow-chip">学习模式</span>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              把学习目标直接变成可继续编辑的文件
            </h2>
            <p className="text-sm leading-6 text-slate-500">
              这里不只是给你一个答案，而是直接生成能够继续维护的「知识地图」和「学习计划」。
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Field label="学习主题">
              <Input
                value={learningTopic}
                onChange={(event) => setLearningTopic(event.target.value)}
                placeholder="例如：期权基础、AI 产品方法、用户研究"
              />
            </Field>
            <Field label="学习目标">
              <Input
                value={learningGoal}
                onChange={(event) => setLearningGoal(event.target.value)}
                placeholder="例如：一周内建立清晰框架并能复述"
              />
            </Field>
            <Field label="学习天数">
              <Input
                max={30}
                min={1}
                onChange={(event) => setLearningDays(Number(event.target.value))}
                type="number"
                value={learningDays}
              />
            </Field>
            <FeatureCard
              className="h-full"
              compact
              description="如果你当前正打开一篇笔记，知识地图会自动参考它的正文内容。"
              icon={BookOpenText}
              title="会参考当前上下文"
            />
          </div>
        </SurfaceCard>

        <div className="grid gap-4 md:grid-cols-2">
          <ActionCard
            action={
              <Button
                onClick={() =>
                  void requestSuggestion(
                    "知识地图",
                    `${learningTopic}\n${selectedNote?.body ?? ""}`,
                    setKnowledgeMapTitle
                  )
                }
                type="button"
                variant="secondary"
              >
                <Sparkles className="h-4 w-4" />
                生成建议标题
              </Button>
            }
            body="会整理出主题结构、关键概念、常见误区和下一步建议。"
            title="知识地图"
          >
            <Field label="标题">
              <Input
                value={knowledgeMapTitle}
                onChange={(event) => setKnowledgeMapTitle(event.target.value)}
                placeholder="例如：怎么快速理解期权基础"
              />
            </Field>
            <Button className="mt-5 w-full" onClick={() => void createKnowledgeMap()} type="button">
              <FolderKanban className="h-4 w-4" />
              生成知识地图
            </Button>
          </ActionCard>

          <ActionCard
            action={
              <Button
                onClick={() =>
                  void requestSuggestion("学习计划", `${learningTopic}\n${learningGoal}`, setPlanTitle)
                }
                type="button"
                variant="secondary"
              >
                <Sparkles className="h-4 w-4" />
                生成建议标题
              </Button>
            }
            body="会生成按天拆分的节奏、每日产出和复盘问题。"
            title="学习计划"
          >
            <Field label="标题">
              <Input
                value={planTitle}
                onChange={(event) => setPlanTitle(event.target.value)}
                placeholder="例如：7 天掌握 AI 产品研究的学习计划"
              />
            </Field>
            <Button className="mt-5 w-full" onClick={() => void createLearningPlan()} type="button">
              <CalendarDays className="h-4 w-4" />
              生成学习计划
            </Button>
          </ActionCard>
        </div>
      </div>
    );
  }

  function renderSavedContentView() {
    return (
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
        <SurfaceCard className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="eyebrow-chip">按日期回看</span>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                最近沉淀的记录
              </h2>
              <p className="text-sm leading-6 text-slate-500">
                先按日期聚合浏览，后续再扩展成热力历史页和每周快照。
              </p>
            </div>
            <Field className="w-full max-w-[220px]" label="查看日期">
              <Input onChange={(event) => setSelectedDate(event.target.value)} type="date" value={selectedDate} />
            </Field>
          </div>

          <div className="mt-6 grid gap-3">
            {entries.length ? (
              entries.map((entry) => (
                <button
                  className="group rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                  key={entry.path}
                  onClick={() => openEntryForEditing(entry.path)}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-medium text-slate-950 group-hover:text-slate-900">{entry.title}</h3>
                      <p className="text-sm leading-6 text-slate-500">{entry.summary}</p>
                    </div>
                    <Badge>{entry.entryTime}</Badge>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">
                这一天还没有沉淀内容。
              </div>
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-6">
          <div className="space-y-3">
            <span className="eyebrow-chip">最近保存</span>
            <div className="space-y-3">
              {savedItems.map((item) => (
                <button
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                  key={item.path}
                  onClick={() => openEntryForEditing(item.path)}
                  type="button"
                >
                  <div className="space-y-2">
                    <h3 className="font-medium text-slate-950">{item.title}</h3>
                    <p className="text-sm leading-6 text-slate-500">{item.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </SurfaceCard>
      </div>
    );
  }

  function renderSearchView() {
    return (
      <SurfaceCard className="p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-2">
            <span className="eyebrow-chip">搜索</span>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              先看人类可读标题，再决定要不要打开
            </h2>
            <p className="text-sm leading-6 text-slate-500">
              可以搜标题、标签、摘要和正文片段。结果优先展示自然语言标题，而不是内部路径。
            </p>
          </div>
          <div className="w-full max-w-xl">
            <Field label="搜索关键词">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  className="pl-10"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="输入主题、标题、标签或正文片段"
                  value={searchQuery}
                />
              </div>
            </Field>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {searchResults.map((result) => (
            <button
              className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
              key={result.path}
              onClick={() => openEntryForEditing(result.path)}
              type="button"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-slate-950">{result.title}</h3>
                  <p className="text-sm leading-6 text-slate-500">{result.summary}</p>
                </div>
                <Badge>{result.folder}</Badge>
              </div>
              <p className="mt-3 text-xs text-slate-400">
                更新于 {new Date(result.updatedAt).toLocaleString("zh-CN")}
              </p>
            </button>
          ))}
          {!searchResults.length && searchQuery.trim() ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">
              没有找到匹配内容，可以换一个更自然的说法再试。
            </div>
          ) : null}
        </div>
      </SurfaceCard>
    );
  }

  function renderQuickMode() {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-4">
        {feedbackMessage ? (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {feedbackMessage}
          </div>
        ) : null}
        {globalError ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {globalError}
          </div>
        ) : null}
        {renderEntryComposer("quick")}
        {renderGenerationPreview()}
        <SurfaceCard className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="eyebrow-chip">今天的记录</span>
              <h2 className="mt-3 text-xl font-semibold text-slate-950">刚记下的内容会先出现在这里</h2>
            </div>
            <Button onClick={() => setQuickRoute(false)} type="button" variant="secondary">
              返回完整工作台
            </Button>
          </div>
          <div className="mt-5 grid gap-3">
            {entries.slice(0, 5).map((entry) => (
              <button
                className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                key={entry.path}
                onClick={() => openEntryForEditing(entry.path)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-slate-950">{entry.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{entry.summary}</p>
                  </div>
                  <Badge>{entry.entryTime}</Badge>
                </div>
              </button>
            ))}
          </div>
        </SurfaceCard>
      </div>
    );
  }

  if (isQuickMode) {
    return renderQuickMode();
  }

  return (
    <div className="app-grid">
      <aside className="sidebar-stack">
        <SurfaceCard className="overflow-hidden">
          <div className="bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.92))] px-6 py-6 text-white">
            <div className="eyebrow-chip border-white/15 bg-white/8 text-white/70">文件优先 · 本地优先</div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight">
              {meta?.productName ?? "你的知识助手"}
            </h1>
            <p className="mt-3 text-sm leading-6 text-white/72">
              {meta?.vaultName ?? "我的知识库"} 里的 Markdown 文件是真正的数据本体，这里只是更顺手的操作界面。
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div className="grid grid-cols-2 gap-3">
              <MetricCard label="文件数" value={String(vaultStats.files)} />
              <MetricCard label="目录数" value={String(vaultStats.folders)} />
            </div>

            <div className="space-y-2">
              <p className="section-title">主要入口</p>
              <div className="space-y-2">
                {navigationItems.map((item) => (
                  <NavCard
                    active={item.key === activeNav}
                    description={item.description}
                    icon={item.icon}
                    key={item.key}
                    label={item.label}
                    onClick={() => setActiveNav(item.key)}
                  />
                ))}
              </div>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="section-title">新建文件</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">先留下一篇，再慢慢整理</h2>
            </div>
            <div className="rounded-2xl bg-amber-100 p-3 text-amber-950">
              <Plus className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <Field label="存放目录">
              <select
                className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-300 focus:ring-4 focus:ring-slate-100"
                onChange={(event) =>
                  setNewFileFolder(event.target.value as (typeof folderNames)[number])
                }
                value={newFileFolder}
              >
                {folderNames.map((folder) => (
                  <option key={folder} value={folder}>
                    {folder}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="文件标题">
              <Input
                onChange={(event) => setNewFileTitle(event.target.value)}
                placeholder="例如：如何判断一个产品值不值得做"
                value={newFileTitle}
              />
            </Field>
            <Button className="w-full" onClick={() => void createSimpleNote()} type="button">
              <Plus className="h-4 w-4" />
              新建文件
            </Button>
          </div>
        </SurfaceCard>

        <SurfaceCard className="min-h-0 flex-1 p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="section-title">知识库目录</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">人能看懂的文件结构</h2>
            </div>
            <Button onClick={() => void refreshAll(selectedPath, selectedDate)} size="sm" type="button" variant="ghost">
              刷新
            </Button>
          </div>
          <div className="max-h-[440px] overflow-auto pr-2">
            <FileTree items={tree} onSelect={loadNote} selectedPath={selectedPath} />
          </div>
        </SurfaceCard>
      </aside>

      <main className="min-h-0 space-y-4">
        {feedbackMessage ? (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {feedbackMessage}
          </div>
        ) : null}
        {globalError ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {globalError}
          </div>
        ) : null}

        {activeNav === "对话" && renderConversationView()}
        {activeNav === "文件" && renderEditorView()}
        {activeNav === "学习" && renderLearningView()}
        {activeNav === "保存内容" && renderSavedContentView()}
        {activeNav === "搜索" && renderSearchView()}
      </main>

      <aside className="sidebar-stack">
        <SurfaceCard className="p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="section-title">当前文件</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">保存内容概览</h2>
            </div>
            <div className="rounded-2xl bg-sagewash p-3 text-slate-800">
              <FileSearch className="h-5 w-5" />
            </div>
          </div>
          {selectedNote ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-950">{selectedNote.title}</h3>
                <p className="text-sm leading-6 text-slate-500">{selectedNote.summary}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedNote.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
              <dl className="grid gap-3 text-sm text-slate-500">
                <MetaRow icon={FolderOpen} label="所在目录" value={selectedNote.folder} />
                <MetaRow icon={Tags} label="标签数量" value={`${selectedNote.tags.length} 个`} />
                <MetaRow icon={Link2} label="来源引用" value={`${selectedNote.sourceRefs.length} 条`} />
              </dl>
            </div>
          ) : (
            <p className="text-sm leading-6 text-slate-500">
              选中文件后，这里会显示摘要、标签和关键元信息。
            </p>
          )}
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="section-title">关联内容</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">按主题关系连接起来</h2>
            </div>
            <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
              <FolderKanban className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-3">
            {relatedItems.length ? (
              relatedItems.map((item) => (
                <button
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                  key={item.path}
                  onClick={() => openEntryForEditing(item.path)}
                  type="button"
                >
                  <div className="space-y-2">
                    <h3 className="font-medium text-slate-950">{item.title}</h3>
                    <div className="flex flex-wrap gap-2">
                      {item.sharedTags.map((tag) => (
                        <Badge key={tag}>{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-5 text-sm text-slate-500">
                当前还没有足够的标签关系可展示。
              </div>
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="section-title">新手指南</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">第一次用时，先看这里就够了</h2>
            </div>
            <div className="rounded-2xl bg-amber-100 p-3 text-amber-950">
              <BookOpenText className="h-5 w-5" />
            </div>
          </div>
          <p className="text-sm leading-6 text-slate-500">
            这里不再单独解释“目录命名”，而是把最常见的使用规则集中放在一个入口里，需要时再展开看。
          </p>
          <div className="mt-4">
            <Button onClick={() => setShowBeginnerGuide((current) => !current)} type="button" variant="secondary">
              <BookOpenText className="h-4 w-4" />
              {showBeginnerGuide ? "收起规则说明" : "打开新手指南"}
            </Button>
          </div>
          {showBeginnerGuide ? (
            <div className="mt-5 space-y-4">
              {beginnerGuideSections.map((section) => (
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4" key={section.title}>
                  <h3 className="text-sm font-semibold text-slate-900">{section.title}</h3>
                  <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                    {section.points.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </SurfaceCard>
      </aside>

      <Button
        className="fixed right-5 bottom-5 z-50 rounded-full px-5 shadow-[0_18px_50px_rgba(15,23,42,0.25)]"
        onClick={() => setQuickRoute(true)}
        size="lg"
        type="button"
      >
        <Zap className="h-4 w-4" />
        快速记录
      </Button>
    </div>
  );
}

function Field({
  children,
  className,
  label
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <label className={cn("block space-y-2", className)}>
      <span className="text-sm font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
    </div>
  );
}

function FeatureCard({
  className,
  compact = false,
  description,
  icon: Icon,
  title
}: {
  className?: string;
  compact?: boolean;
  description: string;
  icon: typeof FolderOpen;
  title: string;
}) {
  return (
    <SurfaceCard className={cn("p-5", compact ? "" : "", className)}>
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-slate-950 p-3 text-white">
          <Icon className="h-5 w-5" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          <p className="text-sm leading-6 text-slate-500">{description}</p>
        </div>
      </div>
    </SurfaceCard>
  );
}

function ActionCard({
  action,
  body,
  children,
  title
}: {
  action: ReactNode;
  body: string;
  children: ReactNode;
  title: string;
}) {
  return (
    <SurfaceCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-slate-950">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">{body}</p>
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </SurfaceCard>
  );
}

function NavCard({ active, description, icon: Icon, label, onClick }: NavCardProps) {
  return (
    <button
      className={cn(
        "w-full rounded-2xl border px-4 py-4 text-left transition",
        active
          ? "border-slate-950 bg-slate-950 text-white shadow-[0_18px_45px_rgba(15,23,42,0.18)]"
          : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
      )}
      onClick={onClick}
      type="button"
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "mt-0.5 rounded-xl p-2",
            active ? "bg-white/12 text-white" : "bg-slate-100 text-slate-700"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="space-y-1">
          <div className="font-medium">{label}</div>
          <p className={cn("text-sm leading-5", active ? "text-white/72" : "text-slate-500")}>
            {description}
          </p>
        </div>
      </div>
    </button>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value
}: {
  icon: typeof FolderOpen;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-slate-100 p-2 text-slate-700">
          <Icon className="h-4 w-4" />
        </div>
        <span>{label}</span>
      </div>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  );
}

type FileTreeProps = {
  items: FileTreeItem[];
  selectedPath: string;
  onSelect: (path: string) => void | Promise<void>;
};

function FileTree({ items, selectedPath, onSelect }: FileTreeProps) {
  if (!items.length) {
    return <p className="rounded-2xl bg-slate-50 px-4 py-4 text-sm text-slate-500">知识库还没有内容，先新建一篇文件吧。</p>;
  }

  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <TreeNode item={item} key={item.path} onSelect={onSelect} selectedPath={selectedPath} />
      ))}
    </ul>
  );
}

type TreeNodeProps = {
  item: FileTreeItem;
  selectedPath: string;
  onSelect: (path: string) => void | Promise<void>;
};

function TreeNode({ item, selectedPath, onSelect }: TreeNodeProps) {
  const [open, setOpen] = useState(true);
  const isSelected = item.path === selectedPath;

  if (item.kind === "file") {
    return (
      <li>
        <button
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
            isSelected ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          )}
          onClick={() => void onSelect(item.path)}
          type="button"
        >
          <FilePenLine className="h-4 w-4 shrink-0" />
          <span className="truncate">{item.title ?? item.name}</span>
        </button>
      </li>
    );
  }

  return (
    <li>
      <button
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-800 transition hover:bg-slate-100"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <span className="text-slate-400">{open ? "▾" : "▸"}</span>
        <FolderOpen className="h-4 w-4 text-slate-500" />
        <span className="truncate">{item.name}</span>
      </button>
      {open && item.children?.length ? (
        <ul className="mt-1 ml-4 space-y-1 border-l border-slate-200 pl-3">
          {item.children.map((child) => (
            <TreeNode item={child} key={child.path} onSelect={onSelect} selectedPath={selectedPath} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
