import { Bot } from "grammy";
import type { AppConfig, Workspace, Message } from "../types.js";
import type { ModelRouter } from "../ai/router.js";
import type { ConversationStore } from "../memory/conversation.js";
import { formatForTelegram } from "./formatter.js";

/** Create and configure the grammY bot */
export function createBot(
  config: AppConfig,
  workspace: Workspace,
  router: ModelRouter,
  conversations: ConversationStore,
): Bot {
  const bot = new Bot(config.telegram.botToken);

  // Auth guard — only allow configured user
  bot.use(async (ctx, next) => {
    if (ctx.from?.id !== config.telegram.userId) {
      console.log(`Unauthorized: ${ctx.from?.id} (${ctx.from?.username})`);
      return;
    }
    await next();
  });

  // /start command
  bot.command("start", async (ctx) => {
    await ctx.reply("PicoClaw is running. Send me a message.");
  });

  // /clear command — reset conversation history
  bot.command("clear", async (ctx) => {
    conversations.clear(config.telegram.userId);
    await ctx.reply("Conversation history cleared.");
  });

  // Handle text messages
  bot.on("message:text", async (ctx) => {
    const userMessage = ctx.message.text;
    const userId = config.telegram.userId;

    // Build message list: system prompt + history + new message
    const systemPrompt = buildSystemPrompt(workspace);
    const history = conversations.getHistory(userId);
    const messages: Message[] = [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: userMessage },
    ];

    try {
      // Send typing indicator
      await ctx.replyWithChatAction("typing");

      // Call AI
      const response = await router.chat(messages);

      // Save to conversation history
      conversations.addMessage(userId, "user", userMessage);
      conversations.addMessage(userId, "assistant", response.content);

      // Format and reply
      const formatted = formatForTelegram(response.content);
      await ctx.reply(formatted, { parse_mode: "HTML" });
    } catch (err) {
      console.error("AI error:", err);
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      await ctx.reply(`Error: ${errorMsg}`);
    }
  });

  return bot;
}

/** Build the system prompt from workspace files */
function buildSystemPrompt(workspace: Workspace): string {
  const parts: string[] = [];
  if (workspace.identity) parts.push(workspace.identity);
  if (workspace.soul) parts.push(workspace.soul);
  return parts.join("\n\n");
}
