# MILAGPT Cloud

> Personal AI assistant in Telegram. Clone, run Claude Code, say "go".

**MILAGPT Cloud** gives you a personal AI assistant running in Telegram. It connects to any LLM (Gemini, Groq, Claude, GPT-4o) and runs on Fly.io for ~$3/month — or free on your own machine.

It also includes **Agent Second Brain** — a voice-to-knowledge pipeline that turns your Telegram voice messages into an organized Obsidian vault with tasks.

## Quickstart

```bash
# Clone the project
git clone https://github.com/shakhruz/milagpt-cloud.git
cd milagpt-cloud

# Open Claude Code and say "let's go" — it will guide you through setup
claude
```

Claude Code will:
1. Ask for your Telegram bot token and AI API key
2. Create the configuration
3. Deploy to Fly.io (or run locally)

**That's it.** Your AI assistant is live in Telegram.

## What you need

- [Claude Code](https://claude.com/claude-code) CLI
- A Telegram account + bot token (free, via [@BotFather](https://t.me/BotFather))
- An AI API key (Gemini and Groq are free)

## Architecture

```
PicoClaw (TypeScript, 3 deps)
├── Telegram bot (grammY)          ← your messages
├── AI router (fetch)              ← Gemini / Groq / Claude / GPT-4o
├── Conversation memory (JSON)     ← per-user history
├── Workspace (Markdown)           ← bot personality
└── Health server (node:http)      ← Fly.io checks

Agent Second Brain (Python)
├── Voice transcription (Deepgram) ← voice → text
├── Daily notes (Obsidian)         ← organized vault
├── Task extraction (Claude CLI)   ← thoughts → Todoist tasks
└── Git sync                       ← auto-commit vault
```

**PicoClaw** is a lightweight alternative to OpenClaw — 3 production dependencies instead of 55+, <100MB Docker image instead of 800MB+.

## AI Providers

| Provider | Cost | Setup |
|----------|------|-------|
| Gemini 2.0 Flash | **Free** | [aistudio.google.com](https://aistudio.google.com) |
| Groq (Llama 3.3 70B) | **Free** | [console.groq.com](https://console.groq.com) |
| OpenRouter | Free/Paid | [openrouter.ai](https://openrouter.ai) |
| Claude (Anthropic) | Paid | [console.anthropic.com](https://console.anthropic.com) |
| GPT-4o (OpenAI) | Paid | [platform.openai.com](https://platform.openai.com) |

Set multiple API keys for automatic fallback.

## Deploy Options

### Fly.io ($3/month)

```bash
fly launch --no-deploy
fly volumes create data --size 1
fly secrets set TELEGRAM_BOT_TOKEN=... GEMINI_API_KEY=...
fly deploy
```

### Docker (self-hosted)

```bash
cp .env.example .env  # fill in your values
docker compose up -d
```

### Local (development)

```bash
npm install
cp .env.example .env  # fill in your values
npm run dev
```

## Customize

Edit `workspace/IDENTITY.md` to change your bot's name and personality:

```markdown
# Identity
You are Max, a no-nonsense productivity assistant.
- Languages: English only
- Style: direct, brief, action-oriented
```

Edit `workspace/SOUL.md` to change behavior rules.

## Second Brain

The `second-brain/` directory adds voice-to-knowledge processing:

1. Send a voice message to the bot
2. It transcribes (Deepgram), saves to daily notes (Obsidian vault)
3. Daily processing extracts tasks (Todoist) and organizes thoughts
4. Git auto-syncs the vault

See [second-brain/README.md](second-brain/README.md) for setup.

## Project Structure

```
├── src/                 PicoClaw source (TypeScript)
│   ├── telegram/        Bot + message formatting
│   ├── ai/              Multi-provider AI router
│   ├── workspace/       Markdown config loader
│   ├── memory/          Conversation persistence
│   └── health/          Health check endpoint
├── workspace/           Bot personality (Markdown files)
├── second-brain/        Voice-to-knowledge (Python)
├── Dockerfile           Production image (<100MB)
├── fly.toml             Fly.io config
├── docker-compose.yml   Local Docker dev
└── CLAUDE.md            Instructions for Claude Code
```

## License

MIT
