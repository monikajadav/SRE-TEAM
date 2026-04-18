"""
Omni-SRE — FastAPI Application Entry Point

Registers all routers and starts the Uvicorn server.
"""

import logging

from fastapi import FastAPI, APIRouter, HTTPException

from app.config import BATCH_SIZE, FASTAPI_PORT
from app.database import get_supabase_client
from app.embeddings import generate_embedding
from app.models import SyncResponse, HealthResponse

# ── Logging ─────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s │ %(name)-28s │ %(levelname)-7s │ %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("omni_sre.main")

# ── FastAPI app ─────────────────────────────────────────────────────
app = FastAPI(
    title="Omni-SRE Backend",
    description="Autonomous AI Site Reliability Engineer — Core & RAG Foundation",
    version="0.1.0",
)

# ── API router (/api prefix) ───────────────────────────────────────
api_router = APIRouter(prefix="/api")

# ── Embeddings sub-router ──────────────────────────────────────────
embeddings_router = APIRouter(prefix="/embeddings", tags=["Embeddings"])


@embeddings_router.post("/sync", response_model=SyncResponse)
async def sync_embeddings() -> SyncResponse:
    """
    Fetch all incidents with a NULL embedding, generate vectors,
    and write them back to Supabase in batches.

    Returns
    -------
    SyncResponse
        ``processed``: total rows fetched.
        ``updated``:   rows successfully updated.
    """
    try:
        supabase = get_supabase_client()

        # ── Step 1: Fetch incidents where embedding IS NULL ─────────
        # Supabase PostgREST:  .is_("embedding", "null")
        response = (
            supabase.table("incidents")
            .select("id, title, description, resolution")
            .is_("embedding", "null")
            .execute()
        )
        rows = response.data or []
        total = len(rows)

        if total == 0:
            logger.info("No incidents pending embedding sync.")
            return SyncResponse(processed=0, updated=0)

        logger.info("Found %d incident(s) without embeddings.", total)

        updated = 0

        # ── Step 2 & 3: Batch-process embeddings ───────────────────
        for batch_start in range(0, total, BATCH_SIZE):
            batch = rows[batch_start : batch_start + BATCH_SIZE]

            for row in batch:
                incident_id: str = row["id"]
                combined_text = " ".join(
                    filter(
                        None,
                        [
                            row.get("title", ""),
                            row.get("description", ""),
                            row.get("resolution", ""),
                        ],
                    )
                )

                try:
                    embedding = generate_embedding(combined_text)

                    supabase.table("incidents").update(
                        {"embedding": embedding}
                    ).eq("id", incident_id).execute()

                    updated += 1
                except Exception:
                    logger.exception(
                        "Failed to embed/update incident %s — skipping.",
                        incident_id,
                    )

            logger.info(
                "Batch complete: %d / %d updated so far.",
                updated,
                total,
            )

        # ── Step 4: Return summary ─────────────────────────────────
        logger.info(
            "Embedding sync finished — processed: %d, updated: %d.",
            total,
            updated,
        )
        return SyncResponse(processed=total, updated=updated)

    except Exception as exc:
        logger.exception("Embedding sync failed.")
        raise HTTPException(status_code=500, detail=str(exc)) from exc


# ── Health check ────────────────────────────────────────────────────
@api_router.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Simple liveness probe."""
    return HealthResponse()


from app.analyze import router as analyze_router
from app.github_webhook import router as github_router

# ── Register routers ───────────────────────────────────────────────
api_router.include_router(embeddings_router)
api_router.include_router(analyze_router)
app.include_router(api_router)
app.include_router(github_router)


# ── Startup event ──────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup() -> None:
    logger.info("🚀 Omni-SRE Backend starting up …")
    logger.info("Docs available at /docs")


# ── Run directly ───────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host="0.0.0.0", port=FASTAPI_PORT, reload=True)
