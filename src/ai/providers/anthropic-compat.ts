import { AnthropicCompatibleProvider } from "../provider.js";

/** Anthropic Claude */
export function createAnthropicProvider() {
  return new AnthropicCompatibleProvider("anthropic", "Anthropic", {
    apiKey: process.env.ANTHROPIC_API_KEY || "",
    baseUrl: "https://api.anthropic.com/v1",
  });
}
