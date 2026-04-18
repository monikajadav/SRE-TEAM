"""
Omni-SRE — RAG Memory Search

Provides cosine-similarity search over the `incidents` table
using pgvector's <=> operator via a Supabase RPC function.

Prerequisites
-------------
Create the following SQL function in your Supabase project:

```sql
CREATE OR REPLACE FUNCTION match_incidents(
    query_embedding vector(384),
    match_workspace_id text,
    match_count int DEFAULT 5
)
RETURNS TABLE (
    id uuid,
    workspace_id text,
    title text,
    description text,
    resolution text,
    similarity float
)
LANGUAGE sql STABLE
AS $$
    SELECT
        i.id,
        i.workspace_id,
        i.title,
        i.description,
        i.resolution,
        1 - (i.embedding <=> query_embedding) AS similarity
    FROM incidents i
    WHERE i.workspace_id = match_workspace_id
      AND i.embedding IS NOT NULL
    ORDER BY i.embedding <=> query_embedding
    LIMIT match_count;
$$;
```
"""

import logging
from typing import Any

from app.database import get_supabase_client
from app.embeddings import generate_embedding

logger = logging.getLogger("omni_sre.rag")


def fetch_hindsight_memories(
    diff_text: str,
    workspace_id: str,
    limit: int = 5,
) -> list[dict[str, Any]]:
    """
    Retrieve the most relevant past incidents for a given diff/text.

    Parameters
    ----------
    diff_text : str
        Free-form text (code diff, error message, etc.) to search against.
    workspace_id : str
        Scope the search to a specific workspace.
    limit : int
        Maximum number of results to return (default 5).

    Returns
    -------
    list[dict]
        Each dict contains ``title``, ``description``, and ``resolution``.
        Returns an empty list when no matches are found or on error.
    """
    if not diff_text or not diff_text.strip():
        logger.warning("Empty diff_text — returning no memories.")
        return []

    try:
        # Step 1 — Generate query embedding
        query_vector = generate_embedding(diff_text)

        # Step 2 — Cosine similarity search via Supabase RPC
        supabase = get_supabase_client()
        response = supabase.rpc(
            "match_incidents",
            {
                "query_embedding": query_vector,
                "match_workspace_id": workspace_id,
                "match_count": limit,
            },
        ).execute()

        rows = response.data or []

        if not rows:
            logger.info(
                "No matching incidents for workspace '%s'.", workspace_id
            )
            return []

        # Step 3 — Project to lightweight dicts
        memories = [
            {
                "title": row.get("title", ""),
                "description": row.get("description", ""),
                "resolution": row.get("resolution", ""),
            }
            for row in rows
        ]

        logger.info(
            "Returned %d hindsight memories for workspace '%s'.",
            len(memories),
            workspace_id,
        )
        return memories

    except Exception:
        logger.exception("RAG memory search failed.")
        return []
