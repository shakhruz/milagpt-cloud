#!/bin/bash
# Interactive setup helper for MILAGPT Cloud
# Usage: bash scripts/setup.sh

set -e

echo "==================================="
echo "  MILAGPT Cloud — Setup"
echo "==================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is required. Install from https://nodejs.org (v22+)"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 22 ]; then
    echo "WARNING: Node.js v22+ recommended (found v$(node -v))"
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo ""
    echo "Created .env from template."
    echo "Please edit .env and fill in your credentials:"
    echo "  - TELEGRAM_BOT_TOKEN (from @BotFather)"
    echo "  - TELEGRAM_USER_ID (from @userinfobot)"
    echo "  - At least one AI API key"
    echo ""

    # Generate gateway token
    TOKEN=$(openssl rand -hex 24)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/^GATEWAY_TOKEN=$/GATEWAY_TOKEN=$TOKEN/" .env
    else
        sed -i "s/^GATEWAY_TOKEN=$/GATEWAY_TOKEN=$TOKEN/" .env
    fi
    echo "Generated GATEWAY_TOKEN automatically."
else
    echo ".env already exists, skipping."
fi

echo ""
echo "Setup complete! Next steps:"
echo "  1. Edit .env with your credentials"
echo "  2. Run: npm run dev"
echo "  3. Send a message to your bot in Telegram"
echo ""
