/** Message role in a conversation */
export type Role = "system" | "user" | "assistant";

/** A single message in a conversation */
export interface Message {
  role: Role;
  content: string;
}

/** AI provider identifier */
export type ProviderId =
  | "gemini"
  | "groq"
  | "anthropic"
  | "openai"
  | "openrouter"
  | "ollama";

/** Model configuration */
export interface ModelConfig {
  provider: ProviderId;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

/** AI completion request */
export interface ChatRequest {
  messages: Message[];
  model?: ModelConfig;
}

/** AI completion response */
export interface ChatResponse {
  content: string;
  model: string;
  provider: ProviderId;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

/** AI provider interface — all providers implement this */
export interface AIProvider {
  id: ProviderId;
  name: string;
  chat(messages: Message[], model: string, maxTokens?: number): Promise<ChatResponse>;
  isConfigured(): boolean;
}

/** Workspace configuration loaded from markdown files */
export interface Workspace {
  identity: string;
  soul: string;
}

/** Application configuration */
export interface AppConfig {
  telegram: {
    botToken: string;
    userId: number;
  };
  gateway: {
    token: string;
    port: number;
  };
  ai: {
    primary: ModelConfig;
    fallback?: ModelConfig;
  };
  dataDir: string;
}

/** Conversation entry stored on disk */
export interface ConversationEntry {
  role: Role;
  content: string;
  timestamp: string;
}

/** Per-user conversation file */
export interface ConversationFile {
  userId: number;
  messages: ConversationEntry[];
  updatedAt: string;
}
