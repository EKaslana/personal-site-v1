-- ==========================================================================
-- OVO Database — Schema Definition
-- Creation date: 2026-07-13
-- SQLite + FTS5 + Embedding (binary float32)
-- ==========================================================================

-- 0. Metadata
CREATE TABLE IF NOT EXISTS _meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
INSERT INTO _meta (key, value) VALUES ('schema_version', '1');
INSERT INTO _meta (key, value) VALUES ('created_at', datetime('now'));

-- 1. memory_entries — 知识库核心表
--    每条记录是一个独立的知识点（偏好、环境事实、决策、经验教训等）
CREATE TABLE IF NOT EXISTS memory_entries (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    -- Category taxonomy
    category      TEXT NOT NULL DEFAULT 'general'
                    CHECK(category IN (
                        'preference',    -- 用户偏好 (简洁/详细/格式)
                        'project',       -- 项目状态/技术栈/结构
                        'environment',   -- 系统/工具/路径信息
                        'convention',    -- 约定/规范/流程
                        'lesson',        -- 经验教训/经典问题
                        'decision',      -- 重要决策及理由
                        'todo',          -- 跨会话待办
                        'general'        -- 其他
                    )),
    content       TEXT NOT NULL,
    source        TEXT NOT NULL DEFAULT 'agent'
                    CHECK(source IN ('agent', 'user')),
    priority      INTEGER NOT NULL DEFAULT 0
                    CHECK(priority BETWEEN -1 AND 2),
    tags          TEXT DEFAULT '[]',         -- JSON array
    project_id    TEXT,                       -- FK to projects.id (soft)
    session_id    TEXT,                       -- source session
    embedding     BLOB,                       -- float32[] — computed offline
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
    archived      INTEGER NOT NULL DEFAULT 0  -- 1 = hidden but preserved
);

CREATE INDEX IF NOT EXISTS idx_memory_category ON memory_entries(category);
CREATE INDEX IF NOT EXISTS idx_memory_project ON memory_entries(project_id);
CREATE INDEX IF NOT EXISTS idx_memory_priority ON memory_entries(priority);
CREATE INDEX IF NOT EXISTS idx_memory_archived ON memory_entries(archived);
CREATE INDEX IF NOT EXISTS idx_memory_updated ON memory_entries(updated_at);

-- 2. memory_fts — FTS5 全文索引 (external content)
CREATE VIRTUAL TABLE IF NOT EXISTS memory_fts USING fts5(
    content, category, tags,
    content='memory_entries',
    content_rowid='id',
    tokenize='unicode61'
);

-- Triggers to keep FTS in sync
CREATE TRIGGER IF NOT EXISTS memory_fts_ai AFTER INSERT ON memory_entries BEGIN
    INSERT INTO memory_fts(rowid, content, category, tags)
    VALUES (new.id, new.content, new.category, new.tags);
END;

CREATE TRIGGER IF NOT EXISTS memory_fts_ad AFTER DELETE ON memory_entries BEGIN
    INSERT INTO memory_fts(memory_fts, rowid, content, category, tags)
    VALUES ('delete', old.id, old.content, old.category, old.tags);
END;

CREATE TRIGGER IF NOT EXISTS memory_fts_au AFTER UPDATE ON memory_entries BEGIN
    INSERT INTO memory_fts(memory_fts, rowid, content, category, tags)
    VALUES ('delete', old.id, old.content, old.category, old.tags);
    INSERT INTO memory_fts(rowid, content, category, tags)
    VALUES (new.id, new.content, new.category, new.tags);
END;

-- 3. sessions — 会话元数据
CREATE TABLE IF NOT EXISTS sessions (
    id               TEXT PRIMARY KEY,        -- session key
    title            TEXT,
    summary          TEXT,
    platform         TEXT NOT NULL DEFAULT 'webchat',
    started_at       TEXT NOT NULL,
    ended_at         TEXT,
    tags             TEXT DEFAULT '[]',       -- JSON array
    token_count      INTEGER DEFAULT 0,
    parent_session   TEXT REFERENCES sessions(id),
    compressed       INTEGER NOT NULL DEFAULT 0,
    created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_sessions_platform ON sessions(platform);

-- 4. sessions_fts — 会话全文索引
CREATE VIRTUAL TABLE IF NOT EXISTS sessions_fts USING fts5(
    title, summary, tags,
    content='sessions',
    content_rowid='rowid',
    tokenize='unicode61'
);

CREATE TRIGGER IF NOT EXISTS sessions_fts_ai AFTER INSERT ON sessions BEGIN
    INSERT INTO sessions_fts(rowid, title, summary, tags)
    VALUES (new.rowid, new.title, new.summary, new.tags);
END;

CREATE TRIGGER IF NOT EXISTS sessions_fts_ad AFTER DELETE ON sessions BEGIN
    INSERT INTO sessions_fts(sessions_fts, rowid, title, summary, tags)
    VALUES ('delete', old.rowid, old.title, old.summary, old.tags);
END;

CREATE TRIGGER IF NOT EXISTS sessions_fts_au AFTER UPDATE ON sessions BEGIN
    INSERT INTO sessions_fts(sessions_fts, rowid, title, summary, tags)
    VALUES ('delete', old.rowid, old.title, old.summary, old.tags);
    INSERT INTO sessions_fts(rowid, title, summary, tags)
    VALUES (new.rowid, new.title, new.summary, new.tags);
END;

-- 5. projects — 项目状态镜像
CREATE TABLE IF NOT EXISTS projects (
    id             TEXT PRIMARY KEY,          -- directory name
    name           TEXT NOT NULL,
    status         TEXT NOT NULL DEFAULT 'active'
                     CHECK(status IN ('active','paused','archived')),
    description    TEXT,
    tech_stack     TEXT DEFAULT '[]',         -- JSON array
    started_at     TEXT,
    last_active_at TEXT,
    created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. skill_metadata — 技能目录索引
CREATE TABLE IF NOT EXISTS skill_metadata (
    id             TEXT PRIMARY KEY,          -- skill directory name
    name           TEXT NOT NULL,
    description    TEXT,
    category       TEXT,
    tags           TEXT DEFAULT '[]',         -- JSON array
    version        INTEGER DEFAULT 1,
    source         TEXT DEFAULT 'workspace' CHECK(source IN ('workspace','workshop','hub')),
    auto_created   INTEGER NOT NULL DEFAULT 0,
    usage_count    INTEGER DEFAULT 0,
    last_used_at   TEXT,
    created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 7. entity_links — 关系图谱
CREATE TABLE IF NOT EXISTS entity_links (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    source_type   TEXT NOT NULL CHECK(source_type IN ('memory','session','project','skill','rule','daily_log')),
    source_id     TEXT NOT NULL,
    target_type   TEXT NOT NULL CHECK(target_type IN ('memory','session','project','skill','rule','daily_log')),
    target_id     TEXT NOT NULL,
    relation      TEXT NOT NULL CHECK(relation IN (
                      'references',     -- 引用
                      'implements',     -- 实现
                      'conflicts_with', -- 冲突
                      'derived_from',   -- 衍生
                      'related_to',     -- 相关
                      'documents'       -- 文档说明
                  )),
    weight        REAL NOT NULL DEFAULT 1.0,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_links_source ON entity_links(source_type, source_id);
CREATE INDEX IF NOT EXISTS idx_links_target ON entity_links(target_type, target_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_links_unique ON entity_links(
    source_type, source_id, target_type, target_id, relation
);

-- 8. daily_logs — 每日日志元数据镜像
CREATE TABLE IF NOT EXISTS daily_logs (
    date            TEXT PRIMARY KEY,        -- YYYY-MM-DD
    summary         TEXT,
    completed_count INTEGER DEFAULT 0,
    todo_count      INTEGER DEFAULT 0,
    tags            TEXT DEFAULT '[]',       -- JSON array
    session_ids     TEXT DEFAULT '[]',       -- JSON array
    has_work        INTEGER DEFAULT 0,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ==========================================================================
-- end of schema
-- ==========================================================================
