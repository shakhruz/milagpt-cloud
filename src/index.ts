import "dotenv/config";
import { loadConfig } from "./config.js";
import { createBot } from "./telegram/bot.js";
import { startHealthServer } from "./health/server.js";
import { loadWorkspace } from "./workspace/loader.js";
import { createRouter } from "./ai/router.js";
import { ConversationStore } from "./memory/conversation.js";

async function main() {
  console.log("PicoClaw v0.1.0 starting...");

  // Load configuration
  const config = loadConfig();
  console.log(`AI: ${config.ai.primary.provider}/${config.ai.primary.model}`);
  if (config.ai.fallback) {
    console.log(`Fallback: ${config.ai.fallback.provider}/${config.ai.fallback.model}`);
  }

  // Load workspace files (IDENTITY.md + SOUL.md → system prompt)
  const workspace = loadWorkspace();
  console.log("Workspace loaded");

  // Initialize AI router
  const router = createRouter(config);

  // Initialize conversation memory
  const conversations = new ConversationStore(config.dataDir);

  // Start health check server
  startHealthServer(config.gateway.port);

  // Start Telegram bot
  const bot = createBot(config, workspace, router, conversations);
  console.log("Starting Telegram bot...");
  await bot.start({
    onStart: () => console.log(`Bot running. Authorized user: ${config.telegram.userId}`),
  });
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
