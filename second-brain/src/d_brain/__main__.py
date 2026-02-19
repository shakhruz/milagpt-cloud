"""Entry point for running d-brain as a module."""

import asyncio
import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path

# Log directory (next to src/)
_log_dir = Path(__file__).resolve().parent.parent.parent / "logs"
_log_dir.mkdir(exist_ok=True)

# Console handler
_console = logging.StreamHandler()
_console.setFormatter(logging.Formatter("%(asctime)s - %(name)s - %(levelname)s - %(message)s"))

# Rotating file handler: 10 MB, keep 3 backups
_file = RotatingFileHandler(
    _log_dir / "d-brain.log",
    maxBytes=10 * 1024 * 1024,
    backupCount=3,
    encoding="utf-8",
)
_file.setFormatter(logging.Formatter("%(asctime)s - %(name)s - %(levelname)s - %(message)s"))

logging.basicConfig(level=logging.INFO, handlers=[_console, _file])

logger = logging.getLogger(__name__)


async def main() -> None:
    """Main entry point."""
    from d_brain.bot.main import run_bot
    from d_brain.config import get_settings

    settings = get_settings()
    logger.info("d-brain starting...")
    logger.info("Vault path: %s", settings.vault_path)
    logger.info("Allowed users: %s", settings.allowed_user_ids or "all")

    await run_bot(settings)


if __name__ == "__main__":
    asyncio.run(main())
