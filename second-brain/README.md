# Agent Second Brain

Voice-first personal assistant for Telegram with Obsidian and Todoist integration.

## What it does

1. You send **voice messages** to a Telegram bot
2. They get **transcribed** (Deepgram) and saved to daily notes (Obsidian format)
3. At end of day, **Claude processes** the notes: extracts tasks, organizes thoughts
4. Tasks go to **Todoist**, thoughts go to categorized vault notes
5. Everything is **git-synced** automatically

## Setup

```bash
# Install Python dependencies
uv sync

# Copy and fill in .env
cp .env.example .env

# Run the bot
uv run python -m d_brain
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Yes | Bot token from @BotFather |
| `DEEPGRAM_API_KEY` | Yes | Voice transcription (free $200 at deepgram.com) |
| `TODOIST_API_KEY` | No | Task management integration |
| `VAULT_PATH` | No | Path to vault (default: ./vault) |
| `ALLOWED_USER_IDS` | No | JSON array of allowed user IDs |

## Vault Structure

```
vault/
├── daily/          Daily notes (YYYY-MM-DD.md)
├── goals/          Goal hierarchy (3-year → weekly)
├── thoughts/       Categorized thoughts
├── MOC/            Maps of Content (indexes)
├── templates/      Note templates
├── weekly/         Weekly digests
└── attachments/    Photos by date
```

## Daily Processing

Run manually or set up as a cron/systemd timer:

```bash
bash scripts/process.sh
```

See `deploy/` for systemd service files.

## Credits

Based on [smixs/agent-second-brain](https://github.com/smixs/agent-second-brain).
