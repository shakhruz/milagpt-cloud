# MILAGPT Cloud — PicoClaw + Agent Second Brain

> Personal AI assistant in Telegram. Clone, run Claude Code, say "go".

---

## What is this?

**PicoClaw** — a lightweight headless AI gateway that connects Telegram to any LLM.
**Agent Second Brain** — a voice-to-knowledge pipeline (Telegram voice → Obsidian vault → tasks).

Together they give you a personal AI assistant and a second brain, running in Docker or Fly.io.

---

## Architecture

```
src/                    PicoClaw — TypeScript, grammY, 3 deps
├── index.ts            Entry: config → bot + health server
├── config.ts           Env + picoclaw.json → AppConfig
├── types.ts            Shared types
├── telegram/
│   ├── bot.ts          grammY bot, auth guard, message handler
│   └── formatter.ts    Markdown → Telegram HTML
├── ai/
│   ├── router.ts       Primary → fallback model chain
│   ├── provider.ts     OpenAI-compat + Anthropic-compat base classes
│   └── providers/      Per-provider factories (Gemini, Groq, etc.)
├── workspace/
│   └── loader.ts       IDENTITY.md + SOUL.md → system prompt
├── memory/
│   ├── conversation.ts Per-user conversation history (JSON)
│   └── store.ts        File-based persistence
└── health/
    └── server.ts       GET /health (Fly.io checks)

workspace/              Bot personality (editable markdown)
├── IDENTITY.md         Name, language, style
└── SOUL.md             Behavior rules, security

second-brain/           Agent Second Brain (Python, aiogram)
├── src/d_brain/        Bot: voice transcription, daily notes, processing
├── vault/              Obsidian vault template
├── scripts/            Daily processing via Claude CLI
└── deploy/             systemd service files
```

---

## Deployment Guide (for Claude Code)

When the user says "deploy", "поехали", or "let's go", follow this protocol:

### 1. Collect credentials

Ask the user for:
- **Telegram bot token** — create via @BotFather
- **Telegram user ID** — send /start to @userinfobot
- **AI API key** — suggest free options first:
  - Gemini (free): aistudio.google.com
  - Groq (free): console.groq.com
  - Anthropic (paid): console.anthropic.com

### 2. Generate gateway token

```bash
openssl rand -hex 24
```

### 3. Create .env

```bash
cp .env.example .env
# Fill in the values collected above
```

### 4. Configure identity (optional)

Edit `workspace/IDENTITY.md` — set bot name, language, style.

### 5. Test locally

```bash
npm install
npm run dev
```

Send a message to the bot in Telegram. Verify it responds.

### 6. Deploy to Fly.io

```bash
# Install Fly CLI if needed
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch (creates app, doesn't deploy yet)
fly launch --no-deploy

# Create persistent volume for conversation data
fly volumes create data --size 1 --region ams

# Set secrets
fly secrets set TELEGRAM_BOT_TOKEN=... TELEGRAM_USER_ID=... GEMINI_API_KEY=... GATEWAY_TOKEN=...

# Deploy
fly deploy

# Verify
fly logs
```

### 7. Verify

Send a test message to the bot. Check `fly logs` for any errors.

---

## AI Provider Tiers

| Provider | Cost | Speed | Quality | API Key Env |
|----------|------|-------|---------|-------------|
| Gemini 2.0 Flash | Free | Fast | Good | `GEMINI_API_KEY` |
| Groq (Llama 3.3) | Free | Very fast | Good | `GROQ_API_KEY` |
| OpenRouter | Free/Paid | Varies | Varies | `OPENROUTER_API_KEY` |
| OpenAI GPT-4o | Paid | Fast | Excellent | `OPENAI_API_KEY` |
| Anthropic Claude | Paid | Fast | Excellent | `ANTHROPIC_API_KEY` |

The router auto-detects configured providers and uses primary → fallback chain.

---

## Commands

```bash
# Development
npm run dev          # Start with hot-reload (tsx watch)
npm run build        # Build for production (tsdown)
npm run start        # Run built output
npm run typecheck    # TypeScript check

# Docker
docker compose up    # Local dev with Docker
docker build -t milagpt-cloud .

# Fly.io
fly deploy           # Deploy to Fly.io
fly logs             # View logs
fly ssh console      # SSH into the machine
```

---

## Second Brain Setup (optional)

The `second-brain/` directory contains Agent Second Brain — a separate Python bot for voice-to-knowledge processing.

```bash
cd second-brain
cp ../.env .env      # Reuse same Telegram token
uv sync              # Install Python dependencies
uv run python -m d_brain  # Start the bot
```

See `second-brain/README.md` for full setup.

---

## Troubleshooting

- **Bot doesn't respond**: Check `TELEGRAM_BOT_TOKEN` and `TELEGRAM_USER_ID`
- **AI errors**: Verify API key is valid, check provider status page
- **Fly.io deploy fails**: Run `fly doctor`, check Dockerfile builds locally
- **"Unauthorized" in logs**: Your Telegram user ID doesn't match `TELEGRAM_USER_ID`

---

## File reference

| File | Purpose |
|------|---------|
| `.env` | Secrets (never committed) |
| `.env.example` | Template for .env |
| `workspace/IDENTITY.md` | Bot name, language, personality |
| `workspace/SOUL.md` | Behavior rules, security constraints |
| `fly.toml` | Fly.io deployment config |
| `docker-compose.yml` | Local Docker dev |
| `Dockerfile` | Production image (<100MB) |

---

*This file is read by Claude Code when working in this project.*
