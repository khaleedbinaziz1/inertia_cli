# @inertia/cli — Inertia Autonomous AI Software Engineer CLI

The terminal interface for Inertia: **OpenClaw + Hermes + Lovable** in your command line.

Describe a software engineering task; Inertia plans it, writes code directly in your local workspace, executes tools and bash commands, shows real-time progress, pauses for human approvals before destructive actions, and automatically tracks checkpoints for instant undo/rollback.

---

## Features

- **Interactive REPL (`inertia chat` / `inertia`)**: Multi-turn conversational interface with streaming markdown, plan visualization, live tool indicators, and Hermes-style slash commands.
- **One-Shot Task Runner (`inertia run "<prompt>"` or `inertia "<prompt>"`)**: Non-interactive execution with automated exit codes and Unix stdin pipe support (`cat error.log | inertia run "fix this"`).
- **Hermes Slash Commands in REPL**:
  - `/help`: Show command cheatsheet
  - `/plan`: View current multi-step plan
  - `/diff`: Show workspace file modifications and git diff
  - `/rollback`: Undo the last turn and restore previous file states
  - `/memory`: Inspect and edit Hermes persistent `MEMORY.md` and `USER.md`
  - `/skills`: Browse and create `SKILL.md` playbooks
  - `/model`: Switch models on the fly
  - `/approval`: Toggle approval mode (`off`, `destructive`, `all-writes`)
  - `/mcp`: Inspect active Model Context Protocol tools
  - `/cost`: Display token usage and cost accounting
  - `/clear`: Clear terminal and reset session history
- **Human-in-the-Loop Approvals**: Prompts the user before executing destructive commands, force pushes, external mutations, or file deletions (`[y] Yes once, [a] Always allow for session, [n] Deny`).
- **Checkpoints & Instant Rollback**: Backs up workspace files before edits so you can preview changes with `inertia diff` and undo with `inertia rollback`.
- **Multi-Provider & Automated Failover**: Supports 11 AI providers (OpenRouter, Anthropic, OpenAI, Google Gemini, Groq, DeepSeek, Mistral, Together, Ollama, LM Studio, custom) with automatic fallback chains.
- **MCP (Model Context Protocol) Support**: Connects to external MCP servers (`inertia mcp add <name> <url>`) and exposes their tools safely to the agent loop.
- **System Doctor (`inertia doctor`)**: Full diagnostic health check of Node runtime, git workspace, config files, API keys, and MCP tools.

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
