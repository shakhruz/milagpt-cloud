import type { AIProvider, AppConfig, ChatResponse, Message, ProviderId } from "../types.js";
import { createGeminiProvider, createGroqProvider, createOpenAIProvider, createOpenRouterProvider, createOllamaProvider } from "./providers/openai-compat.js";
import { createAnthropicProvider } from "./providers/anthropic-compat.js";

export interface ModelRouter {
  chat(messages: Message[]): Promise<ChatResponse>;
}

/** Create all configured AI providers */
function createProviders(): Map<ProviderId, AIProvider> {
  const providers = new Map<ProviderId, AIProvider>();
  const candidates: AIProvider[] = [
    createAnthropicProvider(),
    createOpenAIProvider(),
    createGeminiProvider(),
    createGroqProvider(),
    createOpenRouterProvider(),
    createOllamaProvider(),
  ];

  for (const provider of candidates) {
    if (provider.isConfigured()) {
      providers.set(provider.id, provider);
    }
  }

  return providers;
}

/** Create a model router with primary + fallback chain */
export function createRouter(config: AppConfig): ModelRouter {
  const providers = createProviders();

  return {
    async chat(messages: Message[]): Promise<ChatResponse> {
      // Try primary provider
      const primary = providers.get(config.ai.primary.provider);
      if (primary) {
        try {
          return await primary.chat(messages, config.ai.primary.model, config.ai.primary.maxTokens);
        } catch (err) {
          console.error(`Primary provider ${primary.name} failed:`, err);
          // Fall through to fallback
        }
      }

      // Try fallback
      if (config.ai.fallback) {
        const fallback = providers.get(config.ai.fallback.provider);
        if (fallback) {
          try {
            return await fallback.chat(messages, config.ai.fallback.model, config.ai.fallback.maxTokens);
          } catch (err) {
            console.error(`Fallback provider ${fallback.name} failed:`, err);
          }
        }
      }

      // Try any remaining provider
      for (const [id, provider] of providers) {
        if (id !== config.ai.primary.provider && id !== config.ai.fallback?.provider) {
          try {
            return await provider.chat(messages, config.ai.primary.model);
          } catch {
            continue;
          }
        }
      }

      throw new Error("All AI providers failed. Check your API keys and network.");
    },
  };
}
