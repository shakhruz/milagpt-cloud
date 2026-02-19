import { join } from "node:path";
import { mkdirSync, existsSync } from "node:fs";
import type { ConversationFile, Message, Role } from "../types.js";
import { FileStore } from "./store.js";

/** Maximum messages to keep in conversation history */
const MAX_HISTORY = 50;

/** Per-user conversation memory backed by JSON files */
export class ConversationStore {
  private dataDir: string;

  constructor(dataDir: string) {
    this.dataDir = join(dataDir, "conversations");
    if (!existsSync(this.dataDir)) {
      mkdirSync(this.dataDir, { recursive: true });
    }
  }

  /** Get conversation history for a user (excludes system messages) */
  getHistory(userId: number): Message[] {
    const store = this.getStore(userId);
    const file = store.read();
    if (!file) return [];

    return file.messages.map((entry) => ({
      role: entry.role,
      content: entry.content,
    }));
  }

  /** Add a message to conversation history */
  addMessage(userId: number, role: Role, content: string): void {
    const store = this.getStore(userId);
    const file = store.read() || {
      userId,
      messages: [],
      updatedAt: new Date().toISOString(),
    };

    file.messages.push({
      role,
      content,
      timestamp: new Date().toISOString(),
    });

    // Trim to max history (keep pairs of user+assistant)
    if (file.messages.length > MAX_HISTORY) {
      file.messages = file.messages.slice(-MAX_HISTORY);
    }

    file.updatedAt = new Date().toISOString();
    store.write(file);
  }

  /** Clear conversation history for a user */
  clear(userId: number): void {
    const store = this.getStore(userId);
    store.write({
      userId,
      messages: [],
      updatedAt: new Date().toISOString(),
    });
  }

  private getStore(userId: number): FileStore<ConversationFile> {
    return new FileStore(join(this.dataDir, `${userId}.json`));
  }
}
