---
name: knowledge-search
description: Cross-session knowledge retrieval — FTS5 + semantic search over OVO database
version: 1.0.0
platforms: [macos]
---

# Knowledge Search

Query the OVO structured database (`ovodb/ovodb.sqlite`) using hybrid search: FTS5 keyword matching and/or embedding semantic search.

## When to Use

- EK asks "还记得我们聊过 X 吗？" — use FTS5 search
- EK asks "有没有和这个类似的东西？" — use semantic search
- Before creating a new memory entry, search for duplicates
- At session start, run `/ks status` to check DB health
- At session end, consolidate memory entries

## Commands

| Shortcut | Command | Description |
|----------|---------|-------------|
| `/ks` | `memory search "<query>"` | FTS5 keyword search |
| `/kss` | `memory semsearch "<query>"` | Semantic/embedding search |
| `/ks status` | `status` | DB health overview |
| `/ks save` | `memory add "<content>" [options]` | Save current knowledge |
| `/ks link` | `link add <stype> <sid> <ttype> <tid> <rel>` | Link two entities |
| `/ks session` | `session add <id> [options]` | Index current session |
| `/ks relate` | `link query <type> <id>` | Find related entities |

## Procedure

### 1. Search

```bash
# FTS5 full-text keyword search
python3 scripts/ovodb.py memory search "RAG 架构"

# Semantic search (embedding similarity)
python3 scripts/ovodb.py memory semsearch "如何优化上下文预算"
```

### 2. Save Knowledge

After learning something durable:

```bash
python3 scripts/ovodb.py memory add "内容" \\
  --category preference|project|environment|convention|lesson|decision|todo|general \\
  --priority -1|0|1|2 \\
  --tags "tag1,tag2" \\
  --project-id "project-name" \\
  --session-id "<session_key>"
```

### 3. Check Capacity

```bash
python3 scripts/ovodb.py status
```

If memory counts are growing fast, consolidate:

```bash
python3 scripts/ovodb.py memory consolidate --dry-run  # preview
python3 scripts/ovodb.py memory consolidate             # live
```

## Pitfalls

- Embedding search requires SILICONFLOW_API_KEY in `.env`
- FTS5 search is keyword-based; use semantic search for conceptual queries
- Always search before adding to avoid duplicates
- Use `--priority 1-2` sparingly (reserve for critical info)

## Verification

```bash
python3 scripts/ovodb.py status   # should show reasonable counts
```

---

_Updated: 2026-07-13_
