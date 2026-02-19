#!/bin/bash
set -e

# PATH for LaunchAgent/manual runs
export PATH="$HOME/.local/bin:$HOME/.local/share/fnm/aliases/default/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

# Auto-detect project dir
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
VAULT_DIR="$PROJECT_DIR/vault"
ENV_FILE="$PROJECT_DIR/.env"

# Load environment
if [ -f "$ENV_FILE" ]; then
    set -a
    source "$ENV_FILE"
    set +a
fi

# Check token
if [ -z "$TELEGRAM_BOT_TOKEN" ]; then
    echo "ERROR: TELEGRAM_BOT_TOKEN not set"
    exit 1
fi

# MCP timeout for stdio server
export MCP_TIMEOUT=30000
export MAX_MCP_OUTPUT_TOKENS=50000

# Remove CLAUDECODE to avoid nested session detection
unset CLAUDECODE

# Date and chat_id
TODAY=$(date +%Y-%m-%d)
CHAT_ID="${ALLOWED_USER_IDS//[\[\]]/}"

echo "=== d-brain processing for $TODAY ==="

CLAUDE_PROMPT="Today is $TODAY. Execute daily processing according to dbrain-processor skill.

CRITICAL: MCP loads in 10-30 seconds. You are NOT in subprocess — MCP IS running, just initializing.

Algorithm:
1. Call mcp__todoist__find-tasks-by-date
2. Error? Wait 10 sec, read goals/, daily/ files
3. Call again
4. Error again? Wait 20 more sec
5. Third call — GUARANTEED to work

DO NOT say MCP unavailable. It is available. Just wait and call."

# Retry loop: 3 attempts with backoff
MAX_RETRIES=3
REPORT=""
for attempt in $(seq 1 $MAX_RETRIES); do
    echo "=== Attempt $attempt/$MAX_RETRIES ==="
    cd "$VAULT_DIR"
    REPORT=$(claude --print --dangerously-skip-permissions \
        --mcp-config "$PROJECT_DIR/mcp-config.json" \
        -p "$CLAUDE_PROMPT" \
        2>&1) && break
    EXIT_CODE=$?
    cd "$PROJECT_DIR"

    if [ $attempt -lt $MAX_RETRIES ]; then
        WAIT=$((attempt * 10))
        echo "Claude failed (exit=$EXIT_CODE), retrying in ${WAIT}s..."
        sleep $WAIT
    else
        echo "Claude failed after $MAX_RETRIES attempts"
    fi
done
cd "$PROJECT_DIR"

echo "=== Claude output ==="
echo "$REPORT"
echo "===================="

# Remove HTML comments (break Telegram HTML parser)
REPORT_CLEAN=$(echo "$REPORT" | sed '/<!--/,/-->/d')

# Git commit
git add -A
git commit -m "chore: process daily $TODAY" || true
git push || true

# Send to Telegram
if [ -n "$REPORT_CLEAN" ] && [ -n "$CHAT_ID" ]; then
    echo "=== Sending to Telegram ==="
    RESULT=$(curl -s -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendMessage" \
        -d "chat_id=$CHAT_ID" \
        -d "text=$REPORT_CLEAN" \
        -d "parse_mode=HTML")

    # If HTML failed, send without formatting
    if echo "$RESULT" | grep -q '"ok":false'; then
        echo "HTML failed: $RESULT"
        curl -s -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendMessage" \
            -d "chat_id=$CHAT_ID" \
            -d "text=$REPORT_CLEAN"
    fi
fi

echo "=== Done ==="
