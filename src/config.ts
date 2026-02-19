import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import type { AppConfig, ModelConfig, ProviderId } from "./types.js";

/** Detect which AI providers are configured via env vars */
function detectPrimaryModel(): ModelConfig {
  // Priority: Anthropic > OpenAI > Gemini > Groq > OpenRouter > Ollama
  if (process.env.ANTHROPIC_API_KEY) {
    return { provider: "anthropic", model: "claude-sonnet-4-5-20250929", maxTokens: 4096 };
  }
  if (process.env.OPENAI_API_KEY) {
    return { provider: "openai", model: "gpt-4o", maxTokens: 4096 };
  }
  if (process.env.GEMINI_API_KEY) {
    return { provider: "gemini", model: "gemini-2.0-flash", maxTokens: 4096 };
  }
  if (process.env.GROQ_API_KEY) {
    return { provider: "groq", model: "llama-3.3-70b-versatile", maxTokens: 4096 };
  }
  if (process.env.OPENROUTER_API_KEY) {
    return { provider: "openrouter", model: "google/gemini-2.0-flash-exp:free", maxTokens: 4096 };
  }
  throw new Error(
    "No AI provider configured. Set at least one API key: ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, GROQ_API_KEY, or OPENROUTER_API_KEY"
  );
}

/** Detect a fallback model (cheapest available, different from primary) */
function detectFallbackModel(primary: ProviderId): ModelConfig | undefined {
  const fallbacks: Array<{ env: string; config: ModelConfig }> = [
    { env: "GEMINI_API_KEY", config: { provider: "gemini", model: "gemini-2.0-flash", maxTokens: 4096 } },
    { env: "GROQ_API_KEY", config: { provider: "groq", model: "llama-3.3-70b-versatile", maxTokens: 4096 } },
    { env: "OPENROUTER_API_KEY", config: { provider: "openrouter", model: "google/gemini-2.0-flash-exp:free", maxTokens: 4096 } },
  ];

  for (const f of fallbacks) {
    if (process.env[f.env] && f.config.provider !== primary) {
      return f.config;
    }
  }
  return undefined;
}

/** Load and validate application configuration */
export function loadConfig(): AppConfig {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) throw new Error("TELEGRAM_BOT_TOKEN is required");

  const userId = process.env.TELEGRAM_USER_ID;
  if (!userId) throw new Error("TELEGRAM_USER_ID is required");

  const primary = detectPrimaryModel();
  const fallback = detectFallbackModel(primary.provider);

  return {
    telegram: {
      botToken,
      userId: parseInt(userId, 10),
    },
    gateway: {
      token: process.env.GATEWAY_TOKEN || "",
      port: parseInt(process.env.PORT || "3000", 10),
    },
    ai: {
      primary,
      fallback,
    },
    dataDir: resolve(process.env.DATA_DIR || "./data"),
  };
}

/** Load optional picoclaw.json override */
export function loadConfigFile(path: string): Record<string, unknown> | null {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    console.warn(`Warning: could not parse ${path}`);
    return null;
  }
}
