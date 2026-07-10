import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import type { EntryRecord, ParsedNote, RelatedItem, SavedContentItem, SearchResult } from "./types.js";

type NoteRow = {
  id?: string;
  path: string;
  title: string;
  folder: string;
  summary: string;
  updated_at: string;
  body?: string;
  tags_json?: string;
  todos_json?: string;
  created_at?: string;
  entry_date?: string | null;
  entry_time?: string | null;
  entry_slot?: string | null;
  template_kind?: string | null;
  source_mode?: string | null;
  ai_status?: string | null;
  bm25?: number;
};

export class KnowledgeIndex {
  private readonly db: Database.Database;

  constructor(databasePath: string) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    this.db = new Database(databasePath);
    this.db.pragma("journal_mode = WAL");
    this.init();
  }

  private init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        path TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        folder TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL,
        tags_json TEXT NOT NULL,
        source_refs_json TEXT NOT NULL,
        summary TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        body TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS note_tags (
        path TEXT NOT NULL,
        tag TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS notes_fts USING fts5(
        path UNINDEXED,
        title,
        summary,
        body,
        tokenize = 'unicode61'
      );
    `);

    const existingColumns = new Set(
      (this.db.prepare("PRAGMA table_info(notes)").all() as Array<{ name: string }>).map((column) => column.name)
    );

    const requiredColumns: Array<[string, string]> = [
      ["created_at", "TEXT NOT NULL DEFAULT ''"],
      ["entry_date", "TEXT"],
      ["entry_time", "TEXT"],
      ["entry_slot", "TEXT"],
      ["template_kind", "TEXT"],
      ["source_mode", "TEXT"],
      ["ai_status", "TEXT"],
      ["todos_json", "TEXT NOT NULL DEFAULT '[]'"]
    ];

    for (const [columnName, columnDefinition] of requiredColumns) {
      if (!existingColumns.has(columnName)) {
        this.db.exec(`ALTER TABLE notes ADD COLUMN ${columnName} ${columnDefinition}`);
      }
    }

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_notes_entry_date_time
      ON notes(entry_date, entry_time, updated_at);
    `);
  }

  clearAll() {
    this.db.exec(`
      DELETE FROM note_tags;
      DELETE FROM notes;
      DELETE FROM notes_fts;
    `);
  }

  upsertNote(note: ParsedNote) {
    const transaction = this.db.transaction(() => {
      this.db.prepare(
        `
          INSERT INTO notes (
            id, path, title, folder, type, status, tags_json, source_refs_json, summary, created_at, updated_at, body,
            entry_date, entry_time, entry_slot, template_kind, source_mode, ai_status, todos_json
          )
          VALUES (
            @id, @path, @title, @folder, @type, @status, @tagsJson, @sourceRefsJson, @summary, @createdAt, @updatedAt, @body,
            @entryDate, @entryTime, @entrySlot, @templateKind, @sourceMode, @aiStatus, @todosJson
          )
          ON CONFLICT(path) DO UPDATE SET
            id = excluded.id,
            title = excluded.title,
            folder = excluded.folder,
            type = excluded.type,
            status = excluded.status,
            tags_json = excluded.tags_json,
            source_refs_json = excluded.source_refs_json,
            summary = excluded.summary,
            created_at = excluded.created_at,
            updated_at = excluded.updated_at,
            body = excluded.body,
            entry_date = excluded.entry_date,
            entry_time = excluded.entry_time,
            entry_slot = excluded.entry_slot,
            template_kind = excluded.template_kind,
            source_mode = excluded.source_mode,
            ai_status = excluded.ai_status,
            todos_json = excluded.todos_json
        `
      ).run({
        id: note.id,
        path: note.path,
        title: note.title,
        folder: note.folder,
        type: note.type,
        status: note.status,
        tagsJson: JSON.stringify(note.tags),
        sourceRefsJson: JSON.stringify(note.sourceRefs),
        summary: note.summary,
        createdAt: note.createdAt,
        updatedAt: note.updatedAt,
        body: note.body,
        entryDate: note.entryDate ?? null,
        entryTime: note.entryTime ?? null,
        entrySlot: note.entrySlot ?? null,
        templateKind: note.templateKind ?? null,
        sourceMode: note.sourceMode ?? null,
        aiStatus: note.aiStatus ?? null,
        todosJson: JSON.stringify(note.todos)
      });

      this.db.prepare("DELETE FROM note_tags WHERE path = ?").run(note.path);
      for (const tag of note.tags) {
        this.db.prepare("INSERT INTO note_tags (path, tag) VALUES (?, ?)").run(note.path, tag);
      }

      this.db.prepare("DELETE FROM notes_fts WHERE path = ?").run(note.path);
      this.db
        .prepare("INSERT INTO notes_fts (path, title, summary, body) VALUES (?, ?, ?, ?)")
        .run(note.path, note.title, note.summary, note.body);
    });

    transaction();
  }

  removeNote(pathValue: string) {
    const transaction = this.db.transaction(() => {
      this.db.prepare("DELETE FROM notes WHERE path = ?").run(pathValue);
      this.db.prepare("DELETE FROM note_tags WHERE path = ?").run(pathValue);
      this.db.prepare("DELETE FROM notes_fts WHERE path = ?").run(pathValue);
    });

    transaction();
  }

  search(query: string): SearchResult[] {
    const normalized = query.trim();
    if (!normalized) {
      return this.recentSavedContent(12).map((item) => ({
        ...item,
        score: 0
      }));
    }

    const rows = this.db
      .prepare(
        `
          SELECT notes.path, notes.title, notes.folder, notes.summary, notes.updated_at, bm25(notes_fts) AS bm25
          FROM notes_fts
          JOIN notes ON notes.path = notes_fts.path
          WHERE notes_fts MATCH ?
          ORDER BY bm25(notes_fts), notes.updated_at DESC
          LIMIT 20
        `
      )
      .all(normalized.split(/\s+/).join(" OR ")) as NoteRow[];

    if (rows.length) {
      return rows.map((row) => ({
        path: row.path,
        title: row.title,
        folder: row.folder,
        summary: row.summary,
        updatedAt: row.updated_at,
        score: row.bm25 ?? 0
      }));
    }

    const fallbackRows = this.db
      .prepare(
        `
          SELECT path, title, folder, summary, updated_at
          FROM notes
          WHERE title LIKE @query OR summary LIKE @query OR body LIKE @query
          ORDER BY updated_at DESC
          LIMIT 20
        `
      )
      .all({ query: `%${normalized}%` }) as NoteRow[];

    return fallbackRows.map((row) => ({
      path: row.path,
      title: row.title,
      folder: row.folder,
      summary: row.summary,
      updatedAt: row.updated_at,
      score: 0
    }));
  }

  recentSavedContent(limit = 8): SavedContentItem[] {
    const rows = this.db
      .prepare(
        `
          SELECT path, title, folder, summary, updated_at
          FROM notes
          ORDER BY updated_at DESC
          LIMIT ?
        `
      )
      .all(limit) as NoteRow[];

    return rows.map((row) => ({
      path: row.path,
      title: row.title,
      folder: row.folder,
      summary: row.summary,
      updatedAt: row.updated_at
      }));
  }

  entriesByDate(date: string, limit = 20): EntryRecord[] {
    const rows = this.db
      .prepare(
        `
          SELECT
            id, path, title, folder, summary, body, tags_json, todos_json, created_at, updated_at,
            entry_date, entry_time, entry_slot, template_kind, source_mode, ai_status
          FROM notes
          WHERE entry_date = ?
            AND folder != '已归档'
            AND status != '已归档'
          ORDER BY entry_time DESC, updated_at DESC
          LIMIT ?
        `
      )
      .all(date, limit) as NoteRow[];

    return rows.map((row) => ({
      id: row.id ?? row.path,
      path: row.path,
      title: row.title,
      summary: row.summary,
      folder: row.folder,
      body: row.body ?? "",
      tags: row.tags_json ? JSON.parse(row.tags_json) : [],
      todos: row.todos_json ? JSON.parse(row.todos_json) : [],
      createdAt: row.created_at ?? row.updated_at,
      updatedAt: row.updated_at,
      entryDate: row.entry_date ?? date,
      entryTime: row.entry_time ?? "00:00",
      entrySlot: (row.entry_slot as EntryRecord["entrySlot"] | null) ?? "custom",
      templateKind: (row.template_kind as EntryRecord["templateKind"] | null) ?? "freeform",
      sourceMode: (row.source_mode as EntryRecord["sourceMode"] | null) ?? "full",
      aiStatus: (row.ai_status as EntryRecord["aiStatus"] | null) ?? "ready"
    }));
  }

  titleForPath(pathValue: string): string | null {
    const row = this.db.prepare("SELECT title FROM notes WHERE path = ?").get(pathValue) as { title: string } | undefined;
    return row?.title ?? null;
  }

  relatedNotes(pathValue: string): RelatedItem[] {
    const tagRows = this.db
      .prepare("SELECT tag FROM note_tags WHERE path = ?")
      .all(pathValue) as Array<{ tag: string }>;
    const tags = tagRows.map((row) => row.tag);

    if (!tags.length) {
      return [];
    }

    const placeholders = tags.map(() => "?").join(", ");
    const rows = this.db
      .prepare(
        `
          SELECT notes.path, notes.title, GROUP_CONCAT(note_tags.tag) AS shared_tags
          FROM note_tags
          JOIN notes ON notes.path = note_tags.path
          WHERE note_tags.tag IN (${placeholders}) AND note_tags.path != ?
          GROUP BY notes.path, notes.title
          ORDER BY COUNT(*) DESC, notes.updated_at DESC
          LIMIT 8
        `
      )
      .all(...tags, pathValue) as Array<{ path: string; title: string; shared_tags: string }>;

    return rows.map((row) => ({
      path: row.path,
      title: row.title,
      sharedTags: row.shared_tags.split(",")
    }));
  }

  close() {
    this.db.close();
  }
}
