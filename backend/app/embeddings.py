"""
Omni-SRE — Embedding Generation Pipeline

Loads the SentenceTransformer model lazily (CPU-only) and
exposes a single function to generate normalized embeddings.
"""

import logging
from typing import Optional

from sentence_transformers import SentenceTransformer

from app.config import EMBEDDING_MODEL_NAME

logger = logging.getLogger("omni_sre.embeddings")

# ── Lazy model holder ───────────────────────────────────────────────
_model: Optional[SentenceTransformer] = None


def _get_model() -> SentenceTransformer:
    """Load the embedding model on first call (CPU-only)."""
    global _model
    if _model is None:
        logger.info("Loading SentenceTransformer model: %s …", EMBEDDING_MODEL_NAME)
        _model = SentenceTransformer(EMBEDDING_MODEL_NAME, device="cpu")
        logger.info("✅ Embedding model loaded.")
    return _model


def generate_embedding(text: str) -> list[float]:
    """
    Generate a dense vector embedding for the given text.

    Parameters
    ----------
    text : str
        Raw input text. Leading/trailing whitespace is stripped and
        internal whitespace is collapsed.

    Returns
    -------
    list[float]
        384-dimensional embedding vector.

    Notes
    -----
    • Returns a zero vector for empty / whitespace-only input.
    • Uses CPU inference — no GPU dependency.
    """
    # Normalize
    cleaned = " ".join(text.split())

    if not cleaned:
        logger.warning("Empty text received — returning zero vector.")
        model = _get_model()
        dim = model.get_sentence_embedding_dimension()
        return [0.0] * dim

    model = _get_model()
    vector = model.encode(cleaned, normalize_embeddings=True)

    return vector.tolist()
