#!/usr/bin/env python3
"""
Sync Codex CLI sessions → OVO Database (ovodb).

Reads ~/.codex/{session_index.jsonl, archived_sessions/} and imports:
  - Session metadata → ovodb sessions table
  - Key knowledge points → ovodb memory_entries

Usage:
    sync-codex.py                    # Import all unprocessed sessions
    sync-codex.py --days 1           # Last 24 hours only
    sync-codex.py --days 7 --dry-run # Preview last 7 days
    sync-codex.py --recent 3         # Last 3 sessions only
    sync-codex.py --id <session_id>  # Single session by ID
    sync-codex.py --status           # Sync status report
"""

import argparse
import json
import os
import re
import sqlite3
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

# ── Paths ──────────────────────────────────────────────────────────────
CODEX_HOME = Path.home() / ".codex"
CODEX_INDEX = CODEX_HOME / "session_index.jsonl"
CODEX_ARCHIVED = CODEX_HOME / "archived_sessions"
CODEX_MEMORIES_DB = CODEX_HOME / "memories_1.sqlite"
CODEX_STATE_DB = CODEX_HOME / "state_5.sqlite"

WORKSPACE = Path(__file__).resolve().parent.parent
OVODB = WORKSPACE / "ovodb" / "ovodb.sqlite"

# ── Utils ──────────────────────────────────────────────────────────────

def _log(msg: str) -> None:
    print(f"  {msg}", file=sys.stderr)


def _connect_ovodb() -> sqlite3.Connection:
    conn = sqlite3.connect(str(OVODB))
    conn.row_factory = sqlite3.Row
    return conn


def _session_in_ovodb(conn: sqlite3.Connection, session_id: str) -> bool:
    cur = conn.execute("SELECT 1 FROM sessions WHERE id = ?", (session_id,))
    return cur.fetchone() is not None


def _insert_session(conn: sqlite3.Connection, sid: str, title: str,
                     summary: str, platform: str, started_at: str,
                     tags: list[str], token_count: int = 0) -> bool:
    try:
        conn.execute(
            "INSERT OR IGNORE INTO sessions "
            "(id, title, summary, platform, started_at, tags, token_count) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (sid, title, summary[:500] if summary else "", platform,
             started_at, json.dumps(tags, ensure_ascii=False), token_count),
        )
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False


def _insert_memory(conn: sqlite3.Connection, content: str,
                    category: str = "lesson",
                    priority: int = 0,
                    tags: list[str] | None = None,
                    session_id: str | None = None,
                    project_id: str | None = None) -> int | None:
    try:
        cur = conn.execute(
            "INSERT INTO memory_entries "
            "(category, content, source, priority, tags, session_id, project_id) "
            "VALUES (?, ?, 'agent', ?, ?, ?, ?)",
            (category, content, priority or 0,
             json.dumps(tags or [], ensure_ascii=False),
             session_id, project_id),
        )
        conn.commit()
        return cur.lastrowid
    except sqlite3.IntegrityError:
        return None


# ── Codex Session Parsing ──────────────────────────────────────────────

# Regex to extract session ID from filename: rollout-2026-07-12T10-53-58-{uuid}.jsonl
_FILENAME_SESSION_ID_RE = re.compile(r"-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jsonl$")


def _parse_archived_session(path: Path) -> dict[str, Any] | None:
    """Parse a Codex archived session JSONL file, return structured summary."""
    if not path.exists():
        return None

    # Extract session ID from filename
    m = _FILENAME_SESSION_ID_RE.search(path.name)
    session_id = m.group(1) if m else None

    result = {
        "id": session_id or path.stem,
        "title": "",
        "started_at": "",
        "cwd": "",
        "model_provider": "",
        "model": "",
        "source": "",
        "cli_version": "",
        "user_messages": [],
        "assistant_messages": [],
        "files_mentioned": set(),
        "key_decisions": [],
        "turn_count": 0,
        "token_count": 0,
        "tags": [],
        "summary": "",
    }

    try:
        with open(path, "r") as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue

                event_type = obj.get("type", "")
                payload = obj.get("payload", {})

                if event_type == "session_meta":
                    result["title"] = payload.get("title", "") or result["title"]
                    if not result["started_at"]:
                        result["started_at"] = payload.get("timestamp", "")
                    result["cwd"] = payload.get("cwd", "")
                    result["model_provider"] = payload.get("model_provider", "")
                    result["source"] = payload.get("source", "")
                    result["cli_version"] = payload.get("cli_version", "")

                    # Extract model info from git payload
                    git = payload.get("git", {})
                    if git:
                        result["tags"].append("has_git_info")

                elif event_type == "response_item":
                    p = payload
                    msg_type = p.get("type", "")
                    role = p.get("role", "")

                    if msg_type == "message":
                        content = p.get("content", [])
                        for c in content:
                            text = c.get("text", "") if isinstance(c, dict) else ""
                            if not text:
                                continue

                            if role == "user":
                                result["user_messages"].append(text)
                                # Extract file paths
                                for fp in re.findall(r"/Users/[^\s,;\"'<>]+", text):
                                    result["files_mentioned"].add(fp)
                            elif role == "assistant":
                                result["assistant_messages"].append(text)

                elif event_type == "turn_context":
                    result["turn_count"] += 1
                    model = payload.get("model", "")
                    if model:
                        result["model"] = model

                elif event_type == "event_msg":
                    sub = payload.get("type", "")
                    if sub == "summary":
                        result["summary"] = payload.get("text", "") or result["summary"]
                    if sub == "task_started":
                        result["token_count"] += payload.get("tokens_used", 0)

    except (OSError, json.JSONDecodeError) as e:
        _log(f"  ⚠️  Error reading {path.name}: {e}")
        return None

    return result


def _extract_knowledge(session: dict[str, Any]) -> list[dict[str, Any]]:
    """Extract knowledge points from a parsed session."""
    knowledge = []

    # 1. File paths → project context
    files = session.get("files_mentioned", set())
    relevant_files = [f for f in files if "/codex-finance/" in f
                      or "/personal-site/" in f or "/CYE-site-test1/" in f
                      or "/sudoku-web-demo/" in f or "workspace" in f]
    if relevant_files:
        # Try to determine project
        project_map = {
            "codex-finance": "codex-finance",
            "personal-site": "personal-site",
            "CYE-site-test1": "CYE-site-test1",
            "sudoku-web-demo": "sudoku-web-demo",
        }
        for kw, proj in project_map.items():
            if any(kw in f for f in relevant_files):
                knowledge.append({
                    "content": f"Codex 会话涉及项目 {proj}: 处理文件 {len(relevant_files)} 个",
                    "category": "project",
                    "priority": 0,
                    "tags": ["codex", "project", proj],
                })
                break

    # 2. Title-based knowledge
    title = session.get("title", "")
    if title:
        knowledge.append({
            "content": f"Codex 会话记录: {title}",
            "category": "general",
            "priority": 0,
            "tags": ["codex", "session"],
        })

    # 3. User messages → task descriptions
    user_msgs = session.get("user_messages", [])
    if user_msgs:
        # Take first meaningful user message (not too short)
        first_task = next((m for m in user_msgs if len(m) > 20), user_msgs[0])
        knowledge.append({
            "content": f"Codex 任务: {first_task[:200]}",
            "category": "general",
            "priority": 0,
            "tags": ["codex", "task"],
        })

    # 4. Assistant final messages → results/decisions
    assist_msgs = session.get("assistant_messages", [])
    if assist_msgs and len(assist_msgs) > 1:
        final = assist_msgs[-1]
        if len(final) > 50:
            knowledge.append({
                "content": f"Codex 输出摘要: {final[:300]}",
                "category": "lesson",
                "priority": 0,
                "tags": ["codex", "output"],
            })

    # 5. Model info
    if session.get("model"):
        knowledge.append({
            "content": f"Codex 使用模型: {session['model']} (provider: {session.get('model_provider', '?')})",
            "category": "environment",
            "priority": -1,
            "tags": ["codex", "model"],
        })

    return knowledge


def _generate_summary(session: dict[str, Any]) -> str:
    """Generate a short human-readable summary."""
    parts = []
    title = session.get("title", "")
    if title:
        parts.append(title)
    cwd = session.get("cwd", "")
    if cwd:
        parts.append(f"路径: {cwd}")
    turn_count = session.get("turn_count", 0)
    if turn_count:
        parts.append(f"回合: {turn_count}")
    model = session.get("model", "")
    if model:
        parts.append(f"模型: {model}")

    # Task description from first user message
    user_msgs = session.get("user_messages", [])
    if user_msgs:
        first = next((m for m in user_msgs if len(m) > 15), None)
        if first:
            parts.append(f"任务: {first[:150]}")

    # Files
    files = session.get("files_mentioned", set())
    if files:
        short_files = [str(Path(f).name) for f in list(files)[:5]]
        parts.append(f"文件: {', '.join(short_files)}")

    return " | ".join(parts)[:500]


# ── Commands ───────────────────────────────────────────────────────────

def cmd_status() -> None:
    """Report sync status."""
    if not CODEX_INDEX.exists():
        print("❌ Codex session index not found")
        return

    with open(CODEX_INDEX, "r") as f:
        all_sessions = [json.loads(line) for line in f if line.strip()]

    conn = _connect_ovodb()
    synced = 0
    for s in all_sessions:
        if _session_in_ovodb(conn, s["id"]):
            synced += 1

    total = len(all_sessions)
    print(f"📊 Codex → OVO 同步状态")
    print(f"   Codex 总会话:   {total}")
    print(f"   已同步到 ovodb:  {synced}")
    print(f"   待同步:          {total - synced}")
    print(f"   存档文件:         {len(list(CODEX_ARCHIVED.glob('*.jsonl')))} 个")

    # Recent unsynced
    recent_unsynced = [s for s in all_sessions if not _session_in_ovodb(conn, s["id"])]
    recent_unsynced.sort(key=lambda x: x.get("updated_at", ""), reverse=True)
    if recent_unsynced:
        print(f"\n   近期未同步:")
        for s in recent_unsynced[:5]:
            print(f"     - {s.get('title', '(无标题)')}")

    conn.close()


def cmd_sync(days: int | None = None, recent: int | None = None,
             session_id: str | None = None, dry_run: bool = False) -> None:
    """Sync Codex sessions to ovodb."""
    if not CODEX_INDEX.exists():
        print("❌ Codex session index not found")
        sys.exit(1)

    if not CODEX_ARCHIVED.exists():
        print("❌ No archived sessions directory")
        return

    # Read session index
    with open(CODEX_INDEX, "r") as f:
        all_sessions = [json.loads(line) for line in f if line.strip()]

    # Filter
    if session_id:
        candidates = [s for s in all_sessions if s["id"] == session_id]
        if not candidates:
            print(f"❌ Session {session_id} not found in index")
            return
    elif recent:
        candidates = sorted(all_sessions,
                           key=lambda x: x.get("updated_at", ""), reverse=True)[:recent]
    elif days is not None:
        cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
        candidates = [s for s in all_sessions
                      if s.get("updated_at", "") >= cutoff]
    else:
        candidates = all_sessions

    candidates.sort(key=lambda x: x.get("updated_at", ""), reverse=True)
    total = len(candidates)
    _log(f"📋 {total} session(s) to process")

    conn = _connect_ovodb()
    synced = 0
    skipped = 0
    new_memories = 0

    for idx, index_entry in enumerate(candidates, 1):
        sid = index_entry["id"]
        title = index_entry.get("title", "(无标题)")
        updated_at = index_entry.get("updated_at", "")

        if _session_in_ovodb(conn, sid):
            skipped += 1
            if total <= 10:
                _log(f"  ⏭️  [{idx}/{total}] {title} — already synced")
            continue

        # Find archived session file
        # Pattern: rollout-{timestamp}-{uuid}.jsonl
        session_files = list(CODEX_ARCHIVED.glob(f"*{sid}.jsonl"))
        session_files += list(CODEX_ARCHIVED.glob(f"*-{sid}.jsonl"))

        session_data = None
        for sf in session_files:
            _log(f"  📖 [{idx}/{total}] Parsing {sf.name}...")
            session_data = _parse_archived_session(sf)
            if session_data:
                break

        if not session_data:
            _log(f"  ⚠️  [{idx}/{total}] {title} — no archived file (in-memory only), indexing metadata")
            session_data = {
                "id": sid,
                "title": title,
                "started_at": updated_at,
                "cwd": "",
                "model_provider": "",
                "model": "",
                "source": "",
                "cli_version": "",
                "user_messages": [],
                "assistant_messages": [],
                "files_mentioned": set(),
                "key_decisions": [],
                "turn_count": 0,
                "token_count": 0,
                "tags": ["meta_only"],
                "summary": title,
            }

        # Generate summary
        summary = _generate_summary(session_data)
        session_data["summary"] = summary

        if dry_run:
            _log(f"  🔍 [DRY-RUN] Would sync: {title}")
            _log(f"     Summary: {summary[:120]}...")
            continue

        # Write to ovodb
        started_at_iso = session_data.get("started_at", updated_at)
        # Normalize ISO format
        started_at_iso = started_at_iso.replace("T", " ")[:19]

        tags = session_data.get("tags", [])
        if session_data.get("model_provider"):
            tags.append(f"provider:{session_data['model_provider']}")
        if session_data.get("source"):
            tags.append(f"source:{session_data['source']}")

        _insert_session(
            conn, sid,
            title=title,
            summary=summary,
            platform="codex",
            started_at=started_at_iso,
            tags=tags,
            token_count=session_data.get("token_count", 0),
        )
        synced += 1
        _log(f"  ✅ [{idx}/{total}] {title} — synced")

        # Extract & save knowledge
        knowledge_items = _extract_knowledge(session_data)
        for ki in knowledge_items:
            mid = _insert_memory(
                conn,
                content=ki["content"],
                category=ki["category"],
                priority=ki["priority"],
                tags=ki.get("tags", []) + ["codex", f"session:{sid}"],
                session_id=sid,
            )
            if mid:
                new_memories += 1

    conn.close()

    if not dry_run:
        action = "processed"
    else:
        action = "previewed"

    print(f"\n✅ Sync complete:")
    print(f"   Sessions {action}: {synced}")
    print(f"   Skipped (already synced): {skipped}")
    print(f"   New memory entries: {new_memories}")


def cmd_recent_today() -> list[dict[str, Any]]:
    """Return today's Codex sessions as a list of dicts (for daily-summary)."""
    conn = _connect_ovodb()
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    rows = conn.execute(
        "SELECT id, title, summary, started_at, tags, token_count "
        "FROM sessions WHERE platform = 'codex' AND started_at >= ? "
        "ORDER BY started_at DESC LIMIT 20",
        (today,),
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── CLI ────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Sync Codex CLI sessions → OVO Database",
    )
    parser.add_argument("--days", type=int, default=None,
                        help="Sync sessions from last N days")
    parser.add_argument("--recent", type=int, default=None,
                        help="Sync last N sessions")
    parser.add_argument("--id", dest="session_id", default=None,
                        help="Sync a specific session by ID")
    parser.add_argument("--dry-run", action="store_true",
                        help="Preview without writing")
    parser.add_argument("--status", action="store_true",
                        help="Show sync status")
    parser.add_argument("--today", action="store_true",
                        help="List today's synced sessions (for daily-summary hook)")

    args = parser.parse_args()

    if args.status:
        cmd_status()
    elif args.today:
        sessions = cmd_recent_today()
        if sessions:
            print(f"📋 今日 Codex 会话 ({len(sessions)}):")
            for s in sessions:
                tags = json.loads(s.get("tags") or "[]")
                tag_str = ", ".join(t for t in tags if not t.startswith("provider:") and not t.startswith("source:"))
                print(f"  📝 {s['title']}")
                if s.get("summary"):
                    print(f"      {s['summary'][:200]}")
                print()
        else:
            print("(今日暂无 Codex 同步记录)")
    else:
        cmd_sync(days=args.days, recent=args.recent,
                 session_id=args.session_id, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
