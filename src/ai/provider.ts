import type { AIProvider, ChatResponse, Message, ProviderId } from "../types.js";

/** Base provider configuration */
export interface ProviderConfig {
  apiKey: string;
  baseUrl: string;
}

/**
 * OpenAI-compatible API provider.
 * Works with: Gemini, Groq, OpenRouter, Ollama, OpenAI
 */
export class OpenAICompatibleProvider implements AIProvider {
  readonly id: ProviderId;
  readonly name: string;
  private config: ProviderConfig;

  constructor(id: ProviderId, name: string, config: ProviderConfig) {
    this.id = id;
    this.name = name;
    this.config = config;
  }

  isConfigured(): boolean {
    return !!this.config.apiKey;
  }

  async chat(messages: Message[], model: string, maxTokens = 4096): Promise<ChatResponse> {
    const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        max_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${this.name} API error (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
      usage?: { prompt_tokens: number; completion_tokens: number };
      model: string;
    };

    return {
      content: data.choices[0]?.message?.content || "",
      model: data.model || model,
      provider: this.id,
      usage: data.usage
        ? { inputTokens: data.usage.prompt_tokens, outputTokens: data.usage.completion_tokens }
        : undefined,
    };
  }
}

/**
 * Anthropic-compatible API provider.
 * Works with: Claude (Anthropic)
 */
export class AnthropicCompatibleProvider implements AIProvider {
  readonly id: ProviderId;
  readonly name: string;
  private config: ProviderConfig;

  constructor(id: ProviderId, name: string, config: ProviderConfig) {
    this.id = id;
    this.name = name;
    this.config = config;
  }

  isConfigured(): boolean {
    return !!this.config.apiKey;
  }

  async chat(messages: Message[], model: string, maxTokens = 4096): Promise<ChatResponse> {
    // Extract system message
    const systemMsg = messages.find((m) => m.role === "system");
    const chatMessages = messages.filter((m) => m.role !== "system");

    const body: Record<string, unknown> = {
      model,
      max_tokens: maxTokens,
      messages: chatMessages.map((m) => ({ role: m.role, content: m.content })),
    };
    if (systemMsg) {
      body.system = systemMsg.content;
    }

    const response = await fetch(`${this.config.baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${this.name} API error (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as {
      content: Array<{ type: string; text: string }>;
      usage: { input_tokens: number; output_tokens: number };
      model: string;
    };

    const text = data.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("");

    return {
      content: text,
      model: data.model || model,
      provider: this.id,
      usage: { inputTokens: data.usage.input_tokens, outputTokens: data.usage.output_tokens },
    };
  }
}
