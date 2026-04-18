"""
Omni-SRE — Centralized Configuration

Loads all environment variables and exposes validated configuration
constants for the rest of the application.
"""

import os
import logging
from pathlib import Path
from dotenv import load_dotenv

# ── Logger ──────────────────────────────────────────────────────────
logger = logging.getLogger("omni_sre.config")

# ── Load .env from project root (backend/) ─────────────────────────
_env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=_env_path)

# ── Required secrets ────────────────────────────────────────────────
SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")

# ── Groq model configuration ──────────────────────────────────────
GROQ_MODEL: str = os.getenv("GROQ_MODEL", "qwen/qwen3-32b")
GROQ_FALLBACK_MODEL: str = os.getenv("GROQ_FALLBACK_MODEL", "qwen/qwen3-32b")

# ── Hindsight server ──────────────────────────────────────────────
HINDSIGHT_BASE_URL: str = os.getenv("HINDSIGHT_BASE_URL", "http://localhost:8888")
HINDSIGHT_API_LLM_PROVIDER: str = os.getenv("HINDSIGHT_API_LLM_PROVIDER", "groq")
HINDSIGHT_API_LLM_API_KEY: str = os.getenv("HINDSIGHT_API_LLM_API_KEY", GROQ_API_KEY)
HINDSIGHT_API_KEY: str = os.getenv("HINDSIGHT_API_KEY", GROQ_API_KEY)

# ── GitHub Webhook Automation ─────────────────────────────────────
GITHUB_WEBHOOK_SECRET: str = os.getenv("GITHUB_WEBHOOK_SECRET", "")
GITHUB_TOKEN: str = os.getenv("GITHUB_TOKEN", "")

# ── Embedding model ────────────────────────────────────────────────
EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"

# ── Defaults ────────────────────────────────────────────────────────
FASTAPI_PORT: int = int(os.getenv("FASTAPI_PORT", "8000"))
DEFAULT_RAG_LIMIT: int = 5
BATCH_SIZE: int = 50  # rows per batch during embedding sync

# ── Validation helper ──────────────────────────────────────────────


def validate_env() -> None:
    """Raise early if critical environment variables are missing."""
    missing: list[str] = []
    if not SUPABASE_URL:
        missing.append("SUPABASE_URL")
    if not SUPABASE_SERVICE_ROLE_KEY:
        missing.append("SUPABASE_SERVICE_ROLE_KEY")

    if missing:
        msg = (
            f"Missing required environment variable(s): {', '.join(missing)}. "
            "Copy .env.example → .env and fill in the values."
        )
        logger.error(msg)
        raise EnvironmentError(msg)

    logger.info("✅ Environment validated — all required variables present.")
