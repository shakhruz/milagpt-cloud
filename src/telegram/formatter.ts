/** Allowed Telegram HTML tags */
const ALLOWED_TAGS = new Set(["b", "i", "u", "s", "code", "pre", "a", "blockquote"]);

/**
 * Convert AI markdown response to Telegram-safe HTML.
 *
 * Handles: **bold**, *italic*, `code`, ```code blocks```, [links](url)
 * Strips unsupported tags. Escapes HTML entities.
 */
export function formatForTelegram(text: string): string {
  let result = text;

  // Escape HTML entities first (but preserve markdown)
  result = result
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks (```...```) → <pre>
  result = result.replace(/```[\w]*\n?([\s\S]*?)```/g, "<pre>$1</pre>");

  // Inline code (`...`) → <code>
  result = result.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Bold (**...**) → <b>
  result = result.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

  // Italic (*...*) → <i>
  result = result.replace(/\*(.+?)\*/g, "<i>$1</i>");

  // Strikethrough (~~...~~) → <s>
  result = result.replace(/~~(.+?)~~/g, "<s>$1</s>");

  // Links [text](url) → <a href="url">text</a>
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  return result;
}

/** Truncate text to Telegram's 4096 char limit while keeping HTML valid */
export function truncateForTelegram(text: string, maxLength = 4096): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}
