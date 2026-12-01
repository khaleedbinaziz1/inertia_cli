# @inertia/cli — Inertia Autonomous AI Software Engineer CLI

The terminal interface for Inertia: **OpenClaw + Hermes + Lovable** in your command line.

Describe a software engineering task; Inertia plans it, writes code directly in your local workspace, executes tools and bash commands, shows real-time progress, pauses for human approvals before destructive actions, and automatically tracks checkpoints for instant undo/rollback.

---

## Features

### Spends fewer tokens (token economy)
In a reproducible benchmark ([`scripts/economy-bench.ts`](scripts/economy-bench.ts)), the same coding session bills **63% less** than before on Claude with prompt caching, and **28–39% less** on providers without caching. The numbers cover only what the harness does: every mode makes the same tool calls.

How it saves:
- **A cache-stable context.** The system prompt doesn't change between requests, and context edits happen only in rare events that are committed to the transcript. Each request is then a byte-identical prefix of the next, so it reads from the prompt cache.
- **Price-aware masking.** Old tool output becomes a one-line stub, but only when the cache rewrite is worth it at your model's real prices.
- **Smaller observations.** Repeat reads of unchanged files are refused. File listings are compacted and noisy logs collapsed. `read_file` reads line ranges.
- **Fewer requests and schemas.** There is no extra planning request, and web-only tools are hidden in the terminal.
- **Keep-warm.** While you think, Inertia sends cheap `max_tokens: 0` refreshes so you don't come back to a cold cache.
- **Cache-aware metering.** Each turn shows its cache hit rate and savings. `/cost` and `inertia cost` show the full ledger.

Set the mode with `inertia economy balanced|max|off`, `--economy`, or `/economy`. Design and research notes are in `docs/TOKEN-ECONOMY.md` in the main Inertia repository.

### Sessions that survive (Hermes / OpenClaw parity)
- **Every conversation is saved** to `~/.inertia/sessions/` — `inertia -c` continues the latest one in this folder, `inertia resume <n|id>` any other.
- **Search all past sessions**: `inertia sessions search "jwt"` or `/search` in the REPL.
- **Export** any session as Markdown: `/save`, `inertia sessions show <id>`.
- **Persistent checkpoints**: every file Inertia writes, edits *or deletes* is snapshotted to `~/.inertia/checkpoints/`, so `inertia diff` and `inertia rollback` work from a new terminal, after a crash, or days later. `inertia rollback list`, `inertia rollback #3` (undoes turn 3 and everything after it).

### Knows your project
- Reads **AGENTS.md, INERTIA.md, CLAUDE.md, GEMINI.md, .cursorrules, .github/copilot-instructions.md** from the folder up to the git root and follows them.
- `inertia init` / `/init` scans the repo and writes an `AGENTS.md` for you.
- Git branch and dirty state are part of the agent's context.

### A REPL built for real work
- `@path` attaches files or folders (Tab completes paths) · `!npm test` runs a shell command and shares its output with your next message · `"""` or a trailing `\` for multi-line input.
- Ctrl+C stops the running turn; twice at an empty prompt exits. History persists across runs.
- 30+ slash commands with typo suggestions (`/rolback` → did you mean `/rollback`?):

| | |
|---|---|
| **Session** | `/new` `/sessions` `/resume` `/search` `/title` `/history` `/retry` `/undo` `/compress` `/save` `/copy` `/btw` `/exit` |
| **Workspace** | `/diff [git]` `/rollback [list\|#n]` `/init` `/context` |
| **Agent** | `/plan <task>` (writes `.inertia/plans/*.md`, changes nothing) `/skills [search]` `/memory` `/tools` `/mcp` |
| **Config** | `/model [name] [--session]` `/approval` `/yolo` `/verbose` `/setup` |
| **Info** | `/status` `/cost` `/help [filter]` |

### Scriptable
- `inertia run "<task>"` or just `inertia "<task>"`; stdin is attached (`cat build.log | inertia run "why?"`).
- `-q` prints only the final answer; `--json` prints one JSON document (`{ ok, sessionId, filesChanged, … }`, or `{ ok: false, error: { type, message } }` with exit 1).
- `-c` / `-r <id>` continue a session from scripts; `--ephemeral` skips saving.
- `inertia doctor --json`, `inertia sessions --json`, `inertia completion zsh|bash|fish`.

### Also
- **Human-in-the-loop approvals** (`off` · `destructive` · `all-writes`, `--yolo` for a session), denied automatically when there's no terminal to ask.
- **Skills**: bundled + workspace `SKILL.md` playbooks; `inertia skills install <folder|git-url>`, `search`, `remove`, `new`.
- **Memory**: `inertia memory show|set|user|clear` (the same `.inertia/memory/` files Inertia's memory tool writes).
- **11 providers with failover** (OpenRouter, Anthropic, OpenAI, Gemini, Groq, DeepSeek, Mistral, Together, Ollama, LM Studio, custom). `--base-url` / `INERTIA_BASE_URL` for any OpenAI-compatible endpoint.
- **MCP servers**: `inertia mcp add|list|test|remove`.
- **Profiles**: `--profile work` keeps fully separate state in `~/.inertia-work`.
- **API keys** are typed hidden, stored `0600`, and masked in `config list`.

---

## Installation & Quick Start

```bash
# In the repository root
pnpm install
pnpm --filter @inertia/cli build

# Run directly
npx inertia help
# or
pnpm cli doctor
```

### Configure Your API Key

```bash
# Set your OpenRouter, Anthropic, or OpenAI key:
pnpm cli config set-key openrouter sk-or-v1-xxxxxxxx
# or export environment variable
export OPENROUTER_API_KEY="sk-or-v1-xxxxxxxx"
```

---

## Usage Guide

### 1. Interactive Agent Mode
```bash
pnpm cli
```

### 2. One-Shot Task Execution
```bash
pnpm cli run "Implement JWT auth middleware in src/middleware/auth.ts"
pnpm cli "Fix failing unit tests in tests/api.test.ts" --model anthropic/claude-sonnet-5-5
```

### 3. Piping Stdin
```bash
cat build.log | pnpm cli run "Diagnose why this build failed and fix the root cause"
```

### 4. Health & Diagnostics
```bash
pnpm cli doctor
```

### 5. Managing MCP Servers
```bash
pnpm cli mcp add linear http://localhost:8000/sse
pnpm cli mcp test linear
pnpm cli mcp list
```

### 6. Managing Skills
```bash
pnpm cli skills list
pnpm cli skills show deploy-vercel
pnpm cli skills new my-custom-skill
```

### 7. Persistent Memory
```bash
pnpm cli memory show
pnpm cli memory set "Always use bun test for unit tests in this project"
```

---

## Configuration File

Settings are saved in `~/.inertia/config.json` with strict 0600 file permissions:

```json
{
  "provider": "openrouter",
  "model": "anthropic/claude-sonnet-5-5",
  "fallbackModels": [
    "deepseek/deepseek-chat",
    "openai/gpt-4o",
    "google/gemini-2.5-flash"
  ],
  "approvalMode": "destructive",
  "sandboxType": "local",
  "enableSkills": true,
  "enableMemory": true,
  "maxIterations": 30,
  "keys": {
    "openrouter": "sk-or-v1-..."
  },
  "mcpServers": {}
}
```

---

## License

Apache-2.0. Built by Khaled Bin Aziz and the Inertia open-source team.
