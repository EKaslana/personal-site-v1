#!/usr/bin/env python3
"""
OVO Database — 结构化知识库 CLI 工具

持久化层：SQLite + FTS5 全文索引 + Embedding 语义检索
供 OVO agent 通过 exec tool 调用。

Usage:
    ovodb.py init                              # 初始化数据库
    ovodb.py status                            # 数据库状态概览
    ovodb.py memory add <content> [options]    # 新增记忆条目
    ovodb.py memory list [options]             # 列出现有条目
    ovodb.py memory search <query>             # FTS5 关键词搜索
    ovodb.py memory semsearch <query>          # Embedding 语义搜索
    ovodb.py memory update <id> <content>      # 更新条目
    ovodb.py memory remove <id>                # 删除条目
    ovodb.py memory consolidate                # 压缩/合并/归档
    ovodb.py session add <id> [options]        # 记录会话
    ovodb.py session update <id> [options]     # 更新会话
    ovodb.py session list                      # 列出会话
    ovodb.py session search <query>            # 搜索会话
    ovodb.py project add <id> <name> [ops]     # 添加项目
    ovodb.py project update <id> [options]     # 更新项目
    ovodb.py project list                      # 项目列表（按状态）
    ovodb.py link add <stype> <sid> <ttype> <tid> <rel>  # 添加关系
    ovodb.py link query <type> <id>            # 查询关系图
    ovodb.py daily update <date> [options]     # 更新每日日志
    ovodb.py daily list [--limit N]            # 列出日志
"""

import argparse
import json
import os
import sqlite3
import ssl
import struct
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

# SSL cert bundle for macOS
_HAS_CERTIFI = False
try:
    import certifi
    _SSL_CONTEXT = ssl.create_default_context(cafile=certifi.where())
    _HAS_CERTIFI = True
except (ImportError, AttributeError, ssl.SSLError):
    _SSL_CONTEXT = None

# ── Paths ──────────────────────────────────────────────────────────────
WORKSPACE = Path(__file__).resolve().parent.parent
DB_DIR = WORKSPACE / "ovodb"
DB_PATH = DB_DIR / "ovodb.sqlite"
SCHEMA_PATH = DB_DIR / "schema.sql"
ENV_PATH = Path.home() / ".openclaw" / ".env"

# ── Embedding ──────────────────────────────────────────────────────────
EMBEDDING_URL = "https://api.siliconflow.com/v1/embeddings"
EMBEDDING_MODEL = "Qwen/Qwen3-Embedding-4B"
EMBEDDING_DIM = 2560  # Qwen3-Embedding-4B output dimension
EMBEDDING_BATCH_SIZE = 16

_SILICONFLOW_KEY = None


def _load_api_key() -> str | None:
    """Read SILICONFLOW_API_KEY from .env file."""
    global _SILICONFLOW_KEY
    if _SILICONFLOW_KEY:
        return _SILICONFLOW_KEY
    if not ENV_PATH.exists():
        return None
    try:
        text = ENV_PATH.read_text()
        for line in text.splitlines():
            line = line.strip()
            if line.startswith("export SILICONFLOW_API_KEY="):
                # Handle both quoted and unquoted values
                val = line.split("=", 1)[1].strip()
                val = val.strip("\"'")
                if val:
                    _SILICONFLOW_KEY = val
                    return _SILICONFLOW_KEY
    except OSError:
        pass
    return None


# ── DB Connection ──────────────────────────────────────────────────────

def _connect() -> sqlite3.Connection:
    """Open DB with row_factory for dict access."""
    if not DB_PATH.exists():
        print(f"❌ Database not found at {DB_PATH}. Run 'ovodb.py init' first.")
        sys.exit(1)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def _dict(row: sqlite3.Row | None) -> dict | None:
    """Convert sqlite3.Row to dict (or return None)."""
    if row is None:
        return None
    return dict(row)


def _json(val: str | None) -> list:
    """Safe JSON parse, defaulting to empty list."""
    if not val:
        return []
    try:
        return json.loads(val)
    except (json.JSONDecodeError, TypeError):
        return []


def _tag_filter(tags_str: str | None) -> str | None:
    """Optional: return a tag LIKE fragment for WHERE clause."""
    if not tags_str:
        return None
    tags = [t.strip() for t in tags_str.split(",") if t.strip()]
    if not tags:
        return None
    clauses = []
    for t in tags:
        clauses.append(f"tags LIKE '%\"{t}\"%'")
    return "(" + " OR ".join(clauses) + ")"


# ── Embedding ──────────────────────────────────────────────────────────

FLOAT32_SIZE = struct.calcsize("f")


def _embed(texts: list[str]) -> list[list[float]] | None:
    """
    Batch embed texts via SiliconFlow API.
    Returns None on failure (no key, network error, etc.).
    """
    api_key = _load_api_key()
    if not api_key:
        return None

    payload = json.dumps({
        "model": EMBEDDING_MODEL,
        "input": texts,
        "encoding_format": "float",
    }).encode("utf-8")

    req = urllib.request.Request(
        EMBEDDING_URL,
        data=payload,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        if _SSL_CONTEXT:
            with urllib.request.urlopen(req, timeout=30, context=_SSL_CONTEXT) as resp:
                result = json.loads(resp.read().decode("utf-8"))
        else:
            with urllib.request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, urllib.error.HTTPError,
            json.JSONDecodeError, OSError) as e:
        print(f"⚠️  Embedding API error: {e}", file=sys.stderr)
        return None

    data = result.get("data", [])
    # Sort by index to ensure order matches input
    data.sort(key=lambda x: x.get("index", 0))
    return [d["embedding"] for d in data if "embedding" in d]


def _embed_to_blob(vectors: list[list[float]]) -> bytes:
    """Pack list of float vectors into binary for storage (one vector only)."""
    if not vectors:
        return b""
    vec = vectors[0]
    return struct.pack(f"{len(vec)}f", *vec)


def _blob_to_vector(blob: bytes | None) -> list[float] | None:
    """Unpack binary blob back to float list."""
    if not blob:
        return None
    count = len(blob) // FLOAT32_SIZE
    return list(struct.unpack(f"{count}f", blob))


def _cosine_similarity(a: list[float], b: list[float]) -> float:
    """Cosine similarity between two vectors."""
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(x * x for x in b) ** 0.5
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


# ── Commands ───────────────────────────────────────────────────────────

def cmd_init(args: argparse.Namespace) -> None:
    """初始化数据库（创建 schema）。"""
    DB_DIR.mkdir(parents=True, exist_ok=True)

    if not SCHEMA_PATH.exists():
        print(f"❌ Schema file not found: {SCHEMA_PATH}")
        sys.exit(1)

    if DB_PATH.exists():
        print(f"⚠️  Database already exists at {DB_PATH}")
        ans = input("  Overwrite? (y/N): ").strip().lower()
        if ans != "y":
            print("  Cancelled.")
            return
        DB_PATH.unlink()

    conn = sqlite3.connect(str(DB_PATH))
    conn.executescript(SCHEMA_PATH.read_text())
    conn.commit()
    conn.close()

    print(f"✅ Database initialized: {DB_PATH}")


def cmd_status(args: argparse.Namespace) -> None:
    """数据库状态概览。"""
    conn = _connect()
    cur = conn.execute("SELECT COUNT(*) AS c FROM memory_entries WHERE archived=0")
    active_mem = cur.fetchone()["c"]
    cur = conn.execute("SELECT COUNT(*) AS c FROM memory_entries WHERE archived=1")
    archived_mem = cur.fetchone()["c"]
    cur = conn.execute("SELECT COUNT(*) AS c FROM sessions")
    sessions = cur.fetchone()["c"]
    cur = conn.execute("SELECT COUNT(*) AS c FROM projects WHERE status='active'")
    active_proj = cur.fetchone()["c"]
    cur = conn.execute("SELECT COUNT(*) AS c FROM entity_links")
    links = cur.fetchone()["c"]
    cur = conn.execute("SELECT COUNT(*) AS c FROM daily_logs")
    dailies = cur.fetchone()["c"]
    cur = conn.execute("SELECT DATE(created_at) AS d, COUNT(*) AS c FROM memory_entries GROUP BY d ORDER BY d DESC LIMIT 5")
    recent = [_dict(r) for r in cur.fetchall()]

    # DB file size
    db_size = DB_PATH.stat().st_size

    conn.close()

    print(f"📊 OVO 数据库状态")
    print(f"   路径:    {DB_PATH}")
    print(f"   大小:    {db_size / 1024:.1f} KB")
    print(f"   记忆条目: {active_mem} 活跃 + {archived_mem} 归档")
    print(f"   会话:    {sessions}")
    print(f"   项目:    {active_proj} 活跃")
    print(f"   关系链:  {links}")
    print(f"   日记:    {dailies}")
    print(f"   近5天新增:")
    for r in recent:
        print(f"     {r['d']}: +{r['c']} 条记忆")


def cmd_memory_add(args: argparse.Namespace) -> None:
    """新增记忆条目，并计算 embedding。"""
    content = args.content
    category = args.category or "general"
    source = args.source or "agent"
    priority = args.priority or 0
    tags = json.dumps(args.tags.split(",") if args.tags else [], ensure_ascii=False)
    project_id = args.project_id
    session_id = args.session_id

    conn = _connect()

    cur = conn.execute(
        "INSERT INTO memory_entries (category, content, source, priority, tags, project_id, session_id) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (category, content, source, priority, tags, project_id, session_id),
    )
    entry_id = cur.lastrowid

    # Compute embedding offline (best-effort)
    vectors = _embed([content])
    if vectors:
        blob = _embed_to_blob(vectors)
        conn.execute("UPDATE memory_entries SET embedding = ? WHERE id = ?",
                      (blob, entry_id))
        emb_status = "✅"
    else:
        emb_status = "⚠️  (no embedding)"

    conn.commit()
    conn.close()

    print(f"✅ Memory #{entry_id} added {emb_status}")
    print(f"   Category: {category}")
    print(f"   Content:  {content[:120]}{'...' if len(content) > 120 else ''}")


def cmd_memory_list(args: argparse.Namespace) -> None:
    """列出记忆条目，带过滤选项。"""
    conn = _connect()

    conditions = ["archived=0"]
    params = []

    if args.category:
        conditions.append("category = ?")
        params.append(args.category)
    if args.project_id:
        conditions.append("project_id = ?")
        params.append(args.project_id)
    if args.include_archived:
        conditions = ["1=1"]  # remove archived filter
    if args.limit:
        limit = args.limit
    else:
        limit = 20

    tag_clause = _tag_filter(args.tags)
    if tag_clause:
        conditions.append(tag_clause)

    where = " AND ".join(conditions)
    rows = conn.execute(
        f"SELECT * FROM memory_entries WHERE {where} ORDER BY priority DESC, updated_at DESC LIMIT ?",
        (*params, limit),
    ).fetchall()

    if not rows:
        print("(no entries)")
        conn.close()
        return

    for r in rows:
        d = _dict(r)
        tags_str = ", ".join(_json(d["tags"]))
        print(f"  #{d['id']:>4}  [{d['category']:<12}]  p={d['priority']}  "
              f"{tags_str}")
        print(f"         {d['content'][:100]}")
        print(f"         📅 {d['created_at'][:19]}  {'🗄 archived' if d['archived'] else ''}")
        print()

    conn.close()


def cmd_memory_search(args: argparse.Namespace) -> None:
    """全文搜索：FTS5（英文）+ LIKE（中文）混合。"""
    conn = _connect()

    query = args.query.strip()
    limit = args.limit or 10

    if not query:
        print("(empty query)")
        conn.close()
        return

    results: list[tuple[float, sqlite3.Row]] = []
    seen_ids: set[int] = set()

    # 1. FTS5 search (English keywords)
    fts_query = " OR ".join(f'"{w}"' for w in query.split() if w.strip())
    if fts_query:
        try:
            rows = conn.execute(
                "SELECT m.*, rank FROM memory_entries m "
                "JOIN memory_fts fts ON m.id = fts.rowid "
                "WHERE memory_fts MATCH ? AND m.archived = 0 "
                "ORDER BY rank LIMIT ?",
                (fts_query, limit),
            ).fetchall()
            for r in rows:
                if r["id"] not in seen_ids:
                    results.append((r["rank"] * 0.5, r))
                    seen_ids.add(r["id"])
        except sqlite3.OperationalError:
            pass  # FTS5 parse error, fall through to LIKE

    # 2. LIKE search (Chinese characters & general)
    words = [w for w in query.split() if len(w) >= 1]
    like_clauses = []
    like_params = []
    for w in words:
        like_clauses.append("content LIKE ?")
        like_params.append(f"%{w}%")
        like_clauses.append("tags LIKE ?")
        like_params.append(f"%{w}%")

    if like_clauses:
        where = " OR ".join(like_clauses)
        rows = conn.execute(
            f"SELECT *, 0.0 AS rank FROM memory_entries "
            f"WHERE ({where}) AND archived = 0 "
            f"ORDER BY priority DESC, updated_at DESC LIMIT ?",
            (*like_params, limit),
        ).fetchall()
        for r in rows:
            if r["id"] not in seen_ids:
                results.append((0.5, r))
                seen_ids.add(r["id"])

    # Merge & sort
    results.sort(key=lambda x: (x[0], -x[1]["priority"]))
    top = results[:limit]

    if not top:
        print("(no matches)")
        conn.close()
        return

    labels = []
    for score, r in top:
        if score < 0.5:
            labels.append("🔍")
        else:
            labels.append("🔎")

    print(f"🔍 Search: '{query}' — {len(top)} result(s)")
    print()
    for i, (score, r) in enumerate(top):
        d = _dict(r)
        tags_str = ", ".join(_json(d["tags"]))
        print(f"  {labels[i]} #{d['id']:>4}  [{d['category']:<12}]  p={d['priority']}")
        print(f"     {d['content'][:150]}")
        print()

    conn.close()


def cmd_memory_semsearch(args: argparse.Namespace) -> None:
    """Embedding 语义搜索 — 计算查询向量后余弦相似度排序。"""
    query = args.query
    limit = args.limit or 10

    # Get query embedding
    vectors = _embed([query])
    if not vectors:
        print("❌ Cannot compute embedding (API key missing or API error)")
        print("   Fallback: use 'memory search' for FTS5 search instead.")
        sys.exit(1)

    q_vec = vectors[0]

    conn = _connect()
    rows = conn.execute(
        "SELECT id, category, content, priority, tags, embedding "
        "FROM memory_entries WHERE archived=0 AND embedding IS NOT NULL"
    ).fetchall()

    if not rows:
        print("(no entries with embeddings)")
        conn.close()
        return

    scored = []
    for r in rows:
        vec = _blob_to_vector(r["embedding"])
        if vec:
            sim = _cosine_similarity(q_vec, vec)
            scored.append((sim, _dict(r)))

    scored.sort(key=lambda x: -x[0])
    top = scored[:limit]

    print(f"🔬 Semantic search: '{query}' — {len(top)} results")
    print()
    for sim, d in top:
        tags_str = ", ".join(_json(d["tags"]))
        print(f"  #{d['id']:>4}  [{d['category']:<12}]  score={sim:.4f}")
        print(f"         {d['content'][:150]}")
        print()

    conn.close()


def cmd_memory_update(args: argparse.Namespace) -> None:
    """更新记忆条目内容并重新计算 embedding。"""
    conn = _connect()
    cur = conn.execute("SELECT id FROM memory_entries WHERE id = ?", (args.id,))
    if not cur.fetchone():
        print(f"❌ Memory #{args.id} not found.")
        conn.close()
        sys.exit(1)

    content = args.content
    conn.execute(
        "UPDATE memory_entries SET content = ?, updated_at = datetime('now') WHERE id = ?",
        (content, args.id),
    )

    # Recompute embedding
    vectors = _embed([content])
    if vectors:
        blob = _embed_to_blob(vectors)
        conn.execute("UPDATE memory_entries SET embedding = ? WHERE id = ?",
                      (blob, args.id))
        emb = "✅ embedding updated"
    else:
        emb = "⚠️  no embedding"

    conn.commit()
    conn.close()
    print(f"✅ Memory #{args.id} updated. {emb}")


def cmd_memory_remove(args: argparse.Namespace) -> None:
    """软删除（归档）或永久删除。"""
    conn = _connect()
    cur = conn.execute("SELECT id FROM memory_entries WHERE id = ?", (args.id,))
    if not cur.fetchone():
        print(f"❌ Memory #{args.id} not found.")
        conn.close()
        sys.exit(1)

    if args.hard:
        state = "permanent"
        conn.execute("DELETE FROM memory_entries WHERE id = ?", (args.id,))
    else:
        state = "archived"
        conn.execute(
            "UPDATE memory_entries SET archived = 1, updated_at = datetime('now') WHERE id = ?",
            (args.id,),
        )
    conn.commit()
    conn.close()
    print(f"✅ Memory #{args.id} {state}.")


def cmd_memory_consolidate(args: argparse.Namespace) -> None:
    """压缩合并：找出相似或过时条目，建议合并。"""
    conn = _connect()
    # Strategy 1: Archive entries older than args.days with priority <= 0
    days = args.days or 14
    if not args.dry_run:
        cur = conn.execute(
            "UPDATE memory_entries SET archived = 1, updated_at = datetime('now') "
            "WHERE priority <= 0 AND archived = 0 "
            "AND julianday('now') - julianday(updated_at) > ?",
            (days,),
        )
        archived = cur.rowcount
    else:
        cur = conn.execute(
            "SELECT COUNT(*) AS c FROM memory_entries "
            "WHERE priority <= 0 AND archived = 0 "
            "AND julianday('now') - julianday(updated_at) > ?",
            (days,),
        )
        archived = cur.fetchone()["c"]

    # Strategy 2: Count entries per category (potential duplicates)
    cur = conn.execute(
        "SELECT category, COUNT(*) AS c FROM memory_entries "
        "WHERE archived = 0 GROUP BY category ORDER BY c DESC"
    )
    cat_counts = cur.fetchall()

    conn.close()

    action = "Would archive" if args.dry_run else "Archived"
    print(f"📦 Consolidation ({'dry-run' if args.dry_run else 'live'}):")
    print(f"   {action} {archived} low-priority entries older than {days} days")
    print(f"   Category distribution:")
    for r in cat_counts:
        print(f"     [{r['category']:<12}]  {r['c']} entries")


def cmd_session_add(args: argparse.Namespace) -> None:
    """记录会话元数据。"""
    conn = _connect()
    conn.execute(
        "INSERT OR REPLACE INTO sessions (id, title, summary, platform, started_at, tags) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (args.id, args.title or "", args.summary or "",
         args.platform or "webchat",
         args.started_at or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
         json.dumps(args.tags.split(",") if args.tags else [])),
    )
    conn.commit()
    conn.close()
    print(f"✅ Session {args.id} recorded.")


def cmd_session_search(args: argparse.Namespace) -> None:
    """FTS5 搜索会话。"""
    conn = _connect()
    query = args.query
    fts_query = " OR ".join(f'"{w}"' for w in query.split() if w.strip())
    if not fts_query:
        fts_query = f'"{query}"'

    try:
        rows = conn.execute(
            "SELECT s.*, rank FROM sessions s "
            "JOIN sessions_fts fts ON s.rowid = fts.rowid "
            "WHERE sessions_fts MATCH ? "
            "ORDER BY rank LIMIT 20",
            (fts_query,),
        ).fetchall()
    except sqlite3.OperationalError as e:
        print(f"❌ Search error: {e}")
        conn.close()
        return

    if not rows:
        print("(no matches)")
        conn.close()
        return

    print(f"🔍 Session search: '{query}' — {len(rows)} result(s)")
    for r in rows:
        d = _dict(r)
        print(f"  📝 {d['id']}  |  {d['title'] or '(no title)'}")
        if d.get("summary"):
            print(f"     {d['summary'][:200]}")
        print()


def cmd_project_add(args: argparse.Namespace) -> None:
    conn = _connect()
    tags = json.dumps(args.tech_stack.split(",") if args.tech_stack else [],
                       ensure_ascii=False)
    conn.execute(
        "INSERT OR REPLACE INTO projects (id, name, status, description, tech_stack, started_at) "
        "VALUES (?, ?, ?, ?, ?, ?)",
        (args.id, args.name, args.status or "active",
         args.description or "", tags, args.started_at or ""),
    )
    conn.commit()
    conn.close()
    print(f"✅ Project {args.id} {'updated' if 'updated' else 'added'}.")


def cmd_project_list(args: argparse.Namespace) -> None:
    conn = _connect()
    where = ""
    params = []
    if args.status:
        where = "WHERE status = ?"
        params.append(args.status)
    rows = conn.execute(
        f"SELECT * FROM projects {where} ORDER BY status, name", params
    ).fetchall()

    if not rows:
        print("(no projects)")
        conn.close()
        return

    for r in rows:
        d = _dict(r)
        tech = ", ".join(_json(d["tech_stack"]))
        icon = {"active": "🟢", "paused": "🟡", "archived": "🔴"}.get(d["status"], "⚪")
        print(f"  {icon} {d['id']:<20}  {d['name']}")
        print(f"     Status: {d['status']}  |  Tech: {tech or '-'}")
        if d.get("description"):
            print(f"     {d['description'][:120]}")
        print()
    conn.close()


def cmd_link_add(args: argparse.Namespace) -> None:
    conn = _connect()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO entity_links "
            "(source_type, source_id, target_type, target_id, relation, weight) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (args.source_type, args.source_id,
             args.target_type, args.target_id,
             args.relation, args.weight or 1.0),
        )
        conn.commit()
        print(f"✅ Link added: {args.source_type}:{args.source_id} "
              f"—[{args.relation}]→ {args.target_type}:{args.target_id}")
    except sqlite3.IntegrityError as e:
        print(f"❌ {e}")
    conn.close()


def cmd_link_query(args: argparse.Namespace) -> None:
    conn = _connect()
    # Outgoing links
    out = conn.execute(
        "SELECT * FROM entity_links "
        "WHERE source_type = ? AND source_id = ? "
        "ORDER BY relation, target_type",
        (args.type, args.id),
    ).fetchall()
    # Incoming links
    incoming = conn.execute(
        "SELECT * FROM entity_links "
        "WHERE target_type = ? AND target_id = ? "
        "ORDER BY relation, source_type",
        (args.type, args.id),
    ).fetchall()

    conn.close()

    if not out and not incoming:
        print(f"(no links for {args.type}:{args.id})")
        return

    if out:
        print(f"➡️  Outgoing from {args.type}:{args.id}")
        for r in out:
            d = _dict(r)
            print(f"     —[{d['relation']}]→ {d['target_type']}:{d['target_id']}")

    if incoming:
        print(f"⬅️  Incoming to {args.type}:{args.id}")
        for r in incoming:
            d = _dict(r)
            print(f"     ←[{d['relation']}]— {d['source_type']}:{d['source_id']}")


def cmd_daily_update(args: argparse.Namespace) -> None:
    conn = _connect()
    sessions = json.dumps(args.session_ids.split(",") if args.session_ids else [],
                           ensure_ascii=False)
    tags = json.dumps(args.tags.split(",") if args.tags else [],
                       ensure_ascii=False)
    conn.execute(
        "INSERT OR REPLACE INTO daily_logs "
        "(date, summary, completed_count, todo_count, tags, session_ids, has_work) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (args.date, args.summary or "", args.completed or 0,
         args.todo or 0, tags, sessions, 1),
    )
    conn.commit()
    conn.close()
    print(f"✅ Daily log {args.date} updated.")


# ── Entry Point ────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description="OVO Database — Structured knowledge base CLI",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    sub = parser.add_subparsers(dest="command", required=True)

    # init
    sub.add_parser("init", help="Initialize database")

    # status
    sub.add_parser("status", help="Database status summary")

    # memory
    mem = sub.add_parser("memory", help="Memory entry operations")
    mem_sub = mem.add_subparsers(dest="action", required=True)

    p = mem_sub.add_parser("add", help="Add a memory entry")
    p.add_argument("content", help="Entry content")
    p.add_argument("--category", "-c", choices=[
        "preference", "project", "environment", "convention",
        "lesson", "decision", "todo", "general",
    ], help="Category")
    p.add_argument("--source", choices=["agent", "user"], default="agent")
    p.add_argument("--priority", "-p", type=int, default=0,
                   choices=[-1, 0, 1, 2])
    p.add_argument("--tags", help="Comma-separated tags")
    p.add_argument("--project-id", help="Associated project ID")
    p.add_argument("--session-id", help="Source session ID")

    p = mem_sub.add_parser("list", help="List memory entries")
    p.add_argument("--category", "-c", help="Filter by category")
    p.add_argument("--project-id", help="Filter by project ID")
    p.add_argument("--tags", help="Filter by comma-separated tags")
    p.add_argument("--include-archived", action="store_true", help="Include archived")
    p.add_argument("--limit", "-n", type=int, default=20, help="Max results")

    p = mem_sub.add_parser("search", help="FTS5 full-text search")
    p.add_argument("query", help="Search query")
    p.add_argument("--limit", "-n", type=int, default=10)

    p = mem_sub.add_parser("semsearch", help="Semantic (embedding) search")
    p.add_argument("query", help="Search query")
    p.add_argument("--limit", "-n", type=int, default=10)

    p = mem_sub.add_parser("update", help="Update entry content")
    p.add_argument("id", type=int, help="Entry ID")
    p.add_argument("content", help="New content")

    p = mem_sub.add_parser("remove", help="Remove entry")
    p.add_argument("id", type=int, help="Entry ID")
    p.add_argument("--hard", action="store_true", help="Permanent delete")

    p = mem_sub.add_parser("consolidate", help="Merge/archive old entries")
    p.add_argument("--days", type=int, default=14, help="Archive threshold (days)")
    p.add_argument("--dry-run", action="store_true", help="Preview only")

    # session
    sess = sub.add_parser("session", help="Session operations")
    sess_sub = sess.add_subparsers(dest="action", required=True)

    p = sess_sub.add_parser("add", help="Add/update session")
    p.add_argument("id", help="Session key/ID")
    p.add_argument("--title", help="Session title")
    p.add_argument("--summary", help="Session summary")
    p.add_argument("--platform", default="webchat")
    p.add_argument("--started-at", help="ISO8601 datetime")
    p.add_argument("--tags", help="Comma-separated tags")

    p = sess_sub.add_parser("search", help="FTS5 session search")
    p.add_argument("query", help="Search query")

    p = sess_sub.add_parser("list", help="List recent sessions")
    p.add_argument("--limit", type=int, default=20)

    # project
    proj = sub.add_parser("project", help="Project operations")
    proj_sub = proj.add_subparsers(dest="action", required=True)

    p = proj_sub.add_parser("add", help="Add/update project")
    p.add_argument("id", help="Project ID (directory name)")
    p.add_argument("name", help="Display name")
    p.add_argument("--status", choices=["active", "paused", "archived"], default="active")
    p.add_argument("--description", "-d", help="Project description")
    p.add_argument("--tech-stack", help="Comma-separated tech stack")
    p.add_argument("--started-at", help="Start date")

    p = proj_sub.add_parser("list", help="List projects")
    p.add_argument("--status", choices=["active", "paused", "archived"],
                   help="Filter by status")

    # link
    link = sub.add_parser("link", help="Entity relationship operations")
    link_sub = link.add_subparsers(dest="action", required=True)

    p = link_sub.add_parser("add", help="Add relationship")
    for t in ["source_type", "source_id", "target_type", "target_id"]:
        p.add_argument(t, help=f"Entity {t}")
    p.add_argument("relation", choices=[
        "references", "implements", "conflicts_with",
        "derived_from", "related_to", "documents",
    ])
    p.add_argument("--weight", type=float, default=1.0)

    p = link_sub.add_parser("query", help="Query relationships")
    p.add_argument("type", help="Entity type")
    p.add_argument("id", help="Entity ID")

    # daily
    daily = sub.add_parser("daily", help="Daily log operations")
    daily_sub = daily.add_subparsers(dest="action", required=True)

    p = daily_sub.add_parser("update", help="Update daily log")
    p.add_argument("date", help="YYYY-MM-DD")
    p.add_argument("--summary", "-s", help="Day summary")
    p.add_argument("--completed", type=int, default=0)
    p.add_argument("--todo", type=int, default=0)
    p.add_argument("--tags", help="Comma-separated tags")
    p.add_argument("--session-ids", help="Comma-separated session IDs")

    p = daily_sub.add_parser("list", help="List daily logs")
    p.add_argument("--limit", "-n", type=int, default=31)

    # ── Dispatch ──
    args = parser.parse_args()

    cmds = {
        ("init", None): cmd_init,
        ("status", None): cmd_status,
        ("memory", "add"): cmd_memory_add,
        ("memory", "list"): cmd_memory_list,
        ("memory", "search"): cmd_memory_search,
        ("memory", "semsearch"): cmd_memory_semsearch,
        ("memory", "update"): cmd_memory_update,
        ("memory", "remove"): cmd_memory_remove,
        ("memory", "consolidate"): cmd_memory_consolidate,
        ("session", "add"): cmd_session_add,
        ("session", "search"): cmd_session_search,
        ("project", "add"): cmd_project_add,
        ("project", "list"): cmd_project_list,
        ("link", "add"): cmd_link_add,
        ("link", "query"): cmd_link_query,
        ("daily", "update"): cmd_daily_update,
    }

    key = (args.command, getattr(args, "action", None))
    fn = cmds.get(key)
    if fn:
        fn(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
