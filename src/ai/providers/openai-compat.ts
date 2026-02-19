import { OpenAICompatibleProvider } from "../provider.js";

/** Google Gemini via OpenAI-compatible endpoint */
export function createGeminiProvider() {
  return new OpenAICompatibleProvider("gemini", "Gemini", {
    apiKey: process.env.GEMINI_API_KEY || "",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
  });
}

/** Groq (fast inference) */
export function createGroqProvider() {
  return new OpenAICompatibleProvider("groq", "Groq", {
    apiKey: process.env.GROQ_API_KEY || "",
    baseUrl: "https://api.groq.com/openai/v1",
  });
}

/** OpenAI */
export function createOpenAIProvider() {
  return new OpenAICompatibleProvider("openai", "OpenAI", {
    apiKey: process.env.OPENAI_API_KEY || "",
    baseUrl: "https://api.openai.com/v1",
  });
}

/** OpenRouter (multi-model gateway) */
export function createOpenRouterProvider() {
  return new OpenAICompatibleProvider("openrouter", "OpenRouter", {
    apiKey: process.env.OPENROUTER_API_KEY || "",
    baseUrl: "https://openrouter.ai/api/v1",
  });
}

/** Ollama (local) */
export function createOllamaProvider() {
  return new OpenAICompatibleProvider("ollama", "Ollama", {
    apiKey: "ollama",
    baseUrl: process.env.OLLAMA_URL || "http://localhost:11434/v1",
  });
}
