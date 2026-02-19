# Architecture

## PicoClaw

PicoClaw is a headless AI gateway — it connects Telegram to any LLM with minimal overhead.

### Design Principles

1. **Minimal dependencies** — 3 production deps (grammY, yaml, dotenv). AI calls via native `fetch`.
2. **Provider-agnostic** — two base classes cover all major LLM APIs:
   - `OpenAICompatibleProvider` → Gemini, Groq, OpenAI, OpenRouter, Ollama
   - `AnthropicCompatibleProvider` → Claude
3. **File-based storage** — conversation history in JSON files. No database required.
4. **Markdown config** — bot personality defined in `workspace/IDENTITY.md` and `SOUL.md`.

### Data Flow

```
User message (Telegram)
  → grammY middleware (auth guard)
  → ConversationStore.getHistory()
  → Build messages: [system prompt, ...history, user message]
  → ModelRouter.chat(messages)
    → Primary provider (e.g., Gemini)
    → Fallback provider (e.g., Groq) if primary fails
  → ConversationStore.addMessage()
  → formatForTelegram()
  → ctx.reply()
```

### AI Provider Architecture

All providers implement the `AIProvider` interface:

```typescript
interface AIProvider {
  id: ProviderId;
  name: string;
  chat(messages: Message[], model: string, maxTokens?: number): Promise<ChatResponse>;
  isConfigured(): boolean;
}
```

The `ModelRouter` tries providers in order: primary → fallback → any remaining configured provider.

### Storage

Conversations are stored as JSON files in `data/conversations/{userId}.json`. Each file contains the last 50 messages. The data directory should be mounted as a Docker volume for persistence.

## Agent Second Brain

A separate Python service (aiogram) that processes voice messages:

1. **Telegram bot** receives voice/text/photo messages
2. **Deepgram** transcribes voice to text
3. **VaultStorage** writes to daily notes in Obsidian format
4. **Claude CLI** processes daily notes: extracts tasks, organizes thoughts
5. **Todoist MCP** creates tasks from extracted items
6. **Git** auto-commits and pushes the vault

### Vault Structure

```
vault/
├── daily/          YYYY-MM-DD.md (timestamped entries)
├── thoughts/       Categorized thoughts (ideas, learnings, reflections, projects, tasks)
├── goals/          Goal hierarchy (3-year → yearly → monthly → weekly)
├── weekly/         Weekly digests
├── templates/      Note templates
├── MOC/            Maps of Content (knowledge graph indices)
└── attachments/    Photos organized by date
```
