# Troubleshooting

## Common Issues

### Bot doesn't respond to messages

1. **Check bot token**: Make sure `TELEGRAM_BOT_TOKEN` in `.env` is correct
2. **Check user ID**: Send `/start` to `@userinfobot` in Telegram to verify your ID matches `TELEGRAM_USER_ID`
3. **Check logs**: `fly logs` (Fly.io) or `docker compose logs` (Docker)
4. **Bot not started**: Look for "Bot running" in logs

### "Unauthorized" in logs

Your Telegram user ID doesn't match `TELEGRAM_USER_ID` in `.env`. Only the configured user can interact with the bot.

### AI provider errors

- **401/403**: Invalid API key. Generate a new one from the provider's console.
- **429**: Rate limit exceeded. The router will try the fallback provider.
- **500+**: Provider is down. Check their status page.

### Fly.io deployment issues

```bash
# Check app health
fly doctor

# View recent logs
fly logs

# SSH into the machine
fly ssh console

# Check environment variables are set
fly secrets list

# Restart the app
fly apps restart
```

### Docker build fails

```bash
# Clean build
docker compose build --no-cache

# Check the image size
docker images milagpt-cloud
```

### TypeScript compilation errors

```bash
# Check for type errors
npm run typecheck

# Clean and rebuild
rm -rf dist node_modules
npm install
npm run build
```

## Getting Help

- Open an issue: [github.com/shakhruz/milagpt-cloud/issues](https://github.com/shakhruz/milagpt-cloud/issues)
- Check existing discussions for solutions
